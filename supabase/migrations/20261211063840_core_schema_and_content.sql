create extension if not exists pgcrypto;

create table public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) between 1 and 80),
  target_role text check (char_length(target_role) <= 80),
  preferred_languages text[] not null default '{}',
  mentor_insights_consent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null unique check (char_length(name) between 2 and 80),
  created_at timestamptz not null default now()
);

create table public.problems (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null check (char_length(title) between 3 and 160),
  summary text not null check (char_length(summary) between 10 and 500),
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  estimated_minutes smallint not null check (estimated_minutes between 5 and 240),
  primary_topic_id uuid not null references public.topics(id),
  published_at timestamptz,
  retired_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (retired_at is null or published_at is not null)
);

create table public.problem_topics (
  problem_id uuid not null references public.problems(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  primary key (problem_id, topic_id)
);

create table public.problem_versions (
  id uuid primary key default gen_random_uuid(),
  problem_id uuid not null references public.problems(id) on delete restrict,
  version integer not null check (version > 0),
  statement text not null check (char_length(statement) between 20 and 20000),
  constraints_json jsonb not null default '[]'::jsonb,
  time_limit_ms integer not null check (time_limit_ms between 100 and 30000),
  memory_limit_mb integer not null check (memory_limit_mb between 16 and 1024),
  runner_version text not null check (char_length(runner_version) between 1 and 80),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (problem_id, version)
);

create table public.public_examples (
  id uuid primary key default gen_random_uuid(),
  problem_version_id uuid not null references public.problem_versions(id) on delete cascade,
  ordinal smallint not null check (ordinal > 0),
  input_text text not null,
  output_text text not null,
  explanation text,
  unique (problem_version_id, ordinal)
);

create table public.language_templates (
  id uuid primary key default gen_random_uuid(),
  problem_version_id uuid not null references public.problem_versions(id) on delete cascade,
  language text not null check (language in ('Python 3.12', 'JavaScript (Node 20)', 'Java 21', 'C++ 23')),
  source text not null check (char_length(source) between 1 and 30000),
  unique (problem_version_id, language)
);

-- No client grants or RLS policies are created for this table. Hidden data must
-- only be read by the server-side judge service using a service role/database role.
create table public.test_cases (
  id uuid primary key default gen_random_uuid(),
  problem_version_id uuid not null references public.problem_versions(id) on delete cascade,
  ordinal integer not null check (ordinal > 0),
  is_hidden boolean not null default true,
  input_text text not null,
  expected_output text not null,
  weight smallint not null default 1 check (weight > 0),
  unique (problem_version_id, ordinal)
);

create table public.editorials (
  id uuid primary key default gen_random_uuid(),
  problem_version_id uuid not null unique references public.problem_versions(id) on delete cascade,
  overview text not null,
  approach text not null,
  complexity text not null,
  implementation_notes text not null,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  problem_version_id uuid not null references public.problem_versions(id) on delete restrict,
  language text not null check (language in ('Python 3.12', 'JavaScript (Node 20)', 'Java 21', 'C++ 23')),
  source text not null check (char_length(source) between 1 and 30000),
  runner_version text not null,
  status text not null default 'QUEUED' check (status in ('QUEUED', 'RUNNING', 'ACCEPTED', 'WRONG_ANSWER', 'COMPILATION_ERROR', 'RUNTIME_ERROR', 'TIME_LIMIT_EXCEEDED', 'MEMORY_LIMIT_EXCEEDED', 'INTERNAL_ERROR')),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table public.submission_results (
  submission_id uuid primary key references public.submissions(id) on delete cascade,
  verdict text not null check (verdict in ('ACCEPTED', 'WRONG_ANSWER', 'COMPILATION_ERROR', 'RUNTIME_ERROR', 'TIME_LIMIT_EXCEEDED', 'MEMORY_LIMIT_EXCEEDED', 'INTERNAL_ERROR')),
  passed_count integer not null default 0 check (passed_count >= 0),
  total_count integer not null default 0 check (total_count >= 0),
  runtime_ms integer check (runtime_ms >= 0),
  memory_kb integer check (memory_kb >= 0),
  diagnostic text,
  created_at timestamptz not null default now()
);

create table public.user_topic_skills (
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  score numeric(5,2) not null check (score between 0 and 100),
  evidence jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);

create table public.learning_recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  problem_id uuid references public.problems(id) on delete set null,
  topic_id uuid references public.topics(id) on delete set null,
  rationale text not null check (char_length(rationale) between 1 and 1000),
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'DISMISSED', 'COMPLETED')),
  created_at timestamptz not null default now()
);

create table public.coach_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  problem_version_id uuid references public.problem_versions(id) on delete set null,
  stage text not null check (stage in ('concept', 'approach', 'pseudocode', 'explanation')),
  user_message text not null,
  coach_message text not null,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger user_profiles_set_updated_at before update on public.user_profiles for each row execute function public.set_updated_at();
create trigger problems_set_updated_at before update on public.problems for each row execute function public.set_updated_at();

create index submissions_user_created_idx on public.submissions(user_id, created_at desc);
create index submissions_version_created_idx on public.submissions(problem_version_id, created_at desc);
create index problem_versions_problem_published_idx on public.problem_versions(problem_id, published_at desc);
create index public_examples_version_ordinal_idx on public.public_examples(problem_version_id, ordinal);
create index test_cases_version_hidden_idx on public.test_cases(problem_version_id, is_hidden);
create index recommendations_user_status_idx on public.learning_recommendations(user_id, status, created_at desc);

alter table public.user_profiles enable row level security;
alter table public.topics enable row level security;
alter table public.problems enable row level security;
alter table public.problem_topics enable row level security;
alter table public.problem_versions enable row level security;
alter table public.public_examples enable row level security;
alter table public.language_templates enable row level security;
alter table public.test_cases enable row level security;
alter table public.editorials enable row level security;
alter table public.submissions enable row level security;
alter table public.submission_results enable row level security;
alter table public.user_topic_skills enable row level security;
alter table public.learning_recommendations enable row level security;
alter table public.coach_conversations enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant select on public.topics, public.problems, public.problem_topics, public.problem_versions, public.public_examples, public.language_templates to anon, authenticated;
grant select, insert, update on public.user_profiles, public.submissions, public.user_topic_skills, public.learning_recommendations, public.coach_conversations to authenticated;
grant select on public.editorials, public.submission_results to authenticated;

create policy "published topics are public" on public.topics for select to anon, authenticated using (true);
create policy "published problems are public" on public.problems for select to anon, authenticated using (published_at is not null and retired_at is null);
create policy "published problem topics are public" on public.problem_topics for select to anon, authenticated using (exists (select 1 from public.problems p where p.id = problem_topics.problem_id and p.published_at is not null and p.retired_at is null));
create policy "published versions are public" on public.problem_versions for select to anon, authenticated using (problem_versions.published_at is not null and exists (select 1 from public.problems p where p.id = problem_versions.problem_id and p.published_at is not null and p.retired_at is null));
create policy "examples belong to published versions" on public.public_examples for select to anon, authenticated using (exists (select 1 from public.problem_versions pv join public.problems p on p.id = pv.problem_id where pv.id = public_examples.problem_version_id and pv.published_at is not null and p.published_at is not null and p.retired_at is null));
create policy "templates belong to published versions" on public.language_templates for select to anon, authenticated using (exists (select 1 from public.problem_versions pv join public.problems p on p.id = pv.problem_id where pv.id = language_templates.problem_version_id and pv.published_at is not null and p.published_at is not null and p.retired_at is null));
create policy "published editorials for learners" on public.editorials for select to authenticated using (published_at is not null);

create policy "profiles are owned" on public.user_profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy "profiles can be created by owner" on public.user_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "profiles can be updated by owner" on public.user_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "submissions are owned" on public.submissions for select to authenticated using ((select auth.uid()) = user_id);
create policy "submissions created by owner" on public.submissions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "submission results follow submission owner" on public.submission_results for select to authenticated using (exists (select 1 from public.submissions s where s.id = submission_id and s.user_id = (select auth.uid())));
create policy "topic skills are owned" on public.user_topic_skills for select to authenticated using ((select auth.uid()) = user_id);
create policy "topic skills are written by owner" on public.user_topic_skills for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "topic skills updated by owner" on public.user_topic_skills for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "recommendations are owned" on public.learning_recommendations for select to authenticated using ((select auth.uid()) = user_id);
create policy "recommendations are written by owner" on public.learning_recommendations for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "recommendations updated by owner" on public.learning_recommendations for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "coach conversations are owned" on public.coach_conversations for select to authenticated using ((select auth.uid()) = user_id);
create policy "coach conversations created by owner" on public.coach_conversations for insert to authenticated with check ((select auth.uid()) = user_id);
