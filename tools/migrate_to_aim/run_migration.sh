#!/usr/bin/env bash
# svm 프로젝트 → aim 프로젝트(svm 스키마) 데이터 이전. 비밀번호 해시까지 그대로 옮깁니다.
# 준비: psql / pg_dump (PostgreSQL 15 이상) 설치.
# 사용:
#   export OLD_DB='postgresql://postgres.uafdrygbaloqffhwcebc:<옛 DB 비밀번호>@<옛 Session pooler 주소>:5432/postgres'
#   export NEW_DB='postgresql://postgres.lnrugwschlcesaaertgc:<aim DB 비밀번호>@<aim Session pooler 주소>:5432/postgres'
#   DRY_RUN=1 bash tools/migrate_to_aim/run_migration.sh   # 연습(저장 안 함)
#   bash tools/migrate_to_aim/run_migration.sh             # 진짜 실행
# (주소는 각 프로젝트 대시보드 → Connect → Session pooler 에서 복사. 비밀번호는 이 파일에 쓰지 마세요.)
set -euo pipefail
: "${OLD_DB:?OLD_DB 를 설정하세요}"; : "${NEW_DB:?NEW_DB 를 설정하세요}"
OLD_URL="https://uafdrygbaloqffhwcebc.supabase.co"; NEW_URL="https://lnrugwschlcesaaertgc.supabase.co"
D="$(mktemp -d)"; trap 'rm -rf "$D"' EXIT

echo "1) aim 에 이미 svm 데이터가 있는지 확인 (있으면 중단)"
N=$(psql "$NEW_DB" -Atc "select (select count(*) from svm.profiles)+(select count(*) from svm.countries)")
[ "$N" = "0" ] || { echo "svm 스키마가 비어 있지 않습니다 ($N). 중단합니다."; exit 1; }

echo "2) 옛 프로젝트에서 내려받기"
pg_dump "$OLD_DB" --data-only --no-owner --no-privileges -n public 2>/dev/null \
  | sed -E 's/^COPY public\./COPY svm./; s/(pg_catalog\.setval\(.)public\./\1svm./' > "$D/public.sql"
pg_dump "$OLD_DB" --data-only --no-owner --no-privileges -t auth.users -t auth.identities 2>/dev/null \
  | sed -E 's/^COPY auth\.users /COPY pg_temp.mig_users /; s/^COPY auth\.identities /COPY pg_temp.mig_identities /' > "$D/auth.sql"
grep -c '^COPY svm\.' "$D/public.sql" | sed 's/^/   svm 테이블 수: /'

echo "3) aim 에 한 번에(실패하면 전부 취소) 넣기"
{
  echo "set session_replication_role = replica;"   # 트리거·외래키 검사를 잠시 끔 (이전 중 알림이 새로 생기지 않게)
  echo "create temp table mig_users (like auth.users); create temp table mig_identities (like auth.identities);"
  cat "$D/auth.sql" "$D/public.sql"
  cat <<SQL
select pg_catalog.set_config('search_path','public',false);
-- aim 에 이미 같은 이메일이 있는 회원(같은 사람)은 aim 의 기존 계정을 그대로 쓰고, SVM 데이터의 회원 id 만 바꿉니다.
create temp table idmap as select m.id as old, a.id as new from mig_users m join auth.users a on lower(a.email)=lower(m.email) where a.id<>m.id;
do \$\$
declare cols text; r record;
begin
  select string_agg(quote_ident(attname), ',' order by attnum) into cols from pg_attribute where attrelid='auth.users'::regclass and attnum>0 and not attisdropped and attgenerated='';
  execute format('insert into auth.users (%1\$s) select %1\$s from mig_users where lower(email) not in (select lower(email) from auth.users)', cols);
  select string_agg(quote_ident(attname), ',' order by attnum) into cols from pg_attribute where attrelid='auth.identities'::regclass and attnum>0 and not attisdropped and attgenerated='';
  execute format('insert into auth.identities (%1\$s) select %1\$s from mig_identities where user_id in (select id from mig_users) and user_id not in (select old from idmap)', cols);
  for r in select c.conrelid::regclass::text t, a.attname col from pg_constraint c join pg_attribute a on a.attrelid=c.conrelid and a.attnum=c.conkey[1]
            where c.contype='f' and c.confrelid='svm.profiles'::regclass and array_length(c.conkey,1)=1 loop
    execute format('update %s set %I = m.new from idmap m where %I = m.old', r.t, r.col, r.col);
  end loop;
  update svm.profiles p set id = m.new from idmap m where p.id = m.old;
  update svm.messages         set mentions = (select array_agg(coalesce(m.new,x)) from unnest(mentions) x left join idmap m on m.old=x) where mentions && (select array_agg(old) from idmap);
  update svm.field_messages   set mentions = (select array_agg(coalesce(m.new,x)) from unnest(mentions) x left join idmap m on m.old=x) where mentions && (select array_agg(old) from idmap);
  update svm.network_messages set mentions = (select array_agg(coalesce(m.new,x)) from unnest(mentions) x left join idmap m on m.old=x) where mentions && (select array_agg(old) from idmap);
end \$\$;
update auth.users set raw_user_meta_data = coalesce(raw_user_meta_data,'{}'::jsonb) || '{"app":"svm"}'::jsonb
 where id in (select id from mig_users) and id not in (select old from idmap);
select count(*) || '명은 aim 에 같은 이메일이 있어 기존 aim 계정으로 연결' as note from idmap;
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
} > "$D/load.sql"
if [ "${DRY_RUN:-}" = "1" ]; then
  { echo "begin;"; cat "$D/load.sql"; echo "rollback;"; } | psql "$NEW_DB" -v ON_ERROR_STOP=1 -q
  echo "연습 실행 끝 — 오류가 없으면 성공입니다 (아무것도 저장하지 않았습니다). 이제 DRY_RUN 없이 다시 실행하세요."; exit 0
fi
psql "$NEW_DB" -1 -v ON_ERROR_STOP=1 -q -f "$D/load.sql"

echo "4) 행 수 비교 (옛 / 새)"
for T in $(psql "$OLD_DB" -Atc "select table_name from information_schema.tables where table_schema='public' and table_type='BASE TABLE' order by 1"); do
  A=$(psql "$OLD_DB" -Atc "select count(*) from public.\"$T\""); B=$(psql "$NEW_DB" -Atc "select count(*) from svm.\"$T\"" 2>/dev/null || echo "없음")
  [ "$A" = "$B" ] && M="OK" || M="<<< 다름"; printf '   %-28s %6s %6s  %s\n' "$T" "$A" "$B" "$M"
done
A=$(psql "$OLD_DB" -Atc "select count(*) from auth.users"); B=$(psql "$NEW_DB" -Atc "select count(*) from svm.profiles")
echo "   회원: 옛 $A / 새(svm.profiles) $B"
echo "끝. 다음: node tools/migrate_to_aim/copy_storage.mjs (파일 복사)"
