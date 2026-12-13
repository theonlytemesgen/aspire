"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function saveOpportunity(formData: FormData) {
  const opportunityId = formData.get("opportunityId");
  const returnTo = formData.get("returnTo");
  const destination = typeof returnTo === "string" &&
    returnTo.startsWith("/opportunities") &&
    !returnTo.startsWith("//") &&
    !returnTo.includes("\\")
    ? returnTo
    : "/opportunities";

  if (typeof opportunityId !== "string" || !UUID_PATTERN.test(opportunityId)) {
    redirect(destination + (destination.includes("?") ? "&" : "?") + "save=error");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=" + encodeURIComponent(destination));

  const { error } = await supabase.from("saved_opportunities").upsert(
    { user_id: user.id, opportunity_id: opportunityId },
    { onConflict: "user_id,opportunity_id", ignoreDuplicates: true },
  );

  revalidatePath("/opportunities");
  revalidatePath("/dashboard");
  redirect(destination + (destination.includes("?") ? "&" : "?") + (error ? "save=error" : "saved=1"));
}


export async function startApplication(formData: FormData) {
  const opportunityId = formData.get("opportunityId");
  const returnTo = formData.get("returnTo");
  const destination = typeof returnTo === "string" &&
    returnTo.startsWith("/opportunities") &&
    !returnTo.startsWith("//") &&
    !returnTo.includes("\\")
    ? returnTo
    : "/opportunities";

  if (typeof opportunityId !== "string" || !UUID_PATTERN.test(opportunityId)) {
    redirect(destination + (destination.includes("?") ? "&" : "?") + "application=error");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=" + encodeURIComponent(destination));

  const { error } = await supabase.from("applications").upsert(
    { user_id: user.id, opportunity_id: opportunityId, status: "interested" },
    { onConflict: "user_id,opportunity_id", ignoreDuplicates: true },
  );

  revalidatePath("/opportunities");
  revalidatePath("/dashboard");
  redirect(destination + (destination.includes("?") ? "&" : "?") + (error ? "application=error" : "application=started"));
}
