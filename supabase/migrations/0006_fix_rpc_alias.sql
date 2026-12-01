-- Fix ordinality alias in get_exam_questions + get_exam_review

create or replace function public.get_exam_questions(p_attempt_id uuid)
returns jsonb
language plpgsql security definer
set search_path = public
as $$
declare
  v_attempt public.exam_attempts;
  v_pkg public.exam_packages;
  v_questions jsonb;
  v_order uuid[];
begin
  select * into v_attempt from public.exam_attempts where id = p_attempt_id;
  if not found then raise exception 'Attempt not found'; end if;

  if v_attempt.user_id <> auth.uid() and not public.has_permission('results.read') then
    raise exception 'Not allowed';
  end if;

  select * into v_pkg from public.exam_packages where id = v_attempt.package_id;

  select question_order into v_order from public.exam_sessions where attempt_id = p_attempt_id;
  if v_order is null or cardinality(v_order) = 0 then
    select array_agg(question_id order by position) into v_order
    from public.exam_package_questions where package_id = v_attempt.package_id;
  end if;

  select coalesce(jsonb_agg(qobj order by ord), '[]'::jsonb) into v_questions
  from (
    select t.ordinality as ord,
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
    from unnest(v_order) with ordinality as t(qid, ordinality)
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
  v_order uuid[];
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

  select question_order into v_order from public.exam_sessions where attempt_id = p_attempt_id;
  if v_order is null or cardinality(v_order) = 0 then
    select array_agg(question_id order by position) into v_order
    from public.exam_package_questions where package_id = v_attempt.package_id;
  end if;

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
    from unnest(v_order) with ordinality as t(qid, ordinality)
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

revoke all on function public.get_exam_questions(uuid) from public;
revoke all on function public.get_exam_review(uuid) from public;
grant execute on function public.get_exam_questions(uuid) to authenticated;
grant execute on function public.get_exam_review(uuid) to authenticated;