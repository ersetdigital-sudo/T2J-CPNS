-- Static seed: categories, permissions, system settings
insert into public.question_categories (code, name, description, correct_score, wrong_score, passing_grade)
values
  ('TWK', 'Tes Wawasan Kebangsaan', 'Nasionalisme, integritas, bela negara, pilar negara, bahasa Indonesia', 5, 0, 65),
  ('TIU', 'Tes Intelegensia Umum', 'Verbal, numerik, figural', 5, 0, 80),
  ('TKP', 'Tes Karakteristik Pribadi', 'Pelayanan publik, jejaring kerja, sosial budaya, TIK, profesionalisme, anti-radikalisme', 5, 0, 166)
on conflict (code) do nothing;

insert into public.permissions (role, permission) values
  ('owner', 'questions.read'), ('owner', 'questions.manage'),
  ('owner', 'packages.read'), ('owner', 'packages.manage'),
  ('owner', 'users.read'), ('owner', 'users.update'), ('owner', 'users.block'),
  ('owner', 'results.read'), ('owner', 'results.export'),
  ('owner', 'leaderboard.read'),
  ('owner', 'settings.read'), ('owner', 'settings.manage'),
  ('owner', 'admins.manage'), ('owner', 'audit.read'),
  ('admin', 'questions.read'), ('admin', 'questions.manage'),
  ('admin', 'packages.read'), ('admin', 'packages.manage'),
  ('admin', 'users.read'), ('admin', 'users.update'), ('admin', 'users.block'),
  ('admin', 'results.read'), ('admin', 'results.export'),
  ('admin', 'leaderboard.read'),
  ('admin', 'settings.read'), ('admin', 'settings.manage'),
  ('admin', 'audit.read'),
  ('editor', 'questions.read'), ('editor', 'questions.manage'),
  ('editor', 'packages.read'),
  ('editor', 'results.read')
on conflict (role, permission) do nothing;

insert into public.system_settings (key, value) values
  ('app', '{"name":"SKDReady","logo_url":"","tagline":"Simulasi CAT SKD CPNS"}'::jsonb),
  ('exam', '{"default_duration_minutes":100,"max_attempts":0}'::jsonb),
  ('scoring', '{"twk_correct":5,"twk_wrong":0,"tiu_correct":5,"tiu_wrong":0,"tkp_min":1,"tkp_max":5}'::jsonb),
  ('passing_grade', '{"twk":65,"tiu":80,"tkp":166,"enabled":true}'::jsonb),
  ('explanation', '{"default_visibility":"submit"}'::jsonb),
  ('access', '{"allow_registration":true,"require_email_verification":false}'::jsonb)
on conflict (key) do nothing;