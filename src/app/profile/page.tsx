import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateStudentProfile } from "./actions";

type Props = { searchParams: Promise<{ error?: string; updated?: string }> };

export default async function ProfilePage({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/profile");
  const { data: profile, error } = await supabase.from("profiles").select("full_name,country_of_residence,nationality,education_level,age_years,institution").eq("id", user.id).maybeSingle();
  const value = profile ?? { full_name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? "", country_of_residence: "Ethiopia", nationality: null, education_level: null, age_years: null, institution: null };
  return <main className="min-h-screen bg-[#f5f7fc]">
    <header className="border-b border-slate-200 bg-white"><nav className="container-shell flex h-20 items-center justify-between">
      <Link href="/" className="text-lg font-black tracking-[.18em] text-[#101B35]">ASPIRE</Link>
      <Link href="/dashboard" className="text-sm font-semibold text-[#3867F5]">Dashboard</Link>
    </nav></header>
    <section className="container-shell max-w-3xl py-12">
      <p className="eyebrow">YOUR PROFILE</p><h1 className="mt-3 font-display text-4xl text-[#101B35]">Set your learning profile.</h1>
      <p className="mt-3 leading-7 text-slate-600">These optional details help ASPIRE identify opportunities that may fit your education level, age range, and country of residence. You can leave age and education blank. Matching is an initial screening, not an official eligibility decision.</p>
      {params.updated && <p role="status" className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Profile updated.</p>}
      {(params.error || error) && <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">We could not load or save your profile. Please try again.</p>}
      <form action={updateStudentProfile} className="mt-8 grid gap-5 rounded-2xl border border-slate-200 bg-white p-6">
        <label className="grid gap-2 text-sm font-semibold text-[#101B35]">Name<input name="fullName" maxLength={100} defaultValue={value.full_name ?? ""} className="rounded-xl border border-slate-200 px-4 py-3 font-normal"/></label>
        <label className="grid gap-2 text-sm font-semibold text-[#101B35]">Country of residence<input name="country" required minLength={2} maxLength={100} defaultValue={value.country_of_residence ?? "Ethiopia"} className="rounded-xl border border-slate-200 px-4 py-3 font-normal"/></label>
        <label className="grid gap-2 text-sm font-semibold text-[#101B35]">Nationality (optional)<input name="nationality" maxLength={100} defaultValue={profile?.nationality ?? ""} placeholder="As stated on your official documents" className="rounded-xl border border-slate-200 px-4 py-3 font-normal"/></label>
        <label className="grid gap-2 text-sm font-semibold text-[#101B35]">Education level<select name="educationLevel" defaultValue={value.education_level ?? ""} className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal"><option value="">Not specified</option><option value="secondary">Secondary school</option><option value="undergraduate">Undergraduate</option><option value="graduate">Graduate</option><option value="postgraduate">Postgraduate</option><option value="other">Other</option></select></label>
        <label className="grid gap-2 text-sm font-semibold text-[#101B35]">Age (optional)<input name="age" type="number" min="13" max="100" defaultValue={value.age_years ?? ""} className="rounded-xl border border-slate-200 px-4 py-3 font-normal"/></label>
        <label className="grid gap-2 text-sm font-semibold text-[#101B35]">School or institution (optional)<input name="institution" maxLength={160} defaultValue={value.institution ?? ""} className="rounded-xl border border-slate-200 px-4 py-3 font-normal"/></label>
        <button className="mt-2 w-fit rounded-full bg-[#101B35] px-7 py-3 text-sm font-bold text-white">Save profile</button>
      </form>
      <p className="mt-5 text-xs leading-5 text-slate-500">Only enter information you are comfortable sharing. Your profile is private to your account and authorized administrators.</p>
    </section>
  </main>;
}
