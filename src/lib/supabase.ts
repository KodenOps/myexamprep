import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getSession } from './session';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let client: SupabaseClient | null = null;
let clientToken: string | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  const token = getSession()?.token ?? null;
  if (!client || clientToken !== token) {
    clientToken = token;
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: {
        headers: token
          ? {
              // Row-level security on the database checks this session token.
              'x-session-token': token,
            }
          : {},
      },
    });
  }
  return client;
}
