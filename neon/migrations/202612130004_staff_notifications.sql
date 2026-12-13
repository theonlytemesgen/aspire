-- Allow editors and admins to notify a submitter after moderation.
-- Student notifications remain restricted to the owning user.
create policy staff_notifications_insert on public.notifications
  for insert to authenticated
  with check (public.is_staff());
