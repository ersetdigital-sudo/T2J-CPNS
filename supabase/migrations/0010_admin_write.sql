-- Admin write policies (RBAC via has_permission). RLS stays on for everyone else.

-- questions
drop policy if exists questions_insert_admin on public.questions;
create policy questions_insert_admin on public.questions
  for insert to authenticated with check (public.has_permission('questions.manage'));
drop policy if exists questions_update_admin on public.questions;
create policy questions_update_admin on public.questions
  for update to authenticated
  using (public.has_permission('questions.manage'))
  with check (public.has_permission('questions.manage'));
drop policy if exists questions_delete_admin on public.questions;
create policy questions_delete_admin on public.questions
  for delete to authenticated using (public.has_permission('questions.manage'));

-- question_options
drop policy if exists options_insert_admin on public.question_options;
create policy options_insert_admin on public.question_options
  for insert to authenticated with check (public.has_permission('questions.manage'));
drop policy if exists options_update_admin on public.question_options;
create policy options_update_admin on public.question_options
  for update to authenticated
  using (public.has_permission('questions.manage'))
  with check (public.has_permission('questions.manage'));
drop policy if exists options_delete_admin on public.question_options;
create policy options_delete_admin on public.question_options
  for delete to authenticated using (public.has_permission('questions.manage'));

-- question_explanations
drop policy if exists explanations_insert_admin on public.question_explanations;
create policy explanations_insert_admin on public.question_explanations
  for insert to authenticated with check (public.has_permission('questions.manage'));
drop policy if exists explanations_update_admin on public.question_explanations;
create policy explanations_update_admin on public.question_explanations
  for update to authenticated
  using (public.has_permission('questions.manage'))
  with check (public.has_permission('questions.manage'));
drop policy if exists explanations_delete_admin on public.question_explanations;
create policy explanations_delete_admin on public.question_explanations
  for delete to authenticated using (public.has_permission('questions.manage'));

-- question_categories
drop policy if exists categories_write_admin on public.question_categories;
create policy categories_write_admin on public.question_categories
  for all to authenticated
  using (public.has_permission('questions.manage'))
  with check (public.has_permission('questions.manage'));

-- exam_packages
drop policy if exists packages_insert_admin on public.exam_packages;
create policy packages_insert_admin on public.exam_packages
  for insert to authenticated with check (public.has_permission('packages.manage'));
drop policy if exists packages_update_admin on public.exam_packages;
create policy packages_update_admin on public.exam_packages
  for update to authenticated
  using (public.has_permission('packages.manage'))
  with check (public.has_permission('packages.manage'));
drop policy if exists packages_delete_admin on public.exam_packages;
create policy packages_delete_admin on public.exam_packages
  for delete to authenticated using (public.has_permission('packages.manage'));

-- exam_package_questions
drop policy if exists package_questions_write_admin on public.exam_package_questions;
create policy package_questions_write_admin on public.exam_package_questions
  for all to authenticated
  using (public.has_permission('packages.manage'))
  with check (public.has_permission('packages.manage'));

-- user_profiles: admin update (block/activate)
drop policy if exists profiles_update_admin on public.user_profiles;
create policy profiles_update_admin on public.user_profiles
  for update to authenticated
  using (public.has_permission('users.update'))
  with check (public.has_permission('users.update'));

-- system_settings
drop policy if exists settings_write_admin on public.system_settings;
create policy settings_write_admin on public.system_settings
  for all to authenticated
  using (public.has_permission('settings.manage'))
  with check (public.has_permission('settings.manage'));

-- admin_roles / permissions management
drop policy if exists admin_roles_write on public.admin_roles;
create policy admin_roles_write on public.admin_roles
  for all to authenticated
  using (public.has_permission('admins.manage'))
  with check (public.has_permission('admins.manage'));

drop policy if exists permissions_write on public.permissions;
create policy permissions_write on public.permissions
  for all to authenticated
  using (public.has_permission('admins.manage'))
  with check (public.has_permission('admins.manage'));

-- audit_logs: admins may append
drop policy if exists audit_insert on public.audit_logs;
create policy audit_insert on public.audit_logs
  for insert to authenticated with check (true);

-- exam_results: written by submit_exam() SECURITY DEFINER (owner postgres),
-- but make sure admins could also read-modify if ever needed
drop policy if exists results_update_admin on public.exam_results;
create policy results_update_admin on public.exam_results
  for update to authenticated
  using (public.has_permission('results.read'))
  with check (public.has_permission('results.read'));