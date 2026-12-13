-- ASPIRE initial schema
-- Apply through Supabase migrations. All user-owned records are protected by RLS.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  country_of_residence text not null default 'Ethiopia',
  nationality text,
  education_level text check (education_level in ('secondary','undergraduate','graduate','postgraduate','other')),
  age_years smallint check (age_years between 13 and 100),
  institution text,
  graduation_year smallint check (graduation_year between 2000 and 2150),
  preferred_categories text[] not null default '{}',
  preferred_language text not null default 'English',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('student','editor','admin')),
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create table public.course_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_providers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  website_url text,
  description text,
  logo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint course_providers_website_url_check check (website_url is null or website_url ~ '^https?://')
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.course_providers(id) on delete restrict,
  category_id uuid not null references public.course_categories(id) on delete restrict,
  title text not null,
  slug text not null unique,
  description text not null,
  institution text,
  difficulty text not null default 'beginner' check (difficulty in ('beginner','intermediate','advanced','all_levels')),
  language text not null default 'English',
  estimated_duration text,
  course_format text not null default 'self_paced' check (course_format in ('self_paced','instructor_led','video','text','mixed')),
  price_classification text not null check (price_classification in ('free','free_to_audit','paid','freemium')),
  certificate_availability text not null default 'unknown' check (certificate_availability in ('free','paid','not_available','unknown')),
  course_url text not null check (course_url ~ '^https?://'),
  source_url text not null check (source_url ~ '^https?://'),
  thumbnail_url text check (thumbnail_url is null or thumbnail_url ~ '^https?://'),
  last_verified_at timestamptz,
  verification_status text not null default 'unverified' check (verification_status in ('unverified','verified','needs_review','broken_link')),
  publication_status text not null default 'draft' check (publication_status in ('draft','published','archived')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.opportunity_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.opportunity_categories(id) on delete restrict,
  title text not null,
  slug text not null unique,
  organization text not null,
  description text not null,
  eligible_countries text[] not null default '{}',
  eligible_nationalities text[] not null default '{}',
  education_levels text[] not null default '{}',
  min_age smallint check (min_age between 13 and 100),
  max_age smallint check (max_age between 13 and 100),
  academic_requirements text,
  funding_type text not null default 'unspecified' check (funding_type in ('fully_funded','partially_funded','stipend','unfunded','unspecified')),
  funding_details text,
  application_open_at timestamptz,
  deadline_at timestamptz,
  deadline_timezone text,
  required_documents text[] not null default '{}',
  application_url text not null check (application_url ~ '^https?://'),
  source_url text not null check (source_url ~ '^https?://'),
  verified_at timestamptz,
  verification_status text not null default 'unverified' check (verification_status in ('unverified','verified','needs_review','broken_link')),
  opportunity_status text not null default 'unverified' check (opportunity_status in ('upcoming','open','closed','unverified')),
  publication_status text not null default 'draft' check (publication_status in ('draft','published','archived')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint opportunity_age_range_check check (min_age is null or max_age is null or min_age <= max_age),
  constraint opportunity_date_range_check check (application_open_at is null or deadline_at is null or application_open_at <= deadline_at)
);

create table public.eligibility_criteria (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  criterion_key text not null,
  operator text not null check (operator in ('equals','not_equals','in','not_in','gte','lte','contains','unknown')),
  expected_value jsonb,
  is_mandatory boolean not null default true,
  explanation text not null,
  created_at timestamptz not null default now(),
  unique (opportunity_id, criterion_key, operator)
);

create table public.saved_courses (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, course_id)
);

create table public.saved_opportunities (
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete restrict,
  status text not null default 'interested' check (status in ('interested','preparing','submitted','accepted','rejected','withdrawn')),
  personal_notes text,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

create table public.application_checklists (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  task text not null,
  is_completed boolean not null default false,
  due_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid references public.opportunities(id) on delete cascade,
  application_id uuid references public.applications(id) on delete cascade,
  remind_at timestamptz not null,
  channel text not null default 'in_app' check (channel in ('in_app','email','push')),
  status text not null default 'pending' check (status in ('pending','sent','cancelled','failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reminder_target_check check (opportunity_id is not null or application_id is not null)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null,
  notification_type text not null default 'account' check (notification_type in ('deadline','application','opportunity','account')),
  action_url text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.content_submissions (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references auth.users(id) on delete cascade,
  content_type text not null check (content_type in ('course','opportunity')),
  title text not null,
  source_url text not null check (source_url ~ '^https?://'),
  submission_data jsonb not null default '{}',
  review_status text not null default 'pending' check (review_status in ('pending','approved','rejected','needs_changes')),
  reviewer_id uuid references auth.users(id) on delete set null,
  reviewer_notes text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.verification_logs (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('course','opportunity','provider')),
  entity_id uuid not null,
  source_url text not null check (source_url ~ '^https?://'),
  verification_status text not null check (verification_status in ('verified','needs_review','broken_link','unverified')),
  notes text,
  reviewer_id uuid references auth.users(id) on delete set null,
  verified_at timestamptz not null default now()
);

create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  old_values jsonb,
  new_values jsonb,
  created_at timestamptz not null default now()
);

create index courses_public_search_idx on public.courses (publication_status, verification_status, category_id, difficulty);
create index courses_provider_idx on public.courses (provider_id);
create index opportunities_public_search_idx on public.opportunities (publication_status, opportunity_status, category_id, deadline_at);
create index opportunities_deadline_idx on public.opportunities (deadline_at) where deadline_at is not null;
create index opportunities_country_idx on public.opportunities using gin (eligible_countries);
create index opportunities_education_idx on public.opportunities using gin (education_levels);
create index eligibility_opportunity_idx on public.eligibility_criteria (opportunity_id);
create index saved_courses_user_idx on public.saved_courses (user_id, created_at desc);
create index saved_opportunities_user_idx on public.saved_opportunities (user_id, created_at desc);
create index applications_user_status_idx on public.applications (user_id, status, updated_at desc);
create index checklist_application_idx on public.application_checklists (application_id, sort_order);
create index reminders_due_idx on public.reminders (remind_at) where status = 'pending';
create index notifications_user_unread_idx on public.notifications (user_id, created_at desc) where read_at is null;
create index submissions_review_idx on public.content_submissions (review_status, created_at);
create index audit_entity_idx on public.admin_audit_logs (entity_type, entity_id, created_at desc);

create or replace function public.has_role(required_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = required_role
  );
$$;

create or replace function public.can_manage_content()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_role('admin') or public.has_role('editor');
$$;

revoke all on function public.has_role(text) from public;
revoke all on function public.can_manage_content() from public;
grant execute on function public.has_role(text) to anon, authenticated;
grant execute on function public.can_manage_content() to anon, authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'));

  insert into public.user_roles (user_id, role) values (new.id, 'student');
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.write_admin_audit_log()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  row_id uuid;
begin
  if (tg_op = 'DELETE') then
    row_id := old.id;
    insert into public.admin_audit_logs (actor_id, action, entity_type, entity_id, old_values)
    values (auth.uid(), lower(tg_op), tg_table_name, row_id, to_jsonb(old));
    return old;
  elsif (tg_op = 'UPDATE') then
    row_id := new.id;
    insert into public.admin_audit_logs (actor_id, action, entity_type, entity_id, old_values, new_values)
    values (auth.uid(), lower(tg_op), tg_table_name, row_id, to_jsonb(old), to_jsonb(new));
    return new;
  else
    row_id := new.id;
    insert into public.admin_audit_logs (actor_id, action, entity_type, entity_id, new_values)
    values (auth.uid(), lower(tg_op), tg_table_name, row_id, to_jsonb(new));
    return new;
  end if;
end;
$$;

create trigger audit_courses after insert or update or delete on public.courses
for each row execute procedure public.write_admin_audit_log();
create trigger audit_opportunities after insert or update or delete on public.opportunities
for each row execute procedure public.write_admin_audit_log();
create trigger audit_user_roles after insert or update or delete on public.user_roles
for each row execute procedure public.write_admin_audit_log();

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'profiles','user_roles','course_categories','course_providers','courses',
    'opportunity_categories','opportunities','eligibility_criteria',
    'saved_courses','saved_opportunities','applications','application_checklists',
    'reminders','notifications','content_submissions','verification_logs','admin_audit_logs'
  ] loop
    execute format('alter table public.%I enable row level security', table_name);
  end loop;
end;
$$;

-- Student profile: owner only; administrators can support account administration.
create policy "profiles_select_own_or_admin" on public.profiles
for select to authenticated
using (id = (select auth.uid()) or public.has_role('admin'));
create policy "profiles_update_own_or_admin" on public.profiles
for update to authenticated
using (id = (select auth.uid()) or public.has_role('admin'))
with check (id = (select auth.uid()) or public.has_role('admin'));

-- Role records are readable by their owner; only admins can manage roles.
create policy "roles_select_own_or_admin" on public.user_roles
for select to authenticated
using (user_id = (select auth.uid()) or public.has_role('admin'));
create policy "roles_admin_manage" on public.user_roles
for all to authenticated
using (public.has_role('admin'))
with check (public.has_role('admin'));

-- Reference data is visible to everyone; changes are editor/admin only.
create policy "course_categories_read_active" on public.course_categories
for select to anon, authenticated using (is_active or public.can_manage_content());
create policy "course_categories_manage" on public.course_categories
for all to authenticated using (public.can_manage_content())
with check (public.can_manage_content());
create policy "course_providers_read_active" on public.course_providers
for select to anon, authenticated using (is_active or public.can_manage_content());
create policy "course_providers_manage" on public.course_providers
for all to authenticated using (public.can_manage_content())
with check (public.can_manage_content());
create policy "opportunity_categories_read_active" on public.opportunity_categories
for select to anon, authenticated using (is_active or public.can_manage_content());
create policy "opportunity_categories_manage" on public.opportunity_categories
for all to authenticated using (public.can_manage_content())
with check (public.can_manage_content());

create policy "courses_read_published" on public.courses
for select to anon, authenticated
using (publication_status = 'published' and verification_status = 'verified' or public.can_manage_content());
create policy "courses_manage" on public.courses
for all to authenticated using (public.can_manage_content())
with check (public.can_manage_content());
create policy "opportunities_read_published" on public.opportunities
for select to anon, authenticated
using (publication_status = 'published' and verification_status = 'verified' or public.can_manage_content());
create policy "opportunities_manage" on public.opportunities
for all to authenticated using (public.can_manage_content())
with check (public.can_manage_content());
create policy "eligibility_read_for_visible_opportunities" on public.eligibility_criteria
for select to anon, authenticated
using (
  exists (
    select 1 from public.opportunities o
    where o.id = opportunity_id
      and o.publication_status = 'published'
      and o.verification_status = 'verified'
  ) or public.can_manage_content()
);
create policy "eligibility_manage" on public.eligibility_criteria
for all to authenticated using (public.can_manage_content())
with check (public.can_manage_content());

-- User-owned records: every operation is scoped to auth.uid().
create policy "saved_courses_owner_all" on public.saved_courses
for all to authenticated using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
create policy "saved_opportunities_owner_all" on public.saved_opportunities
for all to authenticated using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
create policy "applications_owner_all" on public.applications
for all to authenticated using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
create policy "checklists_owner_all" on public.application_checklists
for all to authenticated
using (
  user_id = (select auth.uid()) and exists (
    select 1 from public.applications a
    where a.id = application_id and a.user_id = (select auth.uid())
  )
)
with check (
  user_id = (select auth.uid()) and exists (
    select 1 from public.applications a
    where a.id = application_id and a.user_id = (select auth.uid())
  )
);
create policy "reminders_owner_all" on public.reminders
for all to authenticated using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
create policy "notifications_owner_all" on public.notifications
for all to authenticated using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- Students can submit and view their own suggestions; editors/admins review them.
create policy "submissions_select_owner_or_editor" on public.content_submissions
for select to authenticated
using (submitted_by = (select auth.uid()) or public.can_manage_content());
create policy "submissions_insert_owner" on public.content_submissions
for insert to authenticated with check (submitted_by = (select auth.uid()));
create policy "submissions_review_manage" on public.content_submissions
for update to authenticated using (public.can_manage_content())
with check (public.can_manage_content());

create policy "verification_logs_read_editor" on public.verification_logs
for select to authenticated using (public.can_manage_content());
create policy "verification_logs_insert_editor" on public.verification_logs
for insert to authenticated
with check (public.can_manage_content() and reviewer_id = (select auth.uid()));

create policy "audit_logs_read_admin" on public.admin_audit_logs
for select to authenticated using (public.has_role('admin'));

-- Timestamp maintenance.
do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'profiles','course_categories','course_providers','courses',
    'opportunity_categories','opportunities','applications',
    'application_checklists','reminders','content_submissions'
  ] loop
    execute format(
      'create trigger set_%I_updated_at before update on public.%I for each row execute procedure public.set_updated_at()',
      table_name, table_name
    );
  end loop;
end;
$$;
