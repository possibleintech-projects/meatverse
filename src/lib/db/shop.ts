import 'server-only';
import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase/admin';
import type { ShopState } from '@/types/checkout';
import type { ShopRow } from '@/types/db';

export async function getShopState(): Promise<ShopState> {
  if (!isSupabaseConfigured()) return { isOpen: false };
  const { data, error } = await supabaseAdmin().from('shop_settings').select('*').eq('id', 1).maybeSingle();
  if (error) throw error;
  return { isOpen: (data as ShopRow | null)?.is_open ?? true };
}

export async function setShopOpen(isOpen: boolean): Promise<ShopState> {
  const { data, error } = await supabaseAdmin()
    .from('shop_settings')
    .upsert({ id: 1, is_open: isOpen, updated_at: new Date().toISOString() })
    .select()
    .single();
  if (error) throw error;
  return { isOpen: (data as ShopRow).is_open };
}
