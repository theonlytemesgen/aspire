import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import PrepareCatalogPage from "./prepare-client";

export default async function PreparePage({ searchParams }: { searchParams: Promise<{ created?: string; error?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin/prepare");
  const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id).in("role", ["admin","editor"]).limit(1);
  if (!roles?.length) redirect("/dashboard");
  const [submissions, courses, opportunities] = await Promise.all([
    supabase.from("content_submissions").select("id,title,content_type,source_url,submission_data,catalog_record_id").eq("review_status","approved").order("reviewed_at",{ascending:false}).limit(50),
    supabase.from("course_categories").select("id,name").eq("is_active",true).order("sort_order"),
    supabase.from("opportunity_categories").select("id,name").eq("is_active",true).order("sort_order"),
  ]);
  return <PrepareCatalogPage message={params.created ? "created" : params.error} submissions={(submissions.data ?? []) as never}
    courseCategories={courses.data ?? []} opportunityCategories={opportunities.data ?? []}/>;
}
