#!/usr/bin/env bash
# svm 프로젝트 → aim 프로젝트(svm 스키마) 데이터 이전. 비밀번호 해시까지 그대로 옮깁니다.
# 준비: psql / pg_dump (PostgreSQL 15 이상) 설치.
# 사용:
#   export OLD_DB='postgresql://postgres.uafdrygbaloqffhwcebc:<옛 DB 비밀번호>@<옛 Session pooler 주소>:5432/postgres'
#   export NEW_DB='postgresql://postgres.lnrugwschlcesaaertgc:<aim DB 비밀번호>@<aim Session pooler 주소>:5432/postgres'
#   bash tools/migrate_to_aim/run_migration.sh
# (주소는 각 프로젝트 대시보드 → Connect → Session pooler 에서 복사. 비밀번호는 이 파일에 쓰지 마세요.)
set -euo pipefail
: "${OLD_DB:?OLD_DB 를 설정하세요}"; : "${NEW_DB:?NEW_DB 를 설정하세요}"
OLD_URL="https://uafdrygbaloqffhwcebc.supabase.co"; NEW_URL="https://lnrugwschlcesaaertgc.supabase.co"
D="$(mktemp -d)"; trap 'rm -rf "$D"' EXIT

echo "1) aim 에 이미 svm 데이터가 있는지 확인 (있으면 중단)"
N=$(psql "$NEW_DB" -Atc "select (select count(*) from svm.profiles)+(select count(*) from svm.countries)")
[ "$N" = "0" ] || { echo "svm 스키마가 비어 있지 않습니다 ($N). 중단합니다."; exit 1; }

echo "2) 옛 프로젝트에서 내려받기"
pg_dump "$OLD_DB" --data-only --no-owner --no-privileges -n public \
  | sed -E 's/^COPY public\./COPY svm./; s/(pg_catalog\.setval\(.)public\./\1svm./' > "$D/public.sql"
pg_dump "$OLD_DB" --data-only --no-owner --no-privileges -t auth.users -t auth.identities > "$D/auth.sql"
grep -c '^COPY svm\.' "$D/public.sql" | sed 's/^/   svm 테이블 수: /'

echo "3) aim 에 한 번에(실패하면 전부 취소) 넣기"
{
  echo "set session_replication_role = replica;"   # 트리거·외래키 검사를 잠시 끔 (이전 중 알림이 새로 생기지 않게)
  cat "$D/auth.sql" "$D/public.sql"
  cat <<SQL
update auth.users set raw_user_meta_data = coalesce(raw_user_meta_data,'{}'::jsonb) || '{"app":"svm"}'::jsonb
 where id in (select id from svm.profiles);
-- 스토리지 파일 주소를 새 프로젝트 주소로
update svm.country_photos   set url       = replace(url,       '$OLD_URL','$NEW_URL');
update svm.gospel_sentences set audio_url = replace(audio_url, '$OLD_URL','$NEW_URL');
update svm.events           set image_url = replace(image_url, '$OLD_URL','$NEW_URL');
update svm.messages         set image_url = replace(image_url, '$OLD_URL','$NEW_URL');
update svm.field_messages   set image_url = replace(image_url, '$OLD_URL','$NEW_URL');
update svm.network_messages set image_url = replace(image_url, '$OLD_URL','$NEW_URL');
update svm.testimonies      set photos    = (select coalesce(array_agg(replace(p,'$OLD_URL','$NEW_URL')),'{}') from unnest(photos) p);
update svm.feedback_posts   set photos    = (select coalesce(array_agg(replace(p,'$OLD_URL','$NEW_URL')),'{}') from unnest(photos) p);
SQL
} | psql "$NEW_DB" -1 -v ON_ERROR_STOP=1 -q

echo "4) 행 수 비교 (옛 / 새)"
for T in $(psql "$OLD_DB" -Atc "select table_name from information_schema.tables where table_schema='public' and table_type='BASE TABLE' order by 1"); do
  A=$(psql "$OLD_DB" -Atc "select count(*) from public.\"$T\""); B=$(psql "$NEW_DB" -Atc "select count(*) from svm.\"$T\"" 2>/dev/null || echo "없음")
  [ "$A" = "$B" ] && M="OK" || M="<<< 다름"; printf '   %-28s %6s %6s  %s\n' "$T" "$A" "$B" "$M"
done
A=$(psql "$OLD_DB" -Atc "select count(*) from auth.users"); B=$(psql "$NEW_DB" -Atc "select count(*) from auth.users where id in (select id from svm.profiles)")
echo "   회원(auth.users): 옛 $A / 새 $B"
echo "끝. 다음: node tools/migrate_to_aim/copy_storage.mjs (파일 복사)"
