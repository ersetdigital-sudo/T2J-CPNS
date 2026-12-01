-- Perf: covering indexes for FKs + RLS initplan (wrap auth.* in select)

create index if not exists exam_answers_question_idx on public.exam_answers (question_id);
create index if not exists exam_answers_option_idx on public.exam_answers (selected_option_id);
create index if not exists epq_question_idx on public.exam_package_questions (question_id);
create index if not exists exam_packages_created_by_idx on public.exam_packages (created_by);
create index if not exists questions_created_by_idx on public.questions (created_by);
create index if not exists system_settings_updated_by_idx on public.system_settings (updated_by);

-- users
drop policy if exists users_select_own on public.users;
create policy users_select_own on public.users
  for select to authenticated using (id = (select auth.uid()));

-- user_profiles
drop policy if exists profiles_select_own on public.user_profiles;
create policy profiles_select_own on public.user_profiles
  for select to authenticated using (id = (select auth.uid()));
drop policy if exists profiles_update_own on public.user_profiles;
create policy profiles_update_own on public.user_profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- exam_attempts
drop policy if exists attempts_select_own on public.exam_attempts;
create policy attempts_select_own on public.exam_attempts
  for select to authenticated using (user_id = (select auth.uid()));

-- exam_sessions
drop policy if exists sessions_select_own on public.exam_sessions;
create policy sessions_select_own on public.exam_sessions
  for select to authenticated using (
    exists (select 1 from public.exam_attempts a
            where a.id = exam_sessions.attempt_id and a.user_id = (select auth.uid()))
  );

-- exam_answers
drop policy if exists answers_select_own on public.exam_answers;
create policy answers_select_own on public.exam_answers
  for select to authenticated using (
    exists (select 1 from public.exam_attempts a
            where a.id = exam_answers.attempt_id and a.user_id = (select auth.uid()))
  );

-- exam_results
drop policy if exists results_select_own on public.exam_results;
create policy results_select_own on public.exam_results
  for select to authenticated using (user_id = (select auth.uid()));