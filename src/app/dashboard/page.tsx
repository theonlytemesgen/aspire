import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SignOutButton } from "./sign-out-button";

type SavedCourse = { created_at: string; courses: { title: string; course_url: string } | null };
type SavedOpportunity = { created_at: string; opportunities: { title: string; organization: string; application_url: string } | null };
type StudentApplication = { id: string; status: string; opportunities: { title: string; organization: string } | null };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const [coursesResult, opportunitiesResult, applicationsResult, notificationsResult] = await Promise.all([
    supabase.from("saved_courses")
      .select("created_at,courses(title,course_url)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(6),
    supabase.from("saved_opportunities")
      .select("created_at,opportunities(title,organization,application_url)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(6),
    supabase.from("applications")
      .select("id,status,opportunities(title,organization)")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(6),
    supabase.from("notifications")
      .select("id,title,body,created_at")
      .eq("user_id", user.id)
      .is("read_at", null)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const savedCourses = (coursesResult.data ?? []) as unknown as SavedCourse[];
  const savedOpportunities = (opportunitiesResult.data ?? []) as unknown as SavedOpportunity[];
  const applications = (applicationsResult.data ?? []) as unknown as StudentApplication[];
  const notifications = notificationsResult.data ?? [];
  const displayName = user.user_metadata?.full_name ??
    user.user_metadata?.name ??
    user.email?.split("@")[0] ??
    "Student";
  const databaseReady = !coursesResult.error && !opportunitiesResult.error && !applicationsResult.error;

  return (
    <main className="min-h-screen bg-[#f5f7fc]">
      <header className="border-b border-slate-200 bg-white">
        <nav className="container-shell flex h-20 items-center justify-between">
          <Link href="/" className="text-lg font-black tracking-[.18em] text-[#101B35]">ASPIRE</Link>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm font-medium text-slate-500 sm:inline">Student workspace</span>
            <SignOutButton />
          </div>
        </nav>
      </header>
      <section className="container-shell py-12">
        <p className="eyebrow">STUDENT DASHBOARD</p>
        <h1 className="mt-3 font-display text-4xl text-[#101B35]">Welcome, {displayName}.</h1>
        <p className="mt-3 max-w-2xl text-slate-600">Your personal space for learning plans and opportunities. Your saved items and application progress will stay connected to your account.</p>

        {!databaseReady && (
          <div role="status" className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Your database tables are not ready yet. Once the ASPIRE migration is applied, your saved items and applications will appear here.
          </div>
        )}

        <div className="mt-9 grid gap-4 sm:grid-cols-3">
          {[
            ["Saved courses", savedCourses.length],
            ["Saved opportunities", savedOpportunities.length],
            ["Applications", applications.length],
          ].map(([label, count]) => (
            <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm font-semibold text-slate-500">{label}</p>
              <p className="mt-2 font-display text-3xl text-[#101B35]">{count}</p>
            </article>
          ))}
        </div>

        <div className="mt-9 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-bold text-[#101B35]">Saved courses</h2>
              <Link href="/courses" className="text-xs font-bold text-[#3867F5] hover:underline">Explore courses →</Link>
            </div>
            {savedCourses.length === 0 ? <p className="mt-5 text-sm text-slate-500">No saved courses yet.</p> : (
              <ul className="mt-4 divide-y divide-slate-100">
                {savedCourses.map((item, index) => (
                  <li key={index} className="py-3">
                    {item.courses ? <a href={item.courses.course_url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[#101B35] hover:text-[#3867F5]">{item.courses.title} ↗</a> : <span className="text-sm text-slate-500">Course unavailable</span>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-bold text-[#101B35]">Saved opportunities</h2>
              <Link href="/opportunities" className="text-xs font-bold text-[#3867F5] hover:underline">Explore opportunities →</Link>
            </div>
            {savedOpportunities.length === 0 ? <p className="mt-5 text-sm text-slate-500">No saved opportunities yet.</p> : (
              <ul className="mt-4 divide-y divide-slate-100">
                {savedOpportunities.map((item, index) => (
                  <li key={index} className="py-3">
                    {item.opportunities ? <div><a href={item.opportunities.application_url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[#101B35] hover:text-[#3867F5]">{item.opportunities.title} ↗</a><p className="mt-1 text-xs text-slate-500">{item.opportunities.organization}</p></div> : <span className="text-sm text-slate-500">Opportunity unavailable</span>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-bold text-[#101B35]">Application tracker</h2>
          {applications.length === 0 ? <p className="mt-4 text-sm text-slate-500">You have not started tracking an application yet.</p> : (
            <ul className="mt-4 divide-y divide-slate-100">
              {applications.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div><p className="text-sm font-semibold text-[#101B35]">{item.opportunities?.title ?? "Opportunity unavailable"}</p><p className="mt-1 text-xs text-slate-500">{item.opportunities?.organization}</p></div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold capitalize text-[#3867F5]">{item.status.replace("_", " ")}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-bold text-[#101B35]">Unread notifications</h2>
          {notifications.length === 0 ? <p className="mt-4 text-sm text-slate-500">You are all caught up.</p> : (
            <ul className="mt-4 space-y-3">
              {notifications.map((item) => (
                <li key={item.id} className="rounded-xl bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-[#101B35]">{item.title}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{item.body}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>
    </main>
  );
}
