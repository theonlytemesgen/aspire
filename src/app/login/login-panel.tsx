"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

export function LoginPanel() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function signInWithGoogle() {
    setBusy(true);
    setMessage("");
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });
      if (result.error) setMessage(result.error.message || "Google sign-in could not be started.");
    } catch {
      setMessage("Google sign-in is not configured yet. Please try again later.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const result = mode === "signin"
        ? await authClient.signIn.email({ email: email.trim().toLowerCase(), password })
        : await authClient.signUp.email({ email: email.trim().toLowerCase(), password, name: name.trim() });
      if (result.error) {
        setMessage(result.error.message || "Authentication failed. Please try again.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      console.error("ASPIRE authentication request failed.", error);
      setMessage(error instanceof TypeError
        ? "ASPIRE could not reach the authentication service. Check your connection and try again."
        : "ASPIRE could not complete that authentication request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8">
      <div className="mb-5 grid grid-cols-2 rounded-full bg-slate-100 p-1 text-sm font-semibold">
        <button type="button" onClick={() => { setMode("signin"); setMessage(""); }} className={`rounded-full px-4 py-2.5 transition ${mode === "signin" ? "bg-white text-[#101B35] shadow-sm" : "text-slate-500"}`}>Sign in</button>
        <button type="button" onClick={() => { setMode("signup"); setMessage(""); }} className={`rounded-full px-4 py-2.5 transition ${mode === "signup" ? "bg-white text-[#101B35] shadow-sm" : "text-slate-500"}`}>Create account</button>
      </div>
      <form onSubmit={submit} className="space-y-4">
        {mode === "signup" && (
          <label className="block text-sm font-semibold text-slate-700">
            Full name
            <input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50" />
          </label>
        )}
        <label className="block text-sm font-semibold text-slate-700">
          Email address
          <input required type="email" maxLength={254} autoCapitalize="none" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50" />
        </label>
        <label className="block text-sm font-semibold text-slate-700">
          Password
          <input required minLength={8} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signin" ? "current-password" : "new-password"} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50" />
        </label>
        {message && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{message}</p>}
        <button disabled={busy} type="submit" className="w-full rounded-full bg-[#101B35] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#20345f] disabled:cursor-not-allowed disabled:opacity-60">
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
        </button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200" />Google sign-in<span className="h-px flex-1 bg-slate-200" /></div>
      <button type="button" disabled={busy} onClick={signInWithGoogle} className="w-full rounded-full border border-slate-200 px-5 py-3.5 text-sm font-semibold text-[#101B35] transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60">
        Continue with Google
      </button>
      <p className="mt-3 text-center text-xs leading-5 text-slate-500">Google sign-in is not enabled yet. Email and password sign-in are available; Google sign-in requires ASPIRE’s production OAuth credentials.</p>
    </div>
  );
}
