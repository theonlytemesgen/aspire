-- Create and link a catalog draft in one database transaction.
-- The function runs with the caller's privileges so RLS and auth.uid() remain active.
create or replace function public.create_catalog_draft_from_submission(
  p_submission_id uuid,
  p_catalog_type text,
  p_category_id uuid,
  p_title text,
  p_description text,
  p_destination_url text,
  p_provider_name text,
  p_details jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_submission public.content_submissions%rowtype;
  v_record_id uuid;
  v_provider_id uuid;
  v_slug text;
  v_min_age integer;
  v_max_age integer;
  v_open_at timestamptz;
  v_deadline timestamptz;
  v_funding text;
  v_education text[];
begin
  if auth.uid() is null or not public.can_manage_content() then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  if p_catalog_type is null or p_catalog_type not in ('course','opportunity')
     or p_title is null or length(btrim(p_title)) not between 4 and 160
     or p_description is null or length(btrim(p_description)) not between 20 and 5000
     or p_destination_url is null or p_destination_url !~* '^https?://[^[:space:]]+
     or p_provider_name is null or length(btrim(p_provider_name)) not between 2 and 160
     or p_details is null or jsonb_typeof(p_details) <> 'object'
     or jsonb_typeof(coalesce(p_details->'eligibleCountries','[]'::jsonb)) <> 'array'
     or jsonb_typeof(coalesce(p_details->'eligibleNationalities','[]'::jsonb)) <> 'array'
     or jsonb_typeof(coalesce(p_details->'educationLevels','[]'::jsonb)) <> 'array'
     or jsonb_typeof(coalesce(p_details->'requiredDocuments','[]'::jsonb)) <> 'array' then
    raise exception 'invalid_catalog_data' using errcode = '22023';
  end if;

  select * into v_submission
  from public.content_submissions
  where id = p_submission_id
  for update;

  if not found or v_submission.review_status <> 'approved'
     or v_submission.content_type <> p_catalog_type then
    raise exception 'submission_not_approved_or_type_mismatch' using errcode = '22023';
  end if;
  if v_submission.catalog_record_id is not null then
    raise exception 'submission_already_converted' using errcode = '23505';
  end if;
  if v_submission.source_url !~* '^https?://[^[:space:]]+$' then
    raise exception 'invalid_source_url' using errcode = '22023';
  end if;

  v_slug := trim(both '-' from regexp_replace(
    lower(btrim(p_title)), '[^a-z0-9]+', '-', 'g'
  )) || '-' || left(p_submission_id::text, 8);

  if p_catalog_type = 'course' then
    if not exists (select 1 from public.course_categories where id = p_category_id and is_active) then
      raise exception 'invalid_course_category' using errcode = '22023';
    end if;
    if coalesce(p_details->>'priceClassification','') not in ('free','free_to_audit','paid','freemium') then
      raise exception 'invalid_price_classification' using errcode = '22023';
    end if;

    insert into public.course_providers (name)
    values (btrim(p_provider_name))
    on conflict (name) do update set name = excluded.name
    returning id into v_provider_id;

    insert into public.courses (
      provider_id, category_id, title, slug, description, price_classification,
      course_url, source_url, created_by, verification_status, publication_status
    ) values (
      v_provider_id, p_category_id, btrim(p_title), v_slug, btrim(p_description),
      p_details->>'priceClassification', btrim(p_destination_url),
      v_submission.source_url, auth.uid(), 'unverified', 'draft'
    ) returning id into v_record_id;
  else
    if not exists (select 1 from public.opportunity_categories where id = p_category_id and is_active) then
      raise exception 'invalid_opportunity_category' using errcode = '22023';
    end if;

    v_min_age := nullif(p_details->>'minAge','')::integer;
    v_max_age := nullif(p_details->>'maxAge','')::integer;
    v_open_at := nullif(p_details->>'applicationOpenAt','')::timestamptz;
    v_deadline := nullif(p_details->>'deadlineAt','')::timestamptz;
    v_funding := coalesce(p_details->>'fundingType','unspecified');

    if (v_min_age is not null and (v_min_age < 13 or v_min_age > 100))
       or (v_max_age is not null and (v_max_age < 13 or v_max_age > 100))
       or (v_min_age is not null and v_max_age is not null and v_min_age > v_max_age)
       or (v_open_at is not null and v_deadline is not null and v_open_at > v_deadline)
       or v_funding not in ('fully_funded','partially_funded','stipend','unfunded','unspecified')
       or length(coalesce(p_details->>'academicRequirements','')) > 1500
       or length(coalesce(p_details->>'fundingDetails','')) > 1500 then
      raise exception 'invalid_opportunity_details' using errcode = '22023';
    end if;

    select coalesce(array_agg(value), '{}'::text[]) into v_education
    from jsonb_array_elements_text(coalesce(p_details->'educationLevels','[]'::jsonb)) as item(value);
    if exists (
      select 1 from unnest(v_education) level
      where level not in ('secondary','undergraduate','graduate','postgraduate','other')
    ) then
      raise exception 'invalid_education_level' using errcode = '22023';
    end if;

    insert into public.opportunities (
      category_id, title, slug, organization, description, eligible_countries,
      eligible_nationalities, education_levels, min_age, max_age,
      academic_requirements, funding_type, funding_details, application_open_at,
      deadline_at, required_documents, application_url, source_url, created_by,
      verification_status, opportunity_status, publication_status
    ) values (
      p_category_id, btrim(p_title), v_slug, btrim(p_provider_name), btrim(p_description),
      coalesce(array(select jsonb_array_elements_text(coalesce(p_details->'eligibleCountries','[]'::jsonb))), '{}'::text[]),
      coalesce(array(select jsonb_array_elements_text(coalesce(p_details->'eligibleNationalities','[]'::jsonb))), '{}'::text[]),
      v_education, v_min_age, v_max_age,
      nullif(btrim(p_details->>'academicRequirements'),''), v_funding,
      nullif(btrim(p_details->>'fundingDetails'),''), v_open_at, v_deadline,
      coalesce(array(select jsonb_array_elements_text(coalesce(p_details->'requiredDocuments','[]'::jsonb))), '{}'::text[]),
      btrim(p_destination_url), v_submission.source_url, auth.uid(),
      'unverified', 'unverified', 'draft'
    ) returning id into v_record_id;
  end if;

  update public.content_submissions
  set catalog_record_id = v_record_id,
      catalog_record_type = p_catalog_type
  where id = v_submission.id;

  return v_record_id;
end;
$$;

revoke all on function public.create_catalog_draft_from_submission(uuid,text,uuid,text,text,text,text,jsonb) from public;
revoke all on function public.create_catalog_draft_from_submission(uuid,text,uuid,text,text,text,text,jsonb) from anon;
grant execute on function public.create_catalog_draft_from_submission(uuid,text,uuid,text,text,text,text,jsonb) to authenticated;

     or p_provider_name is null or length(btrim(p_provider_name)) not between 2 and 160
     or p_details is null or jsonb_typeof(p_details) <> 'object' then
    raise exception 'invalid_catalog_data' using errcode = '22023';
  end if;

  select * into v_submission
  from public.content_submissions
  where id = p_submission_id
  for update;

  if not found or v_submission.review_status <> 'approved'
     or v_submission.content_type <> p_catalog_type then
    raise exception 'submission_not_approved_or_type_mismatch' using errcode = '22023';
  end if;
  if v_submission.catalog_record_id is not null then
    raise exception 'submission_already_converted' using errcode = '23505';
  end if;
  if v_submission.source_url !~* '^https?://[^[:space:]]+$' then
    raise exception 'invalid_source_url' using errcode = '22023';
  end if;

  v_slug := trim(both '-' from regexp_replace(
    lower(btrim(p_title)), '[^a-z0-9]+', '-', 'g'
  )) || '-' || left(p_submission_id::text, 8);

  if p_catalog_type = 'course' then
    if not exists (select 1 from public.course_categories where id = p_category_id and is_active) then
      raise exception 'invalid_course_category' using errcode = '22023';
    end if;
    if coalesce(p_details->>'priceClassification','') not in ('free','free_to_audit','paid','freemium') then
      raise exception 'invalid_price_classification' using errcode = '22023';
    end if;

    insert into public.course_providers (name)
    values (btrim(p_provider_name))
    on conflict (name) do update set name = excluded.name
    returning id into v_provider_id;

    insert into public.courses (
      provider_id, category_id, title, slug, description, price_classification,
      course_url, source_url, created_by, verification_status, publication_status
    ) values (
      v_provider_id, p_category_id, btrim(p_title), v_slug, btrim(p_description),
      p_details->>'priceClassification', btrim(p_destination_url),
      v_submission.source_url, auth.uid(), 'unverified', 'draft'
    ) returning id into v_record_id;
  else
    if not exists (select 1 from public.opportunity_categories where id = p_category_id and is_active) then
      raise exception 'invalid_opportunity_category' using errcode = '22023';
    end if;

    v_min_age := nullif(p_details->>'minAge','')::integer;
    v_max_age := nullif(p_details->>'maxAge','')::integer;
    v_open_at := nullif(p_details->>'applicationOpenAt','')::timestamptz;
    v_deadline := nullif(p_details->>'deadlineAt','')::timestamptz;
    v_funding := coalesce(p_details->>'fundingType','unspecified');

    if (v_min_age is not null and (v_min_age < 13 or v_min_age > 100))
       or (v_max_age is not null and (v_max_age < 13 or v_max_age > 100))
       or (v_min_age is not null and v_max_age is not null and v_min_age > v_max_age)
       or (v_open_at is not null and v_deadline is not null and v_open_at > v_deadline)
       or v_funding not in ('fully_funded','partially_funded','stipend','unfunded','unspecified')
       or length(coalesce(p_details->>'academicRequirements','')) > 1500
       or length(coalesce(p_details->>'fundingDetails','')) > 1500 then
      raise exception 'invalid_opportunity_details' using errcode = '22023';
    end if;

    select coalesce(array_agg(value), '{}'::text[]) into v_education
    from jsonb_array_elements_text(coalesce(p_details->'educationLevels','[]'::jsonb)) as item(value);
    if exists (
      select 1 from unnest(v_education) level
      where level not in ('secondary','undergraduate','graduate','postgraduate','other')
    ) then
      raise exception 'invalid_education_level' using errcode = '22023';
    end if;

    insert into public.opportunities (
      category_id, title, slug, organization, description, eligible_countries,
      eligible_nationalities, education_levels, min_age, max_age,
      academic_requirements, funding_type, funding_details, application_open_at,
      deadline_at, required_documents, application_url, source_url, created_by,
      verification_status, opportunity_status, publication_status
    ) values (
      p_category_id, btrim(p_title), v_slug, btrim(p_provider_name), btrim(p_description),
      coalesce(array(select jsonb_array_elements_text(coalesce(p_details->'eligibleCountries','[]'::jsonb))), '{}'::text[]),
      coalesce(array(select jsonb_array_elements_text(coalesce(p_details->'eligibleNationalities','[]'::jsonb))), '{}'::text[]),
      v_education, v_min_age, v_max_age,
      nullif(btrim(p_details->>'academicRequirements'),''), v_funding,
      nullif(btrim(p_details->>'fundingDetails'),''), v_open_at, v_deadline,
      coalesce(array(select jsonb_array_elements_text(coalesce(p_details->'requiredDocuments','[]'::jsonb))), '{}'::text[]),
      btrim(p_destination_url), v_submission.source_url, auth.uid(),
      'unverified', 'unverified', 'draft'
    ) returning id into v_record_id;
  end if;

  update public.content_submissions
  set catalog_record_id = v_record_id,
      catalog_record_type = p_catalog_type
  where id = v_submission.id;

  return v_record_id;
end;
$$;

revoke all on function public.create_catalog_draft_from_submission(uuid,text,uuid,text,text,text,text,jsonb) from public;
revoke all on function public.create_catalog_draft_from_submission(uuid,text,uuid,text,text,text,text,jsonb) from anon;
grant execute on function public.create_catalog_draft_from_submission(uuid,text,uuid,text,text,text,text,jsonb) to authenticated;
