import Link from "next/link";

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-[#f5f7fc]">
      <header className="border-b border-slate-200 bg-white">
        <nav className="container-shell flex h-20 items-center justify-between">
          <Link href="/" className="text-lg font-black tracking-[.18em] text-[#101B35]">ASPIRE</Link>
          <Link href="/dashboard" className="text-sm font-semibold text-[#3867F5] hover:underline">Student dashboard</Link>
        </nav>
      </header>
      <section className="container-shell py-14">
        <p className="eyebrow">CONTENT OPERATIONS</p>
        <h1 className="mt-3 font-display text-4xl text-[#101B35]">Administration</h1>
        <p className="mt-3 max-w-2xl text-slate-600">This workspace is restricted on the server to accounts with an editor or administrator role. Content review and publishing tools will be added after the database is provisioned and tested.</p>
        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {[
            ["Courses", "Review and manage course listings."],
            ["Opportunities", "Verify eligibility, sources and deadlines."],
            ["Submissions", "Review suggestions submitted by students."],
          ].map(([title, description]) => (
            <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-bold text-[#101B35]">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
              <span className="mt-5 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">Not yet connected</span>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
