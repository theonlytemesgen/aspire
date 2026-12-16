-- ASPIRE production hardening: ownership integrity and restrictive insert rules.
-- The composite foreign keys ensure child rows cannot point at another user's application.
-- Restrictive policies add server-enforced catalogue eligibility to Data API writes.

REVOKE ALL ON FUNCTION public.current_user_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_user_id() TO anon, authenticated;
REVOKE ALL ON FUNCTION public.has_role(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(text) TO authenticated;
REVOKE ALL ON FUNCTION public.is_staff() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_staff() TO authenticated;

ALTER TABLE public.applications
  ADD CONSTRAINT applications_id_user_id_unique UNIQUE (id, user_id);

ALTER TABLE public.application_checklists
  ADD CONSTRAINT application_checklists_application_owner_fkey
  FOREIGN KEY (application_id, user_id)
  REFERENCES public.applications (id, user_id)
  ON DELETE CASCADE;

ALTER TABLE public.reminders
  ADD CONSTRAINT reminders_application_owner_fkey
  FOREIGN KEY (application_id, user_id)
  REFERENCES public.applications (id, user_id)
  ON DELETE CASCADE;

CREATE POLICY applications_insert_open_listing
  ON public.applications
  AS RESTRICTIVE
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.opportunities o
      WHERE o.id = opportunity_id
        AND o.publication_status = 'published'
        AND o.verification_status = 'verified'
        AND o.opportunity_status = 'open'
    )
  );

CREATE POLICY saved_courses_insert_published
  ON public.saved_courses
  AS RESTRICTIVE
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = course_id
        AND c.publication_status = 'published'
        AND c.verification_status = 'verified'
    )
  );

CREATE POLICY saved_opportunities_insert_open
  ON public.saved_opportunities
  AS RESTRICTIVE
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.opportunities o
      WHERE o.id = opportunity_id
        AND o.publication_status = 'published'
        AND o.verification_status = 'verified'
        AND o.opportunity_status = 'open'
    )
  );
