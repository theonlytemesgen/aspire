import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { subjectPaths } from "@/lib/learning-paths";

export default async function SubjectsPage() {
  const topicCounts: Record<string, number> = {};
  let available = true;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("courses")
      .select("topic")
      .eq("publication_status", "published")
      .eq("verification_status", "verified")
      .not("topic", "is", null)
      .limit(300);
    if (error) available = false;
    else {
      for (const row of data ?? []) {
        if (row.topic) topicCounts[row.topic] = (topicCounts[row.topic] ?? 0) + 1;
      }
    }
  } catch {
    available = false;
  }

  return (
    <main className="min-h-screen bg-[#f7f8fc]">
      <header className="border-b border-slate-200 bg-white">
        <nav className="container-shell flex h-20 items-center justify-between">
          <Link href="/" className="text-lg font-black tracking-[.18em] text-[#101B35]">ASPIRE</Link>
          <Link href="/courses" className="text-sm font-semibold text-[#3867F5] hover:underline">All resources →</Link>
        </nav>
      </header>
      <section className="container-shell py-14">
        <p className="eyebrow">GUIDED LEARNING</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl text-[#101B35] sm:text-5xl">Choose a subject. Follow a path.</h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-600">Each subject is organized into beginner, intermediate and advanced stages. Work through the topics in sequence, then use the linked resources to deepen your understanding.</p>
        {!available && <p role="status" className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Resource counts are temporarily unavailable. Subject guides remain accessible.</p>}
        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {subjectPaths.map((subject, index) => {
            const topics = [...new Set(subject.stages.flatMap((stage) => stage.topics))];
            const count = topics.reduce((total, topic) => total + (topicCounts[topic] ?? 0), 0);
            return (
              <Link key={subject.slug} href={"/subjects/" + subject.slug} className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-[.18em] text-[#3867F5]">{String(index + 1).padStart(2, "0")}</span>
                  <span className="text-xl text-slate-300 transition group-hover:translate-x-1 group-hover:text-[#3867F5]">↗</span>
                </div>
                <p className="mt-7 text-[10px] font-bold uppercase tracking-[.16em] text-teal-700">{subject.eyebrow}</p>
                <h2 className="mt-2 text-2xl font-bold text-[#101B35]">{subject.title}</h2>
                <p className="mt-3 min-h-[72px] text-sm leading-6 text-slate-600">{subject.description}</p>
                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <span>{topics.length} topics</span>
                  <span>{available ? count + " resources" : "Learning guide"}</span>
                </div>
                <div className="mt-4 flex gap-2">
                  {subject.stages.map((stage) => <span key={stage.level} className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-600">{stage.level}</span>)}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
