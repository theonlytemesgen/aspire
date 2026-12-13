import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { saveCourse } from "./actions";

type PageProps = { searchParams: Promise<{ q?: string; saved?: string; save?: string }> };

export default async function CoursesPage({ searchParams }: PageProps) {
  const { q = "", saved, save } = await searchParams;
  let courses: Array<{
    id: string; title: string; description: string; institution: string | null;
    difficulty: string; language: string; estimated_duration: string | null;
    price_classification: string; certificate_availability: string; course_url: string;
  }> = [];
  let available = true;

  try {
    const supabase = await createClient();
    let query = supabase.from("courses")
      .select("id,title,description,institution,difficulty,language,estimated_duration,price_classification,certificate_availability,course_url")
      .eq("publication_status", "published")
      .eq("verification_status", "verified")
      .order("title")
      .limit(60);
    if (q.trim()) query = query.ilike("title", "%" + q.trim().replace(/[%_]/g, "") + "%");
    const result = await query;
    if (result.error) available = false;
    else courses = result.data ?? [];
  } catch {
    available = false;
  }

  return (
    <main className="min-h-screen bg-[#f7f8fc]">
      <header className="border-b border-slate-200 bg-white">
        <nav className="container-shell flex h-20 items-center justify-between">
          <Link href="/" className="text-lg font-black tracking-[.18em] text-[#101B35]">ASPIRE</Link>
          <Link href="/opportunities" className="text-sm font-semibold text-[#3867F5] hover:underline">Explore opportunities →</Link>
        </nav>
      </header>
      <section className="container-shell py-14">
        <p className="eyebrow">LEARNING LIBRARY</p>
        <h1 className="mt-3 font-display text-4xl text-[#101B35] sm:text-5xl">Courses that move you forward.</h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-600">Explore learning resources with clear pricing, level and certificate information. Only verified and published listings appear here.</p>
        <form className="mt-8 flex max-w-xl gap-3" action="/courses">
          <input name="q" defaultValue={q} placeholder="Search course titles" className="min-w-0 flex-1 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm outline-none focus:border-[#3867F5] focus:ring-4 focus:ring-blue-100" />
          <button className="rounded-full bg-[#101B35] px-6 py-3 text-sm font-bold text-white" type="submit">Search</button>
        </form>
        {saved && <p role="status" className="mt-6 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Course saved to your dashboard.</p>}
        {save === "error" && <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">The course could not be saved. Please sign in and try again.</p>}
        {!available ? (
          <div className="mt-10 rounded-2xl border border-amber-200 bg-amber-50 p-7 text-sm leading-6 text-amber-900">
            The course catalog is not connected yet. Verified listings will appear after the ASPIRE database is provisioned.
          </div>
        ) : courses.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-8">
            <h2 className="font-bold text-[#101B35]">No verified courses yet</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">We are building the catalog carefully. ASPIRE will not display unverified course listings as recommendations.</p>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {courses.map((course) => (
              <article key={course.id} className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap gap-2 text-[11px] font-bold uppercase tracking-wide">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-[#3867F5]">{course.difficulty.replace("_", " ")}</span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">{course.price_classification.replace("_", " ")}</span>
                </div>
                <h2 className="mt-4 text-xl font-bold text-[#101B35]">{course.title}</h2>
                {course.institution && <p className="mt-1 text-sm font-semibold text-slate-500">{course.institution}</p>}
                <p className="mt-3 text-sm leading-6 text-slate-600">{course.description}</p>
                <p className="mt-4 text-xs text-slate-500">{course.language} · {course.estimated_duration ?? "Duration not specified"} · Certificate: {course.certificate_availability.replace("_", " ")}</p>
                <div className="mt-5 flex flex-wrap items-center gap-5"><a href={course.course_url} target="_blank" rel="noopener noreferrer" className="inline-flex text-sm font-bold text-[#3867F5] hover:underline">Visit course provider ↗</a><form action={saveCourse}><input type="hidden" name="courseId" value={course.id} /><input type="hidden" name="returnTo" value={q ? "/courses?q=" + encodeURIComponent(q) : "/courses"} /><button type="submit" className="text-sm font-bold text-[#101B35] hover:underline">Save course +</button></form></div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
