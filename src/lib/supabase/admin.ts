import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Service-role client for account deletion, XP awards and AI limits. It bypasses
 * row-level security, so always pass it an id taken from the signed-in session.
 * Never expose this client or SUPABASE_SERVICE_ROLE_KEY to the browser.
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}
