import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getOrCreateDeviceKey } from './device';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: {
        headers: {
          // Row-level security on the database checks this header so a device can only touch its own rows.
          'x-device-key': getOrCreateDeviceKey(),
        },
      },
    });
  }
  return client;
}
