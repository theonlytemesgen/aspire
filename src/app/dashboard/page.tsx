import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SignOutButton } from "./sign-out-button";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const displayName = user.user_metadata?.full_name ??
    user.user_metadata?.name ??
    user.email?.split("@")[0] ??
    "Student";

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
      <section className="container-shell py-14">
        <p className="eyebrow">STUDENT DASHBOARD</p>
        <h1 className="mt-3 font-display text-4xl text-[#101B35]">Welcome, {displayName}.</h1>
        <p className="mt-3 max-w-2xl text-slate-600">Your personal space for learning plans and opportunities. We are preparing the catalog and application tools.</p>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            ["Saved courses", "Your learning shortlist will appear here."],
            ["Saved opportunities", "Keep track of programs worth applying to."],
            ["Applications", "Organize deadlines and application progress."],
          ].map(([title, description]) => (
            <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-bold text-[#101B35]">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
              <span className="mt-5 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">Coming during implementation</span>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
