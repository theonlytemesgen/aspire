import Link from "next/link";
import { getDb } from "@/lib/db";
import { saveOpportunity, startApplication } from "./actions";

type PageProps = { searchParams: Promise<{ q?: string; saved?: string; save?: string; application?: string }> };

function formatDeadline(value: string | null, zone: string | null) {
  if (!value) return "Deadline not confirmed";
  const date = new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
  return zone ? date + " · " + zone : date;
}

export default async function OpportunitiesPage({ searchParams }: PageProps) {
  const { q = "", saved, save, application } = await searchParams;
  let opportunities: Array<{
    id: string; title: string; organization: string; description: string;
    eligible_countries: string[]; education_levels: string[]; min_age: number | null;
    max_age: number | null; funding_type: string; funding_details: string | null;
    academic_requirements: string | null; required_documents: string[];
    deadline_at: string | null; deadline_timezone: string | null;
    application_url: string; source_url: string; opportunity_status: string; verification_status: string;
  }> = [];
  let available = true;

  try {
    // Read the public catalogue through the server-only Neon connection.
    // This avoids relying on the Data API's older public-read policy, which
    // only allowed verified/open rows and hid upcoming/review-needed entries.
    const sql = getDb();
    const rows = q.trim()
      ? await sql`
          SELECT id, title, organization, description, eligible_countries,
                 education_levels, min_age, max_age, funding_type, funding_details,
                 academic_requirements, required_documents, deadline_at,
                 deadline_timezone, application_url, source_url,
                 opportunity_status, verification_status
          FROM public.opportunities
          WHERE publication_status = 'published'
            AND verification_status IN ('verified', 'needs_review')
            AND opportunity_status IN ('open', 'upcoming')
            AND title ILIKE ${"%" + q.trim().replace(/[%_]/g, "") + "%"}
          ORDER BY deadline_at ASC NULLS LAST
          LIMIT 60
        `
      : await sql`
          SELECT id, title, organization, description, eligible_countries,
                 education_levels, min_age, max_age, funding_type, funding_details,
                 academic_requirements, required_documents, deadline_at,
                 deadline_timezone, application_url, source_url,
                 opportunity_status, verification_status
          FROM public.opportunities
          WHERE publication_status = 'published'
            AND verification_status IN ('verified', 'needs_review')
            AND opportunity_status IN ('open', 'upcoming')
          ORDER BY deadline_at ASC NULLS LAST
          LIMIT 60
        `;
    opportunities = rows as unknown as typeof opportunities;
  } catch (error) {
    console.error("ASPIRE opportunity catalogue query failed:", error);
    available = false;
  }

  return (
    <main className="min-h-screen bg-[#f7f7f3] text-[#202923]">
      <header className="border-b border-[#e1e7df] bg-[#f7f7f3]">
        <nav className="container-shell flex min-h-[76px] items-center justify-between gap-5">
          <Link href="/" className="flex items-center gap-3" aria-label="ASPIRE home">
            <span className="grid h-9 w-9 place-items-center bg-[#174f43] font-display text-lg text-white">A</span>
            <span className="text-[15px] font-bold tracking-[.15em] text-[#174f43]">ASPIRE</span>
          </Link>
          <div className="flex items-center gap-5 text-xs font-semibold text-[#526157]">
            <Link href="/matches" className="hover:text-[#174f43]">My matches</Link>
            <Link href="/courses" className="hover:text-[#174f43]">Courses</Link>
            <Link href="/subjects" className="hidden hover:text-[#174f43] sm:inline">Learning paths</Link>
          </div>
        </nav>
      </header>

      <section className="container-shell py-12 md:py-16">
        <div className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[.18em] text-[#28735d]">Opportunities · 2027</p>
          <h1 className="mt-4 font-display text-4xl leading-tight tracking-[-.03em] text-[#25382e] sm:text-5xl">
            Find something worth applying for.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-[#657168]">
            Scholarships, competitions and programmes can be easy to miss. Browse current and upcoming listings. Each entry shows whether its details have been checked; always confirm age, location, fees and deadlines with the organiser before applying.
          </p>
        </div>

        <form className="mt-8 flex max-w-2xl gap-2" action="/opportunities">
          <label htmlFor="opportunity-search" className="sr-only">Search opportunities</label>
          <input id="opportunity-search" name="q" defaultValue={q} placeholder="Search by opportunity name" className="min-w-0 flex-1 border border-[#d5ded5] bg-white px-4 py-3 text-sm text-[#25382e] outline-none focus:border-[#28735d]" />
          <button className="bg-[#174f43] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#103d33]" type="submit">Search</button>
        </form>

        {saved && <p role="status" className="mt-5 border-l-2 border-[#28735d] bg-[#edf2ec] px-4 py-3 text-sm text-[#285c4b]">Saved to your dashboard.</p>}
        {save === "error" && <p role="alert" className="mt-5 border-l-2 border-rose-400 bg-rose-50 px-4 py-3 text-sm text-rose-800">The opportunity could not be saved. Please sign in and try again.</p>}
        {application === "started" && <p role="status" className="mt-5 border-l-2 border-[#28735d] bg-[#edf2ec] px-4 py-3 text-sm text-[#285c4b]">Added to your application tracker.</p>}
        {application === "error" && <p role="alert" className="mt-5 border-l-2 border-rose-400 bg-rose-50 px-4 py-3 text-sm text-rose-800">Could not add this opportunity to your application tracker.</p>}

        {!available ? (
          <div className="mt-10 border border-[#e0e6de] bg-white p-7 text-sm leading-6 text-[#657168]">
            The opportunity catalogue is temporarily unavailable. Please try again later.
          </div>
        ) : opportunities.length === 0 ? (
          <div className="mt-10 border border-[#e0e6de] bg-white p-8">
            <h2 className="font-display text-2xl text-[#25382e]">No matching listings found</h2>
            <p className="mt-2 text-sm leading-6 text-[#657168]">Try a different search. Upcoming entries and listings awaiting a final source check are labelled clearly.</p>
          </div>
        ) : (
          <>
            <div className="mt-10 flex items-center justify-between border-b border-[#dfe5dd] pb-3">
              <p className="text-xs font-semibold uppercase tracking-[.14em] text-[#647269]">{opportunities.length} catalogue listings</p>
              <p className="text-xs text-[#7a867d]">Ordered by deadline</p>
            </div>
            <div className="grid gap-x-10 md:grid-cols-2">
              {opportunities.map((item) => (
                <article key={item.id} className="border-b border-[#dfe5dd] bg-white px-5 py-7 md:px-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#28735d]">{item.funding_type === "unspecified" ? "Opportunity" : item.funding_type.replaceAll("_", " ")}</span>
                    <span className="text-[10px] text-[#78847b]">{item.verification_status === "verified" ? "Source checked" : "Check details"} · {item.opportunity_status === "open" ? "Open" : "Upcoming"}</span>
                  </div>
                  <h2 className="mt-4 font-display text-[25px] leading-tight text-[#263a30]">{item.title}</h2>
                  <p className="mt-2 text-xs font-semibold text-[#718076]">{item.organization}</p>
                  <p className="mt-4 text-sm leading-7 text-[#59665d]">{item.description}</p>
                  {item.verification_status !== "verified" && <p className="mt-3 border-l-2 border-[#c49b55] bg-[#f7f1e5] px-3 py-2 text-xs leading-5 text-[#755b2c]">Details need confirmation. Check the organiser’s official page for eligibility, fees and dates before relying on this listing.</p>}
                  {item.opportunity_status === "upcoming" && <p className="mt-2 text-xs text-[#78847b]">This opportunity is listed as upcoming; applications may not be open yet.</p>}

                  <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-y border-[#edf0eb] py-4 text-xs">
                    <div>
                      <dt className="font-semibold text-[#7a867d]">Deadline</dt>
                      <dd className="mt-1 leading-5 text-[#35483c]">{formatDeadline(item.deadline_at, item.deadline_timezone)}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#7a867d]">Age</dt>
                      <dd className="mt-1 text-[#35483c]">{item.min_age && item.max_age ? item.min_age + "–" + item.max_age + " years" : "See official requirements"}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#7a867d]">Education</dt>
                      <dd className="mt-1 text-[#35483c]">{item.education_levels.map((level) => level === "secondary" ? "Secondary / high school" : level).join(", ") || "See official requirements"}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#7a867d]">Eligible location</dt>
                      <dd className="mt-1 text-[#35483c]">{item.eligible_countries.join(", ") || "See official requirements"}</dd>
                    </div>
                  </dl>

                  {item.funding_details && <p className="mt-4 text-sm leading-6 text-[#59665d]">{item.funding_details}</p>}
                  {item.academic_requirements && <p className="mt-3 text-sm leading-6 text-[#59665d]"><strong className="text-[#35483c]">Requirements:</strong> {item.academic_requirements}</p>}
                  {item.required_documents.length > 0 && <div className="mt-3 text-sm leading-6 text-[#59665d]"><strong className="text-[#35483c]">Prepare:</strong> {item.required_documents.join(", ")}</div>}

                  <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                    <a href={item.application_url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[#1d654f] underline decoration-[#a9bdb1] underline-offset-4 hover:decoration-[#1d654f]">Official application page ↗</a>
                    <a href={item.source_url} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-[#69766d] underline underline-offset-4 hover:text-[#174f43]">Eligibility & rules</a>
                  </div>
                  {item.verification_status === "verified" && item.opportunity_status === "open" && <div className="mt-5 flex flex-wrap gap-5">
                    <form action={saveOpportunity}>
                      <input type="hidden" name="opportunityId" value={item.id} />
                      <input type="hidden" name="returnTo" value={q ? "/opportunities?q=" + encodeURIComponent(q) : "/opportunities"} />
                      <button type="submit" className="text-xs font-semibold text-[#526157] hover:text-[#174f43]">Save for later +</button>
                    </form>
                    <form action={startApplication}>
                      <input type="hidden" name="opportunityId" value={item.id} />
                      <input type="hidden" name="returnTo" value={q ? "/opportunities?q=" + encodeURIComponent(q) : "/opportunities"} />
                      <button type="submit" className="text-xs font-semibold text-[#526157] hover:text-[#174f43]">Add to application tracker →</button>
                    </form>
                  </div>}
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
