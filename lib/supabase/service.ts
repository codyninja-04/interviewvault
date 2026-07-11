import { createClient as createSupabaseClient } from '@supabase/supabase-js';

// A service role client that bypasses RLS. Reserved for trusted server side work
// that needs to reach past a single request session. Never import this into
// anything that runs from a browser request.
export function createServiceClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
    }
  );
}
