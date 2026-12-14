import Link from "next/link";

const categories = [
  ["01", "Artificial Intelligence", "Machine learning, data science and intelligent systems"],
  ["02", "Computer Science", "Programming, algorithms and software engineering"],
  ["03", "Mathematics & Physics", "Build strong foundations and explore big ideas"],
  ["04", "Engineering", "Robotics, electronics and emerging technologies"],
  ["05", "Business & Finance", "Entrepreneurship, economics and financial literacy"],
  ["06", "Research", "Scientific methods, discovery and academic writing"],
];

const steps = [
  ["01", "Discover", "Find credible courses, scholarships and opportunities."],
  ["02", "Prepare", "Build your skills and organize your applications."],
  ["03", "Achieve", "Move forward with clarity, confidence and purpose."],
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-white text-[#101827]">
      <header className="relative z-10 border-b border-slate-100 bg-white/90">
        <nav className="container-shell flex h-[78px] items-center justify-between" aria-label="Main navigation">
          <Link href="/" className="flex items-center gap-3" aria-label="ASPIRE home">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#101B35] text-sm font-black tracking-tight text-white">A.</span>
            <span>
              <span className="block text-[17px] font-extrabold tracking-[0.18em] text-[#101B35]">ASPIRE</span>
              <span className="block text-[9px] font-semibold tracking-[0.2em] text-slate-500">LEARN. DISCOVER. ACHIEVE.</span>
            </span>
          </Link>
          <div className="hidden items-center gap-8 text-[13px] font-semibold text-slate-600 md:flex">
            <a className="transition hover:text-[#3867F5]" href="#courses">Explore courses</a>
            <Link className="transition hover:text-[#3867F5]" href="/subjects">Learning paths</Link>
            <a className="transition hover:text-[#3867F5]" href="#opportunities">Opportunities</a>
            <a className="transition hover:text-[#3867F5]" href="#about">About</a>
            <Link className="transition hover:text-[#3867F5]" href="/submit">Contribute</Link>
          </div>
          <a href="#explore" className="rounded-full bg-[#3867F5] px-5 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:bg-[#2855df]">
            Start exploring <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>

      <section id="explore" className="relative">
        <div className="pointer-events-none absolute -right-36 -top-32 h-[520px] w-[520px] rounded-full bg-[#EAF0FF] blur-3xl" />
        <div className="container-shell relative grid min-h-[610px] items-center gap-12 py-20 lg:grid-cols-[1.15fr_.85fr]">
          <div className="max-w-[690px]">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-[11px] font-bold tracking-wide text-[#3867F5] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#16A68A]" />
              BUILT TO OPEN DOORS FOR STUDENTS
            </div>
            <h1 className="font-display text-[clamp(3.6rem,7vw,6.2rem)] leading-[.99] tracking-[-.055em] text-[#101B35]">
              Discover.<br />Learn. <span className="italic text-[#3867F5]">Aspire.</span>
            </h1>
            <p className="mt-8 max-w-[540px] text-lg leading-8 text-slate-600">
              Everything you need to move closer to your ambitions. Explore free courses, discover scholarships and find opportunities from around the world.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/courses" className="rounded-full bg-[#101B35] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#20345f]">Explore learning <span aria-hidden="true">→</span></Link>
              <Link href="/opportunities" className="rounded-full border border-slate-200 bg-white px-7 py-4 text-sm font-bold text-[#101B35] transition hover:border-blue-300 hover:bg-blue-50">Find opportunities</Link>
            </div>
            <p className="mt-8 text-xs font-medium text-slate-400">Created by St. John AI Club · Prioritizing Ethiopian students</p>
          </div>

          <div className="relative mx-auto w-full max-w-[440px]">
            <div className="absolute -left-8 top-12 h-32 w-32 rounded-full border border-blue-100" />
            <div className="relative rounded-[2rem] bg-[#101B35] p-7 text-white shadow-2xl shadow-[#101B35]/20">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-[.2em] text-blue-200">YOUR NEXT CHAPTER</span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] text-blue-100">01 / 03</span>
              </div>
              <div className="mt-12">
                <p className="font-display text-4xl leading-tight">Potential is<br /><span className="italic text-[#8EA8FF]">everywhere.</span></p>
                <p className="mt-5 max-w-[270px] text-sm leading-6 text-slate-300">The right knowledge and opportunity can change the direction of a future.</p>
              </div>
              <div className="mt-12 space-y-3">
                {["Learn something extraordinary", "Find an opportunity that fits", "Take your next step"].map((item, index) => (
                  <div key={item} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[.06] p-3">
                    <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#3867F5] text-[10px] font-bold">{index + 1}</span>
                    <span className="text-xs font-medium text-slate-200">{item}</span>
                    <span className="ml-auto text-[#16A68A]">↗</span>
                  </div>
                ))}
              </div>
              <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5 text-[10px] tracking-widest text-slate-400">
                <span>ASPIRE PLATFORM</span><span>LEARN · GROW · LEAD</span>
              </div>
            </div>
            <div className="absolute -bottom-6 -right-5 rounded-2xl border border-slate-100 bg-white px-5 py-4 shadow-xl">
              <p className="text-[10px] font-bold tracking-widest text-slate-400">MADE FOR</p>
              <p className="mt-1 text-sm font-extrabold text-[#101B35]">Ambitious learners</p>
            </div>
          </div>
        </div>
      </section>

      <section id="courses" className="bg-[#F7F9FF] py-24">
        <div className="container-shell">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Explore knowledge</p>
              <h2 className="mt-4 font-display text-4xl tracking-tight text-[#101B35] md:text-5xl">A world of learning,<br />within reach.</h2>
            </div>
            <p className="max-w-[370px] text-sm leading-7 text-slate-500">Find high-quality learning resources across the subjects shaping tomorrow. Start with a field that inspires you.</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map(([number, title, description]) => (
              <article key={number} className="group rounded-2xl border border-slate-200/80 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-soft">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-widest text-[#3867F5]">{number}</span>
                  <span className="text-xl text-slate-300 transition group-hover:translate-x-1 group-hover:text-[#3867F5]">↗</span>
                </div>
                <h3 className="mt-8 text-lg font-bold text-[#101B35]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 text-center"><Link href="/subjects" className="inline-flex rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-[#101B35] transition hover:border-blue-300 hover:bg-blue-50">Explore guided subject paths →</Link></div>
        </div>
      </section>

      <section id="opportunities" className="py-24">
        <div className="container-shell grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Beyond the classroom</p>
            <h2 className="mt-4 font-display text-4xl leading-tight tracking-tight text-[#101B35] md:text-5xl">Your next opportunity<br />could be one search away.</h2>
            <p className="mt-6 max-w-lg text-sm leading-7 text-slate-500">Explore scholarships, research programs, internships, competitions and more. Find opportunities that match your goals and circumstances.</p>
            <Link href="/opportunities" className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#3867F5] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#2855df]">Discover what is possible <span>→</span></Link>
          </div>
          <div className="rounded-[2rem] border border-slate-100 bg-[#F7F9FF] p-7 md:p-10">
            <p className="text-xs font-bold tracking-[.18em] text-slate-400">OPPORTUNITY, MADE CLEAR</p>
            <div className="mt-7 space-y-4">
              {[
                ["Scholarships", "Funding for your education", "01"],
                ["Research programs", "Learn by contributing to discovery", "02"],
                ["Competitions", "Put your ideas into action", "03"],
                ["Internships & fellowships", "Build experience beyond school", "04"],
              ].map(([title, detail, n]) => (
                <div key={n} className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#EAF0FF] text-xs font-extrabold text-[#3867F5]">{n}</span>
                  <div><h3 className="text-sm font-bold text-[#101B35]">{title}</h3><p className="mt-1 text-xs text-slate-500">{detail}</p></div>
                  <span className="ml-auto text-slate-300">↗</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="bg-[#101B35] py-24 text-white">
        <div className="container-shell">
          <p className="text-xs font-bold tracking-[.2em] text-[#8EA8FF]">THE ASPIRE APPROACH</p>
          <h2 className="mt-5 max-w-2xl font-display text-4xl leading-tight md:text-5xl">Knowledge should open doors, not depend on where you start.</h2>
          <div className="mt-14 grid gap-9 md:grid-cols-3">
            {steps.map(([number, title, description]) => (
              <div key={number} className="border-t border-white/20 pt-5">
                <span className="text-xs font-bold tracking-widest text-[#8EA8FF]">{number}</span>
                <h3 className="mt-5 font-display text-3xl">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-300">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-white py-10">
        <div className="container-shell flex flex-col justify-between gap-5 text-xs text-slate-500 md:flex-row md:items-center">
          <div><span className="font-extrabold tracking-[.2em] text-[#101B35]">ASPIRE</span><p className="mt-2">Learn. Discover. Achieve.</p></div>
          <p>Created by St. John AI Club · Built for learners everywhere.</p>
          <p>© {new Date().getFullYear()} ASPIRE. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
