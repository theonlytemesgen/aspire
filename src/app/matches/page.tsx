import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { evaluateEligibility, type EligibilityCriterion } from "@/lib/eligibility/match";

type Opportunity = {
  id: string; title: string; organization: string; description: string;
  eligible_countries: string[]; eligible_nationalities: string[]; education_levels: string[];
  min_age: number | null; max_age: number | null; funding_type: string;
  deadline_at: string | null; application_url: string;
};

function assess(item: Opportunity, profile: { country_of_residence: string | null; nationality: string | null; education_level: string | null; age_years: number | null }) {
  const criteria: EligibilityCriterion[] = [
    {
      criterion_key: "country_of_residence",
      operator: item.eligible_countries.length ? "in" : "unknown",
      expected_value: item.eligible_countries.length ? item.eligible_countries : null,
      is_mandatory: true,
      explanation: item.eligible_countries.length
        ? "Country of residence is not in the listed eligible countries."
        : "Country eligibility is not specified.",
    },
    {
      criterion_key: "nationality",
      operator: item.eligible_nationalities.length ? "in" : "unknown",
      expected_value: item.eligible_nationalities.length ? item.eligible_nationalities : null,
      is_mandatory: true,
      explanation: item.eligible_nationalities.length
        ? "Nationality does not match the listed eligible nationalities."
        : "Nationality requirements are not specified; confirm with the provider.",
    },
    {
      criterion_key: "education_level",
      operator: item.education_levels.length ? "in" : "unknown",
      expected_value: item.education_levels.length ? item.education_levels : null,
      is_mandatory: true,
      explanation: item.education_levels.length
        ? "Education level does not match the listed requirements."
        : "Education requirements are not specified.",
    },
    ...(item.min_age !== null ? [{
      criterion_key: "age_years",
      operator: "gte" as const,
      expected_value: item.min_age,
      is_mandatory: true,
      explanation: "Age is below the listed minimum.",
    }] : []),
    ...(item.max_age !== null ? [{
      criterion_key: "age_years",
      operator: "lte" as const,
      expected_value: item.max_age,
      is_mandatory: true,
      explanation: "Age is above the listed maximum.",
    }] : []),
    ...(item.min_age === null && item.max_age === null ? [{
      criterion_key: "age_years",
      operator: "unknown" as const,
      expected_value: null,
      is_mandatory: true,
      explanation: "Age requirement is not specified.",
    }] : []),
  ];
  const result = evaluateEligibility(profile, criteria);
  return {
    status: result.status === "eligible" ? "matched" : result.status === "not_eligible" ? "not-matched" : "check",
    checks: result.reasons.filter(reason => reason.status === "failed").map(reason => reason.explanation),
    unknown: result.reasons.filter(reason => reason.status === "unknown").map(reason => reason.explanation),
  };
}

export default async function MatchesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/matches");
  const [profileResult, opportunitiesResult] = await Promise.all([
    supabase.from("profiles").select("country_of_residence,nationality,education_level,age_years").eq("id", user.id).maybeSingle(),
    supabase.from("opportunities").select("id,title,organization,description,eligible_countries,eligible_nationalities,education_levels,min_age,max_age,funding_type,deadline_at,application_url")
      .eq("publication_status","published").eq("verification_status","verified").eq("opportunity_status","open")
      .order("deadline_at",{ascending:true,nullsFirst:false}).limit(100),
  ]);
  const profile = profileResult.data ?? { country_of_residence: null, nationality: null, education_level: null, age_years: null };
  const profileIncomplete = !profile.country_of_residence || !profile.education_level || profile.age_years === null || !profile.nationality;
  const opportunities = (opportunitiesResult.data ?? []) as Opportunity[];
  const assessed = opportunities.map(item => ({ item, result: assess(item, profile) }));
  const candidates = assessed.filter(x => x.result.status !== "not-matched");
  const unavailable = !!opportunitiesResult.error;
  return <main className="min-h-screen bg-[#f5f7fc]">
    <header className="border-b border-slate-200 bg-white"><nav className="container-shell flex h-20 items-center justify-between">
      <Link href="/" className="text-lg font-black tracking-[.18em] text-[#101B35]">ASPIRE</Link>
      <div className="flex gap-5 text-sm font-semibold"><Link href="/profile" className="text-[#3867F5]">Edit profile</Link><Link href="/dashboard" className="text-[#101B35]">Dashboard</Link></div>
    </nav></header>
    <section className="container-shell py-12">
      <p className="eyebrow">ELIGIBILITY MATCHING</p><h1 className="mt-3 font-display text-4xl text-[#101B35]">Opportunities to explore.</h1>
      <p className="mt-3 max-w-3xl leading-7 text-slate-600">ASPIRE compares your profile with published eligibility fields. It removes opportunities that conflict with known age, education, or residence-country requirements, and flags missing information for you to check. It cannot determine official eligibility.</p>
      {profileIncomplete && <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-900">Your profile is incomplete. <Link href="/profile" className="font-bold underline">Add your education level, age, country of residence, and nationality</Link> to improve the initial screening.</div>}
      {unavailable ? <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">The opportunity database is not available yet. Connect the ASPIRE Supabase project to activate matching.</div> :
      <><div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Potential matches to check</p><p className="mt-2 font-display text-3xl text-[#101B35]">{candidates.length}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Conflicts with known details</p><p className="mt-2 font-display text-3xl text-[#101B35]">{assessed.length-candidates.length}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Verified open listings checked</p><p className="mt-2 font-display text-3xl text-[#101B35]">{assessed.length}</p></div>
      </div>
      <div className="mt-8 space-y-4">
        {candidates.map(({item,result})=><article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><span className="text-xs font-bold uppercase tracking-wide text-[#3867F5]">{item.funding_type.replaceAll("_"," ")}</span><span className={"rounded-full px-3 py-1 text-xs font-bold "+(result.status==="matched"?"bg-emerald-50 text-emerald-700":"bg-amber-50 text-amber-800")}>{result.status==="matched"?"Matches listed profile fields":"Potential match · check requirements"}</span></div>
          <h2 className="mt-3 text-xl font-bold text-[#101B35]">{item.title}</h2><p className="mt-1 text-sm font-semibold text-slate-500">{item.organization}</p><p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>
          {result.unknown.length>0 && <div className="mt-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Information still to confirm</p><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">{result.unknown.map(x=><li key={x}>{x}</li>)}</ul></div>}
          <p className="mt-4 text-xs text-slate-500">Age requirement: {item.min_age ?? "Not listed"}–{item.max_age ?? "Not listed"} · Deadline: {item.deadline_at ? new Date(item.deadline_at).toLocaleDateString("en") : "Not confirmed"}</p>
          <a href={item.application_url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-bold text-[#3867F5] hover:underline">Check official eligibility and apply ↗</a>
        </article>)}
        {candidates.length===0 && <div className="rounded-2xl border border-slate-200 bg-white p-8"><h2 className="font-bold text-[#101B35]">No potential matches in the current catalog</h2><p className="mt-2 text-sm text-slate-500">Try updating your profile or browse all <Link href="/opportunities" className="font-semibold text-[#3867F5]">verified opportunities</Link>.</p></div>}
      </div></>}
      <p className="mt-8 text-xs leading-5 text-slate-500">Important: a “match” only means the available structured fields do not conflict with your profile. Nationality, residency duration, grades, subject prerequisites, guardian consent, fees, and other conditions may still apply. Always confirm with the official provider.</p>
    </section>
  </main>;
}
