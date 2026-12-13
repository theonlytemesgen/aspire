"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signInWithGoogle(formData: FormData) {
  const requestedNext = formData.get("next");
  const next = typeof requestedNext === "string" &&
    requestedNext.startsWith("/") &&
    !requestedNext.startsWith("//") &&
    !requestedNext.includes("\\")
    ? requestedNext
    : "/dashboard";

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    redirect("/login?setup=required");
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL;
  if (!origin) redirect("/login?setup=required");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: origin.replace(/\/$/, "") + "/auth/callback?next=" + encodeURIComponent(next),
      queryParams: { access_type: "offline", prompt: "consent" },
    },
  });

  if (error || !data.url) redirect("/login?error=oauth_start");
  redirect(data.url);
}
