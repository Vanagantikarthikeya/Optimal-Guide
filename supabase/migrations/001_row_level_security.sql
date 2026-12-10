-- OG production row-level security. Apply after creating the matching tables in Supabase.
-- Browsers use the authenticated role; server-side administration uses a service key only.
alter table public.user_profiles enable row level security;
alter table public.submissions enable row level security;
alter table public.user_topic_skills enable row level security;
alter table public.learning_recommendations enable row level security;
alter table public.coach_conversations enable row level security;

create policy "profiles: owner reads" on public.user_profiles for select to authenticated using (user_id = auth.uid());
create policy "profiles: owner updates" on public.user_profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "profiles: owner creates" on public.user_profiles for insert to authenticated with check (user_id = auth.uid());
create policy "submissions: owner reads" on public.submissions for select to authenticated using (user_id = auth.uid());
create policy "submissions: owner creates" on public.submissions for insert to authenticated with check (user_id = auth.uid());
create policy "skills: owner reads" on public.user_topic_skills for select to authenticated using (user_id = auth.uid());
create policy "skills: owner writes" on public.user_topic_skills for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "recommendations: owner reads" on public.learning_recommendations for select to authenticated using (user_id = auth.uid());
create policy "coach conversations: owner reads" on public.coach_conversations for select to authenticated using (user_id = auth.uid());
create policy "coach conversations: owner creates" on public.coach_conversations for insert to authenticated with check (user_id = auth.uid());

alter table public.problems enable row level security;
create policy "published problems are public" on public.problems for select using (published_at is not null);
