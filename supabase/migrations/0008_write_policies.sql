-- Participants need to write their own answers/session progress.
-- Guarded by ownership AND attempt still in_progress.

-- exam_answers: insert/update/delete own answers while the attempt is open
drop policy if exists answers_insert_own on public.exam_answers;
create policy answers_insert_own on public.exam_answers
  for insert to authenticated
  with check (
    exists (
      select 1 from public.exam_attempts a
      where a.id = exam_answers.attempt_id
        and a.user_id = (select auth.uid())
        and a.status = 'in_progress'
        and a.ends_at > now()
    )
  );

drop policy if exists answers_update_own on public.exam_answers;
create policy answers_update_own on public.exam_answers
  for update to authenticated
  using (
    exists (
      select 1 from public.exam_attempts a
      where a.id = exam_answers.attempt_id
        and a.user_id = (select auth.uid())
        and a.status = 'in_progress'
        and a.ends_at > now()
    )
  )
  with check (
    exists (
      select 1 from public.exam_attempts a
      where a.id = exam_answers.attempt_id
        and a.user_id = (select auth.uid())
        and a.status = 'in_progress'
        and a.ends_at > now()
    )
  );

drop policy if exists answers_delete_own on public.exam_answers;
create policy answers_delete_own on public.exam_answers
  for delete to authenticated
  using (
    exists (
      select 1 from public.exam_attempts a
      where a.id = exam_answers.attempt_id
        and a.user_id = (select auth.uid())
        and a.status = 'in_progress'
    )
  );

-- exam_sessions: participant may update their own current_index
drop policy if exists sessions_update_own on public.exam_sessions;
create policy sessions_update_own on public.exam_sessions
  for update to authenticated
  using (
    exists (
      select 1 from public.exam_attempts a
      where a.id = exam_sessions.attempt_id and a.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.exam_attempts a
      where a.id = exam_sessions.attempt_id and a.user_id = (select auth.uid())
    )
  );

-- user_profiles: allow a user to insert their own profile row if missing
drop policy if exists profiles_insert_own on public.user_profiles;
create policy profiles_insert_own on public.user_profiles
  for insert to authenticated
  with check (id = (select auth.uid()));