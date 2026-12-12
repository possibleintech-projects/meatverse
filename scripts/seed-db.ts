/**
 * Seeds Supabase from src/data/menu.ts and creates the first admin.
 * Safe to re-run: existing menu rows (matched by slug) are left untouched, so edits
 * made in the admin panel are never overwritten. The admin row is upserted by email.
 *
 *   npm run db:seed
 *
 * Needs NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and, for the admin,
 * ADMIN_EMAIL + ADMIN_PASSWORD_HASH (from `npm run admin:hash -- "password"`).
 */
import { createClient } from '@supabase/supabase-js';
import { MENU } from '../src/data/menu';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const mediaBase = (process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? '').replace(/\/+$/, '');

/** Store CDN-independent paths; the app resolves them through NEXT_PUBLIC_MEDIA_BASE_URL. */
const toPath = (value: string) => (mediaBase && value.startsWith(mediaBase) ? value.slice(mediaBase.length) : value);

const DEFAULT_MODIFIERS = [
  { slug: 'mod-extra-spicy', label: 'Extra spicy', note: '' },
  { slug: 'mod-less-spicy', label: 'Less spicy', note: '' },
  { slug: 'mod-no-mayo', label: 'No mayo', note: '' },
];

async function must<T>(promise: PromiseLike<{ data: T; error: unknown }>, label: string): Promise<T> {
  const { data, error } = await promise;
  if (error) throw new Error(`${label}: ${JSON.stringify(error)}`);
  return data;
}

async function seedMenu() {
  for (const [index, category] of MENU.entries()) {
    await must(
      db
        .from('menu_categories')
        .upsert(
          {
            slug: category.slug,
            name: category.name,
            hook: category.hook,
            filter: category.filter,
            menu_image: toPath(category.menuImage),
            dish_image: toPath(category.dishImage),
            photo: toPath(category.photo),
            title_lines: category.titleLines,
            food_leads: category.foodLeads,
            sort_order: index,
          },
          { onConflict: 'slug', ignoreDuplicates: true },
        ),
      `category ${category.slug}`,
    );
    const row = await must(db.from('menu_categories').select('id').eq('slug', category.slug).single(), `category id ${category.slug}`);
    const categoryId = (row as { id: string }).id;

    await must(
      db.from('menu_items').upsert(
        category.items.map((item, sort) => ({
          category_id: categoryId,
          slug: item.id,
          name: item.name,
          price_inr: item.priceInr,
          note: item.note,
          badge: item.badge ?? null,
          sort_order: sort,
        })),
        { onConflict: 'slug', ignoreDuplicates: true },
      ),
      `items ${category.slug}`,
    );

    if (category.addons?.length) {
      await must(
        db.from('menu_addons').upsert(
          category.addons.map((addon, sort) => ({
            category_id: categoryId,
            slug: addon.id,
            label: addon.name,
            note: addon.note,
            price_inr: addon.priceInr,
            sort_order: sort,
          })),
          { onConflict: 'slug', ignoreDuplicates: true },
        ),
        `addons ${category.slug}`,
      );
    }
    console.log(`✓ ${category.name} (${category.items.length} dishes)`);
  }

  // Global modifiers start disabled so the owner decides which to offer and at what price.
  await must(
    db.from('menu_addons').upsert(
      DEFAULT_MODIFIERS.map((modifier, sort) => ({ ...modifier, category_id: null, price_inr: 0, is_enabled: false, sort_order: sort })),
      { onConflict: 'slug', ignoreDuplicates: true },
    ),
    'modifiers',
  );
  console.log(`✓ ${DEFAULT_MODIFIERS.length} order modifiers (disabled)`);
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const hash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (!email || !hash) {
    console.log('• Skipped admin: set ADMIN_EMAIL and ADMIN_PASSWORD_HASH to create one.');
    return;
  }
  if (!hash.startsWith('$2')) throw new Error('ADMIN_PASSWORD_HASH must be a bcrypt hash. Run: npm run admin:hash -- "password"');
  await must(db.from('admins').upsert({ email, password_hash: hash, role: 'admin' }, { onConflict: 'email' }), 'admin');
  console.log(`✓ Admin ${email}`);
}

async function main() {
  await must(db.from('shop_settings').upsert({ id: 1 }, { onConflict: 'id', ignoreDuplicates: true }), 'shop');
  await seedMenu();
  await seedAdmin();
  console.log('Seed complete.');
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
