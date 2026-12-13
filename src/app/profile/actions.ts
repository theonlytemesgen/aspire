"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const EDUCATION_LEVELS = ["secondary","undergraduate","graduate","postgraduate","other"] as const;

export async function updateStudentProfile(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/profile");
  const fullName = String(formData.get("fullName") ?? "").trim();
  const country = String(formData.get("country") ?? "").trim();
  const nationality = String(formData.get("nationality") ?? "").trim();
  const education = String(formData.get("educationLevel") ?? "");
  const institution = String(formData.get("institution") ?? "").trim();
  const ageRaw = String(formData.get("age") ?? "").trim();
  const age = ageRaw ? Number(ageRaw) : null;
  if (fullName.length > 100 || country.length < 2 || country.length > 100 ||
      (education && !EDUCATION_LEVELS.includes(education as typeof EDUCATION_LEVELS[number])) ||
      nationality.length > 100 || institution.length > 160 || (age !== null && (!Number.isInteger(age) || age < 13 || age > 100))) {
    redirect("/profile?error=invalid");
  }
  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    full_name: fullName || null,
    country_of_residence: country,
    nationality: nationality || null,
    education_level: education || null,
    institution: institution || null,
    age_years: age,
  }, { onConflict: "id" });
  if (error) redirect("/profile?error=save");
  revalidatePath("/profile");
  revalidatePath("/matches");
  redirect("/profile?updated=1");
}
