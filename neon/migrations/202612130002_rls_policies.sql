-- ASPIRE Neon security policies.
-- Apply after 202612130001_core_schema.sql.

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin;
  end if;
end
$$;

create or replace function public.current_user_id() returns uuid
language sql stable
as $$
  select coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'
  )::uuid
$$;

create or replace function public.has_role(required_role text) returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = public.current_user_id() and role = required_role
  )
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer
set search_path = public
as $$
  select public.has_role('admin') or public.has_role('editor')
$$;

grant usage on schema public to anon, authenticated;
grant execute on function public.current_user_id() to anon, authenticated;
grant execute on function public.has_role(text) to authenticated;
grant execute on function public.is_staff() to authenticated;

grant select on public.course_categories, public.course_providers,
  public.courses, public.opportunity_categories, public.opportunities,
  public.eligibility_criteria to anon;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public
  grant usage, select on sequences to authenticated;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.course_categories enable row level security;
alter table public.course_providers enable row level security;
alter table public.courses enable row level security;
alter table public.opportunity_categories enable row level security;
alter table public.opportunities enable row level security;
alter table public.eligibility_criteria enable row level security;
alter table public.saved_courses enable row level security;
alter table public.saved_opportunities enable row level security;
alter table public.applications enable row level security;
alter table public.application_checklists enable row level security;
alter table public.reminders enable row level security;
alter table public.notifications enable row level security;
alter table public.content_submissions enable row level security;
alter table public.verification_logs enable row level security;
alter table public.admin_audit_logs enable row level security;

create policy public_course_categories_read on public.course_categories
  for select to anon, authenticated using (is_active = true);
create policy public_course_providers_read on public.course_providers
  for select to anon, authenticated using (is_active = true);
create policy public_courses_read on public.courses
  for select to anon, authenticated
  using (publication_status = 'published' and verification_status = 'verified');
create policy staff_courses_manage on public.courses
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy public_opportunity_categories_read on public.opportunity_categories
  for select to anon, authenticated using (is_active = true);
create policy public_opportunities_read on public.opportunities
  for select to anon, authenticated
  using (publication_status = 'published' and verification_status = 'verified' and opportunity_status = 'open');
create policy staff_opportunities_manage on public.opportunities
  for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy public_eligibility_read on public.eligibility_criteria
  for select to anon, authenticated
  using (exists (
    select 1 from public.opportunities o
    where o.id = opportunity_id
      and o.publication_status = 'published'
      and o.verification_status = 'verified'
  ));
create policy staff_eligibility_manage on public.eligibility_criteria
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy profiles_read_own_or_staff on public.profiles
  for select to authenticated
  using (id = public.current_user_id() or public.is_staff());
create policy profiles_insert_own on public.profiles
  for insert to authenticated with check (id = public.current_user_id());
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = public.current_user_id())
  with check (id = public.current_user_id());

create policy user_roles_read_own_or_staff on public.user_roles
  for select to authenticated
  using (user_id = public.current_user_id() or public.is_staff());
create policy user_roles_student_self_insert on public.user_roles
  for insert to authenticated
  with check (user_id = public.current_user_id() and role = 'student');
create policy user_roles_admin_manage on public.user_roles
  for all to authenticated
  using (public.has_role('admin'))
  with check (public.has_role('admin'));

create policy saved_courses_own on public.saved_courses
  for all to authenticated
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());
create policy saved_opportunities_own on public.saved_opportunities
  for all to authenticated
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());
create policy applications_own on public.applications
  for all to authenticated
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());
create policy application_checklists_own on public.application_checklists
  for all to authenticated
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());
create policy reminders_own on public.reminders
  for all to authenticated
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());
create policy notifications_own on public.notifications
  for all to authenticated
  using (user_id = public.current_user_id())
  with check (user_id = public.current_user_id());

create policy submissions_read_own_or_staff on public.content_submissions
  for select to authenticated
  using (submitted_by = public.current_user_id() or public.is_staff());
create policy submissions_insert_own on public.content_submissions
  for insert to authenticated
  with check (submitted_by = public.current_user_id());
create policy submissions_staff_manage on public.content_submissions
  for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy submissions_staff_delete on public.content_submissions
  for delete to authenticated using (public.has_role('admin'));

create policy verification_logs_staff_read on public.verification_logs
  for select to authenticated using (public.is_staff());
create policy verification_logs_staff_insert on public.verification_logs
  for insert to authenticated with check (public.is_staff());
create policy audit_logs_admin_read on public.admin_audit_logs
  for select to authenticated using (public.has_role('admin'));
create policy audit_logs_admin_insert on public.admin_audit_logs
  for insert to authenticated with check (public.has_role('admin'));
