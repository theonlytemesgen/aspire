-- Per-student progress for resources in the ASPIRE learning library.
-- Apply after 202612130001_core_schema.sql and the topic-classification migration.

create table if not exists public.course_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  is_completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint course_progress_user_course_unique unique (user_id, course_id),
  constraint course_progress_completed_at_check check (
    (is_completed = true and completed_at is not null) or
    (is_completed = false and completed_at is null)
  )
);

create index if not exists course_progress_user_completed_idx
  on public.course_progress(user_id, is_completed, updated_at desc);

alter table public.course_progress enable row level security;
grant select, insert, update, delete on public.course_progress to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'course_progress'
      and policyname = 'course_progress_read_own'
  ) then
    create policy course_progress_read_own on public.course_progress
      for select to authenticated
      using (user_id = public.current_user_id());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'course_progress'
      and policyname = 'course_progress_insert_own'
  ) then
    create policy course_progress_insert_own on public.course_progress
      for insert to authenticated
      with check (user_id = public.current_user_id());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'course_progress'
      and policyname = 'course_progress_update_own'
  ) then
    create policy course_progress_update_own on public.course_progress
      for update to authenticated
      using (user_id = public.current_user_id())
      with check (user_id = public.current_user_id());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'course_progress'
      and policyname = 'course_progress_delete_own'
  ) then
    create policy course_progress_delete_own on public.course_progress
      for delete to authenticated
      using (user_id = public.current_user_id());
  end if;
end
$$;
