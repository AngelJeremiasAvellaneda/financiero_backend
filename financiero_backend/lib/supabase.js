import { createClient } from '@supabase/supabase-js';

// Usa la service role key para operaciones server-side (nunca exponerla al cliente)
export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);
