-- Starter classification labels for the catalog editor. These are taxonomy values, not listings.
insert into public.course_categories (name, slug, sort_order) values
  ('Artificial Intelligence & Computing','artificial-intelligence-computing',1),
  ('Science & Engineering','science-engineering',2),
  ('Business & Entrepreneurship','business-entrepreneurship',3),
  ('Languages & Communication','languages-communication',4),
  ('Other Courses','other-courses',99)
on conflict (slug) do nothing;

insert into public.opportunity_categories (name, slug, sort_order) values
  ('Scholarships','scholarships',1),
  ('Competitions & Challenges','competitions-challenges',2),
  ('Research & Fellowships','research-fellowships',3),
  ('Internships & Work Experience','internships-work-experience',4),
  ('Conferences & Events','conferences-events',5),
  ('Grants & Funding','grants-funding',6),
  ('Other Opportunities','other-opportunities',99)
on conflict (slug) do nothing;
