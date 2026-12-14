-- Topic taxonomy for ASPIRE's learning library.
-- Run after the core schema and the learning-library seed migration.
alter table public.courses add column if not exists topic text;

update public.courses
set topic = case
  when slug like 'topic-physics-1d-%' or slug like '%classical-mechanics%' or slug like '%college-physics%' or slug like '%university-physics-volume-1%' or slug='khan-academy-physics' then 'Kinematics & motion'
  when slug='topic-physics-forces' then 'Dynamics & Newton’s laws'
  when slug='topic-physics-work-energy' then 'Work, energy & power'
  when slug='topic-physics-momentum' then 'Momentum & collisions'
  when slug like 'topic-physics-waves%' or slug like '%university-physics-volume-2%' then 'Waves & sound'
  when slug like 'topic-physics-electricity%' or slug='phet-physics-simulations' then 'Electricity & circuits'
  when slug='topic-physics-optics' then 'Optics & light'
  when slug like '%university-physics-volume-3%' or slug='openstax-astronomy-2e' then 'Modern physics & astronomy'
  when slug like '%chemistry%' and (slug like '%atoms%' or slug like '%periodic%' or slug like '%bond%') then 'Atomic structure, periodic table & bonding'
  when slug like '%chemistry%' then 'Chemical reactions & stoichiometry'
  when slug like '%biology%' and (slug like '%anatomy%' or slug like '%human-body%') then 'Human anatomy & physiology'
  when slug like '%biology%' and (slug like '%genetics%' or slug like '%evolution%') then 'Genetics & evolution'
  when slug like '%biology%' or slug like '%cell%' then 'Cell biology & biomolecules'
  when slug like '%microbiology%' then 'Microbiology'
  when slug like '%calculus%' or slug like '%differential-equations%' then 'Calculus & differential equations'
  when slug like '%linear-algebra%' then 'Linear algebra & vectors'
  when slug like '%statistics%' or slug like '%probability%' then 'Statistics & probability'
  when slug like '%trigonometry%' or slug like '%algebra%' then 'Algebra & trigonometry'
  when slug like '%math-for-cs%' then 'Discrete mathematics & logic'
  when slug like '%ai%' or slug like '%machine-learning%' or slug like '%deep-learning%' then 'AI, machine learning & deep learning'
  when slug like '%pandas%' or slug like '%data-analysis%' then 'Data science & data analysis'
  when slug like '%algorithm%' then 'Algorithms & data structures'
  when slug like '%python%' then 'Programming & Python'
  when slug like '%web%' or slug like '%responsive%' then 'Web development'
  when slug like '%sql%' or slug like '%database%' then 'Databases & SQL'
  when slug like '%cybersecurity%' then 'Cybersecurity'
  when slug like '%business%' then 'Business foundations & management'
  when slug like '%marketing%' or slug like '%entrepreneurship%' then 'Entrepreneurship & marketing'
  when slug like '%economics%' then 'Economics & markets'
  when slug like '%listening%' or slug like '%speaking%' then 'English listening & speaking'
  when slug like '%grammar%' then 'English grammar & vocabulary'
  when slug like '%writing%' or slug like '%research%' then 'Academic reading, writing & research'
  when slug like '%psychology%' then 'Psychology'
  when slug like '%history%' then 'History & social sciences'
  when slug like '%nasa%' then 'Space & environmental science'
  when slug like '%study-skills%' then 'Study skills & academic success'
  else coalesce(topic, 'General learning resources')
end
where topic is null;