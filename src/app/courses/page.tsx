import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { saveCourse } from "./actions";

type PageProps = { searchParams: Promise<{ q?: string; topic?: string; saved?: string; save?: string }> };

const formatLabels: Record<string, string> = {
  self_paced: "Self-paced course",
  instructor_led: "Instructor-led",
  video: "Video lessons",
  text: "Open textbook",
  mixed: "Videos + practice",
  interactive: "Interactive simulations",
};

export default async function CoursesPage({ searchParams }: PageProps) {
  const { q = "", topic = "", saved, save } = await searchParams;
  let courses: Array<{
    id: string; title: string; description: string; institution: string | null;
    difficulty: string; language: string; estimated_duration: string | null;
    certificate_availability: string; course_url: string; source_url: string;
    course_format: string; license_name: string | null; access_notes: string | null; topic: string | null;
  }> = [];
  let topics: string[] = [];
  let available = true;

  try {
    const supabase = await createClient();
    const topicResult = await supabase.from("courses").select("topic")
      .eq("publication_status", "published").eq("verification_status", "verified")
      .not("topic", "is", null).order("topic").limit(300);
    if (topicResult.error) available = false;
    else topics = [...new Set((topicResult.data ?? []).map((row) => row.topic).filter((value): value is string => Boolean(value)))];

    let query = supabase.from("courses")
      .select("id,title,description,institution,difficulty,language,estimated_duration,certificate_availability,course_url,source_url,course_format,license_name,access_notes,topic")
      .eq("publication_status", "published")
      .eq("verification_status", "verified")
      .order("title")
      .limit(200);
    if (q.trim()) {
      const term = q.trim().replace(/[%_,()]/g, " ");
      query = query.or("title.ilike.%" + term + "%,topic.ilike.%" + term + "%");
    }
    if (topic) query = query.eq("topic", topic);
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
          <div className="flex items-center gap-5">
            <Link href="/subjects" className="text-sm font-semibold text-[#3867F5] hover:underline">Guided subjects</Link>
            <Link href="/opportunities" className="text-sm font-semibold text-slate-600 hover:text-[#3867F5]">Opportunities →</Link>
          </div>
        </nav>
      </header>
      <section className="container-shell py-14">
        <p className="eyebrow">LEARNING LIBRARY</p>
        <h1 className="mt-3 font-display text-4xl text-[#101B35] sm:text-5xl">Learn from trusted resources.</h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-600">Explore free university courses, video lessons, open textbooks, coding curricula and interactive simulations. Every listing links to its original provider.</p>
        <p className="mt-3 max-w-2xl text-xs leading-5 text-slate-500">Free access does not always mean an open license. ASPIRE displays the provider&apos;s stated license or terms where available; check the original source before reusing or redistributing materials.</p>
        <div className="mt-7 rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:flex sm:items-center sm:justify-between">
          <div><p className="font-bold text-[#101B35]">Prefer a structured route?</p><p className="mt-1 text-sm text-slate-600">Choose a subject and follow a curated beginner-to-advanced sequence.</p></div>
          <Link href="/subjects" className="mt-4 inline-flex text-sm font-bold text-[#3867F5] hover:underline sm:mt-0">Explore learning paths →</Link>
        </div>
        <form className="mt-8 grid max-w-3xl gap-3 sm:grid-cols-[1fr_1fr_auto]" action="/courses">
          <input name="q" defaultValue={q} placeholder="Search courses, topics..." className="min-w-0 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm outline-none focus:border-[#3867F5] focus:ring-4 focus:ring-blue-100" />
          <select name="topic" defaultValue={topic} className="min-w-0 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm text-slate-700 outline-none focus:border-[#3867F5]">
            <option value="">All topics</option>
            {topics.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <button className="rounded-full bg-[#101B35] px-6 py-3 text-sm font-bold text-white" type="submit">Search</button>
        </form>
        {saved && <p role="status" className="mt-6 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Resource saved to your dashboard.</p>}
        {save === "error" && <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">The resource could not be saved. Please sign in and try again.</p>}
        {!available ? (
          <div className="mt-10 rounded-2xl border border-amber-200 bg-amber-50 p-7 text-sm leading-6 text-amber-900">The learning library is temporarily unavailable. Please try again later.</div>
        ) : courses.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-8">
            <h2 className="font-bold text-[#101B35]">No matching resources</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Try a different search. New resources are reviewed before they are published.</p>
            <Link href="/subjects" className="mt-4 inline-flex text-sm font-bold text-[#3867F5] hover:underline">Explore guided subjects →</Link>
          </div>
        ) : (
          <>
            <p className="mt-8 text-sm text-slate-500">{courses.length} verified resources{topic ? " in " + topic : ""}</p>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {courses.map((course) => (
                <article key={course.id} className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap gap-2 text-[11px] font-bold uppercase tracking-wide">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-[#3867F5]">{course.difficulty.replace(/_/g, " ")}</span>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">Free access</span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">{formatLabels[course.course_format] ?? "Learning resource"}</span>
                  </div>
                  {course.topic && <Link href={"/subjects"} className="mt-4 inline-flex rounded-md bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800 hover:bg-teal-100">{course.topic}</Link>}
                  <h2 className="mt-3 text-xl font-bold text-[#101B35]">{course.title}</h2>
                  {course.institution && <p className="mt-1 text-sm font-semibold text-slate-500">{course.institution}</p>}
                  <p className="mt-3 text-sm leading-6 text-slate-600">{course.description}</p>
                  <p className="mt-4 text-xs text-slate-500">{course.language} · {course.estimated_duration ?? "Duration not specified"} · Certificate: {course.certificate_availability.replace(/_/g, " ")}</p>
                  {course.access_notes && <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">{course.access_notes}</p>}
                  {course.license_name && <p className="mt-3 text-xs text-slate-500">License / terms: {course.license_name}</p>}
                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                    <a href={course.course_url} target="_blank" rel="noopener noreferrer" className="inline-flex text-sm font-bold text-[#3867F5] hover:underline">Open resource ↗</a>
                    <a href={course.source_url} target="_blank" rel="noopener noreferrer" className="inline-flex text-sm font-semibold text-slate-600 hover:underline">Provider & license ↗</a>
                    <form action={saveCourse}><input type="hidden" name="courseId" value={course.id} /><input type="hidden" name="returnTo" value={"/courses" + (q ? "?q=" + encodeURIComponent(q) : "") + (topic ? (q ? "&" : "?") + "topic=" + encodeURIComponent(topic) : "")} /><button type="submit" className="text-sm font-bold text-[#101B35] hover:underline">Save +</button></form>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
