export function getNeonPublicEnv() {
  const authUrl = process.env.NEXT_PUBLIC_NEON_AUTH_URL;
  const dataApiUrl = process.env.NEXT_PUBLIC_NEON_DATA_API_URL;

  if (!authUrl || !dataApiUrl) {
    throw new Error(
      "Neon is not configured. Add NEXT_PUBLIC_NEON_AUTH_URL and NEXT_PUBLIC_NEON_DATA_API_URL.",
    );
  }

  return { authUrl, dataApiUrl };
}
