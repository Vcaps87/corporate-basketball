import { createClient } from "@supabase/supabase-js";
import { getSupabaseAdminEnv } from "@/lib/config";

export function createAdminClient() {
  const { supabaseUrl, supabaseSecretKey } = getSupabaseAdminEnv();

  return createClient(supabaseUrl, supabaseSecretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}
