"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function validHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function submitContent(formData: FormData) {
  const contentType = formData.get("contentType");
  const title = formData.get("title");
  const sourceUrl = formData.get("sourceUrl");
  const description = formData.get("description");
  const organization = formData.get("organization");

  if (
    (contentType !== "course" && contentType !== "opportunity") ||
    typeof title !== "string" || title.trim().length < 4 || title.trim().length > 160 ||
    typeof sourceUrl !== "string" || !validHttpUrl(sourceUrl.trim()) ||
    typeof description !== "string" || description.trim().length < 20 || description.trim().length > 3000 ||
    (contentType === "opportunity" && (typeof organization !== "string" || organization.trim().length < 2 || organization.trim().length > 160))
  ) {
    redirect("/submit?error=invalid");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/submit");

  const submissionData = contentType === "course"
    ? { description: description.trim() }
    : { description: description.trim(), organization: (organization as string).trim() };

  const { error } = await supabase.from("content_submissions").insert({
    submitted_by: user.id,
    content_type: contentType,
    title: title.trim(),
    source_url: sourceUrl.trim(),
    submission_data: submissionData,
  });

  if (error) redirect("/submit?error=save");
  revalidatePath("/admin");
  redirect("/submit?submitted=1");
}
