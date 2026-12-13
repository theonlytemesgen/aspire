import { createClient } from "@/lib/supabase/server";
import PrepareCatalogPage from "./prepare-client";

export default async function PreparePage() {
  const supabase = await createClient();
  const [submissions, courses, opportunities] = await Promise.all([
    supabase.from("content_submissions").select("id,title,content_type,source_url,submission_data").eq("review_status","approved").order("reviewed_at",{ascending:false}).limit(50),
    supabase.from("course_categories").select("id,name").eq("is_active",true).order("sort_order"),
    supabase.from("opportunity_categories").select("id,name").eq("is_active",true).order("sort_order"),
  ]);
  return <PrepareCatalogPage submissions={(submissions.data ?? []) as never}
    courseCategories={courses.data ?? []} opportunityCategories={opportunities.data ?? []}/>;
}
