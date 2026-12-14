"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SLUG_PATTERN = /^[a-z0-9-]{1,80}$/;

export async function toggleCourseProgress(formData: FormData) {
  const courseId = formData.get("courseId");
  const completedValue = formData.get("completed");
  const subjectSlug = formData.get("subjectSlug");

  if (
    typeof courseId !== "string" || !UUID_PATTERN.test(courseId) ||
    (completedValue !== "true" && completedValue !== "false") ||
    typeof subjectSlug !== "string" || !SLUG_PATTERN.test(subjectSlug)
  ) {
    redirect("/subjects");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=" + encodeURIComponent("/subjects/" + subjectSlug));

  const { data: course, error: courseError } = await supabase.from("courses")
    .select("id")
    .eq("id", courseId)
    .eq("publication_status", "published")
    .eq("verification_status", "verified")
    .maybeSingle();

  if (courseError || !course) redirect("/subjects/" + subjectSlug + "?progress=error");

  const isCompleted = completedValue === "true";
  const { error } = await supabase.from("course_progress").upsert({
    user_id: user.id,
    course_id: courseId,
    is_completed: isCompleted,
    completed_at: isCompleted ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id,course_id" });

  if (error) redirect("/subjects/" + subjectSlug + "?progress=error");

  revalidatePath("/subjects/" + subjectSlug);
  revalidatePath("/dashboard");
}
