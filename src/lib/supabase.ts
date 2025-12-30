import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    "Missing Supabase environment variables. Please check your .env file.\n" +
      "Required: VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY"
  );
}

/**
 * Supabase client for public (anonymous) operations.
 * Uses publishable key (modern) instead of legacy anon key.
 * No authentication helpers used (Article IX - no auth in MVP).
 */
export const supabase = createClient<Database>(
  supabaseUrl,
  supabasePublishableKey,
  {
    auth: {
      persistSession: false, // No auth in MVP
      autoRefreshToken: false, // No auth in MVP
      detectSessionInUrl: false, // No auth in MVP
    },
  }
);

