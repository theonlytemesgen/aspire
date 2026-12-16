-- Make verification and its audit record one atomic database operation.
-- The function runs with the caller's privileges and requires a staff role.

CREATE OR REPLACE FUNCTION public.verify_catalog_item(
  p_entity_type text,
  p_entity_id uuid,
  p_notes text
)
RETURNS boolean
LANGUAGE sql
SET search_path = ''
AS $function$
  WITH actor AS (
    SELECT public.current_user_id() AS actor_id
    WHERE public.is_staff()
      AND p_notes IS NOT NULL
      AND length(btrim(p_notes)) BETWEEN 8 AND 1000
  ),
  updated_courses AS (
    UPDATE public.courses AS c
    SET verification_status = 'verified',
        last_verified_at = now()
    FROM actor AS a
    WHERE p_entity_type = 'course'
      AND c.id = p_entity_id
    RETURNING
      'course'::text AS entity_type,
      c.id AS entity_id,
      c.source_url,
      a.actor_id,
      c.last_verified_at AS verified_at
  ),
  updated_opportunities AS (
    UPDATE public.opportunities AS o
    SET verification_status = 'verified',
        verified_at = now()
    FROM actor AS a
    WHERE p_entity_type = 'opportunity'
      AND o.id = p_entity_id
    RETURNING
      'opportunity'::text AS entity_type,
      o.id AS entity_id,
      o.source_url,
      a.actor_id,
      o.verified_at AS verified_at
  ),
  updated AS (
    SELECT * FROM updated_courses
    UNION ALL
    SELECT * FROM updated_opportunities
  ),
  logged AS (
    INSERT INTO public.verification_logs (
      entity_type, entity_id, source_url, verification_status,
      notes, reviewer_id, verified_at
    )
    SELECT
      entity_type, entity_id, source_url, 'verified',
      btrim(p_notes), actor_id, verified_at
    FROM updated
    RETURNING id
  )
  SELECT EXISTS (SELECT 1 FROM logged)
$function$;

REVOKE ALL ON FUNCTION public.verify_catalog_item(text, uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_catalog_item(text, uuid, text) TO authenticated;
