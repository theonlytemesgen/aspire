-- Ensure every published ASPIRE topic has at least two learning resources.
-- Idempotent seed: safe to apply more than once.
INSERT INTO public.courses
(provider_id, category_id, title, slug, description, institution, difficulty, language, estimated_duration, course_format, price_classification, certificate_availability, course_url, source_url, last_verified_at, verification_status, publication_status, license_name, access_notes, topic)
SELECT v.provider_id::uuid, v.category_id::uuid, v.title, v.slug, v.description, v.institution, v.difficulty,
       'English', 'Self-paced', v.course_format, 'free', 'not_available', v.url, v.url, now(), 'verified', 'published',
       'Provider terms; not an open license',
       'Free to access. Check the provider for account requirements and any optional paid certificates.', v.topic
FROM (VALUES
('2c68134f-36a1-4223-97e8-49edaa024058','7590dde2-d210-4f45-93c5-0c717e98bbca','Hour of Code: beginner computer activities','hour-of-code-computer-basics','Short beginner activities that introduce computing concepts through simple interactive projects.','Code.org','beginner','mixed','https://code.org/learn','Computer basics'),
('eee0d52d-0078-431a-8f3a-bd39177b2d20','5d9f6c26-9f34-479f-aa9c-bd8f7d3f6fa5','Counting, permutations and combinations','counting-permutations-combinations-khan','Build discrete-mathematics foundations through counting methods, permutations and combinations.','Khan Academy','beginner','mixed','https://www.khanacademy.org/math/statistics-probability/counting-permutations-and-combinations','Discrete mathematics & logic'),
('eee0d52d-0078-431a-8f3a-bd39177b2d20','4978615e-c203-4a2c-b74d-98270d869146','World history','world-history-khan','A structured introduction to world history, civilizations and major historical developments.','Khan Academy','beginner','mixed','https://www.khanacademy.org/humanities/world-history','History & social sciences')
) AS v(provider_id,category_id,title,slug,description,institution,difficulty,course_format,url,topic)
WHERE NOT EXISTS (SELECT 1 FROM public.courses c WHERE c.slug=v.slug);
