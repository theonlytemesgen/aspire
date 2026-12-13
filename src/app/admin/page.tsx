import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { publishCatalogItem, reviewSubmission, updateCatalogItem, updateOpportunityStatus, verifyCatalogItem } from "./actions";
type Props = { searchParams: Promise<{ error?: string; reviewed?: string; verified?: string; published?: string; statusUpdated?: string; edited?: string }> };
type Submission = { id: string; title: string; content_type: string; source_url: string; submission_data: { description?: string; organization?: string }; created_at: string };
type CatalogItem = { id: string; title: string; description: string; source_url: string; verification_status: string; publication_status: string; course_url?: string; application_url?: string; organization?: string; opportunity_status?: string; eligible_countries?: string[]; eligible_nationalities?: string[]; education_levels?: string[]; min_age?: number | null; max_age?: number | null; academic_requirements?: string | null; required_documents?: string[]; funding_details?: string | null; funding_type?: string; application_open_at?: string | null; deadline_at?: string | null };

export default async function AdminPage({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");
  const { data: roles, error: roleError } = await supabase.from("user_roles").select("role").eq("user_id", user.id).in("role", ["admin", "editor"]).limit(1);
  if (roleError || !roles?.length) redirect("/dashboard");
  const [submissionsResult, coursesResult, opportunitiesResult] = await Promise.all([
    supabase.from("content_submissions").select("id,title,content_type,source_url,submission_data,created_at").eq("review_status", "pending").order("created_at", { ascending: true }).limit(30),
    supabase.from("courses").select("id,title,description,source_url,course_url,verification_status,publication_status").neq("publication_status", "archived").order("created_at", { ascending: false }).limit(30),
    supabase.from("opportunities").select("id,title,description,source_url,application_url,organization,verification_status,publication_status,opportunity_status,eligible_countries,eligible_nationalities,education_levels,min_age,max_age,academic_requirements,required_documents,funding_details,funding_type,application_open_at,deadline_at").neq("publication_status", "archived").order("created_at", { ascending: false }).limit(30),
  ]);
  const submissions = (submissionsResult.data ?? []) as Submission[];
  const courses = (coursesResult.data ?? []) as CatalogItem[];
  const opportunities = (opportunitiesResult.data ?? []) as CatalogItem[];
  return (
    <main className="min-h-screen bg-[#f5f7fc]">
      <header className="border-b border-slate-200 bg-white"><nav className="container-shell flex h-20 items-center justify-between">
        <Link href="/" className="text-lg font-black tracking-[.18em] text-[#101B35]">ASPIRE</Link>
        <div className="flex gap-5 text-sm font-semibold"><Link href="/admin/prepare" className="text-[#3867F5]">Prepare drafts</Link><Link href="/submit" className="text-[#3867F5]">Submit content</Link><Link href="/dashboard" className="text-[#3867F5]">Student dashboard</Link></div>
      </nav></header>
      <section className="container-shell py-12">
        <p className="eyebrow">CONTENT OPERATIONS</p><h1 className="mt-3 font-display text-4xl text-[#101B35]">Administration</h1>
        <p className="mt-3 max-w-3xl leading-7 text-slate-600">Review suggestions, record source verification and publish only after a human reviewer checks the official source. Approval of a suggestion does not automatically publish it.</p>
        {params.reviewed && <p role="status" className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Review saved and contributor notified.</p>}
        {params.verified && <p role="status" className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Verification recorded. The listing remains unpublished.</p>}
        {params.edited && <p role="status" className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Changes saved. The listing is now a draft and must be verified again.</p>}{params.published && <p role="status" className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Listing published.</p>}{params.statusUpdated && <p role="status" className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Opportunity status updated.</p>}
        {params.error && <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">Action failed. Check the record and try again.</p>}
        <section className="mt-9">
          <h2 className="text-2xl font-bold text-[#101B35]">Pending suggestions</h2><p className="mt-1 text-sm text-slate-500">{submissions.length} awaiting review</p>
          {submissionsResult.error ? <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Submissions unavailable until database setup.</p> :
          submissions.length === 0 ? <p className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">No pending suggestions.</p> : (
            <div className="mt-5 space-y-4">{submissions.map((item) => (
              <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3"><div><span className="text-xs font-bold uppercase text-[#3867F5]">{item.content_type}</span><h3 className="mt-1 text-lg font-bold text-[#101B35]">{item.title}</h3></div><span className="text-xs text-slate-400">{new Date(item.created_at).toLocaleDateString("en")}</span></div>
                {item.submission_data.organization && <p className="mt-2 text-sm text-slate-600">Organization: {item.submission_data.organization}</p>}
                <p className="mt-3 text-sm leading-6 text-slate-600">{item.submission_data.description}</p>
                <a href={item.source_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block break-all text-sm font-semibold text-[#3867F5] hover:underline">Open submitted source ↗</a>
                <form action={reviewSubmission} className="mt-5 grid gap-3 border-t border-slate-100 pt-5">
                  <input type="hidden" name="submissionId" value={item.id}/>
                  <label htmlFor={"notes-"+item.id} className="text-sm font-semibold text-[#101B35]">Reviewer feedback (optional)</label>
                  <textarea id={"notes-"+item.id} name="notes" maxLength={1000} rows={2} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" placeholder="Explain what was checked or what needs to change."/>
                  <div className="flex flex-wrap gap-3">
                    <button name="decision" value="approved" className="rounded-full bg-[#101B35] px-5 py-2.5 text-xs font-bold text-white">Approve for catalog preparation</button>
                    <button name="decision" value="needs_changes" className="rounded-full border border-amber-300 px-5 py-2.5 text-xs font-bold text-amber-800">Request changes</button>
                    <button name="decision" value="rejected" className="rounded-full border border-rose-200 px-5 py-2.5 text-xs font-bold text-rose-700">Reject</button>
                  </div>
                </form>
              </article>
            ))}</div>
          )}
        </section>
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-[#101B35]">Catalog verification and publishing</h2>
          <p className="mt-1 text-sm text-slate-500">Review the official source and record notes before publishing. Only verified records can be published.</p>
          <div className="mt-5 grid gap-6 xl:grid-cols-2">
            {[{title:"Courses",type:"course",items:courses,error:coursesResult.error},{title:"Opportunities",type:"opportunity",items:opportunities,error:opportunitiesResult.error}].map((group)=>(
              <section key={group.type} className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="text-lg font-bold text-[#101B35]">{group.title}</h3>
                {group.error ? <p className="mt-3 text-sm text-slate-500">Catalog unavailable until database setup.</p> : group.items.length===0 ? <p className="mt-3 text-sm text-slate-500">No catalog records yet.</p> : (
                  <ul className="mt-4 space-y-5">{group.items.map((item)=>(
                    <li key={item.id} className="border-t border-slate-100 pt-4">
                      <p className="font-semibold text-[#101B35]">{item.title}</p><p className="mt-1 text-xs text-slate-500">Verification: {item.verification_status} · Publication: {item.publication_status}{group.type === "opportunity" ? " · Opportunity: " + (item.opportunity_status ?? "unverified") : ""}</p>
                      <a href={item.source_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block break-all text-xs font-semibold text-[#3867F5]">Review official source ↗</a>
                      <details className="mt-3 rounded-xl border border-slate-200 p-3">
                        <summary className="cursor-pointer text-xs font-bold text-[#3867F5]">Edit catalog listing</summary>
                        <form action={updateCatalogItem} className="mt-4 grid gap-3">
                          <input type="hidden" name="entityType" value={group.type}/><input type="hidden" name="entityId" value={item.id}/>
                          <label className="grid gap-1 text-xs font-semibold">Title<input name="title" required minLength={4} maxLength={160} defaultValue={item.title} className="rounded-lg border border-slate-200 px-3 py-2 font-normal"/></label>
                          <label className="grid gap-1 text-xs font-semibold">Description<textarea name="description" required minLength={20} maxLength={5000} rows={3} defaultValue={item.description} className="rounded-lg border border-slate-200 px-3 py-2 font-normal"/></label>
                          {group.type === "opportunity" && <label className="grid gap-1 text-xs font-semibold">Organization<input name="organization" required minLength={2} maxLength={160} defaultValue={item.organization ?? ""} className="rounded-lg border border-slate-200 px-3 py-2 font-normal"/></label>}
                          <label className="grid gap-1 text-xs font-semibold">Official source URL<input name="sourceUrl" type="url" required defaultValue={item.source_url} className="rounded-lg border border-slate-200 px-3 py-2 font-normal"/></label>
                          <label className="grid gap-1 text-xs font-semibold">{group.type === "course" ? "Course URL" : "Application URL"}<input name="destinationUrl" type="url" required defaultValue={group.type === "course" ? item.course_url : item.application_url} className="rounded-lg border border-slate-200 px-3 py-2 font-normal"/></label>
                          {group.type === "opportunity" && <>
                            <label className="grid gap-1 text-xs font-semibold">Eligible countries<textarea name="eligibleCountries" rows={2} defaultValue={(item.eligible_countries ?? []).join(", ")} className="rounded-lg border border-slate-200 px-3 py-2 font-normal"/></label>
                            <label className="grid gap-1 text-xs font-semibold">Eligible nationalities<textarea name="eligibleNationalities" rows={2} defaultValue={(item.eligible_nationalities ?? []).join(", ")} className="rounded-lg border border-slate-200 px-3 py-2 font-normal"/></label>
                            <label className="grid gap-1 text-xs font-semibold">Education levels (comma-separated)<input name="educationLevelsText" defaultValue={(item.education_levels ?? []).join(", ")} className="rounded-lg border border-slate-200 px-3 py-2 font-normal"/></label>
                            <label className="grid gap-1 text-xs font-semibold">Minimum age<input name="minAge" type="number" min="13" max="100" defaultValue={item.min_age ?? ""} className="rounded-lg border border-slate-200 px-3 py-2 font-normal"/></label>
                            <label className="grid gap-1 text-xs font-semibold">Maximum age<input name="maxAge" type="number" min="13" max="100" defaultValue={item.max_age ?? ""} className="rounded-lg border border-slate-200 px-3 py-2 font-normal"/></label>
                            <label className="grid gap-1 text-xs font-semibold">Application opens<input name="applicationOpenAt" type="datetime-local" defaultValue={item.application_open_at ? new Date(item.application_open_at).toISOString().slice(0,16) : ""} className="rounded-lg border border-slate-200 px-3 py-2 font-normal"/></label>
                            <label className="grid gap-1 text-xs font-semibold">Deadline<input name="deadlineAt" type="datetime-local" defaultValue={item.deadline_at ? new Date(item.deadline_at).toISOString().slice(0,16) : ""} className="rounded-lg border border-slate-200 px-3 py-2 font-normal"/></label>
                            <label className="grid gap-1 text-xs font-semibold">Funding type<select name="fundingType" defaultValue={item.funding_type ?? "unspecified"} className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-normal"><option value="unspecified">Unspecified</option><option value="fully_funded">Fully funded</option><option value="partially_funded">Partially funded</option><option value="stipend">Stipend</option><option value="unfunded">Unfunded</option></select></label>
                            <label className="grid gap-1 text-xs font-semibold">Academic requirements<textarea name="academicRequirements" maxLength={1500} rows={2} defaultValue={item.academic_requirements ?? ""} className="rounded-lg border border-slate-200 px-3 py-2 font-normal"/></label>
                            <label className="grid gap-1 text-xs font-semibold">Required documents<textarea name="requiredDocuments" rows={2} defaultValue={(item.required_documents ?? []).join(", ")} className="rounded-lg border border-slate-200 px-3 py-2 font-normal"/></label>
                            <label className="grid gap-1 text-xs font-semibold">Funding details<textarea name="fundingDetails" maxLength={1500} rows={2} defaultValue={item.funding_details ?? ""} className="rounded-lg border border-slate-200 px-3 py-2 font-normal"/></label>
                          </>}
                          <button className="w-fit rounded-full bg-[#101B35] px-4 py-2 text-xs font-bold text-white">Save edits and require re-verification</button>
                        </form>
                      </details>
                      {group.type === "opportunity" && <form action={updateOpportunityStatus} className="mt-3 flex flex-wrap items-center gap-2">
                        <input type="hidden" name="opportunityId" value={item.id}/>
                        <label htmlFor={"opportunity-status-"+item.id} className="text-xs font-semibold text-slate-500">Lifecycle</label>
                        <select id={"opportunity-status-"+item.id} name="status" defaultValue={item.opportunity_status ?? "unverified"} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs">
                          <option value="unverified">Unverified</option><option value="upcoming">Upcoming</option><option value="open">Open</option><option value="closed">Closed</option>
                        </select>
                        <button className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-[#101B35]">Save status</button>
                      </form>}
                      {item.verification_status!=="verified" && <form action={verifyCatalogItem} className="mt-3 space-y-2">
                        <input type="hidden" name="entityType" value={group.type}/><input type="hidden" name="entityId" value={item.id}/>
                        <textarea name="notes" required minLength={8} maxLength={1000} rows={2} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs" placeholder="What did you verify: source ownership, eligibility, dates?"/>
                        <button className="rounded-full bg-[#101B35] px-4 py-2 text-xs font-bold text-white">Record verification</button>
                      </form>}
                      {item.verification_status==="verified" && item.publication_status!=="published" && <form action={publishCatalogItem} className="mt-3">
                        <input type="hidden" name="entityType" value={group.type}/><input type="hidden" name="entityId" value={item.id}/>
                        <button className="rounded-full bg-[#3867F5] px-4 py-2 text-xs font-bold text-white">Publish verified listing</button>
                      </form>}
                    </li>
                  ))}</ul>
                )}
              </section>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
