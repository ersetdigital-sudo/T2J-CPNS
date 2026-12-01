-- Server-side rate limiting for auth endpoints.
-- Backed by Postgres so it works across serverless instances (no in-memory state).

create table if not exists public.auth_rate_limits (
  bucket      text primary key,           -- e.g. 'login:<email>|<ip>'
  attempts    integer not null default 0,
  window_start timestamptz not null default now(),
  blocked_until timestamptz,
  updated_at  timestamptz not null default now()
);

alter table public.auth_rate_limits enable row level security;
-- No policies: only service_role (server actions) may touch this table.

create index if not exists auth_rate_limits_blocked_idx
  on public.auth_rate_limits (blocked_until)
  where blocked_until is not null;

/**
 * Atomically records a failed attempt and enforces the limit.
 * Returns { allowed, attempts, retry_after_seconds }.
 * Call with a service-role client only.
 */
create or replace function public.hit_rate_limit(
  p_bucket text,
  p_max_attempts integer default 5,
  p_window_seconds integer default 900,
  p_block_seconds integer default 900
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_row public.auth_rate_limits;
  v_now timestamptz := now();
begin
  insert into public.auth_rate_limits (bucket, attempts, window_start, updated_at)
  values (p_bucket, 0, v_now, v_now)
  on conflict (bucket) do nothing;

  select * into v_row from public.auth_rate_limits where bucket = p_bucket for update;

  -- still blocked?
  if v_row.blocked_until is not null and v_row.blocked_until > v_now then
    return jsonb_build_object(
      'allowed', false,
      'attempts', v_row.attempts,
      'retry_after_seconds', ceil(extract(epoch from (v_row.blocked_until - v_now)))::int
    );
  end if;

  -- window elapsed → reset counter
  if v_now - v_row.window_start > make_interval(secs => p_window_seconds) then
    v_row.attempts := 0;
    v_row.window_start := v_now;
  end if;

  v_row.attempts := v_row.attempts + 1;

  if v_row.attempts >= p_max_attempts then
    v_row.blocked_until := v_now + make_interval(secs => p_block_seconds);
    update public.auth_rate_limits
       set attempts = v_row.attempts,
           window_start = v_row.window_start,
           blocked_until = v_row.blocked_until,
           updated_at = v_now
     where bucket = p_bucket;
    return jsonb_build_object(
      'allowed', false,
      'attempts', v_row.attempts,
      'retry_after_seconds', p_block_seconds
    );
  end if;

  update public.auth_rate_limits
     set attempts = v_row.attempts,
         window_start = v_row.window_start,
         blocked_until = null,
         updated_at = v_now
   where bucket = p_bucket;

  return jsonb_build_object('allowed', true, 'attempts', v_row.attempts, 'retry_after_seconds', 0);
end;
$$;

/** Clears counters after a successful login. */
create or replace function public.clear_rate_limit(p_bucket text)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  delete from public.auth_rate_limits where bucket = p_bucket;
$$;

revoke all on function public.hit_rate_limit(text, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.clear_rate_limit(text) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, integer, integer, integer) to service_role;
grant execute on function public.clear_rate_limit(text) to service_role;
grant all on public.auth_rate_limits to service_role;