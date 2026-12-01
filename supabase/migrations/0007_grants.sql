-- Grant table privileges to API roles (RLS still enforces row access).
-- Tables created via the Management API query endpoint don't inherit
-- Supabase's default privileges, so PostgREST returns 401 without these.

grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete, truncate, references, trigger
  on all tables in schema public to anon, authenticated, service_role;

grant usage, select, update
  on all sequences in schema public to anon, authenticated, service_role;

-- future tables created in public
alter default privileges in schema public
  grant select, insert, update, delete, truncate, references, trigger
  on tables to anon, authenticated, service_role;

alter default privileges in schema public
  grant usage, select, update
  on sequences to anon, authenticated, service_role;

-- RPC functions
grant execute on function public.get_exam_questions(uuid) to authenticated;
grant execute on function public.submit_exam(uuid) to authenticated;
grant execute on function public.get_exam_review(uuid) to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.has_permission(text) to authenticated;
grant execute on function public.server_now() to authenticated, anon;

-- ask PostgREST to reload its schema cache
notify pgrst, 'reload schema';