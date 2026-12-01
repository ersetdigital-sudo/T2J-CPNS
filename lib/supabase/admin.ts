import "server-only";

import { createClient } from "@supabase/supabase-js";

/**
 * Service-role client. NEVER import this into a client component or expose it
 * to the browser. It bypasses RLS.
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false },
    },
  );
}