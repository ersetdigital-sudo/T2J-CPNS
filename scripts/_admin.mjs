// Shared test credential helper. Admin credentials come from env vars so no
// real password is ever committed. Local runs: `node --env-file=.env.test.local …`
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@skdready.local";
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

export function requireEnv() {
  const missing = [];
  if (!SUPABASE_URL) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!SUPABASE_KEY) missing.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  if (!ADMIN_PASSWORD) missing.push("ADMIN_PASSWORD");
  if (missing.length) {
    throw new Error(
      `Missing env: ${missing.join(", ")}. Run with --env-file=.env.test.local (create it locally, do not commit).`,
    );
  }
}

export async function loginAdmin() {
  requireEnv();
  const r = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });
  const j = await r.json();
  if (!j.access_token) throw new Error("admin login failed: " + JSON.stringify(j));
  return j.access_token;
}

export function adminHeaders(token) {
  return {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };
}