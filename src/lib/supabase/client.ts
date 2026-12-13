"use client";

import { createClient as createNeonClient } from "@neon/neon-js/supabase";

let browserClient: ReturnType<typeof createNeonClient> | undefined;

export function createClient() {
  if (!browserClient) {
    const authUrl = process.env.NEXT_PUBLIC_NEON_AUTH_URL;
    const dataApiUrl = process.env.NEXT_PUBLIC_NEON_DATA_API_URL;

    if (!authUrl || !dataApiUrl) {
      throw new Error("Neon Auth and Data API URLs must be configured.");
    }

    browserClient = createNeonClient({
      auth: { url: authUrl, allowAnonymous: true },
      dataApi: { url: dataApiUrl },
    });
  }

  return browserClient;
}
