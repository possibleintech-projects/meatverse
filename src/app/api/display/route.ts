import { fail, ok } from '@/lib/api/response';
import { getDisplayBoard } from '@/lib/db/orders';
import { isSupabaseConfigured } from '@/lib/supabase/admin';

export async function GET() {
  if (!isSupabaseConfigured()) return ok({ preparing: [], ready: [] });
  try {
    return ok(await getDisplayBoard());
  } catch (error) {
    return fail('Could not load the board', 500, error);
  }
}
