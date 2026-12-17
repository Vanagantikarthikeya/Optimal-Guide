-- A content version may reach the learner-visible catalog only through this
-- gate. The judge writes validation records; this migration does not execute
-- untrusted code or expose private fixtures.
create or replace function public.prevent_unvalidated_problem_publication()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if new.published_at is not null and old.published_at is null
    and coalesce(current_setting('app.og_publish_gate', true), '') <> 'true' then
    raise exception 'problem publication must use publish_validated_problem_version';
  end if;
  return new;
end;
$$;

create trigger problem_versions_require_validation_before_publish
before update of published_at on public.problem_versions
for each row execute function public.prevent_unvalidated_problem_publication();

create trigger problems_require_validation_before_publish
before update of published_at on public.problems
for each row execute function public.prevent_unvalidated_problem_publication();

-- Server-only content and evaluation tables deliberately have no public read or
-- write path. Explicit deny policies make that intent visible to the database
-- advisor while the service role retains its backend-only access.
create policy "private test cases deny browser roles" on public.test_cases
for all to anon, authenticated using (false) with check (false);
create policy "private provenance denies browser roles" on public.content_provenance
for all to anon, authenticated using (false) with check (false);
create policy "private language review denies browser roles" on public.problem_language_availability
for all to anon, authenticated using (false) with check (false);
create policy "private coaching hints deny browser roles" on public.coaching_hints
for all to anon, authenticated using (false) with check (false);
create policy "private validation runs deny browser roles" on public.content_validation_runs
for all to anon, authenticated using (false) with check (false);

create index if not exists coach_conversations_user_created_idx on public.coach_conversations(user_id, created_at desc);
create index if not exists coach_conversations_version_created_idx on public.coach_conversations(problem_version_id, created_at desc);
create index if not exists content_provenance_reviewer_idx on public.content_provenance(reviewed_by) where reviewed_by is not null;
create index if not exists recommendations_problem_idx on public.learning_recommendations(problem_id) where problem_id is not null;
create index if not exists recommendations_topic_idx on public.learning_recommendations(topic_id) where topic_id is not null;
create index if not exists problem_topics_topic_idx on public.problem_topics(topic_id);
create index if not exists problems_creator_idx on public.problems(created_by) where created_by is not null;
create index if not exists problems_primary_topic_idx on public.problems(primary_topic_id);
create index if not exists user_topic_skills_topic_idx on public.user_topic_skills(topic_id);

-- New public-schema functions should be explicitly granted only to the role
-- that needs them. Existing service-only functions are revoked below.
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

create or replace function public.publish_validated_problem_version(version_uuid uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  parent_problem_uuid uuid;
  required_language text;
begin
  if auth.role() <> 'service_role' then
    raise exception 'service role required';
  end if;

  select problem_id into parent_problem_uuid
  from public.problem_versions
  where id = version_uuid and published_at is null;
  if parent_problem_uuid is null then
    raise exception 'unpublished problem version not found';
  end if;

  if not exists (
    select 1 from public.content_provenance
    where problem_id = parent_problem_uuid and review_status = 'VALIDATED'
  ) then
    raise exception 'validated provenance is required';
  end if;

  if not exists (
    select 1 from public.public_examples where problem_version_id = version_uuid
  ) then
    raise exception 'at least one public example is required';
  end if;

  if not exists (
    select 1 from public.editorials
    where problem_version_id = version_uuid and published_at is not null
  ) then
    raise exception 'a published editorial is required';
  end if;

  for required_language in
    select unnest(array['Python 3.12', 'JavaScript (Node 20)', 'Java 21', 'C++ 23'])
  loop
    if not exists (
      select 1 from public.problem_language_availability availability
      where availability.problem_version_id = version_uuid
        and availability.language = required_language
        and availability.supported = true
        and availability.review_status = 'VALIDATED'
    ) then
      raise exception 'validated language availability is required for %', required_language;
    end if;

    if not exists (
      select 1 from public.content_validation_runs run
      where run.problem_version_id = version_uuid
        and run.language = required_language
        and run.status = 'PASSED'
        and run.isolated_worker = true
        and run.correct_solution_passed = true
        and run.faulty_solution_rejected = true
        and run.compile_error_verified = true
        and run.runtime_error_verified = true
        and run.timeout_verified = true
    ) then
      raise exception 'complete isolated validation is required for %', required_language;
    end if;
  end loop;

  perform set_config('app.og_publish_gate', 'true', true);
  update public.problem_versions set published_at = now() where id = version_uuid;
  update public.problems set published_at = coalesce(published_at, now()) where id = parent_problem_uuid;
  update public.content_provenance set review_status = 'PUBLISHED', reviewed_at = now() where problem_id = parent_problem_uuid;
  update public.problem_language_availability set review_status = 'PUBLISHED' where problem_version_id = version_uuid;
end;
$$;

revoke all on function public.publish_validated_problem_version(uuid) from public, anon, authenticated;
grant execute on function public.publish_validated_problem_version(uuid) to service_role;
revoke all on function public.prevent_unvalidated_problem_publication() from public, anon, authenticated;
