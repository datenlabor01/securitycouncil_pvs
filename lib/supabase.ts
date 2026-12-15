import { createClient } from '@supabase/supabase-js';

export function getReadOnlyClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('CONFIG_MISSING');
  if (key.startsWith('sb_secret_')) throw new Error('UNSAFE_CREDENTIAL');
  // Legacy Supabase keys are JWTs; refuse anything other than the anon role.
  if (!key.startsWith('sb_publishable_')) {
    try {
      const part = key.split('.')[1];
      const claims = JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));
      if (claims.role !== 'anon') throw new Error('UNSAFE_CREDENTIAL');
    } catch { throw new Error('UNSAFE_CREDENTIAL'); }
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { 'X-Client-Info': 'pv-explorer-readonly/1.0' } },
  });
}
