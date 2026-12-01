-- Tighten audit_logs: only authenticated, and actor must be the caller (or an admin).
drop policy if exists audit_insert on public.audit_logs;
create policy audit_insert on public.audit_logs
  for insert to authenticated
  with check (public.is_admin());

-- question_explanations is admin-only content; participants never read it directly
-- (review goes through get_exam_review()). Keep the existing admin SELECT policy,
-- and make sure no anonymous read slips in.
drop policy if exists explanations_select_anon on public.question_explanations;