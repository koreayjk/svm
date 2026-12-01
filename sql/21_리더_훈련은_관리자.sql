-- =====================================================================
-- 나라 리더 본인의 훈련(강의 체크·설교 노트·보고서)은 전체 관리자만 확인합니다.
--   여러 번 실행해도 안전합니다. (20번 다음에 실행)
--   - 일반 훈련생: 학생 체크 → 담당 나라 리더(또는 관리자) 확인 (기존과 같음)
--   - 리더로 지정된 사람: 본인 체크 → 관리자만 확인 (다른 리더도 확인할 수 없음)
-- =====================================================================
create or replace function public.is_leader_user(uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.country_leaders l where l.user_id = uid);
$$;
revoke all on function public.is_leader_user(uuid) from public;
grant execute on function public.is_leader_user(uuid) to authenticated;

drop policy if exists "training: leader confirm" on public.training_progress;
create policy "training: leader confirm" on public.training_progress for update
  using (public.is_my_trainee(user_id) and user_id <> auth.uid() and (public.is_admin() or not public.is_leader_user(user_id)))
  with check (public.is_my_trainee(user_id) and user_id <> auth.uid() and (public.is_admin() or not public.is_leader_user(user_id)));

drop policy if exists "report: edit" on public.training_reports;
create policy "report: edit" on public.training_reports for update
  using (user_id = auth.uid() or (public.is_my_trainee(user_id) and (public.is_admin() or not public.is_leader_user(user_id))))
  with check (user_id = auth.uid() or (public.is_my_trainee(user_id) and (public.is_admin() or not public.is_leader_user(user_id))));
