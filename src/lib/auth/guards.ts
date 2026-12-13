import "server-only";

import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";

export async function requireUser() {
  const { data } = await getAuth().getSession();
  if (!data?.user?.id) redirect("/login");

  const sql = getDb();
  await sql`
    insert into public.profiles (id, full_name)
    values (${data.user.id}::uuid, ${data.user.name ?? null})
    on conflict (id) do update
      set full_name = coalesce(public.profiles.full_name, excluded.full_name)
  `;
  await sql`
    insert into public.user_roles (user_id, role)
    values (${data.user.id}::uuid, 'student')
    on conflict (user_id, role) do nothing
  `;

  return data.user;
}

export async function requireRole(allowedRoles: Array<"editor" | "admin">) {
  const user = await requireUser();
  const sql = getDb();
  const rows = await sql`
    select role from public.user_roles
    where user_id = ${user.id}::uuid and role = any(${allowedRoles}::text[])
    limit 1
  `;
  if (rows.length === 0) redirect("/dashboard");
  return user;
}
