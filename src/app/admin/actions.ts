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
      typeof destinationUrl !== "string" || !/^https?:\/\//i.test(destinationUrl.trim())) {
    redirect("/admin/prepare?error=invalid");
  }
  const { supabase, user } = await requireEditor();
  const { data: submission, error: submissionError } = await supabase.from("content_submissions")
    .select("id,content_type,title,source_url,submission_data,review_status,catalog_record_id")
    .eq("id", submissionId).maybeSingle();
  if (submissionError || !submission || submission.review_status !== "approved" ||
      submission.content_type !== catalogType) redirect("/admin/prepare?error=not-approved");
  if (submission.catalog_record_id) redirect("/admin/prepare?error=already-created");
  const slug = slugify(title.trim()) + "-" + submission.id.slice(0, 8);
  let recordId: string | null = null;
  if (catalogType === "course") {
    if (typeof providerName !== "string" || providerName.trim().length < 2 || providerName.trim().length > 160) redirect("/admin/prepare?error=provider");
    const { data: provider, error: providerError } = await supabase.from("course_providers")
      .upsert({ name: providerName.trim() }, { onConflict: "name" }).select("id").single();
    if (providerError || !provider) redirect("/admin/prepare?error=provider");
    const price = String(formData.get("priceClassification") ?? "");
    if (!["free","free_to_audit","paid","freemium"].includes(String(price))) redirect("/admin/prepare?error=invalid");
    const { data: course, error } = await supabase.from("courses").insert({
      provider_id: provider.id, category_id: categoryId, title: title.trim(), slug,
      description: description.trim(), price_classification: price,
      course_url: destinationUrl.trim(), source_url: submission.source_url,
      created_by: user.id, verification_status: "unverified", publication_status: "draft",
    }).select("id").single();
    if (error || !course) redirect("/admin/prepare?error=create");
    recordId = course.id;
  } else {
    const organization = typeof providerName === "string" ? providerName.trim() : "";
    if (organization.length < 2 || organization.length > 160) redirect("/admin/prepare?error=organization");
    const openAt = optionalDate(formData.get("applicationOpenAt"));
    const deadline = optionalDate(formData.get("deadlineAt"));
    if (openAt === undefined || deadline === undefined || (openAt && deadline && openAt > deadline)) redirect("/admin/prepare?error=dates");
    const minAgeRaw = formData.get("minAge");
    const maxAgeRaw = formData.get("maxAge");
    const minAge = typeof minAgeRaw === "string" && minAgeRaw ? Number(minAgeRaw) : null;
    const maxAge = typeof maxAgeRaw === "string" && maxAgeRaw ? Number(maxAgeRaw) : null;
    if ((minAge !== null && (!Number.isInteger(minAge) || minAge < 13 || minAge > 100)) ||
        (maxAge !== null && (!Number.isInteger(maxAge) || maxAge < 13 || maxAge > 100)) ||
        (minAge !== null && maxAge !== null && minAge > maxAge)) redirect("/admin/prepare?error=ages");
    const funding = String(formData.get("fundingType") ?? "");
    const countries = parseList(formData.get("eligibleCountries"));
    const nationalities = parseList(formData.get("eligibleNationalities"));
    const educationLevels = [...new Set(formData.getAll("educationLevels").filter((value): value is string => typeof value === "string").map(value => value.trim()).filter(Boolean))];
    const requiredDocuments = parseList(formData.get("requiredDocuments"));
    const academicRequirements = String(formData.get("academicRequirements") ?? "").trim();
    const fundingDetails = String(formData.get("fundingDetails") ?? "").trim();
    const allowedEducation = ["secondary","undergraduate","graduate","postgraduate","other"];
    if (educationLevels.some(level => !allowedEducation.includes(level)) ||
        academicRequirements.length > 1500 || fundingDetails.length > 1500) redirect("/admin/prepare?error=eligibility");
    if (!["fully_funded","partially_funded","stipend","unfunded","unspecified"].includes(String(funding))) redirect("/admin/prepare?error=invalid");
    const { data: opportunity, error } = await supabase.from("opportunities").insert({
      category_id: categoryId, title: title.trim(), slug, organization,
      description: description.trim(), eligible_countries: countries, eligible_nationalities: nationalities,
      education_levels: educationLevels, academic_requirements: academicRequirements || null,
      required_documents: requiredDocuments, funding_details: fundingDetails || null,
      min_age: minAge, max_age: maxAge, funding_type: funding,
      application_open_at: openAt, deadline_at: deadline,
      application_url: destinationUrl.trim(), source_url: submission.source_url,
      created_by: user.id, verification_status: "unverified",
      opportunity_status: "unverified", publication_status: "draft",
    }).select("id").single();
    if (error || !opportunity) redirect("/admin/prepare?error=create");
    recordId = opportunity.id;
  }
  const { data: linkedSubmission, error: updateError } = await supabase.from("content_submissions").update({
    catalog_record_id: recordId, catalog_record_type: catalogType,
  }).eq("id", submission.id).eq("review_status", "approved").is("catalog_record_id", null).select("id").maybeSingle();
  if (updateError || !linkedSubmission) {
    if (recordId) await supabase.from(catalogType === "course" ? "courses" : "opportunities").delete().eq("id", recordId);
    redirect("/admin/prepare?error=link");
  }
  revalidatePath("/admin"); revalidatePath("/admin/prepare");
  redirect("/admin/prepare?created=1");
}
