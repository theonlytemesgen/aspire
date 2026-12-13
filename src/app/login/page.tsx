import Link from "next/link";
import { signInWithGoogle } from "./actions";

type LoginPageProps = {
  searchParams: Promise<{ next?: string; setup?: string; error?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const next = params.next?.startsWith("/") && !params.next.startsWith("//")
    ? params.next
    : "/dashboard";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f7fc] px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-900/5 sm:p-10">
        <Link href="/" className="inline-flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#101B35] text-sm font-black text-white">A.</span>
          <span className="text-sm font-extrabold tracking-[.2em] text-[#101B35]">ASPIRE</span>
        </Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[.18em] text-[#3867F5]">Your next chapter starts here</p>
        <h1 className="mt-3 font-display text-4xl tracking-tight text-[#101B35]">Welcome back.</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">Sign in to save courses, track opportunities and organize your applications.</p>

        {params.setup && (
          <p role="status" className="mt-6 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
            Account sign-in is being configured. Please try again after the platform setup is complete.
          </p>
        )}
        {params.error && (
          <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
            Sign-in could not be started. Please try again.
          </p>
        )}

        <form action={signInWithGoogle} className="mt-8">
          <input type="hidden" name="next" value={next} />
          <button type="submit" className="flex w-full items-center justify-center gap-3 rounded-full bg-[#101B35] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#20345f] focus:outline-none focus:ring-4 focus:ring-blue-100">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.05 5.05 0 0 1-2.2 3.31v2.77h3.57c2.09-1.92 3.27-4.74 3.27-8.09Z"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"/>
              <path d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.43.34-2.1V7.06H2.15A11 11 0 0 0 1 12c0 1.78.43 3.46 1.15 4.94l3.69-2.84Z"/>
              <path d="M12 5.37c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1a11 11 0 0 0-9.85 6.06l3.69 2.84C6.71 7.3 9.14 5.37 12 5.37Z"/>
            </svg>
            Continue with Google
          </button>
        </form>
        <p className="mt-7 text-center text-xs leading-5 text-slate-500">
          By continuing, you agree to use ASPIRE respectfully and provide accurate account information.
        </p>
        <Link href="/" className="mt-8 block text-center text-sm font-semibold text-[#3867F5] hover:underline">← Back to home</Link>
      </section>
    </main>
  );
}
