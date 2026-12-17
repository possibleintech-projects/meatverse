import { z } from 'zod';
import { MENU_FILTERS, BADGE_LABEL } from '@/constants/copy';

const filterIds = MENU_FILTERS.map((filter) => filter.id).filter((id) => id !== 'all') as [string, ...string[]];
const badgeIds = Object.keys(BADGE_LABEL) as [string, ...string[]];
const slug = z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/, 'Use lowercase letters, numbers and dashes');
/** Uploaded ImageKit URL, an existing /path, or empty. */
const imageUrl = z.string().trim().max(500).refine((v) => v === '' || v.startsWith('/') || /^https:\/\//.test(v), 'Invalid image URL').default('');
const price = z.number().int().min(0).max(100000);
/** Required image: same rules, but never empty. */
const requiredImage = imageUrl.refine((v) => v !== '', 'Upload a photo');

export const categoryCreateSchema = z.object({
  slug,
  name: z.string().trim().min(1).max(80),
  hook: z.string().trim().min(1, 'Add a hook line').max(200),
  /** Not asked in the admin form; new categories default to their slug and show under "All". */
  filter: z.union([z.enum(filterIds), slug]).optional(),
  photo: requiredImage,
  /** Optional: when empty, the "View menu" board link is hidden on the site. */
  menu_image: imageUrl,
  /** Optional: when empty, the "View story" poster link is hidden on the site. */
  dish_image: imageUrl,
  is_active: z.boolean().default(true),
});

/** Renaming a category also resets its page title so the hero heading matches. */
export const categoryUpdateSchema = categoryCreateSchema
  .partial()
  .extend({ sort_order: z.number().int().optional() })
  .transform((values) => (values.name ? { ...values, title_lines: [{ text: values.name, accent: true }] } : values));

export const itemCreateSchema = z.object({
  category_id: z.uuid(),
  slug: slug.optional(),
  name: z.string().trim().min(1).max(80),
  price_inr: price,
  note: z.string().trim().max(200).default(''),
  badge: z.enum(badgeIds).nullable().default(null),
  is_active: z.boolean().default(true),
});

export const itemUpdateSchema = itemCreateSchema.omit({ category_id: true }).partial().extend({
  sort_order: z.number().int().optional(),
});

export const addonCreateSchema = z.object({
  category_id: z.uuid().nullable().default(null),
  slug: slug.optional(),
  label: z.string().trim().min(1).max(60),
  note: z.string().trim().max(120).default(''),
  price_inr: price.default(0),
  is_enabled: z.boolean().default(true),
});

export const addonUpdateSchema = addonCreateSchema.omit({ category_id: true }).partial();

export const kitchenStatusSchema = z.object({
  status: z.enum(['preparing', 'ready', 'delivered']),
  collectCash: z.boolean().optional(),
});
export const reorderSchema = z.object({
  resource: z.enum(['categories', 'items', 'addons']),
  ids: z.array(z.uuid()).min(1).max(200),
});

export const shopSchema = z.object({ isOpen: z.boolean() });

/** URL-safe slug with a short random suffix so admins never have to type one. */
export function makeSlug(name: string): string {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'item';
  return `${base}-${Math.random().toString(36).slice(2, 7)}`;
}
