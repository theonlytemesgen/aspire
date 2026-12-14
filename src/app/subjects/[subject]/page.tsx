import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSubject } from "@/lib/learning-paths";
import { toggleCourseProgress } from "../actions";

type Course = {
  id: string;
  title: string;
  description: string;
  institution: string | null;
  difficulty: string;
  language: string;
  estimated_duration: string | null;
  certificate_availability: string;
  course_url: string;
  source_url: string;
  course_format: string;
  license_name: string | null;
  access_notes: string | null;
  topic: string | null;
};

type ProgressRecord = { course_id: string; is_completed: boolean };

export default async function SubjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ subject: string }>;
  searchParams: Promise<{ progress?: string }>;
}) {
  const { subject: slug } = await params;
  const queryParams = await searchParams;
  const subject = getSubject(slug);
  if (!subject) notFound();

  const topicNames = [...new Set(subject.stages.flatMap((stage) => stage.topics))];
  let courses: Course[] = [];
  let progress: ProgressRecord[] = [];
  let signedIn = false;
  let available = true;
  let progressAvailable = true;

  try {
    const supabase = await createClient();
    const [{ data, error }, { data: authData }] = await Promise.all([
      supabase.from("courses")
        .select("id,title,description,institution,difficulty,language,estimated_duration,certificate_availability,course_url,source_url,course_format,license_name,access_notes,topic")
        .eq("publication_status", "published")
        .eq("verification_status", "verified")
        .in("topic", topicNames)
        .order("title")
        .limit(100),
      supabase.auth.getUser(),
    ]);
    if (error) available = false;
    else courses = (data ?? []) as Course[];

    signedIn = Boolean(authData.user);
    if (authData.user && courses.length) {
      const { data: progressData, error: progressError } = await supabase.from("course_progress")
        .select("course_id,is_completed")
        .eq("user_id", authData.user.id)
        .in("course_id", courses.map((course) => course.id));
      if (progressError) progressAvailable = false;
      else progress = (progressData ?? []) as ProgressRecord[];
    }
  } catch {
    available = false;
  }

  const completedIds = new Set(progress.filter((item) => item.is_completed).map((item) => item.course_id));
  const completedCount = completedIds.size;
  const progressPercent = courses.length ? Math.round((completedCount / courses.length) * 100) : 0;
  const used = new Set<string>();
  const stageCourses = subject.stages.map((stage) => {
    const items = courses.filter((course) => course.topic && stage.topics.includes(course.topic) && !used.has(course.id));
    items.forEach((course) => used.add(course.id));
    const completed = items.filter((course) => completedIds.has(course.id)).length;
    return { stage, items, completed };
  });

  return (
    <main className="min-h-screen bg-[#f7f8fc]">
      <header className="border-b border-slate-200 bg-white">
        <nav className="container-shell flex h-20 items-center justify-between">
          <Link href="/" className="text-lg font-black tracking-[.18em] text-[#101B35]">ASPIRE</Link>
          <div className="flex items-center gap-5">
            <Link href="/subjects" className="text-sm font-semibold text-slate-600 hover:text-[#3867F5]">All subjects</Link>
            <Link href="/courses" className="text-sm font-semibold text-[#3867F5] hover:underline">Resource library →</Link>
          </div>
        </nav>
      </header>
      <section className="container-shell pb-8 pt-12">
        <Link href="/subjects" className="text-sm font-semibold text-[#3867F5] hover:underline">← All subjects</Link>
        <p className="eyebrow mt-8">{subject.eyebrow}</p>
        <h1 className="mt-3 font-display text-4xl text-[#101B35] sm:text-5xl">{subject.title}</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">{subject.description}</p>
        <div className="mt-7 rounded-2xl border border-teal-100 bg-teal-50 p-5">
          <p className="text-[10px] font-bold uppercase tracking-[.16em] text-teal-800">Where this path takes you</p>
          <p className="mt-2 text-sm leading-6 text-teal-950">{subject.outcome}</p>
        </div>
        <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.16em] text-slate-500">Your learning progress</p>
              <p className="mt-1 text-lg font-bold text-[#101B35]">{signedIn ? completedCount + " of " + courses.length + " resources completed" : "Track your progress as you learn"}</p>
            </div>
            <span className="text-2xl font-bold text-teal-700">{signedIn ? progressPercent + "%" : "—"}</span>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-teal-600 transition-all" style={{ width: (signedIn ? progressPercent : 0) + "%" }} />
          </div>
          {!signedIn && <p className="mt-3 text-xs leading-5 text-slate-500">Sign in to save completed resources and continue from another device.</p>}
          {signedIn && !progressAvailable && <p role="status" className="mt-3 text-xs text-amber-700">Progress could not be loaded right now.</p>}
        </div>
        {queryParams.progress === "error" && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">We couldn&apos;t save that progress update. Please try again.</p>}
        <div className="mt-8 flex flex-wrap gap-2">
          {subject.stages.map((stage, index) => <a key={stage.level} href={"#stage-" + index} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-blue-300">{stage.level}</a>)}
          <span className="ml-auto self-center text-xs text-slate-500">{topicNames.length} topics · {courses.length} resources</span>
        </div>
      </section>
      <section className="container-shell pb-16">
        {!available && <div role="status" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Resources are temporarily unavailable. You can still use the topic sequence as a study guide.</div>}
        <div className="space-y-7">
          {stageCourses.map(({ stage, items, completed }, index) => (
            <section id={"stage-" + index} key={stage.level} className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#101B35] text-xs font-bold text-white">0{index + 1}</span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#3867F5]">{stage.level} stage</p>
                  <h2 className="mt-1 text-2xl font-bold text-[#101B35]">{stage.level} learning path</h2>
                </div>
                <span className="ml-auto text-xs font-semibold text-slate-500">{completed}/{items.length} completed</span>
              </div>
              <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-600">{stage.description}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {stage.topics.map((topic) => <span key={topic} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">{topic}</span>)}
              </div>
              {items.length > 0 ? (
                <div className="mt-7 grid gap-4 lg:grid-cols-2">
                  {items.map((course) => {
                    const isCompleted = completedIds.has(course.id);
                    return (
                      <article key={course.id} className={"rounded-xl border p-5 " + (isCompleted ? "border-teal-200 bg-teal-50/40" : "border-slate-200")}>
                        <div className="flex flex-wrap gap-2 text-[10px] font-bold uppercase tracking-wide">
                          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[#3867F5]">{course.difficulty.replace(/_/g, " ")}</span>
                          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">Free access</span>
                          {isCompleted && <span className="rounded-full bg-teal-100 px-2.5 py-1 text-teal-800">Completed ✓</span>}
                        </div>
                        <h3 className="mt-3 text-lg font-bold text-[#101B35]">{course.title}</h3>
                        {course.institution && <p className="mt-1 text-xs font-semibold text-slate-500">{course.institution}</p>}
                        <p className="mt-3 text-sm leading-6 text-slate-600">{course.description}</p>
                        <p className="mt-3 text-xs text-slate-500">{course.language} · {course.estimated_duration ?? "Duration not specified"} · Certificate: {course.certificate_availability.replace(/_/g, " ")}</p>
                        {course.access_notes && <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">{course.access_notes}</p>}
                        {course.license_name && <p className="mt-2 text-xs text-slate-500">License / terms: {course.license_name}</p>}
                        <div className="mt-5 flex flex-wrap items-center gap-5">
                          <a href={course.course_url} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-[#3867F5] hover:underline">Start learning ↗</a>
                          <a href={course.source_url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-slate-600 hover:underline">Provider & license ↗</a>
                          {signedIn ? (
                            <form action={toggleCourseProgress}>
                              <input type="hidden" name="courseId" value={course.id} />
                              <input type="hidden" name="subjectSlug" value={slug} />
                              <input type="hidden" name="completed" value={String(!isCompleted)} />
                              <button type="submit" className={"text-sm font-bold hover:underline " + (isCompleted ? "text-slate-500" : "text-teal-700")}>{isCompleted ? "Mark incomplete" : "Mark complete ✓"}</button>
                            </form>
                          ) : (
                            <Link href={"/login?next=" + encodeURIComponent("/subjects/" + slug)} className="text-sm font-bold text-teal-700 hover:underline">Sign in to track</Link>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-6 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-500">No additional resources are currently tagged for this stage. Complete the listed topics above, then use the full resource library to explore further material.</p>
              )}
            </section>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#101B35] p-6 text-white">
          <div><p className="font-bold">Want to explore beyond this path?</p><p className="mt-1 text-sm text-slate-300">Search the complete verified learning library.</p></div>
          <Link href="/courses" className="rounded-full bg-white px-5 py-3 text-sm font-bold text-[#101B35]">Browse all resources →</Link>
        </div>
      </section>
    </main>
  );
}
