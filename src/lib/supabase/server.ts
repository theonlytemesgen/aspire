import { createClient as createNeonClient } from "@neon/neon-js/supabase";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();
  const authUrl = process.env.NEXT_PUBLIC_NEON_AUTH_URL;
  const dataApiUrl =
    process.env.NEON_DATA_API_URL ??
    process.env.NEXT_PUBLIC_NEON_DATA_API_URL;

  if (!authUrl || !dataApiUrl) {
    throw new Error("Neon Auth and Data API URLs must be configured.");
  }

  const cookieHeader = cookieStore
    .getAll()
    .map(({ name, value }) => `${name}=${value}`)
    .join("; ");

  return createNeonClient({
    auth: {
      url: authUrl,
      allowAnonymous: true,
      fetchOptions: {
        headers: { Cookie: cookieHeader },
      },
    },
    dataApi: { url: dataApiUrl },
  });
}
