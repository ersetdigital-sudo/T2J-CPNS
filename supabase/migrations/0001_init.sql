-- SKDReady — initial schema
create extension if not exists pg_trgm with schema extensions;

-- Enums
create type public.account_status as enum ('active', 'blocked');
create type public.difficulty_level as enum ('easy', 'medium', 'hard');
create type public.access_type as enum ('free', 'paid');
create type public.package_status as enum ('draft', 'published', 'archived');
create type public.explanation_visibility as enum ('submit', 'pass', 'never');
create type public.attempt_status as enum ('in_progress', 'submitted', 'expired');
create type public.admin_role as enum ('owner', 'admin', 'editor');

-- users (mirror of auth.users)
create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  last_sign_in_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- user_profiles
create table public.user_profiles (
  id uuid primary key references public.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  avatar_url text,
  status public.account_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- admin_roles
create table public.admin_roles (
  user_id uuid primary key references public.users (id) on delete cascade,
  role public.admin_role not null default 'editor',
  created_at timestamptz not null default now()
);

-- permissions
create table public.permissions (
  role public.admin_role not null,
  permission text not null,
  primary key (role, permission)
);

-- question_categories
create table public.question_categories (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  correct_score numeric(5,2) not null default 5,
  wrong_score numeric(5,2) not null default 0,
  passing_grade numeric(6,2) not null default 0,
  created_at timestamptz not null default now()
);

-- questions
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.question_categories (id) on delete restrict,
  question_text text not null default '',
  question_image_url text,
  difficulty public.difficulty_level not null default 'medium',
  is_active boolean not null default true,
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index questions_category_idx on public.questions (category_id);
create index questions_text_trgm_idx on public.questions using gin (question_text gin_trgm_ops);

-- question_options
create table public.question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  label text not null,
  option_text text not null default '',
  option_image_url text,
  score numeric(5,2) not null default 0,
  position int not null default 0,
  unique (question_id, label)
);
create index question_options_question_idx on public.question_options (question_id);

-- question_explanations
create table public.question_explanations (
  question_id uuid primary key references public.questions (id) on delete cascade,
  explanation text not null default '',
  reference text,
  updated_at timestamptz not null default now()
);

-- exam_packages
create table public.exam_packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  duration_minutes int not null default 100 check (duration_minutes > 0),
  access_type public.access_type not null default 'free',
  max_attempts int not null default 0 check (max_attempts >= 0),
  show_explanation_after public.explanation_visibility not null default 'submit',
  status public.package_status not null default 'draft',
  is_simulation boolean not null default false,
  passing_grade_twk numeric(6,2) not null default 0,
  passing_grade_tiu numeric(6,2) not null default 0,
  passing_grade_tkp numeric(6,2) not null default 0,
  total_passing_grade numeric(6,2) not null default 0,
  published_at timestamptz,
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index exam_packages_status_idx on public.exam_packages (status);

-- exam_package_questions
create table public.exam_package_questions (
  package_id uuid not null references public.exam_packages (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  position int not null default 0,
  primary key (package_id, question_id)
);
create index exam_package_questions_pkg_idx on public.exam_package_questions (package_id, position);

-- exam_attempts
create table public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  package_id uuid not null references public.exam_packages (id) on delete cascade,
  attempt_no int not null default 1,
  status public.attempt_status not null default 'in_progress',
  started_at timestamptz not null default now(),
  ends_at timestamptz not null,
  submitted_at timestamptz,
  created_at timestamptz not null default now()
);
create index exam_attempts_user_idx on public.exam_attempts (user_id);
create index exam_attempts_package_idx on public.exam_attempts (package_id);
create unique index exam_attempts_one_active_idx on public.exam_attempts (user_id, package_id) where status = 'in_progress';

-- exam_sessions (snapshot of question order per attempt)
create table public.exam_sessions (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null unique references public.exam_attempts (id) on delete cascade,
  question_order uuid[] not null default '{}',
  current_index int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- exam_answers
create table public.exam_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.exam_attempts (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  selected_option_id uuid references public.question_options (id) on delete set null,
  is_flagged boolean not null default false,
  answered_at timestamptz not null default now(),
  unique (attempt_id, question_id)
);
create index exam_answers_attempt_idx on public.exam_answers (attempt_id);

-- exam_results
create table public.exam_results (
  attempt_id uuid primary key references public.exam_attempts (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  package_id uuid not null references public.exam_packages (id) on delete cascade,
  score_twk numeric(7,2) not null default 0,
  score_tiu numeric(7,2) not null default 0,
  score_tkp numeric(7,2) not null default 0,
  total_score numeric(7,2) not null default 0,
  max_twk numeric(7,2) not null default 0,
  max_tiu numeric(7,2) not null default 0,
  max_tkp numeric(7,2) not null default 0,
  max_total numeric(7,2) not null default 0,
  correct_count int not null default 0,
  wrong_count int not null default 0,
  empty_count int not null default 0,
  passed boolean not null default false,
  duration_seconds int not null default 0,
  computed_at timestamptz not null default now()
);
create index exam_results_user_idx on public.exam_results (user_id);
create index exam_results_package_idx on public.exam_results (package_id);

-- system_settings
create table public.system_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references public.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

-- audit_logs
create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.users (id) on delete set null,
  action text not null,
  entity text,
  entity_id text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_actor_idx on public.audit_logs (actor_id);
create index audit_logs_created_idx on public.audit_logs (created_at desc);
