"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function saveCourse(formData: FormData) {
  const courseId = formData.get("courseId");
  const returnTo = formData.get("returnTo");
  const destination = typeof returnTo === "string" &&
    returnTo.startsWith("/courses") &&
    !returnTo.startsWith("//") &&
    !returnTo.includes("\\")
    ? returnTo
    : "/courses";

  if (typeof courseId !== "string" || !UUID_PATTERN.test(courseId)) {
    redirect(destination + (destination.includes("?") ? "&" : "?") + "save=error");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=" + encodeURIComponent(destination));

  const { error } = await supabase.from("saved_courses").upsert(
    { user_id: user.id, course_id: courseId },
    { onConflict: "user_id,course_id", ignoreDuplicates: true },
  );

  revalidatePath("/courses");
  revalidatePath("/dashboard");
  redirect(destination + (destination.includes("?") ? "&" : "?") + (error ? "save=error" : "saved=1"));
}
