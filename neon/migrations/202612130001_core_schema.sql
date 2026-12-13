-- ASPIRE core schema for Neon PostgreSQL.
-- Applied to the production branch on 2026-12-13. User IDs reference Neon Auth,
-- not Supabase auth.users. Keep DATABASE_URL server-side only.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
 id uuid primary key references neon_auth."user"(id) on delete cascade,
 full_name text, country_of_residence text not null default 'Ethiopia', nationality text,
 education_level text check (education_level in ('secondary','undergraduate','graduate','postgraduate','other')),
 age_years smallint check (age_years between 13 and 100), institution text,
 graduation_year smallint check (graduation_year between 2000 and 2150),
 preferred_categories text[] not null default '{}', preferred_language text not null default 'English',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references neon_auth."user"(id) on delete cascade,
 role text not null check (role in ('student','editor','admin')),
 assigned_by uuid references neon_auth."user"(id) on delete set null,
 created_at timestamptz not null default now(), unique(user_id,role)
);

create table if not exists public.course_categories (
 id uuid primary key default gen_random_uuid(), name text not null unique, slug text not null unique,
 description text, sort_order integer not null default 0, is_active boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.course_providers (
 id uuid primary key default gen_random_uuid(), name text not null unique, website_url text,
 description text, logo_url text, is_active boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint course_providers_website_url_check check (website_url is null or website_url ~ '^https?://')
);

create table if not exists public.courses (
 id uuid primary key default gen_random_uuid(), provider_id uuid not null references public.course_providers(id) on delete restrict,
 category_id uuid not null references public.course_categories(id) on delete restrict,
 title text not null, slug text not null unique, description text not null, institution text,
 difficulty text not null default 'beginner' check (difficulty in ('beginner','intermediate','advanced','all_levels')),
 language text not null default 'English', estimated_duration text,
 course_format text not null default 'self_paced' check (course_format in ('self_paced','instructor_led','video','text','mixed')),
 price_classification text not null check (price_classification in ('free','free_to_audit','paid','freemium')),
 certificate_availability text not null default 'unknown' check (certificate_availability in ('free','paid','not_available','unknown')),
 course_url text not null check (course_url ~ '^https?://'), source_url text not null check (source_url ~ '^https?://'),
 thumbnail_url text check (thumbnail_url is null or thumbnail_url ~ '^https?://'),
 last_verified_at timestamptz,
 verification_status text not null default 'unverified' check (verification_status in ('unverified','verified','needs_review','broken_link')),
 publication_status text not null default 'draft' check (publication_status in ('draft','published','archived')),
 created_by uuid references neon_auth."user"(id) on delete set null,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.opportunity_categories (
 id uuid primary key default gen_random_uuid(), name text not null unique, slug text not null unique,
 description text, sort_order integer not null default 0, is_active boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.opportunities (
 id uuid primary key default gen_random_uuid(), category_id uuid not null references public.opportunity_categories(id) on delete restrict,
 title text not null, slug text not null unique, organization text not null, description text not null,
 eligible_countries text[] not null default '{}', eligible_nationalities text[] not null default '{}',
 education_levels text[] not null default '{}', min_age smallint check (min_age between 13 and 100),
 max_age smallint check (max_age between 13 and 100), academic_requirements text,
 funding_type text not null default 'unspecified' check (funding_type in ('fully_funded','partially_funded','stipend','unfunded','unspecified')),
 funding_details text, application_open_at timestamptz, deadline_at timestamptz, deadline_timezone text,
 required_documents text[] not null default '{}', application_url text not null check (application_url ~ '^https?://'),
 source_url text not null check (source_url ~ '^https?://'), verified_at timestamptz,
 verification_status text not null default 'unverified' check (verification_status in ('unverified','verified','needs_review','broken_link')),
 opportunity_status text not null default 'unverified' check (opportunity_status in ('upcoming','open','closed','unverified')),
 publication_status text not null default 'draft' check (publication_status in ('draft','published','archived')),
 created_by uuid references neon_auth."user"(id) on delete set null,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint opportunity_age_range_check check (min_age is null or max_age is null or min_age <= max_age),
 constraint opportunity_date_range_check check (application_open_at is null or deadline_at is null or application_open_at <= deadline_at)
);

create table if not exists public.eligibility_criteria (
 id uuid primary key default gen_random_uuid(), opportunity_id uuid not null references public.opportunities(id) on delete cascade,
 criterion_key text not null, operator text not null check (operator in ('equals','not_equals','in','not_in','gte','lte','contains','unknown')),
 expected_value jsonb, is_mandatory boolean not null default true, explanation text not null,
 created_at timestamptz not null default now(), unique(opportunity_id,criterion_key,operator)
);

create table if not exists public.saved_courses (
 user_id uuid not null references neon_auth."user"(id) on delete cascade,
 course_id uuid not null references public.courses(id) on delete cascade, created_at timestamptz not null default now(),
 primary key(user_id,course_id)
);

create table if not exists public.saved_opportunities (
 user_id uuid not null references neon_auth."user"(id) on delete cascade,
 opportunity_id uuid not null references public.opportunities(id) on delete cascade, created_at timestamptz not null default now(),
 primary key(user_id,opportunity_id)
);

create table if not exists public.applications (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references neon_auth."user"(id) on delete cascade,
 opportunity_id uuid not null references public.opportunities(id) on delete restrict,
 status text not null default 'interested' check (status in ('interested','preparing','submitted','accepted','rejected','withdrawn')),
 personal_notes text, submitted_at timestamptz, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(), unique(user_id,opportunity_id)
);

create table if not exists public.application_checklists (
 id uuid primary key default gen_random_uuid(), application_id uuid not null references public.applications(id) on delete cascade,
 user_id uuid not null references neon_auth."user"(id) on delete cascade, task text not null,
 is_completed boolean not null default false, due_at timestamptz, sort_order integer not null default 0,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.reminders (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references neon_auth."user"(id) on delete cascade,
 opportunity_id uuid references public.opportunities(id) on delete cascade,
 application_id uuid references public.applications(id) on delete cascade,
 remind_at timestamptz not null, channel text not null default 'in_app' check (channel in ('in_app','email','push')),
 status text not null default 'pending' check (status in ('pending','sent','cancelled','failed')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint reminder_target_check check (opportunity_id is not null or application_id is not null)
);

create table if not exists public.notifications (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references neon_auth."user"(id) on delete cascade,
 title text not null, body text not null,
 notification_type text not null default 'account' check (notification_type in ('deadline','application','opportunity','account')),
 action_url text, read_at timestamptz, created_at timestamptz not null default now()
);

create table if not exists public.content_submissions (
 id uuid primary key default gen_random_uuid(), submitted_by uuid not null references neon_auth."user"(id) on delete cascade,
 content_type text not null check (content_type in ('course','opportunity')), title text not null,
 source_url text not null check (source_url ~ '^https?://'), submission_data jsonb not null default '{}',
 review_status text not null default 'pending' check (review_status in ('pending','approved','rejected','needs_changes')),
 reviewer_id uuid references neon_auth."user"(id) on delete set null, reviewer_notes text, reviewed_at timestamptz,
 catalog_record_id uuid, catalog_record_type text check (catalog_record_type is null or catalog_record_type in ('course','opportunity')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.verification_logs (
 id uuid primary key default gen_random_uuid(), entity_type text not null check (entity_type in ('course','opportunity','provider')),
 entity_id uuid not null, source_url text not null check (source_url ~ '^https?://'),
 verification_status text not null check (verification_status in ('verified','needs_review','broken_link','unverified')),
 notes text, reviewer_id uuid references neon_auth."user"(id) on delete set null, verified_at timestamptz not null default now()
);

create table if not exists public.admin_audit_logs (
 id uuid primary key default gen_random_uuid(), actor_id uuid references neon_auth."user"(id) on delete set null,
 action text not null, entity_type text not null, entity_id uuid, old_values jsonb, new_values jsonb,
 created_at timestamptz not null default now()
);

create unique index if not exists content_submissions_catalog_record_unique on public.content_submissions(catalog_record_id) where catalog_record_id is not null;
create index if not exists courses_public_search_idx on public.courses(publication_status,verification_status,category_id,difficulty);
create index if not exists opportunities_public_search_idx on public.opportunities(publication_status,opportunity_status,category_id,deadline_at);
create index if not exists opportunities_country_idx on public.opportunities using gin(eligible_countries);
create index if not exists opportunities_education_idx on public.opportunities using gin(education_levels);
create index if not exists applications_user_status_idx on public.applications(user_id,status,updated_at desc);
create index if not exists notifications_user_unread_idx on public.notifications(user_id,created_at desc) where read_at is null;

insert into public.course_categories(name,slug,sort_order) values
 ('Artificial Intelligence & Computing','artificial-intelligence-computing',1),
 ('Science & Engineering','science-engineering',2),
 ('Business & Entrepreneurship','business-entrepreneurship',3),
 ('Languages & Communication','languages-communication',4),
 ('Other Courses','other-courses',99) on conflict(slug) do nothing;

insert into public.opportunity_categories(name,slug,sort_order) values
 ('Scholarships','scholarships',1),('Competitions & Challenges','competitions-challenges',2),
 ('Research & Fellowships','research-fellowships',3),('Internships & Work Experience','internships-work-experience',4),
 ('Conferences & Events','conferences-events',5),('Grants & Funding','grants-funding',6),
 ('Other Opportunities','other-opportunities',99) on conflict(slug) do nothing;
