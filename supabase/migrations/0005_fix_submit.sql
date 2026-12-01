-- Fix submit_exam aggregate: scalar subqueries instead of a bogus `o` alias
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

  with per_q as (
    select
      q.id as question_id,
      c.code as cat,
      coalesce((select max(o.score) from public.question_options o where o.question_id = q.id), 0) as max_score,
      coalesce((select o.score from public.question_options o
                where o.id = ans.selected_option_id and o.question_id = q.id), 0) as got_score,
      (ans.selected_option_id is not null) as answered,
      (
        ans.selected_option_id is not null
        and coalesce((select o.score from public.question_options o
                      where o.id = ans.selected_option_id and o.question_id = q.id), 0)
            >= coalesce((select max(o.score) from public.question_options o where o.question_id = q.id), 0)
      ) as is_correct
    from public.exam_package_questions epq
    join public.questions q on q.id = epq.question_id
    join public.question_categories c on c.id = q.category_id
    left join public.exam_answers ans
      on ans.attempt_id = p_attempt_id and ans.question_id = q.id
    where epq.package_id = v_attempt.package_id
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

revoke all on function public.submit_exam(uuid) from public;
grant execute on function public.submit_exam(uuid) to authenticated;