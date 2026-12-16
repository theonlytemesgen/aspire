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
  const { supabase } = await requireEditor();
  const { data, error } = await supabase.rpc("verify_catalog_item", {
    p_entity_type: entityType,
    p_entity_id: entityId,
    p_notes: notes.trim(),
  });
  if (error || data !== true) redirect("/admin?error=verification");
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
  if (entityType === "course") {
    const { data: item, error: readError } = await supabase.from("courses")
      .select("id,verification_status").eq("id", entityId).maybeSingle();
    if (readError || !item || item.verification_status !== "verified") redirect("/admin?error=publish");
  } else {
    const { data: item, error: readError } = await supabase.from("opportunities")
      .select("id,verification_status,opportunity_status,application_open_at,deadline_at")
      .eq("id", entityId).maybeSingle();
    if (readError || !item || item.verification_status !== "verified" ||
        !["open", "upcoming"].includes(item.opportunity_status) ||
        (item.deadline_at && new Date(item.deadline_at).getTime() <= Date.now()) ||
        (item.application_open_at && new Date(item.application_open_at).getTime() > Date.now() && item.opportunity_status === "open") ||
        (item.application_open_at && new Date(item.application_open_at).getTime() <= Date.now() && item.opportunity_status === "upcoming")) {
      redirect("/admin?error=publish");
    }
  }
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
  const { data: item, error: readError } = await supabase.from("opportunities")
    .select("publication_status,verification_status,application_open_at,deadline_at")
    .eq("id", opportunityId).maybeSingle();
  if (readError || !item) redirect("/admin?error=status");

  const now = Date.now();
  const opensAt = item.application_open_at ? new Date(item.application_open_at).getTime() : null;
  const deadline = item.deadline_at ? new Date(item.deadline_at).getTime() : null;
  if ((status === "open" && (
        item.publication_status !== "published" ||
        item.verification_status !== "verified" ||
        (opensAt !== null && opensAt > now) ||
        (deadline !== null && deadline <= now)
      )) ||
      (status === "upcoming" && (
        (opensAt !== null && opensAt <= now) ||
        (deadline !== null && deadline <= now)
      ))) redirect("/admin?error=status");

  const { error } = await supabase.from("opportunities")
    .update({ opportunity_status: status as "upcoming" | "open" | "closed" | "unverified" })
    .eq("id", opportunityId);
  if (error) redirect("/admin?error=status");
  revalidatePath("/admin");
  revalidatePath("/opportunities");
  revalidatePath("/matches");
  redirect("/admin?statusUpdated=1");
}


function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && !!url.hostname;
  } catch {
    return false;
  }
}

export async function updateCatalogItem(formData: FormData) {
  const entityType = formData.get("entityType");
  const entityId = formData.get("entityId");
  const title = formData.get("title");
  const description = formData.get("description");
  const sourceUrl = formData.get("sourceUrl");
  const destinationUrl = formData.get("destinationUrl");
  const organization = formData.get("organization");

  if ((entityType !== "course" && entityType !== "opportunity") ||
      typeof entityId !== "string" || !UUID_PATTERN.test(entityId) ||
      typeof title !== "string" || title.trim().length < 4 || title.trim().length > 160 ||
      typeof description !== "string" || description.trim().length < 20 || description.trim().length > 5000 ||
      typeof sourceUrl !== "string" || !isHttpUrl(sourceUrl.trim()) ||
      typeof destinationUrl !== "string" || !isHttpUrl(destinationUrl.trim()) ||
      (entityType === "opportunity" && (typeof organization !== "string" || organization.trim().length < 2 || organization.trim().length > 160))) {
    redirect("/admin?error=edit");
  }

  const { supabase } = await requireEditor();
  const common = {
    title: title.trim(),
    slug: slugify(title.trim()) + "-" + entityId.slice(0, 8),
    description: description.trim(),
    source_url: sourceUrl.trim(),
    verification_status: "unverified",
    publication_status: "draft",
  };

  if (entityType === "course") {
    const { error } = await supabase.from("courses").update({
      ...common,
      course_url: destinationUrl.trim(),
      last_verified_at: null,
    }).eq("id", entityId);
    if (error) redirect("/admin?error=edit");
    revalidatePath("/courses");
  } else {
    const countries = parseList(formData.get("eligibleCountries"));
    const nationalities = parseList(formData.get("eligibleNationalities"));
    const selectedEducationLevels = formData.getAll("educationLevels").filter((value): value is string => typeof value === "string").map(value => value.trim()).filter(Boolean);
    const educationLevels = selectedEducationLevels.length ? [...new Set(selectedEducationLevels)] : parseList(formData.get("educationLevelsText"));
    const requiredDocuments = parseList(formData.get("requiredDocuments"));
    const academicRequirements = String(formData.get("academicRequirements") ?? "").trim();
    const fundingDetails = String(formData.get("fundingDetails") ?? "").trim();
    const minAgeRaw = String(formData.get("minAge") ?? "").trim();
    const maxAgeRaw = String(formData.get("maxAge") ?? "").trim();
    const minAge = minAgeRaw ? Number(minAgeRaw) : null;
    const maxAge = maxAgeRaw ? Number(maxAgeRaw) : null;
    const fundingType = String(formData.get("fundingType") ?? "");
    const openAt = optionalDate(formData.get("applicationOpenAt"));
    const deadline = optionalDate(formData.get("deadlineAt"));
    const allowedEducation = ["secondary", "undergraduate", "graduate", "postgraduate", "other"];
    if (educationLevels.some(level => !allowedEducation.includes(level)) ||
        (minAge !== null && (!Number.isInteger(minAge) || minAge < 13 || minAge > 100)) ||
        (maxAge !== null && (!Number.isInteger(maxAge) || maxAge < 13 || maxAge > 100)) ||
        (minAge !== null && maxAge !== null && minAge > maxAge) ||
        openAt === undefined || deadline === undefined ||
        (openAt && deadline && openAt > deadline) ||
        academicRequirements.length > 1500 || fundingDetails.length > 1500 ||
        !["fully_funded", "partially_funded", "stipend", "unfunded", "unspecified"].includes(fundingType)) {
      redirect("/admin?error=edit");
    }
    const { error } = await supabase.from("opportunities").update({
      ...common,
      organization: (organization as string).trim(),
      application_url: destinationUrl.trim(),
      eligible_countries: countries,
      eligible_nationalities: nationalities,
      education_levels: educationLevels,
      required_documents: requiredDocuments,
      academic_requirements: academicRequirements || null,
      funding_details: fundingDetails || null,
      min_age: minAge,
      max_age: maxAge,
      funding_type: fundingType,
      application_open_at: openAt,
      deadline_at: deadline,
      verified_at: null,
      opportunity_status: "unverified",
    }).eq("id", entityId);
    if (error) redirect("/admin?error=edit");
    revalidatePath("/opportunities");
    revalidatePath("/matches");
  }
  revalidatePath("/admin");
  redirect("/admin?edited=1");
}


function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 120);
}
function parseList(value: FormDataEntryValue | null, maxItems = 30) {
  if (typeof value !== "string") return [];
  return [...new Set(value.split(/[\n,]/).map(item => item.trim()).filter(Boolean))].slice(0, maxItems);
}
function optionalDate(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || !value.trim()) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export async function createDraftFromSubmission(formData: FormData) {
  const submissionId = formData.get("submissionId");
  const categoryId = formData.get("categoryId");
  const description = formData.get("description");
  const providerName = formData.get("providerName");
  const catalogType = formData.get("catalogType");
  const title = formData.get("title");
  const destinationUrl = formData.get("destinationUrl");
  if (typeof submissionId !== "string" || !UUID_PATTERN.test(submissionId) ||
      typeof categoryId !== "string" || !UUID_PATTERN.test(categoryId) ||
      (catalogType !== "course" && catalogType !== "opportunity") ||
      typeof title !== "string" || title.trim().length < 4 || title.trim().length > 160 ||
      typeof description !== "string" || description.trim().length < 20 || description.trim().length > 5000 ||
      typeof providerName !== "string" || providerName.trim().length < 2 || providerName.trim().length > 160 ||
      typeof destinationUrl !== "string" || !isHttpUrl(destinationUrl.trim())) {
    redirect("/admin/prepare?error=invalid");
  }

  const { supabase } = await requireEditor();
  let details: Record<string, unknown> = {};
  if (catalogType === "course") {
    const price = String(formData.get("priceClassification") ?? "");
    if (!["free", "free_to_audit", "paid", "freemium"].includes(price)) redirect("/admin/prepare?error=invalid");
    details = { priceClassification: price };
  } else {
    const openAt = optionalDate(formData.get("applicationOpenAt"));
    const deadline = optionalDate(formData.get("deadlineAt"));
    const minAgeRaw = String(formData.get("minAge") ?? "").trim();
    const maxAgeRaw = String(formData.get("maxAge") ?? "").trim();
    const minAge = minAgeRaw ? Number(minAgeRaw) : null;
    const maxAge = maxAgeRaw ? Number(maxAgeRaw) : null;
    const funding = String(formData.get("fundingType") ?? "");
    const educationLevels = [...new Set(formData.getAll("educationLevels")
      .filter((value): value is string => typeof value === "string")
      .map(value => value.trim()).filter(Boolean))];
    const academicRequirements = String(formData.get("academicRequirements") ?? "").trim();
    const fundingDetails = String(formData.get("fundingDetails") ?? "").trim();
    if (openAt === undefined || deadline === undefined ||
        (openAt && deadline && openAt > deadline) ||
        (minAge !== null && (!Number.isInteger(minAge) || minAge < 13 || minAge > 100)) ||
        (maxAge !== null && (!Number.isInteger(maxAge) || maxAge < 13 || maxAge > 100)) ||
        (minAge !== null && maxAge !== null && minAge > maxAge) ||
        !["fully_funded", "partially_funded", "stipend", "unfunded", "unspecified"].includes(funding) ||
        educationLevels.some(level => !["secondary", "undergraduate", "graduate", "postgraduate", "other"].includes(level)) ||
        academicRequirements.length > 1500 || fundingDetails.length > 1500) {
      redirect("/admin/prepare?error=eligibility");
    }
    details = {
      minAge, maxAge, fundingType: funding,
      applicationOpenAt: openAt, deadlineAt: deadline,
      eligibleCountries: parseList(formData.get("eligibleCountries")),
      eligibleNationalities: parseList(formData.get("eligibleNationalities")),
      educationLevels,
      requiredDocuments: parseList(formData.get("requiredDocuments")),
      academicRequirements, fundingDetails,
    };
  }

  const { error } = await supabase.rpc("create_catalog_draft_from_submission", {
    p_submission_id: submissionId,
    p_catalog_type: catalogType,
    p_category_id: categoryId,
    p_title: title.trim(),
    p_description: description.trim(),
    p_destination_url: destinationUrl.trim(),
    p_provider_name: providerName.trim(),
    p_details: details,
  });
  if (error) {
    const message = error.message.toLowerCase();
    if (message.includes("already_converted") || message.includes("23505")) {
      redirect("/admin/prepare?error=already-created");
    }
    if (message.includes("not_authorized") || message.includes("42501")) redirect("/dashboard");
    redirect("/admin/prepare?error=create");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/prepare");
  redirect("/admin/prepare?created=1");
}
