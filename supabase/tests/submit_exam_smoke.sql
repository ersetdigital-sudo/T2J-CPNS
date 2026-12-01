-- Smoke test of submit_exam() scoring logic, run as a simulated participant.
-- Creates a temp user, attempt, answers; asserts computed scores; rolls back.
begin;

do $$
declare
  v_user uuid := gen_random_uuid();
  v_pkg uuid;
  v_attempt uuid;
  v_q record;
  v_i int := 0;
  v_res jsonb;
  v_twk numeric; v_tiu numeric; v_tkp numeric;
  v_max numeric;
begin
  select id into v_pkg from public.exam_packages where slug = 'to1' or status='published' limit 1;
  if v_pkg is null then raise exception 'no published package'; end if;

  -- handle_auth_user trigger mirrors this into public.users/user_profiles
  insert into auth.users (id, email, instance_id, aud, role)
  values (v_user, 'smoke-test@local', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated');

  insert into public.exam_attempts (user_id, package_id, status, ends_at)
  values (v_user, v_pkg, 'in_progress', now() + interval '100 minutes')
  returning id into v_attempt;

  -- answer every question by selecting its highest-scoring option (should be full marks)
  for v_q in
    select q.id as qid,
           (select o.id from public.question_options o where o.question_id=q.id order by o.score desc limit 1) as best,
           (select max(o.score) from public.question_options o where o.question_id=q.id) as best_score,
           c.code as cat
    from public.exam_package_questions epq
    join public.questions q on q.id=epq.question_id
    join public.question_categories c on c.id=q.category_id
    where epq.package_id = v_pkg
  loop
    insert into public.exam_answers (attempt_id, question_id, selected_option_id)
    values (v_attempt, v_q.qid, v_q.best);
    v_i := v_i + 1;
  end loop;

  -- impersonate the participant for auth.uid()
  perform set_config('request.jwt.claims', json_build_object('sub', v_user, 'role','authenticated')::text, true);

  v_res := public.submit_exam(v_attempt);

  v_twk := (v_res->'result'->>'score_twk')::numeric;
  v_tiu := (v_res->'result'->>'score_tiu')::numeric;
  v_tkp := (v_res->'result'->>'score_tkp')::numeric;
  v_max := (v_res->'result'->>'max_total')::numeric;

  raise notice 'answered=%, TWK=%, TIU=%, TKP=%, max=%', v_i, v_twk, v_tiu, v_tkp, v_max;

  -- assertions
  if (v_res->'result'->>'empty_count')::int <> 0 then raise exception 'empty should be 0'; end if;
  if (v_res->'result'->>'correct_count')::int <> v_i then raise exception 'all should be correct'; end if;
  if v_twk <> 150 then raise exception 'TWK expected 150 got %', v_twk; end if;
  if v_tiu <> 175 then raise exception 'TIU expected 175 got %', v_tiu; end if;
  if v_tkp <> 225 then raise exception 'TKP expected 225 got %', v_tkp; end if;
  if v_max <> 550 then raise exception 'max expected 550 got %', v_max; end if;

  -- idempotency: second submit must not duplicate or change
  v_res := public.submit_exam(v_attempt);
  if (v_res->>'already_submitted')::boolean is not true then raise exception 'idempotency failed'; end if;

  raise notice 'OK: scoring + idempotency verified';
end $$;

rollback;