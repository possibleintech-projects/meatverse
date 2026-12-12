/**
 * Creates dummy paid orders for testing the admin queue, display board and token page.
 * Uses real active menu items and the real mark_order_paid function, so tokens follow
 * today's IST sequence. Dummy orders are tagged with a DUMMY- merchant id.
 *
 *   npm run db:dummy-orders            # 8 orders (2 of them already preparing)
 *   npm run db:dummy-orders -- 12      # custom count
 *   npm run db:dummy-orders -- --clear # delete every dummy order
 */
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const DUMMY_PREFIX = 'DUMMY-';
const NAMES = ['Arun', 'Priya', 'Karthik', 'Divya', 'Rahul', 'Sneha', 'Vijay', 'Meena', 'Farhan', 'Lakshmi', 'Suresh', 'Nisha'];
const NOTES = ['', '', '', 'Extra spicy please', 'No onion', ''];

type MenuRow = { id: string; name: string; price_inr: number; menu_categories: { name: string } | null };

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

async function clearDummies() {
  const { data, error } = await db.from('orders').delete().like('phonepe_merchant_order_id', `${DUMMY_PREFIX}%`).select('id');
  if (error) throw error;
  console.log(`Deleted ${data.length} dummy orders.`);
}

async function createDummies(count: number) {
  const { data: menu, error } = await db
    .from('menu_items')
    .select('id, name, price_inr, menu_categories!inner(name, is_active)')
    .eq('is_active', true)
    .eq('menu_categories.is_active', true);
  if (error) throw error;
  const items = menu as unknown as MenuRow[];
  if (items.length === 0) throw new Error('No active menu items. Run npm run db:seed first.');

  for (let i = 0; i < count; i += 1) {
    const lines = Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => {
      const item = pick(items);
      const qty = 1 + Math.floor(Math.random() * 2);
      return {
        menu_item_id: item.id,
        name: item.name,
        category_name: item.menu_categories?.name ?? '',
        unit_price_inr: item.price_inr,
        qty,
        addons: [],
        line_total_inr: item.price_inr * qty,
      };
    });
    const total = lines.reduce((sum, line) => sum + line.line_total_inr, 0);
    const merchantId = `${DUMMY_PREFIX}${Date.now()}-${i}`;

    const { data: order, error: orderError } = await db
      .from('orders')
      .insert({
        customer_name: NAMES[i % NAMES.length],
        customer_phone: `9${String(Math.floor(100000000 + Math.random() * 899999999))}`,
        notes: pick(NOTES) || null,
        total_inr: total,
        phonepe_merchant_order_id: merchantId,
      })
      .select('id')
      .single();
    if (orderError) throw orderError;

    const { error: itemsError } = await db.from('order_items').insert(lines.map((line) => ({ ...line, order_id: order.id })));
    if (itemsError) throw itemsError;

    const { error: paidError } = await db.rpc('mark_order_paid', { p_order_id: order.id, p_transaction_id: `${merchantId}-TXN` });
    if (paidError) throw paidError;

    if (i < 2) {
      const now = new Date().toISOString();
      const { error: prepError } = await db.from('orders').update({ status: 'preparing', preparing_at: now, updated_at: now }).eq('id', order.id);
      if (prepError) throw prepError;
    }
  }

  const { data: created } = await db
    .from('orders')
    .select('token_number, customer_name, status, total_inr')
    .like('phonepe_merchant_order_id', `${DUMMY_PREFIX}%`)
    .order('token_number', { ascending: false })
    .limit(count);
  console.table(created);
}

const arg = process.argv[2];
(arg === '--clear' ? clearDummies() : createDummies(Math.max(1, Math.min(Number(arg) || 8, 40)))).catch((error) => {
  console.error(error);
  process.exit(1);
});
