"use client";
import Link from "next/link";
import { createDraftFromSubmission } from "../actions";

type Category = { id: string; name: string };
type Submission = {
  id: string; title: string; content_type: "course" | "opportunity";
  source_url: string; submission_data: { description?: string; organization?: string }; catalog_record_id: string | null;
};

export default function PrepareCatalogPage({ submissions, courseCategories, opportunityCategories, message }: {
  submissions: Submission[]; courseCategories: Category[]; opportunityCategories: Category[]; message?: string;
}) {
  return <main className="min-h-screen bg-[#f5f7fc]">
    <header className="border-b border-slate-200 bg-white"><nav className="container-shell flex h-20 items-center justify-between">
      <Link href="/" className="text-lg font-black tracking-[.18em] text-[#101B35]">ASPIRE</Link>
      <Link href="/admin" className="text-sm font-semibold text-[#3867F5]">Back to administration</Link>
    </nav></header>
    <section className="container-shell py-12">
      <p className="eyebrow">CATALOG WORKFLOW</p><h1 className="mt-3 font-display text-4xl text-[#101B35]">Prepare approved submissions</h1>
      <p className="mt-3 max-w-3xl text-slate-600">Turn an approved suggestion into an unpublished draft. Enter only details confirmed from the official source. Every new record starts unverified and unpublished.</p>
      {message === "created" && <p role="status" className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Draft created. It still requires source verification and a separate publishing action.</p>}
      {message && message !== "created" && <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">Could not create the draft. Check the submitted details and database setup.</p>}
      <div className="mt-8 space-y-5">
        {submissions.map((item) => {
          const done = !!item.catalog_record_id;
          const cats = item.content_type === "course" ? courseCategories : opportunityCategories;
          return <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><span className="text-xs font-bold uppercase text-[#3867F5]">{item.content_type}</span><h2 className="mt-1 text-xl font-bold text-[#101B35]">{item.title}</h2></div>
              <span className="text-xs font-semibold text-emerald-700">{done ? "Draft already created" : "Approved · awaiting catalog entry"}</span></div>
            <p className="mt-3 text-sm leading-6 text-slate-600">{item.submission_data.description}</p>
            <a href={item.source_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block break-all text-sm font-semibold text-[#3867F5]">Open original source ↗</a>
            {!done && <form action={createDraftFromSubmission} className="mt-5 grid gap-4 border-t border-slate-100 pt-5 md:grid-cols-2">
              <input type="hidden" name="submissionId" value={item.id}/><input type="hidden" name="catalogType" value={item.content_type}/>
              <label className="grid gap-1 text-sm font-semibold text-[#101B35]">Catalog title<input name="title" required minLength={4} maxLength={160} defaultValue={item.title} className="rounded-xl border border-slate-200 px-3 py-2 font-normal"/></label>
              <label className="grid gap-1 text-sm font-semibold text-[#101B35]">Category<select name="categoryId" required defaultValue="" className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-normal"><option value="" disabled>Select category</option>{cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
              <label className="grid gap-1 text-sm font-semibold text-[#101B35]">{item.content_type === "course" ? "Course provider" : "Organization"}<input name="providerName" required minLength={2} maxLength={160} defaultValue={item.submission_data.organization ?? ""} className="rounded-xl border border-slate-200 px-3 py-2 font-normal"/></label>
              <label className="grid gap-1 text-sm font-semibold text-[#101B35]">{item.content_type === "course" ? "Course URL" : "Application URL"}<input name="destinationUrl" type="url" required defaultValue={item.source_url} className="rounded-xl border border-slate-200 px-3 py-2 font-normal"/></label>
              <label className="grid gap-1 text-sm font-semibold text-[#101B35] md:col-span-2">Description<textarea name="description" required minLength={20} maxLength={5000} rows={3} defaultValue={item.submission_data.description ?? ""} className="rounded-xl border border-slate-200 px-3 py-2 font-normal"/></label>
              {item.content_type === "course" ? <label className="grid gap-1 text-sm font-semibold text-[#101B35]">Price classification<select name="priceClassification" required defaultValue="" className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-normal"><option value="" disabled>Select confirmed price</option><option value="free">Free</option><option value="free_to_audit">Free to audit</option><option value="paid">Paid</option><option value="freemium">Freemium</option></select></label> : <>
                <label className="grid gap-1 text-sm font-semibold text-[#101B35]">Funding type<select name="fundingType" required defaultValue="unspecified" className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-normal"><option value="unspecified">Not yet confirmed</option><option value="fully_funded">Fully funded</option><option value="partially_funded">Partially funded</option><option value="stipend">Stipend</option><option value="unfunded">Unfunded</option></select></label>
                <label className="grid gap-1 text-sm font-semibold text-[#101B35]">Minimum age (optional)<input name="minAge" type="number" min="13" max="100" className="rounded-xl border border-slate-200 px-3 py-2 font-normal"/></label>
                <label className="grid gap-1 text-sm font-semibold text-[#101B35]">Maximum age (optional)<input name="maxAge" type="number" min="13" max="100" className="rounded-xl border border-slate-200 px-3 py-2 font-normal"/></label>
                <label className="grid gap-1 text-sm font-semibold text-[#101B35]">Application opens (optional)<input name="applicationOpenAt" type="datetime-local" className="rounded-xl border border-slate-200 px-3 py-2 font-normal"/></label>
                <label className="grid gap-1 text-sm font-semibold text-[#101B35]">Deadline (optional)<input name="deadlineAt" type="datetime-local" className="rounded-xl border border-slate-200 px-3 py-2 font-normal"/></label>
                <label className="grid gap-1 text-sm font-semibold text-[#101B35] md:col-span-2">Eligible countries (one per line or comma-separated)<textarea name="eligibleCountries" rows={2} placeholder="Ethiopia, Kenya, Rwanda" className="rounded-xl border border-slate-200 px-3 py-2 font-normal"/></label>
                <label className="grid gap-1 text-sm font-semibold text-[#101B35] md:col-span-2">Eligible nationalities (optional; only if the source specifies)<textarea name="eligibleNationalities" rows={2} placeholder="Leave blank if not specified" className="rounded-xl border border-slate-200 px-3 py-2 font-normal"/></label>
                <fieldset className="grid gap-2 text-sm md:col-span-2"><legend className="font-semibold text-[#101B35]">Education levels (select all confirmed by the source)</legend><div className="flex flex-wrap gap-4 text-slate-700">{[["secondary","Secondary"],["undergraduate","Undergraduate"],["graduate","Graduate"],["postgraduate","Postgraduate"],["other","Other"]].map(([v,label])=><label key={v} className="flex items-center gap-2"><input type="checkbox" name="educationLevels" value={v}/>{label}</label>)}</div></fieldset>
                <label className="grid gap-1 text-sm font-semibold text-[#101B35] md:col-span-2">Academic requirements (optional)<textarea name="academicRequirements" maxLength={1500} rows={2} placeholder="Grades, subjects, prerequisites..." className="rounded-xl border border-slate-200 px-3 py-2 font-normal"/></label>
                <label className="grid gap-1 text-sm font-semibold text-[#101B35] md:col-span-2">Required documents (one per line or comma-separated)<textarea name="requiredDocuments" rows={2} placeholder="Transcript, recommendation letter..." className="rounded-xl border border-slate-200 px-3 py-2 font-normal"/></label>
                <label className="grid gap-1 text-sm font-semibold text-[#101B35] md:col-span-2">Funding details (optional)<textarea name="fundingDetails" maxLength={1500} rows={2} placeholder="What the funding covers, as stated by the provider" className="rounded-xl border border-slate-200 px-3 py-2 font-normal"/></label>
              </>}
              <div className="md:col-span-2"><button className="rounded-full bg-[#101B35] px-6 py-3 text-sm font-bold text-white">Create unpublished draft</button></div>
            </form>}
          </article>;
        })}
        {submissions.length === 0 && <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">No approved suggestions are waiting for catalog preparation.</p>}
      </div>
    </section>
  </main>;
}
