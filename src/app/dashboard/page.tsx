import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/guards";
import { SignOutButton } from "./sign-out-button";
import { subjectPaths } from "@/lib/learning-paths";
import { addChecklistTask, createApplicationReminder, toggleChecklistTask, updateApplicationStatus } from "./actions";

type SavedCourse = { created_at: string; courses: { title: string; course_url: string } | null };
type CourseProgress = { course_id: string; is_completed: boolean; updated_at: string; courses: { title: string; topic: string | null; course_url: string } | null };
type SavedOpportunity = { created_at: string; opportunities: { title: string; organization: string; application_url: string } | null };
type StudentApplication = { id: string; status: string; opportunities: { title: string; organization: string } | null; application_checklists: Array<{ id: string; task: string; is_completed: boolean; due_at: string | null; sort_order: number }> };

type Props = { searchParams: Promise<{ error?: string; updated?: string }> };

export default async function DashboardPage({ searchParams }: Props) {
  const params = await searchParams;
  const user = await requireUser();
  const supabase = await createClient();

  const [coursesResult, opportunitiesResult, applicationsResult, notificationsResult, remindersResult, progressResult] = await Promise.all([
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
      .select("id,status,opportunities(title,organization),application_checklists(id,task,is_completed,due_at,sort_order)")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(6),
    supabase.from("notifications")
      .select("id,title,body,created_at")
      .eq("user_id", user.id)
      .is("read_at", null)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("reminders")
      .select("id,remind_at,applications(opportunities(title))")
      .eq("user_id", user.id)
      .eq("status", "pending")
      .gte("remind_at", new Date().toISOString())
      .order("remind_at", { ascending: true })
      .limit(8),
    supabase.from("course_progress")
      .select("course_id,is_completed,updated_at,courses(title,topic,course_url)")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(100),
  ]);

  const savedCourses = (coursesResult.data ?? []) as unknown as SavedCourse[];
  const savedOpportunities = (opportunitiesResult.data ?? []) as unknown as SavedOpportunity[];
  const applications = (applicationsResult.data ?? []) as unknown as StudentApplication[];
  const notifications = notificationsResult.data ?? [];
  const reminders = remindersResult.data ?? [];
  const learningProgress = (progressResult.data ?? []) as unknown as CourseProgress[];
  const completedResources = learningProgress.filter((item) => item.is_completed).length;
  const displayName = user.name ??
    user.email?.split("@")[0] ??
    "Student";
  const databaseReady = !coursesResult.error && !opportunitiesResult.error && !applicationsResult.error && !remindersResult.error && !progressResult.error;

  return (
    <main className="min-h-screen bg-[#f5f7fc]">
      <header className="border-b border-slate-200 bg-white">
        <nav className="container-shell flex h-20 items-center justify-between">
          <Link href="/" className="text-lg font-black tracking-[.18em] text-[#101B35]">ASPIRE</Link>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-4 text-sm font-semibold"><Link href="/matches" className="hidden text-[#3867F5] sm:inline">My matches</Link><Link href="/profile" className="hidden text-slate-600 sm:inline">Profile</Link><span className="hidden text-sm font-medium text-slate-500 sm:inline">Student workspace</span></div>
            <SignOutButton />
          </div>
        </nav>
      </header>
      <section className="container-shell py-12">
        <p className="eyebrow">STUDENT DASHBOARD</p>
        <h1 className="mt-3 font-display text-4xl text-[#101B35]">Welcome, {displayName}.</h1>
        <p className="mt-3 max-w-2xl text-slate-600">Your personal space for learning plans and opportunities. Your saved items and application progress will stay connected to your account.</p>

        {params.updated && <p role="status" className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Your application tracker was updated.</p>}
        {params.error && <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">Could not save that change. Please check the form and try again.</p>}
        {!databaseReady && (
          <div role="status" className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Your database tables are not ready yet. Once the ASPIRE migration is applied, your saved items and applications will appear here.
          </div>
        )}

        <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Saved courses", savedCourses.length],
            ["Saved opportunities", savedOpportunities.length],
            ["Applications", applications.length],
            ["Resources completed", completedResources],
          ].map(([label, count]) => (
            <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm font-semibold text-slate-500">{label}</p>
              <p className="mt-2 font-display text-3xl text-[#101B35]">{count}</p>
            </article>
          ))}
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="font-bold text-[#101B35]">Learning progress</h2><p className="mt-1 text-sm text-slate-500">Completed resources are saved to your account across devices.</p></div>
            <Link href="/subjects" className="text-xs font-bold text-[#3867F5] hover:underline">Explore subject paths →</Link>
          </div>
          {learningProgress.length === 0 ? <p className="mt-5 text-sm text-slate-500">You have not marked any resources yet. Open a subject path and mark each resource when you finish it.</p> : (
            <ul className="mt-4 divide-y divide-slate-100">
              {learningProgress.slice(0, 8).map((item) => {
                const subject = item.courses?.topic ? subjectPaths.find((path) => path.stages.some((stage) => stage.topics.includes(item.courses!.topic!))) : undefined;
                return (
                  <li key={item.course_id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div className="min-w-0"><p className="text-sm font-semibold text-[#101B35]">{item.courses?.title ?? "Learning resource"}</p><p className="mt-1 text-xs text-slate-500">{item.courses?.topic ?? "Subject resource"} · {item.is_completed ? "Completed" : "Not completed yet"}</p></div>
                    <Link href={subject ? "/subjects/" + subject.slug : "/subjects"} className="shrink-0 text-xs font-bold text-[#3867F5] hover:underline">Continue subject →</Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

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
          {applications.length === 0 ? <p className="mt-4 text-sm text-slate-500">You have not started tracking an application yet. Add one from the opportunities page.</p> : (
            <ul className="mt-4 space-y-5">
              {applications.map((item) => (
                <li key={item.id} className="rounded-xl border border-slate-100 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div><p className="text-sm font-semibold text-[#101B35]">{item.opportunities?.title ?? "Opportunity unavailable"}</p><p className="mt-1 text-xs text-slate-500">{item.opportunities?.organization}</p></div>
                    <form action={updateApplicationStatus} className="flex items-center gap-2">
                      <input type="hidden" name="applicationId" value={item.id}/>
                      <label htmlFor={"status-"+item.id} className="sr-only">Application status</label>
                      <select id={"status-"+item.id} name="status" defaultValue={item.status} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
                        <option value="interested">Interested</option><option value="preparing">Preparing</option><option value="submitted">Submitted</option><option value="accepted">Accepted</option><option value="rejected">Rejected</option><option value="withdrawn">Withdrawn</option>
                      </select>
                      <button className="rounded-lg bg-[#101B35] px-3 py-2 text-xs font-bold text-white">Update</button>
                    </form>
                  </div>
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Your checklist</p>
                    {item.application_checklists?.length ? (
                      <ul className="mt-2 space-y-2">
                        {item.application_checklists.sort((a,b)=>a.sort_order-b.sort_order).map((task)=>(
                          <li key={task.id}><form action={toggleChecklistTask} className="flex items-center gap-2">
                            <input type="hidden" name="taskId" value={task.id}/><input type="hidden" name="completed" value={String(!task.is_completed)}/>
                            <button type="submit" aria-label={(task.is_completed ? "Mark incomplete: " : "Mark complete: ")+task.task} className={"h-4 w-4 rounded border "+(task.is_completed?"border-emerald-600 bg-emerald-600":"border-slate-300")}>{task.is_completed?"✓":""}</button>
                            <span className={"text-sm "+(task.is_completed?"text-slate-400 line-through":"text-slate-700")}>{task.task}</span>
                          </form></li>
                        ))}
                      </ul>
                    ) : <p className="mt-2 text-xs text-slate-400">No checklist tasks yet.</p>}
                    <form action={createApplicationReminder} className="mt-3 flex flex-wrap items-center gap-2">
                      <input type="hidden" name="applicationId" value={item.id}/>
                      <label htmlFor={"remind-"+item.id} className="text-xs font-semibold text-slate-500">Remind me</label>
                      <input id={"remind-"+item.id} name="remindAt" type="datetime-local" required className="rounded-lg border border-slate-200 px-2 py-2 text-xs"/>
                      <button className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-[#101B35]">Set reminder</button>
                    </form>
                    <form action={addChecklistTask} className="mt-3 flex flex-wrap gap-2">
                      <input type="hidden" name="applicationId" value={item.id}/>
                      <input name="task" required minLength={2} maxLength={180} placeholder="Add a preparation task" className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs"/>
                      <button className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-[#101B35]">Add task</button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-bold text-[#101B35]">Upcoming reminders</h2>
          {reminders.length === 0 ? <p className="mt-4 text-sm text-slate-500">No upcoming reminders. Add one from an application above.</p> : (
            <ul className="mt-4 divide-y divide-slate-100">
              {reminders.map((reminder) => (
                <li key={reminder.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <span className="text-sm font-semibold text-[#101B35]">{reminder.applications?.[0]?.opportunities?.[0]?.title ?? "Application reminder"}</span>
                  <time dateTime={reminder.remind_at} className="text-xs text-slate-500">{new Date(reminder.remind_at).toLocaleString("en")}</time>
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
