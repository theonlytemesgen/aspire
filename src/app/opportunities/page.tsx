import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { saveOpportunity, startApplication } from "./actions";

type PageProps = { searchParams: Promise<{ q?: string; saved?: string; save?: string; application?: string }> };

function formatDeadline(value: string | null) {
  if (!value) return "Deadline not confirmed";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value));
}

export default async function OpportunitiesPage({ searchParams }: PageProps) {
  const { q = "", saved, save, application } = await searchParams;
  let opportunities: Array<{
    id: string; title: string; organization: string; description: string;
    eligible_countries: string[]; education_levels: string[]; min_age: number | null;
    max_age: number | null; funding_type: string; funding_details: string | null;
    academic_requirements: string | null; required_documents: string[];
    deadline_at: string | null; application_url: string;
  }> = [];
  let available = true;

  try {
    const supabase = await createClient();
    let query = supabase.from("opportunities")
      .select("id,title,organization,description,eligible_countries,education_levels,min_age,max_age,funding_type,funding_details,academic_requirements,required_documents,deadline_at,application_url")
      .eq("publication_status", "published")
      .eq("verification_status", "verified")
      .eq("opportunity_status", "open")
      .order("deadline_at", { ascending: true, nullsFirst: false })
      .limit(60);
    if (q.trim()) query = query.ilike("title", "%" + q.trim().replace(/[%_]/g, "") + "%");
    const result = await query;
    if (result.error) available = false;
    else opportunities = result.data ?? [];
  } catch {
    available = false;
  }

  return (
    <main className="min-h-screen bg-[#f7f8fc]">
      <header className="border-b border-slate-200 bg-white">
        <nav className="container-shell flex h-20 items-center justify-between">
          <Link href="/" className="text-lg font-black tracking-[.18em] text-[#101B35]">ASPIRE</Link>
          <div className="flex items-center gap-5"><Link href="/matches" className="text-sm font-semibold text-[#3867F5] hover:underline">My matches</Link><Link href="/courses" className="text-sm font-semibold text-[#3867F5] hover:underline">Explore courses →</Link></div>
        </nav>
      </header>
      <section className="container-shell py-14">
        <p className="eyebrow">OPPORTUNITY FINDER</p>
        <h1 className="mt-3 font-display text-4xl text-[#101B35] sm:text-5xl">Find your next opportunity.</h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-600">Discover scholarships, research programs, competitions and more. Eligibility and deadlines must be checked against verified source information.</p>
        <form className="mt-8 flex max-w-xl gap-3" action="/opportunities">
          <input name="q" defaultValue={q} placeholder="Search opportunity titles" className="min-w-0 flex-1 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm outline-none focus:border-[#3867F5] focus:ring-4 focus:ring-blue-100" />
          <button className="rounded-full bg-[#101B35] px-6 py-3 text-sm font-bold text-white" type="submit">Search</button>
        </form>
        {saved && <p role="status" className="mt-6 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Opportunity saved to your dashboard.</p>}
        {save === "error" && <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">The opportunity could not be saved. Please sign in and try again.</p>}
        {application === "started" && <p role="status" className="mt-6 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Application added to your tracker.</p>}
        {application === "error" && <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">Could not add this opportunity to your application tracker.</p>}
        {!available ? (
          <div className="mt-10 rounded-2xl border border-amber-200 bg-amber-50 p-7 text-sm leading-6 text-amber-900">
            The opportunity catalog is not connected yet. Listings will appear after the ASPIRE database is provisioned and verified.
          </div>
        ) : opportunities.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-8">
            <h2 className="font-bold text-[#101B35]">No verified open opportunities yet</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">We will only publish opportunities with a checked source and eligibility information. No sample or expired listings are shown.</p>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {opportunities.map((item) => (
              <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap gap-2 text-[11px] font-bold uppercase tracking-wide">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-[#3867F5]">{item.funding_type.replace("_", " ")}</span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">Verified · Open</span>
                </div>
                <h2 className="mt-4 text-xl font-bold text-[#101B35]">{item.title}</h2>
                <p className="mt-1 text-sm font-semibold text-slate-500">{item.organization}</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div><dt className="font-bold text-slate-500">Deadline</dt><dd className="mt-1 text-slate-700">{formatDeadline(item.deadline_at)}</dd></div>
                  <div><dt className="font-bold text-slate-500">Age range</dt><dd className="mt-1 text-slate-700">{item.min_age ?? "—"}–{item.max_age ?? "—"}</dd></div>
                  <div className="col-span-2"><dt className="font-bold text-slate-500">Education</dt><dd className="mt-1 text-slate-700">{item.education_levels.join(", ") || "Not specified"}</dd></div>
                  <div className="col-span-2"><dt className="font-bold text-slate-500">Eligible countries</dt><dd className="mt-1 text-slate-700">{item.eligible_countries.join(", ") || "Check official requirements"}</dd></div>
                </dl>
                {item.funding_details && <p className="mt-4 text-sm text-slate-600">{item.funding_details}</p>}\n                {item.academic_requirements && <p className="mt-3 text-sm text-slate-600"><strong>Academic requirements:</strong> {item.academic_requirements}</p>}\n                {item.required_documents.length > 0 && <div className="mt-3 text-sm text-slate-600"><strong>Required documents:</strong> {item.required_documents.join(", ")}</div>}
                <div className="mt-5 flex flex-wrap items-center gap-5"><a href={item.application_url} target="_blank" rel="noopener noreferrer" className="inline-flex text-sm font-bold text-[#3867F5] hover:underline">Official application page ↗</a><div className="flex flex-wrap gap-4"><form action={saveOpportunity}><input type="hidden" name="opportunityId" value={item.id} /><input type="hidden" name="returnTo" value={q ? "/opportunities?q=" + encodeURIComponent(q) : "/opportunities"} /><button type="submit" className="text-sm font-bold text-[#101B35] hover:underline">Save opportunity +</button></form><form action={startApplication}><input type="hidden" name="opportunityId" value={item.id} /><input type="hidden" name="returnTo" value={q ? "/opportunities?q=" + encodeURIComponent(q) : "/opportunities"} /><button type="submit" className="text-sm font-bold text-[#3867F5] hover:underline">Track application →</button></form></div></div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
