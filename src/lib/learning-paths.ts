export type PathStage = {
  level: "Beginner" | "Intermediate" | "Advanced";
  description: string;
  topics: string[];
};

export type SubjectPath = {
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  outcome: string;
  stages: PathStage[];
};

export const subjectPaths: SubjectPath[] = [
  {
    slug: "physics",
    title: "Physics",
    eyebrow: "Understand the rules of nature",
    description: "Build from motion and forces to energy, waves, electricity and modern physics.",
    outcome: "Use mathematical models to explain and predict physical systems.",
    stages: [
      { level: "Beginner", description: "Build the language of motion, measurement and physical models.", topics: ["Kinematics & motion"] },
      { level: "Intermediate", description: "Connect motion to forces, momentum, energy and oscillations.", topics: ["Dynamics & Newton’s laws", "Work, energy & power", "Momentum & collisions", "Waves & sound"] },
      { level: "Advanced", description: "Explore fields, light and ideas beyond classical mechanics.", topics: ["Electricity & circuits", "Optics & light", "Modern physics & astronomy"] },
    ],
  },
  {
    slug: "mathematics",
    title: "Mathematics",
    eyebrow: "Develop mathematical fluency",
    description: "Progress from algebra and geometry to vectors, probability, discrete mathematics and calculus.",
    outcome: "Choose and apply mathematical tools to solve unfamiliar problems.",
    stages: [
      { level: "Beginner", description: "Strengthen algebraic thinking, functions, trigonometry and geometry.", topics: ["Algebra & trigonometry", "Geometry & measurement", "General mathematics"] },
      { level: "Intermediate", description: "Develop tools for modeling, data and mathematical structures.", topics: ["Linear algebra & vectors", "Statistics & probability", "Discrete mathematics & logic"] },
      { level: "Advanced", description: "Study change, accumulation and systems that evolve.", topics: ["Calculus & differential equations"] },
    ],
  },
  {
    slug: "chemistry",
    title: "Chemistry",
    eyebrow: "Explore matter and its transformations",
    description: "Understand atoms, bonding and the quantitative patterns behind chemical reactions.",
    outcome: "Explain chemical behavior at the particle level and solve reaction-based problems.",
    stages: [
      { level: "Beginner", description: "Learn atomic structure, periodic patterns and chemical bonding.", topics: ["Atomic structure, periodic table & bonding"] },
      { level: "Intermediate", description: "Use equations and quantities to describe chemical change.", topics: ["Chemical reactions & stoichiometry"] },
      { level: "Advanced", description: "Extend your understanding with a broader chemistry text and simulations.", topics: ["Atomic structure, periodic table & bonding", "Chemical reactions & stoichiometry"] },
    ],
  },
  {
    slug: "biology",
    title: "Biology",
    eyebrow: "Understand living systems",
    description: "Move from cells and biomolecules to body systems, genetics, evolution and microorganisms.",
    outcome: "Connect structures and processes across levels of biological organization.",
    stages: [
      { level: "Beginner", description: "Start with cells, their structures and the molecules of life.", topics: ["Cell biology & biomolecules", "Cell biology"] },
      { level: "Intermediate", description: "Study organisms, body systems and the inheritance of traits.", topics: ["Human anatomy & physiology", "Genetics & evolution"] },
      { level: "Advanced", description: "Explore microorganisms and integrate concepts across biology.", topics: ["Microbiology"] },
    ],
  },
  {
    slug: "computing-ai",
    title: "Computing & AI",
    eyebrow: "Build with computation",
    description: "Follow a path from programming fundamentals to algorithms, data, software and artificial intelligence.",
    outcome: "Design, implement and reason about computational systems.",
    stages: [
      { level: "Beginner", description: "Learn programming fundamentals and build for the web.", topics: ["Programming & Python", "Web development"] },
      { level: "Intermediate", description: "Study problem-solving structures, data workflows and databases.", topics: ["Algorithms & data structures", "Databases & SQL", "Data science & data analysis"] },
      { level: "Advanced", description: "Explore machine learning and the principles of digital security.", topics: ["AI, machine learning & deep learning", "Cybersecurity"] },
    ],
  },
  {
    slug: "english",
    title: "English",
    eyebrow: "Communicate with clarity",
    description: "Develop grammar, vocabulary, listening, speaking and academic communication.",
    outcome: "Communicate ideas clearly and engage confidently with academic material.",
    stages: [
      { level: "Beginner", description: "Build core language knowledge and comprehension.", topics: ["English grammar & vocabulary", "English listening & speaking"] },
      { level: "Intermediate", description: "Read, write and communicate in more structured contexts.", topics: ["Academic reading, writing & research"] },
      { level: "Advanced", description: "Strengthen academic research, argument and citation practices.", topics: ["Academic reading, writing & research"] },
    ],
  },
  {
    slug: "business-economics",
    title: "Business & Economics",
    eyebrow: "Understand organizations and markets",
    description: "Explore business fundamentals, entrepreneurship, marketing and economic systems.",
    outcome: "Analyze how organizations create value and how markets allocate resources.",
    stages: [
      { level: "Beginner", description: "Learn how organizations work and how markets are structured.", topics: ["Business foundations & management", "Economics & markets"] },
      { level: "Intermediate", description: "Explore how ideas become ventures and reach customers.", topics: ["Entrepreneurship & marketing"] },
      { level: "Advanced", description: "Combine business, marketing and economic perspectives in case analysis.", topics: ["Business foundations & management", "Economics & markets", "Entrepreneurship & marketing"] },
    ],
  },
  {
    slug: "research-and-study",
    title: "Research & Study Skills",
    eyebrow: "Learn how to learn and investigate",
    description: "Build independent study habits, research literacy, academic writing and critical inquiry.",
    outcome: "Plan a study process, evaluate sources and communicate evidence-based conclusions.",
    stages: [
      { level: "Beginner", description: "Build effective routines and independent learning strategies.", topics: ["Study skills & academic success"] },
      { level: "Intermediate", description: "Learn to read critically and organize evidence.", topics: ["Academic reading, writing & research"] },
      { level: "Advanced", description: "Develop a research question, support claims and cite sources responsibly.", topics: ["Academic reading, writing & research"] },
    ],
  },
  {
    slug: "other-sciences",
    title: "Space & Other Sciences",
    eyebrow: "Explore beyond one discipline",
    description: "Discover astronomy, environmental science, psychology, history and cross-disciplinary simulations.",
    outcome: "Connect ideas across scientific and social disciplines.",
    stages: [
      { level: "Beginner", description: "Start with accessible introductions and interactive exploration.", topics: ["General science & simulations", "Space & environmental science"] },
      { level: "Intermediate", description: "Explore human behavior and societies through structured resources.", topics: ["Psychology", "History & social sciences"] },
      { level: "Advanced", description: "Use broader science and interdisciplinary resources to investigate complex questions.", topics: ["General learning resources"] },
    ],
  },
];

export function getSubject(slug: string) {
  return subjectPaths.find((subject) => subject.slug === slug);
}
