import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/admin';
import type { AdminRow } from '@/types/db';

export async function findAdminByEmail(email: string): Promise<AdminRow | null> {
  const { data, error } = await supabaseAdmin()
    .from('admins')
    .select('*')
    .eq('email', email.trim().toLowerCase())
    .maybeSingle();
  if (error) throw error;
  return (data as AdminRow | null) ?? null;
}
