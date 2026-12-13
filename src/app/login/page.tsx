import Link from "next/link";
import { LoginPanel } from "./login-panel";

type LoginPageProps = {
  searchParams: Promise<{ setup?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f7fc] px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-900/5 sm:p-10">
        <Link href="/" className="inline-flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#101B35] text-sm font-black text-white">A.</span>
          <span className="text-sm font-extrabold tracking-[.2em] text-[#101B35]">ASPIRE</span>
        </Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[.18em] text-[#3867F5]">Your next chapter starts here</p>
        <h1 className="mt-3 font-display text-4xl tracking-tight text-[#101B35]">Welcome to ASPIRE.</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">Create an account or sign in to save courses, track opportunities and organize your applications.</p>
        {params.setup && (
          <p role="status" className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
            Sign-in setup is still being completed. Please try again shortly.
          </p>
        )}
        <LoginPanel />
        <p className="mt-7 text-center text-xs leading-5 text-slate-500">Use accurate account information. Keep your password private.</p>
        <Link href="/" className="mt-8 block text-center text-sm font-semibold text-[#3867F5] hover:underline">← Back to home</Link>
      </section>
    </main>
  );
}
