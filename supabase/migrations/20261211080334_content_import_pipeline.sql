-- Controlled content-import metadata. No reference source, hidden fixture, or
-- expected private output is stored by this migration or exposed through RLS.
create type public.content_review_status as enum ('DRAFT', 'READY_FOR_JUDGE', 'VALIDATED', 'PUBLISHED', 'BLOCKED', 'RETIRED');
create type public.validation_status as enum ('PENDING', 'PASSED', 'FAILED', 'BLOCKED');

create table public.content_provenance (
  id uuid primary key default gen_random_uuid(),
  problem_id uuid not null unique references public.problems(id) on delete cascade,
  source_id text not null unique check (char_length(source_id) between 3 and 200),
  source_version text not null check (char_length(source_version) between 1 and 120),
  source_url text,
  source_commit text,
  license text not null check (char_length(license) between 2 and 120),
  attribution text not null check (char_length(attribution) between 2 and 4000),
  is_original boolean not null default false,
  review_status public.content_review_status not null default 'DRAFT',
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((is_original and source_id like 'og-original:%') or (not is_original))
);

create table public.problem_language_availability (
  problem_version_id uuid not null references public.problem_versions(id) on delete cascade,
  language text not null check (language in ('Python 3.12', 'JavaScript (Node 20)', 'Java 21', 'C++ 23')),
  supported boolean not null default false,
  adapter_kind text not null default 'stdin_stdout' check (adapter_kind in ('stdin_stdout', 'function', 'class', 'operation_sequence')),
  review_status public.content_review_status not null default 'DRAFT',
  source_path text,
  primary key (problem_version_id, language)
);

create table public.coaching_hints (
  id uuid primary key default gen_random_uuid(),
  problem_version_id uuid not null references public.problem_versions(id) on delete cascade,
  stage text not null check (stage in ('concept', 'approach', 'pseudocode', 'explanation')),
  audience text not null default 'all' check (audience in ('beginner', 'all', 'advanced')),
  hint text not null check (char_length(hint) between 20 and 3000),
  created_at timestamptz not null default now(),
  unique (problem_version_id, stage, audience)
);

create table public.content_validation_runs (
  id uuid primary key default gen_random_uuid(),
  problem_version_id uuid not null references public.problem_versions(id) on delete cascade,
  language text not null check (language in ('Python 3.12', 'JavaScript (Node 20)', 'Java 21', 'C++ 23')),
  status public.validation_status not null default 'PENDING',
  runner_version text,
  isolated_worker boolean not null default false,
  correct_solution_passed boolean not null default false,
  faulty_solution_rejected boolean not null default false,
  compile_error_verified boolean not null default false,
  runtime_error_verified boolean not null default false,
  timeout_verified boolean not null default false,
  public_case_count integer not null default 0 check (public_case_count >= 0),
  private_case_count integer not null default 0 check (private_case_count >= 0),
  report_digest text,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (problem_version_id, language, runner_version)
);

create index content_provenance_review_idx on public.content_provenance(review_status, created_at desc);
create index validation_runs_version_idx on public.content_validation_runs(problem_version_id, language, status);
create trigger content_provenance_set_updated_at before update on public.content_provenance for each row execute function public.set_updated_at();

alter table public.content_provenance enable row level security;
alter table public.problem_language_availability enable row level security;
alter table public.coaching_hints enable row level security;
alter table public.content_validation_runs enable row level security;
revoke all on public.content_provenance, public.problem_language_availability, public.coaching_hints, public.content_validation_runs from anon, authenticated;

-- Atomic import endpoint for server-side admin code. It receives public content
-- only. Private suites are deliberately imported through the worker's separate
-- service-only path after this content is validated.
create or replace function public.import_reviewed_problem(payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  topic_record jsonb;
  template_record jsonb;
  example_record jsonb;
  hint_record jsonb;
  problem_uuid uuid;
  version_uuid uuid;
  source_id_value text := payload->'provenance'->>'source_id';
begin
  if auth.role() <> 'service_role' then raise exception 'service role required'; end if;
  if coalesce(payload->>'slug', '') !~ '^[a-z0-9-]+$' then raise exception 'invalid slug'; end if;
  if coalesce(source_id_value, '') = '' then raise exception 'source id required'; end if;
  if jsonb_array_length(coalesce(payload->'templates', '[]'::jsonb)) = 0 then raise exception 'at least one template required'; end if;

  for topic_record in select value from jsonb_array_elements(coalesce(payload->'topics', '[]'::jsonb)) loop
    insert into public.topics(slug, name) values (lower(regexp_replace(topic_record->>'name', '[^a-z0-9]+', '-', 'g')), topic_record->>'name') on conflict (slug) do nothing;
  end loop;
  select id into problem_uuid from public.problems where slug = payload->>'slug';
  if problem_uuid is null then
    insert into public.problems(slug,title,summary,difficulty,estimated_minutes,primary_topic_id)
    select payload->>'slug', payload->>'title', payload->>'summary', payload->>'difficulty', (payload->>'estimated_minutes')::smallint, t.id
    from public.topics t where t.slug = lower(regexp_replace((payload->'topics'->0->>'name'), '[^a-z0-9]+', '-', 'g')) returning id into problem_uuid;
  end if;
  insert into public.problem_versions(problem_id,version,statement,constraints_json,time_limit_ms,memory_limit_mb,runner_version)
  values (problem_uuid, coalesce((payload->>'version')::integer, 1), payload->>'statement', coalesce(payload->'constraints', '[]'::jsonb), coalesce((payload->>'time_limit_ms')::integer, 2000), coalesce((payload->>'memory_limit_mb')::integer, 256), payload->>'runner_version')
  on conflict (problem_id,version) do update set statement=excluded.statement,constraints_json=excluded.constraints_json,time_limit_ms=excluded.time_limit_ms,memory_limit_mb=excluded.memory_limit_mb,runner_version=excluded.runner_version
  returning id into version_uuid;
  insert into public.content_provenance(problem_id,source_id,source_version,source_url,source_commit,license,attribution,is_original,review_status)
  values (problem_uuid,source_id_value,payload->'provenance'->>'source_version',payload->'provenance'->>'source_url',payload->'provenance'->>'source_commit',payload->'provenance'->>'license',payload->'provenance'->>'attribution',coalesce((payload->'provenance'->>'is_original')::boolean,false),coalesce((payload->>'review_status')::public.content_review_status,'DRAFT'))
  on conflict (source_id) do update set source_version=excluded.source_version,source_url=excluded.source_url,source_commit=excluded.source_commit,license=excluded.license,attribution=excluded.attribution,review_status=excluded.review_status;
  for example_record in select value from jsonb_array_elements(coalesce(payload->'examples', '[]'::jsonb)) loop
    insert into public.public_examples(problem_version_id,ordinal,input_text,output_text,explanation) values (version_uuid,(example_record->>'ordinal')::smallint,example_record->>'input',example_record->>'output',example_record->>'explanation') on conflict (problem_version_id,ordinal) do update set input_text=excluded.input_text,output_text=excluded.output_text,explanation=excluded.explanation;
  end loop;
  for template_record in select value from jsonb_array_elements(payload->'templates') loop
    insert into public.language_templates(problem_version_id,language,source) values (version_uuid,template_record->>'language',template_record->>'source') on conflict (problem_version_id,language) do update set source=excluded.source;
    insert into public.problem_language_availability(problem_version_id,language,supported,adapter_kind,review_status,source_path) values (version_uuid,template_record->>'language',true,coalesce(template_record->>'adapter_kind','stdin_stdout'),coalesce((payload->>'review_status')::public.content_review_status,'DRAFT'),template_record->>'source_path') on conflict (problem_version_id,language) do update set supported=excluded.supported,adapter_kind=excluded.adapter_kind,review_status=excluded.review_status,source_path=excluded.source_path;
  end loop;
  for hint_record in select value from jsonb_array_elements(coalesce(payload->'hints', '[]'::jsonb)) loop
    insert into public.coaching_hints(problem_version_id,stage,audience,hint) values (version_uuid,lower(hint_record->>'stage'),'all',hint_record->>'hint') on conflict (problem_version_id,stage,audience) do update set hint=excluded.hint;
  end loop;
  return version_uuid;
end;
$$;
revoke all on function public.import_reviewed_problem(jsonb) from public, anon, authenticated;
grant execute on function public.import_reviewed_problem(jsonb) to service_role;
