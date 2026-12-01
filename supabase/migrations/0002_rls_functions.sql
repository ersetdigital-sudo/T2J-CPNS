-- SKDReady — RLS, helper functions, triggers, RPC
-- All SECURITY DEFINER functions: fixed search_path + explicit auth checks.

-- ============ helpers ============
create or replace function public.server_now()
returns timestamptz
language sql stable
as $$ select now(); $$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_roles where user_id = auth.uid());
$$;

create or replace function public.has_permission(p_permission text)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_roles ar
    join public.permissions p on p.role = ar.role
    where ar.user_id = auth.uid()
      and p.permission = p_permission
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============ auth.users -> public.users sync ============
create or replace function public.handle_auth_user()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, last_sign_in_at)
  values (new.id, new.email, new.last_sign_in_at)
  on conflict (id) do update
    set email = excluded.email,
        last_sign_in_at = coalesce(excluded.last_sign_in_at, public.users.last_sign_in_at),
        updated_at = now();

  insert into public.user_profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_auth_user();

drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
  after update of email, last_sign_in_at on auth.users
  for each row execute function public.handle_auth_user();

-- ============ prevent privilege escalation on own profile ============
create or replace function public.guard_profile_update()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status and not public.has_permission('users.update') then
    raise exception 'Not allowed to change account status';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_profile_update on public.user_profiles;
create trigger guard_profile_update
  before update on public.user_profiles
  for each row execute function public.guard_profile_update();

-- ============ updated_at triggers ============
drop trigger if exists trg_users_updated on public.users;
create trigger trg_users_updated before update on public.users
  for each row execute function public.set_updated_at();
drop trigger if exists trg_profiles_updated on public.user_profiles;
create trigger trg_profiles_updated before update on public.user_profiles
  for each row execute function public.set_updated_at();
drop trigger if exists trg_questions_updated on public.questions;
create trigger trg_questions_updated before update on public.questions
  for each row execute function public.set_updated_at();
drop trigger if exists trg_packages_updated on public.exam_packages;
create trigger trg_packages_updated before update on public.exam_packages
  for each row execute function public.set_updated_at();
drop trigger if exists trg_sessions_updated on public.exam_sessions;
create trigger trg_sessions_updated before update on public.exam_sessions
  for each row execute function public.set_updated_at();
drop trigger if exists trg_settings_updated on public.system_settings;
create trigger trg_settings_updated before update on public.system_settings
  for each row execute function public.set_updated_at();

-- ============ RLS ============
alter table public.users enable row level security;
alter table public.user_profiles enable row level security;
alter table public.admin_roles enable row level security;
alter table public.permissions enable row level security;
alter table public.question_categories enable row level security;
alter table public.questions enable row level security;
alter table public.question_options enable row level security;
alter table public.question_explanations enable row level security;
alter table public.exam_packages enable row level security;
alter table public.exam_package_questions enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.exam_sessions enable row level security;
alter table public.exam_answers enable row level security;
alter table public.exam_results enable row level security;
alter table public.system_settings enable row level security;
alter table public.audit_logs enable row level security;

-- users
drop policy if exists users_select_own on public.users;
create policy users_select_own on public.users
  for select to authenticated using (id = auth.uid());
drop policy if exists users_select_admin on public.users;
create policy users_select_admin on public.users
  for select to authenticated using (public.has_permission('users.read'));

-- user_profiles
drop policy if exists profiles_select_own on public.user_profiles;
create policy profiles_select_own on public.user_profiles
  for select to authenticated using (id = auth.uid());
drop policy if exists profiles_select_admin on public.user_profiles;
create policy profiles_select_admin on public.user_profiles
  for select to authenticated using (public.has_permission('users.read'));
drop policy if exists profiles_update_own on public.user_profiles;
create policy profiles_update_own on public.user_profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- admin_roles
drop policy if exists admin_roles_select on public.admin_roles;
create policy admin_roles_select on public.admin_roles
  for select to authenticated using (public.has_permission('admins.manage'));

-- permissions
drop policy if exists permissions_select on public.permissions;
create policy permissions_select on public.permissions
  for select to authenticated using (public.is_admin());

-- question_categories (participants may read labels)
drop policy if exists categories_select on public.question_categories;
create policy categories_select on public.question_categories
  for select to anon, authenticated using (true);

-- questions/options/explanations: participants must NOT read directly (scores live here)
drop policy if exists questions_select_admin on public.questions;
create policy questions_select_admin on public.questions
  for select to authenticated using (public.has_permission('questions.read'));
drop policy if exists options_select_admin on public.question_options;
create policy options_select_admin on public.question_options
  for select to authenticated using (public.has_permission('questions.read'));
drop policy if exists explanations_select_admin on public.question_explanations;
create policy explanations_select_admin on public.question_explanations
  for select to authenticated using (public.has_permission('questions.read'));

-- exam_packages: published visible to everyone; all visible to package managers
drop policy if exists packages_select_published on public.exam_packages;
create policy packages_select_published on public.exam_packages
  for select to anon, authenticated using (status = 'published');
drop policy if exists packages_select_admin on public.exam_packages;
create policy packages_select_admin on public.exam_packages
  for select to authenticated using (public.has_permission('packages.read'));

-- exam_package_questions: never exposed to participants directly
drop policy if exists package_questions_select_admin on public.exam_package_questions;
create policy package_questions_select_admin on public.exam_package_questions
  for select to authenticated using (public.has_permission('packages.read'));

-- exam_attempts
drop policy if exists attempts_select_own on public.exam_attempts;
create policy attempts_select_own on public.exam_attempts
  for select to authenticated using (user_id = auth.uid());
drop policy if exists attempts_select_admin on public.exam_attempts;
create policy attempts_select_admin on public.exam_attempts
  for select to authenticated using (public.has_permission('results.read'));

-- exam_sessions
drop policy if exists sessions_select_own on public.exam_sessions;
create policy sessions_select_own on public.exam_sessions
  for select to authenticated using (
    exists (select 1 from public.exam_attempts a
            where a.id = exam_sessions.attempt_id and a.user_id = auth.uid())
  );
drop policy if exists sessions_select_admin on public.exam_sessions;
create policy sessions_select_admin on public.exam_sessions
  for select to authenticated using (public.has_permission('results.read'));

-- exam_answers
drop policy if exists answers_select_own on public.exam_answers;
create policy answers_select_own on public.exam_answers
  for select to authenticated using (
    exists (select 1 from public.exam_attempts a
            where a.id = exam_answers.attempt_id and a.user_id = auth.uid())
  );
drop policy if exists answers_select_admin on public.exam_answers;
create policy answers_select_admin on public.exam_answers
  for select to authenticated using (public.has_permission('results.read'));

-- exam_results
drop policy if exists results_select_own on public.exam_results;
create policy results_select_own on public.exam_results
  for select to authenticated using (user_id = auth.uid());
drop policy if exists results_select_admin on public.exam_results;
create policy results_select_admin on public.exam_results
  for select to authenticated using (public.has_permission('results.read'));

-- system_settings (app name etc. public-readable)
drop policy if exists settings_select on public.system_settings;
create policy settings_select on public.system_settings
  for select to anon, authenticated using (true);

-- audit_logs
drop policy if exists audit_select_admin on public.audit_logs;
create policy audit_select_admin on public.audit_logs
  for select to authenticated using (public.has_permission('audit.read'));

-- ============ RPC: questions for an attempt (no scores leak) ============
create or replace function public.get_exam_questions(p_attempt_id uuid)
returns jsonb
language plpgsql security definer
set search_path = public
as $$
declare
  v_attempt public.exam_attempts;
  v_pkg public.exam_packages;
  v_questions jsonb;
begin
  select * into v_attempt from public.exam_attempts where id = p_attempt_id;
  if not found then raise exception 'Attempt not found'; end if;

  if v_attempt.user_id <> auth.uid() and not public.has_permission('results.read') then
    raise exception 'Not allowed';
  end if;

  select * into v_pkg from public.exam_packages where id = v_attempt.package_id;

  select coalesce(jsonb_agg(qobj order by ord), '[]'::jsonb) into v_questions
  from (
    select s.ordinality as ord,
      jsonb_build_object(
        'id', q.id,
        'category_code', c.code,
        'category_name', c.name,
        'question_text', q.question_text,
        'question_image_url', q.question_image_url,
        'options', (
          select coalesce(jsonb_agg(jsonb_build_object(
                   'id', o.id, 'label', o.label,
                   'option_text', o.option_text, 'option_image_url', o.option_image_url
                 ) order by o.position, o.label), '[]'::jsonb)
          from public.question_options o where o.question_id = q.id
        )
      ) as qobj
    from unnest(
      coalesce(nullif((select question_order from public.exam_sessions where attempt_id = p_attempt_id), '{}'), array(
        select question_id from public.exam_package_questions where package_id = v_attempt.package_id
        order by position
      ))
    ) with ordinality as t(qid, ordinality)
    join public.questions q on q.id = t.qid
    join public.question_categories c on c.id = q.category_id
  ) sub;

  return jsonb_build_object(
    'attempt', jsonb_build_object(
      'id', v_attempt.id,
      'status', v_attempt.status,
      'started_at', v_attempt.started_at,
      'ends_at', v_attempt.ends_at,
      'package', jsonb_build_object(
        'id', v_pkg.id, 'name', v_pkg.name, 'slug', v_pkg.slug,
        'duration_minutes', v_pkg.duration_minutes
      )
    ),
    'server_now', public.server_now(),
    'questions', v_questions
  );
end;
$$;

-- ============ RPC: submit (idempotent, server-computed) ============
create or replace function public.submit_exam(p_attempt_id uuid)
returns jsonb
language plpgsql security definer
set search_path = public
as $$
declare
  v_attempt public.exam_attempts;
  v_pkg public.exam_packages;
  v_existing public.exam_results;
  v_now timestamptz := now();
  v_end timestamptz;
  v_duration int;
  v_result public.exam_results;
  r record;
begin
  select * into v_attempt from public.exam_attempts where id = p_attempt_id for update;
  if not found then raise exception 'Attempt not found'; end if;

  if v_attempt.user_id <> auth.uid() and not public.has_permission('results.read') then
    raise exception 'Not allowed';
  end if;

  -- idempotent: return existing result
  select * into v_existing from public.exam_results where attempt_id = p_attempt_id;
  if found then
    return jsonb_build_object('already_submitted', true, 'result', to_jsonb(v_existing));
  end if;

  select * into v_pkg from public.exam_packages where id = v_attempt.package_id;

  v_end := least(v_now, v_attempt.ends_at);
  v_duration := greatest(0, extract(epoch from (v_end - v_attempt.started_at))::int);

  -- compute aggregates
  with per_q as (
    select
      q.id as question_id,
      c.code as cat,
      coalesce(max(o.score), 0) as max_score,
      coalesce((select o2.score from public.question_options o2
                where o2.id = ans.selected_option_id and o2.question_id = q.id), 0) as got_score,
      (ans.selected_option_id is not null) as answered,
      (coalesce((select o2.score from public.question_options o2
                 where o2.id = ans.selected_option_id and o2.question_id = q.id), 0)
        >= coalesce(max(o.score), 0) and ans.selected_option_id is not null) as is_correct
    from public.exam_package_questions epq
    join public.questions q on q.id = epq.question_id
    join public.question_categories c on c.id = q.category_id
    left join public.exam_answers ans
      on ans.attempt_id = p_attempt_id and ans.question_id = q.id
    where epq.package_id = v_attempt.package_id
    group by q.id, c.code, ans.selected_option_id
  )
  select
    coalesce(sum(got_score) filter (where cat = 'TWK'), 0) as twk,
    coalesce(sum(got_score) filter (where cat = 'TIU'), 0) as tiu,
    coalesce(sum(got_score) filter (where cat = 'TKP'), 0) as tkp,
    coalesce(sum(max_score) filter (where cat = 'TWK'), 0) as mtwk,
    coalesce(sum(max_score) filter (where cat = 'TIU'), 0) as mtiu,
    coalesce(sum(max_score) filter (where cat = 'TKP'), 0) as mtkp,
    count(*) filter (where is_correct) as correct,
    count(*) filter (where answered and not is_correct) as wrong,
    count(*) filter (where not answered) as empty
  into r
  from per_q;

  insert into public.exam_results (
    attempt_id, user_id, package_id,
    score_twk, score_tiu, score_tkp, total_score,
    max_twk, max_tiu, max_tkp, max_total,
    correct_count, wrong_count, empty_count, passed, duration_seconds
  ) values (
    p_attempt_id, v_attempt.user_id, v_attempt.package_id,
    r.twk, r.tiu, r.tkp, (r.twk + r.tiu + r.tkp),
    r.mtwk, r.mtiu, r.mtkp, (r.mtwk + r.mtiu + r.mtkp),
    r.correct, r.wrong, r.empty,
    (r.twk >= v_pkg.passing_grade_twk
      and r.tiu >= v_pkg.passing_grade_tiu
      and r.tkp >= v_pkg.passing_grade_tkp
      and (r.twk + r.tiu + r.tkp) >= v_pkg.total_passing_grade),
    v_duration
  )
  returning * into v_result;

  update public.exam_attempts
  set status = 'submitted', submitted_at = v_now
  where id = p_attempt_id;

  return jsonb_build_object('already_submitted', false, 'result', to_jsonb(v_result));
end;
$$;

-- ============ RPC: review (respects explanation visibility) ============
create or replace function public.get_exam_review(p_attempt_id uuid)
returns jsonb
language plpgsql security definer
set search_path = public
as $$
declare
  v_attempt public.exam_attempts;
  v_result public.exam_results;
  v_pkg public.exam_packages;
  v_allowed boolean := false;
  v_items jsonb;
begin
  select * into v_attempt from public.exam_attempts where id = p_attempt_id;
  if not found then raise exception 'Attempt not found'; end if;
  if v_attempt.user_id <> auth.uid() and not public.has_permission('results.read') then
    raise exception 'Not allowed';
  end if;

  select * into v_result from public.exam_results where attempt_id = p_attempt_id;
  if not found then raise exception 'Result not available'; end if;

  select * into v_pkg from public.exam_packages where id = v_attempt.package_id;

  v_allowed := case v_pkg.show_explanation_after
    when 'submit' then true
    when 'pass' then v_result.passed
    else false
  end;

  select coalesce(jsonb_agg(item order by ord), '[]'::jsonb) into v_items
  from (
    select t.ordinality as ord,
      jsonb_build_object(
        'question_id', q.id,
        'category_code', c.code,
        'category_name', c.name,
        'question_text', q.question_text,
        'question_image_url', q.question_image_url,
        'selected_option_id', ans.selected_option_id,
        'is_flagged', coalesce(ans.is_flagged, false),
        'options', (
          select coalesce(jsonb_agg(jsonb_build_object(
            'id', o.id, 'label', o.label, 'option_text', o.option_text,
            'option_image_url', o.option_image_url, 'score', o.score,
            'is_key', (o.score = (select max(o2.score) from public.question_options o2 where o2.question_id = q.id))
          ) order by o.position, o.label), '[]'::jsonb)
          from public.question_options o where o.question_id = q.id
        ),
        'explanation', case when v_allowed then coalesce(e.explanation, '') else null end,
        'reference', case when v_allowed then e.reference else null end
      ) as item
    from unnest(
      coalesce(nullif((select question_order from public.exam_sessions where attempt_id = p_attempt_id), '{}'), array(
        select question_id from public.exam_package_questions where package_id = v_attempt.package_id order by position
      ))
    ) with ordinality as t(qid, ordinality)
    join public.questions q on q.id = t.qid
    join public.question_categories c on c.id = q.category_id
    left join public.exam_answers ans on ans.attempt_id = p_attempt_id and ans.question_id = q.id
    left join public.question_explanations e on e.question_id = q.id
  ) sub;

  return jsonb_build_object(
    'explanation_allowed', v_allowed,
    'result', to_jsonb(v_result),
    'items', v_items
  );
end;
$$;

-- function grants: revoke from PUBLIC, allow authenticated only
revoke all on function public.get_exam_questions(uuid) from public;
revoke all on function public.submit_exam(uuid) from public;
revoke all on function public.get_exam_review(uuid) from public;
revoke all on function public.is_admin() from public;
revoke all on function public.has_permission(text) from public;
grant execute on function public.get_exam_questions(uuid) to authenticated;
grant execute on function public.submit_exam(uuid) to authenticated;
grant execute on function public.get_exam_review(uuid) to authenticated;
grant execute on function public.is_admin() to authenticated, anon;
grant execute on function public.has_permission(text) to authenticated, anon;
grant execute on function public.server_now() to authenticated, anon;