-- Make draft conversion idempotent at the database row level.
alter table public.content_submissions
  add column catalog_record_id uuid,
  add column catalog_record_type text
    check (catalog_record_type is null or catalog_record_type in ('course','opportunity'));

create unique index content_submissions_catalog_record_unique
  on public.content_submissions (catalog_record_id)
  where catalog_record_id is not null;
