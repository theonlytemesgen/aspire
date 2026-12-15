import Link from "next/link";

const learningAreas = [
  {
    number: "01",
    title: "Mathematics & physics",
    detail: "From algebra and calculus to mechanics, electricity and waves.",
    href: "/subjects/mathematics",
  },
  {
    number: "02",
    title: "Biology & chemistry",
    detail: "Explore living systems, matter, reactions and the science around us.",
    href: "/subjects/chemistry",
  },
  {
    number: "03",
    title: "Computing & AI",
    detail: "Learn programming, algorithms, data science and artificial intelligence.",
    href: "/subjects/computing-ai",
  },
  {
    number: "04",
    title: "Engineering & technology",
    detail: "Get started with electronics, robotics, energy and design.",
    href: "/subjects/other-sciences",
  },
  {
    number: "05",
    title: "Business & economics",
    detail: "Understand markets, money, entrepreneurship and how organisations work.",
    href: "/subjects/business-economics",
  },
  {
    number: "06",
    title: "Research & study skills",
    detail: "Find ways to investigate questions, write clearly and study with purpose.",
    href: "/subjects/research-and-study",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7f7f3] text-[#202923]">
      <header className="border-b border-[#e4e8e1] bg-[#f7f7f3]">
        <nav className="container-shell flex min-h-[76px] items-center justify-between gap-6" aria-label="Main navigation">
          <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="ASPIRE home">
            <span className="grid h-10 w-10 place-items-center bg-[#174f43] font-display text-xl text-white">A</span>
            <span>
              <span className="block text-[16px] font-bold tracking-[.13em] text-[#174f43]">ASPIRE</span>
              <span className="mt-0.5 block text-[9px] tracking-[.14em] text-[#6d786f]">LEARN. DISCOVER. ACHIEVE.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-7 text-[13px] text-[#46534a] md:flex">
            <Link className="hover:text-[#14745c]" href="/courses">Courses</Link>
            <Link className="hover:text-[#14745c]" href="/subjects">Learning paths</Link>
            <Link className="hover:text-[#14745c]" href="/opportunities">Opportunities</Link>
            <Link className="hover:text-[#14745c]" href="/submit">Contribute</Link>
          </div>

          <Link href="/login" className="border border-[#174f43] px-4 py-2.5 text-xs font-semibold text-[#174f43] transition hover:bg-[#174f43] hover:text-white">
            Sign in <span aria-hidden="true">↗</span>
          </Link>
        </nav>
        <div className="container-shell flex gap-5 overflow-x-auto border-t border-[#e4e8e1] py-3 text-xs text-[#59665d] md:hidden">
          <Link className="shrink-0" href="/courses">Courses</Link>
          <Link className="shrink-0" href="/subjects">Learning paths</Link>
          <Link className="shrink-0" href="/opportunities">Opportunities</Link>
          <Link className="shrink-0" href="/submit">Contribute</Link>
        </div>
      </header>

      <section className="border-b border-[#e4e8e1]">
        <div className="container-shell grid gap-12 py-16 md:py-24 lg:grid-cols-[1.2fr_.8fr] lg:items-end">
          <div className="max-w-[720px]">
            <p className="mb-6 text-[11px] font-semibold uppercase tracking-[.19em] text-[#28735d]">
              A learning and opportunity platform by St. John AI Club
            </p>
            <h1 className="font-display text-[clamp(3.1rem,7vw,6.4rem)] leading-[.98] tracking-[-.045em] text-[#1c2d25]">
              Find your next<br />
              <span className="text-[#28735d]">starting point.</span>
            </h1>
            <p className="mt-7 max-w-[570px] text-[16px] leading-8 text-[#59665d]">
              Good learning resources and opportunities are out there. ASPIRE brings them into one place, so students can spend less time searching and more time making progress.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/courses" className="inline-flex items-center gap-3 bg-[#174f43] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#103d33]">
                Browse free learning resources <span aria-hidden="true">→</span>
              </Link>
              <Link href="/opportunities" className="text-sm font-semibold text-[#285c4b] underline decoration-[#a9bdb1] underline-offset-4 hover:decoration-[#285c4b]">
                Explore opportunities
              </Link>
            </div>
            <p className="mt-8 text-xs text-[#78847b]">Built in Ethiopia, for curious students everywhere.</p>
          </div>

          <aside className="border-l-2 border-[#8cae9d] py-2 pl-6 lg:mb-2">
            <p className="text-[11px] font-semibold uppercase tracking-[.16em] text-[#28735d]">A simple place to begin</p>
            <h2 className="mt-4 max-w-sm font-display text-3xl leading-tight text-[#25382e]">
              You don't need to have everything figured out.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[#657168]">
              Start with a subject you enjoy, look through the resources, or see what programmes are open to students.
            </p>
            <div className="mt-6 flex flex-col gap-3 text-sm">
              <Link href="/subjects" className="flex items-center justify-between border-b border-[#dfe5dd] pb-3 font-medium text-[#285c4b] hover:text-[#174f43]">
                Choose a learning path <span>↗</span>
              </Link>
              <Link href="/opportunities" className="flex items-center justify-between border-b border-[#dfe5dd] pb-3 font-medium text-[#285c4b] hover:text-[#174f43]">
                Find scholarships and programmes <span>↗</span>
              </Link>
              <Link href="/submit" className="flex items-center justify-between border-b border-[#dfe5dd] pb-3 font-medium text-[#285c4b] hover:text-[#174f43]">
                Share a useful resource <span>↗</span>
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section id="learning" className="py-16 md:py-24">
        <div className="container-shell">
          <div className="grid gap-5 md:grid-cols-[1fr_350px] md:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[.18em] text-[#28735d]">Explore by subject</p>
              <h2 className="mt-4 max-w-2xl font-display text-4xl leading-tight tracking-[-.025em] text-[#25382e] md:text-5xl">
                Follow a question.<br />See where it takes you.
              </h2>
            </div>
            <p className="text-sm leading-7 text-[#657168]">
              Browse organised topics and find courses, videos, textbooks and other learning material from established providers.
            </p>
          </div>

          <div className="mt-11 grid border-l border-t border-[#dfe5dd] sm:grid-cols-2 lg:grid-cols-3">
            {learningAreas.map((area) => (
              <Link
                key={area.number}
                href={area.href}
                className="group min-h-[190px] border-b border-r border-[#dfe5dd] bg-transparent p-6 transition-colors hover:bg-[#eef2eb] md:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold tracking-[.12em] text-[#7c8a80]">{area.number}</span>
                  <span className="text-lg text-[#8da096] transition-transform group-hover:translate-x-1 group-hover:text-[#28735d]">↗</span>
                </div>
                <h3 className="mt-8 font-display text-[23px] text-[#263a30]">{area.title}</h3>
                <p className="mt-2 max-w-[290px] text-[13px] leading-6 text-[#68756c]">{area.detail}</p>
              </Link>
            ))}
          </div>

          <div className="mt-7">
            <Link href="/subjects" className="text-sm font-semibold text-[#285c4b] underline decoration-[#a9bdb1] underline-offset-4 hover:decoration-[#285c4b]">
              View all learning paths →
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-[#e0e6de] bg-[#edf1eb] py-16 md:py-20">
        <div className="container-shell grid gap-10 md:grid-cols-[.9fr_1.1fr] md:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[.18em] text-[#28735d]">Beyond lessons</p>
            <h2 className="mt-4 font-display text-4xl leading-tight text-[#25382e] md:text-5xl">
              The next step might be an opportunity.
            </h2>
          </div>
          <div>
            <p className="max-w-xl text-sm leading-7 text-[#5f6d63]">
              Scholarships, competitions, research programmes and other opportunities can be difficult to keep track of. ASPIRE is designed to help students discover them, understand the requirements and organise what they need to do next.
            </p>
            <Link href="/opportunities" className="mt-7 inline-flex items-center gap-4 border-b border-[#78988a] pb-2 text-sm font-semibold text-[#174f43] hover:border-[#174f43]">
              Browse opportunities <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container-shell grid gap-10 md:grid-cols-3">
          <div className="md:col-span-1">
            <p className="text-[11px] font-semibold uppercase tracking-[.18em] text-[#28735d]">Why we built it</p>
            <h2 className="mt-4 font-display text-4xl leading-tight text-[#25382e]">Useful information should be easier to reach.</h2>
          </div>
          <div className="space-y-5 text-sm leading-7 text-[#657168] md:col-span-2">
            <p>
              ASPIRE is a project by St. John AI Club. We started with a straightforward idea: students should be able to find good learning material and relevant opportunities without having to search dozens of different websites.
            </p>
            <p>
              The platform brings together links to external learning resources and a place to keep track of opportunities and applications. The resources remain with their original providers; ASPIRE helps you find and organise them.
            </p>
            <p>
              If you know a course, programme or scholarship that should be listed, you can send it to the team for review.
            </p>
            <Link href="/submit" className="inline-flex items-center gap-3 font-semibold text-[#285c4b] underline decoration-[#a9bdb1] underline-offset-4 hover:decoration-[#285c4b]">
              Suggest a resource or opportunity <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#dfe5dd] bg-[#f1f3ee] py-9">
        <div className="container-shell flex flex-col gap-6 text-xs text-[#69766d] md:flex-row md:items-center md:justify-between">
          <div>
            <span className="font-bold tracking-[.15em] text-[#174f43]">ASPIRE</span>
            <p className="mt-1">Learn. Discover. Achieve.</p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/courses" className="hover:text-[#174f43]">Courses</Link>
            <Link href="/subjects" className="hover:text-[#174f43]">Learning paths</Link>
            <Link href="/opportunities" className="hover:text-[#174f43]">Opportunities</Link>
            <Link href="/submit" className="hover:text-[#174f43]">Contribute</Link>
          </div>
          <p>Created by St. John AI Club · © {new Date().getFullYear()} ASPIRE</p>
        </div>
      </footer>
    </main>
  );
}
