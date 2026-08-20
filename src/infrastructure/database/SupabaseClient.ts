import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { getEnv } from '../config/env';

let anonClient: SupabaseClient | null = null;
let serviceRoleClient: SupabaseClient | null = null;

/**
 * Returns a public Supabase client using Anon key for user/client scoped interactions.
 */
export function getSupabaseAnonClient(): SupabaseClient {
  if (!anonClient) {
    const env = getEnv();
    if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
      throw new Error(
        'Supabase configuration missing: SUPABASE_URL and SUPABASE_ANON_KEY must be provided in environment'
      );
    }
    anonClient = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return anonClient;
}

/**
 * Returns an administrative Supabase client using Service Role key for backend/system operations.
 * CRITICAL: NEVER expose this client or the service role key to frontend code!
 */
export function getSupabaseServiceRoleClient(): SupabaseClient {
  if (!serviceRoleClient) {
    const env = getEnv();
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error(
        'Supabase Admin configuration missing: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be provided'
      );
    }
    serviceRoleClient = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return serviceRoleClient;
}

/**
 * Checks if Supabase connection credentials are fully configured.
 */
export function isSupabaseConfigured(): boolean {
  const env = getEnv();
  return Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY);
}
