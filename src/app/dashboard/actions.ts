"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getAuth } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

export async function signOut() {
  await getAuth().signOut();
  redirect("/");
}


const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const STATUSES = ["interested","preparing","submitted","accepted","rejected","withdrawn"] as const;

async function requireStudent() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard");
  return { supabase, user };
}

export async function updateApplicationStatus(formData: FormData) {
  const applicationId = formData.get("applicationId");
  const status = formData.get("status");
  if (typeof applicationId !== "string" || !UUID_PATTERN.test(applicationId) ||
      !STATUSES.includes(status as typeof STATUSES[number])) redirect("/dashboard?error=application");
  const { supabase, user } = await requireStudent();
  const update: { status: typeof STATUSES[number]; submitted_at?: string | null } = {
    status: status as typeof STATUSES[number],
  };
  if (status === "submitted") update.submitted_at = new Date().toISOString();
  const { error } = await supabase.from("applications").update(update)
    .eq("id", applicationId).eq("user_id", user.id);
  if (error) redirect("/dashboard?error=application");
  revalidatePath("/dashboard");
  redirect("/dashboard?updated=1");
}

export async function addChecklistTask(formData: FormData) {
  const applicationId = formData.get("applicationId");
  const task = formData.get("task");
  if (typeof applicationId !== "string" || !UUID_PATTERN.test(applicationId) ||
      typeof task !== "string" || task.trim().length < 2 || task.trim().length > 180) {
    redirect("/dashboard?error=task");
  }
  const { supabase, user } = await requireStudent();
  const { data: application, error: lookupError } = await supabase.from("applications")
    .select("id").eq("id", applicationId).eq("user_id", user.id).maybeSingle();
  if (lookupError || !application) redirect("/dashboard?error=task");
  const { error } = await supabase.from("application_checklists").insert({
    application_id: applicationId, user_id: user.id, task: task.trim(),
  });
  if (error) redirect("/dashboard?error=task");
  revalidatePath("/dashboard");
  redirect("/dashboard?updated=1");
}

export async function toggleChecklistTask(formData: FormData) {
  const taskId = formData.get("taskId");
  const completed = formData.get("completed");
  if (typeof taskId !== "string" || !UUID_PATTERN.test(taskId) ||
      (completed !== "true" && completed !== "false")) redirect("/dashboard?error=task");
  const { supabase, user } = await requireStudent();
  const { error } = await supabase.from("application_checklists")
    .update({ is_completed: completed === "true" })
    .eq("id", taskId).eq("user_id", user.id);
  if (error) redirect("/dashboard?error=task");
  revalidatePath("/dashboard");
  redirect("/dashboard?updated=1");
}


export async function createApplicationReminder(formData: FormData) {
  const applicationId = formData.get("applicationId");
  const remindAtValue = formData.get("remindAt");
  if (typeof applicationId !== "string" || !UUID_PATTERN.test(applicationId) ||
      typeof remindAtValue !== "string" || !remindAtValue) redirect("/dashboard?error=reminder");
  const remindAt = new Date(remindAtValue);
  if (!Number.isFinite(remindAt.getTime()) || remindAt.getTime() <= Date.now()) {
    redirect("/dashboard?error=reminder");
  }
  const { supabase, user } = await requireStudent();
  const { data: application, error: lookupError } = await supabase.from("applications")
    .select("id").eq("id", applicationId).eq("user_id", user.id).maybeSingle();
  if (lookupError || !application) redirect("/dashboard?error=reminder");
  const { error } = await supabase.from("reminders").insert({
    user_id: user.id, application_id: applicationId,
    remind_at: remindAt.toISOString(), channel: "in_app",
  });
  if (error) redirect("/dashboard?error=reminder");
  revalidatePath("/dashboard");
  redirect("/dashboard?updated=1");
}
