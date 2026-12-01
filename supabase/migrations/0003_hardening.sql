-- Hardening: fix advisors
-- 1) lock search_path on the two functions that lack it
create or replace function public.server_now()
returns timestamptz
language sql stable
set search_path = pg_catalog
as $$ select now(); $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2) trigger functions must not be callable via PostgREST RPC
revoke all on function public.handle_auth_user() from public, anon, authenticated;
revoke all on function public.guard_profile_update() from public, anon, authenticated;

-- 3) helper RPCs are only needed by signed-in users (policies target authenticated)
revoke all on function public.is_admin() from anon;
revoke all on function public.has_permission(text) from anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.has_permission(text) to authenticated;