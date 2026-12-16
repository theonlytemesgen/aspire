-- Seed a first batch of current, source-checked opportunities for Ethiopian secondary students.
-- Re-check official pages before each deadline; published status reflects the source check on 2026-12-16.

insert into public.opportunities
(category_id,title,slug,organization,description,eligible_countries,eligible_nationalities,education_levels,min_age,max_age,academic_requirements,funding_type,funding_details,application_open_at,deadline_at,deadline_timezone,required_documents,application_url,source_url,verified_at,verification_status,opportunity_status,publication_status)
values
('148d0cca-a3b4-49bb-a786-8e9825dad7dd','The Earth Prize 2027','earth-prize-2027','The Earth Foundation','A global environmental sustainability competition for secondary-school students. Enter individually or in a team of up to five and develop a practical idea addressing an environmental challenge. Registration closes 10 January 2027; registered participants then submit their project idea by 31 January 2027. Students under 18 need parent or guardian details for consent.','{Worldwide}','{}','{secondary}',13,19,'Currently enrolled in secondary education or an eligible school/educational programme.','unspecified','$100,000+ in total prizes; seven regional winners receive $10,000 each.','2026-01-11 00:00:00+01','2027-01-10 23:59:00+01','CET','{"Student registration details","Date of birth","School information","Parent or guardian email if under 18","Student-led environmental project idea"}','https://www.theearthprize.org/onboarding','https://www.theearthprize.org/competition',now(),'verified','open','published'),
('148d0cca-a3b4-49bb-a786-8e9825dad7dd','Diamond Challenge 2027','diamond-challenge-2027','Horn Entrepreneurship, University of Delaware','An international high-school entrepreneurship competition. Teams develop an original business or social-innovation concept. Teams must have 2–4 high-school students aged 14–18 and one adult advisor aged 21 or older. A virtual/pre-recorded pitch route is available, so teams can compete without travelling for the pitching round.','{Worldwide}','{}','{secondary}',14,18,'Team of 2–4 high-school students; one adult advisor aged 21+; written concept narrative (3–5 pages) and a 60-second introductory video.','unspecified','$100,000 prize pool. Check the official rules for any costs associated with attending the in-person final summit.','2026-09-16 00:00:00-04','2027-01-14 17:00:00-05','EST','{"Team member details","Adult advisor details","3–5 page concept narrative (PDF)","60-second introductory video URL"}','https://diamondchallenge.org/competition/','https://diamondchallenge.org/competition/',now(),'verified','open','published'),
('148d0cca-a3b4-49bb-a786-8e9825dad7dd','Blue Ocean Student Entrepreneur Competition 2027','blue-ocean-student-entrepreneur-competition-2027','Blue Ocean Student Entrepreneurs Corporation','A free-to-enter virtual pitch competition open to high-school students worldwide. Students may enter individually or in teams of up to five. Register to access the Blue Ocean Mini-Course, then submit an original 3–5 minute pitch video by 21 February 2027.','{Worldwide}','{}','{secondary}',null,null,'Open to high-school students worldwide; individual entry or teams of up to five. Complete the official mini-course before submitting.','unspecified','Free to enter. Cash prizes are available for top pitches and regional winners; certificates are offered to students who submit.','2026-12-16 00:00:00+03','2027-02-21 23:59:00+03','EAT (local time)','{"Student registration","Completion of Blue Ocean Mini-Course","Original 3–5 minute pitch video","Submission form"}','https://blueoceancompetition.org/register/','https://blueoceancompetition.org/compete/',now(),'verified','open','published'),
('148d0cca-a3b4-49bb-a786-8e9825dad7dd','CERN Beamline for Schools 2027','cern-beamline-for-schools-2027','CERN, DESY and ELSA','A global physics competition in which secondary-school students propose an experiment using a particle-physics beamline. Students aged 16–19 who attend secondary/high school (or are in the gap year immediately after it) can take part. Winning teams are invited to carry out their experiments at CERN, DESY or ELSA. Proposals must be submitted in English.','{Worldwide}','{}','{secondary}',16,19,'Students must be 16–19 and attending secondary/high school or in the gap year immediately after secondary school. Review the current team and proposal rules before entering.','unspecified','Selected teams are invited to conduct their experiments at CERN, DESY or ELSA; travel and participation arrangements are subject to the official competition rules.','2026-12-01 00:00:00+01','2027-03-12 23:59:00+01','CET (Geneva time)','{"Experiment proposal (PDF)","Required consent documents","Team registration"}','https://beamlineforschools.cern/how-to-take-part/','https://beamlineforschools.cern/terms-and-conditions/',now(),'verified','open','published')
on conflict (slug) do update set
 title=excluded.title, organization=excluded.organization, description=excluded.description,
 eligible_countries=excluded.eligible_countries, eligible_nationalities=excluded.eligible_nationalities,
 education_levels=excluded.education_levels, min_age=excluded.min_age, max_age=excluded.max_age,
 academic_requirements=excluded.academic_requirements, funding_type=excluded.funding_type,
 funding_details=excluded.funding_details, application_open_at=excluded.application_open_at,
 deadline_at=excluded.deadline_at, deadline_timezone=excluded.deadline_timezone,
 required_documents=excluded.required_documents, application_url=excluded.application_url,
 source_url=excluded.source_url, verified_at=now(), verification_status='verified',
 opportunity_status='open', publication_status='published', updated_at=now();

insert into public.eligibility_criteria (opportunity_id,criterion_key,operator,expected_value,is_mandatory,explanation)
select o.id, c.criterion_key, c.operator, c.expected_value::jsonb, true, c.explanation
from public.opportunities o
cross join (values
 ('earth-prize-2027','age_years','gte','13','Minimum age is 13.'),
 ('earth-prize-2027','age_years','lte','19','Maximum age is 19.'),
 ('earth-prize-2027','education_level','equals','"secondary"','Must be in secondary education.'),
 ('diamond-challenge-2027','age_years','gte','14','Minimum age is 14 at submission deadline.'),
 ('diamond-challenge-2027','age_years','lte','18','Maximum age is 18 at submission deadline.'),
 ('diamond-challenge-2027','education_level','equals','"secondary"','Must be a high-school student.'),
 ('blue-ocean-student-entrepreneur-competition-2027','education_level','equals','"secondary"','Open to high-school students.'),
 ('cern-beamline-for-schools-2027','age_years','gte','16','Minimum age is 16.'),
 ('cern-beamline-for-schools-2027','age_years','lte','19','Maximum age is 19.'),
 ('cern-beamline-for-schools-2027','education_level','equals','"secondary"','Must be attending secondary/high school or in the immediate gap year.')
) as c(slug,criterion_key,operator,expected_value,explanation)
where o.slug=c.slug
on conflict (opportunity_id,criterion_key,operator) do update set
 expected_value=excluded.expected_value,is_mandatory=true,explanation=excluded.explanation;
