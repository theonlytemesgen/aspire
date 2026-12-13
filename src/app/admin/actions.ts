"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
async function requireEditor() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");
  const { data: roles, error } = await supabase.from("user_roles").select("role")
    .eq("user_id", user.id).in("role", ["admin", "editor"]).limit(1);
  if (error || !roles?.length) redirect("/dashboard");
  return { supabase, user };
}
export async function reviewSubmission(formData: FormData) {
  const submissionId = formData.get("submissionId");
  const decision = formData.get("decision");
  const notes = formData.get("notes");
  if (typeof submissionId !== "string" || !UUID_PATTERN.test(submissionId) ||
      !["approved", "rejected", "needs_changes"].includes(String(decision)) ||
      (typeof notes === "string" && notes.length > 1000)) redirect("/admin?error=invalid");
  const { supabase, user } = await requireEditor();
  const { data: submission, error } = await supabase.from("content_submissions").update({
    review_status: decision, reviewer_id: user.id,
    reviewer_notes: typeof notes === "string" ? notes.trim() || null : null,
    reviewed_at: new Date().toISOString(),
  }).eq("id", submissionId).eq("review_status", "pending")
    .select("id,submitted_by,title").maybeSingle();
  if (error || !submission) redirect("/admin?error=review");
  const title = submission.title;
  const body = decision === "approved"
    ? "Your suggestion “" + title + "” was approved for catalog preparation. It is not published yet."
    : decision === "needs_changes"
      ? "Your suggestion “" + title + "” needs changes. Review the feedback on your submissions page."
      : "Your suggestion “" + title + "” was not accepted for the ASPIRE catalog.";
  await supabase.from("notifications").insert({
    user_id: submission.submitted_by, title: "Your ASPIRE suggestion was reviewed",
    body, notification_type: "account", action_url: "/submit",
  });
  revalidatePath("/admin"); revalidatePath("/submit");
  redirect("/admin?reviewed=1");
}
export async function verifyCatalogItem(formData: FormData) {
  const entityType = formData.get("entityType");
  const entityId = formData.get("entityId");
  const notes = formData.get("notes");
  if ((entityType !== "course" && entityType !== "opportunity") ||
      typeof entityId !== "string" || !UUID_PATTERN.test(entityId) ||
      typeof notes !== "string" || notes.trim().length < 8 || notes.length > 1000) redirect("/admin?error=verification");
  const { supabase, user } = await requireEditor();
  const table = entityType === "course" ? "courses" : "opportunities";
  const timestampColumn = entityType === "course" ? "last_verified_at" : "verified_at";
  const { data: item, error: readError } = await supabase.from(table)
    .select("id,source_url").eq("id", entityId).maybeSingle();
  if (readError || !item?.source_url) redirect("/admin?error=verification");
  const timestamp = new Date().toISOString();
  const { error } = await supabase.from(table).update({
    verification_status: "verified", [timestampColumn]: timestamp,
  }).eq("id", entityId);
  if (error) redirect("/admin?error=verification");
  const { error: logError } = await supabase.from("verification_logs").insert({
    entity_type: entityType, entity_id: entityId, source_url: item.source_url,
    verification_status: "verified", notes: notes.trim(), reviewer_id: user.id, verified_at: timestamp,
  });
  if (logError) redirect("/admin?error=verification-log");
  revalidatePath("/admin"); revalidatePath(entityType === "course" ? "/courses" : "/opportunities");
  redirect("/admin?verified=1");
}
export async function publishCatalogItem(formData: FormData) {
  const entityType = formData.get("entityType");
  const entityId = formData.get("entityId");
  if ((entityType !== "course" && entityType !== "opportunity") ||
      typeof entityId !== "string" || !UUID_PATTERN.test(entityId)) redirect("/admin?error=publish");
  const { supabase } = await requireEditor();
  const table = entityType === "course" ? "courses" : "opportunities";
  const { data: item, error: readError } = await supabase.from(table)
    .select("id,verification_status,opportunity_status").eq("id", entityId).maybeSingle();
  if (readError || !item || item.verification_status !== "verified" || (entityType === "opportunity" && !["open", "upcoming"].includes(item.opportunity_status))) redirect("/admin?error=publish");
  const { error } = await supabase.from(table).update({ publication_status: "published" }).eq("id", entityId);
  if (error) redirect("/admin?error=publish");
  revalidatePath("/admin"); revalidatePath(entityType === "course" ? "/courses" : "/opportunities");
  redirect("/admin?published=1");
}


export async function updateOpportunityStatus(formData: FormData) {
  const opportunityId = formData.get("opportunityId");
  const status = formData.get("status");
  if (typeof opportunityId !== "string" || !UUID_PATTERN.test(opportunityId) ||
      !["upcoming", "open", "closed", "unverified"].includes(String(status))) {
    redirect("/admin?error=status");
  }
  const { supabase } = await requireEditor();
  const { error } = await supabase.from("opportunities")
    .update({ opportunity_status: status })
    .eq("id", opportunityId);
  if (error) redirect("/admin?error=status");
  revalidatePath("/admin");
  revalidatePath("/opportunities");
  redirect("/admin?statusUpdated=1");
}
