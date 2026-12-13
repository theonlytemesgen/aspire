import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { submitContent } from "./actions";

type Props = { searchParams: Promise<{ error?: string; submitted?: string }> };

export default async function SubmitPage({ searchParams }: Props) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/submit");

  const { data: submissions } = await supabase
    .from("content_submissions")
    .select("id,title,content_type,review_status,created_at,reviewer_notes")
    .eq("submitted_by", user.id)
    .order("created_at", { ascending: false })
    .limit(10);

  return (
    <main className="min-h-screen bg-[#f5f7fc]">
      <header className="border-b border-slate-200 bg-white">
        <nav className="container-shell flex h-20 items-center justify-between">
          <Link href="/" className="text-lg font-black tracking-[.18em] text-[#101B35]">ASPIRE</Link>
          <Link href="/dashboard" className="text-sm font-semibold text-[#3867F5] hover:underline">Dashboard</Link>
        </nav>
      </header>
      <section className="container-shell max-w-3xl py-14">
        <p className="eyebrow">COMMUNITY CONTRIBUTIONS</p>
        <h1 className="mt-3 font-display text-4xl text-[#101B35]">Suggest a course or opportunity.</h1>
        <p className="mt-3 leading-7 text-slate-600">Share an official source with the ASPIRE team. Suggestions are reviewed before anything is added to the public catalog. Please do not submit private documents or personal information.</p>
        {params.submitted && <p role="status" className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Suggestion submitted. Thank you for helping improve ASPIRE.</p>}
        {params.error && <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{params.error === "invalid" ? "Please check the title, description and official HTTP/HTTPS source URL." : "We could not save your suggestion. Please try again."}</p>}
        <form action={submitContent} className="mt-8 space-y-5 rounded-3xl border border-slate-200 bg-white p-7">
          <div>
            <label htmlFor="contentType" className="mb-2 block text-sm font-semibold text-[#101B35]">Suggestion type</label>
            <select id="contentType" name="contentType" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm" required>
              <option value="opportunity">Scholarship or opportunity</option>
              <option value="course">Course or learning resource</option>
            </select>
          </div>
          <div>
            <label htmlFor="title" className="mb-2 block text-sm font-semibold text-[#101B35]">Title</label>
            <input id="title" name="title" minLength={4} maxLength={160} required className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" placeholder="Name of the course or opportunity" />
          </div>
          <div>
            <label htmlFor="organization" className="mb-2 block text-sm font-semibold text-[#101B35]">Organization (for opportunities)</label>
            <input id="organization" name="organization" maxLength={160} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" placeholder="Offering organization" />
          </div>
          <div>
            <label htmlFor="sourceUrl" className="mb-2 block text-sm font-semibold text-[#101B35]">Official source URL</label>
            <input id="sourceUrl" name="sourceUrl" type="url" required className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" placeholder="https://..." />
          </div>
          <div>
            <label htmlFor="description" className="mb-2 block text-sm font-semibold text-[#101B35]">What should we know?</label>
            <textarea id="description" name="description" minLength={20} maxLength={3000} required rows={5} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" placeholder="Summarize what it offers and who it may be for. Include only details supported by the source." />
          </div>
          <button type="submit" className="rounded-full bg-[#101B35] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#20345f]">Send for review</button>
        </form>
        <section className="mt-10">
          <h2 className="text-xl font-bold text-[#101B35]">Your recent suggestions</h2>
          {!submissions?.length ? <p className="mt-3 text-sm text-slate-500">You have not submitted anything yet.</p> : (
            <ul className="mt-4 space-y-3">
              {submissions.map((item) => (
                <li key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-[#101B35]">{item.title}</p>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold capitalize text-[#3867F5]">{item.review_status.replace("_", " ")}</span>
                  </div>
                  <p className="mt-1 text-xs uppercase tracking-wide text-slate-400">{item.content_type} · {new Date(item.created_at).toLocaleDateString("en")}</p>
                  {item.reviewer_notes && <p className="mt-2 text-sm text-slate-600">Reviewer: {item.reviewer_notes}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>
    </main>
  );
}
