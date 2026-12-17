import { z } from 'zod';
import { MENU_FILTERS, BADGE_LABEL } from '@/constants/copy';

const filterIds = MENU_FILTERS.map((filter) => filter.id).filter((id) => id !== 'all') as [string, ...string[]];
const badgeIds = Object.keys(BADGE_LABEL) as [string, ...string[]];
const slug = z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/, 'Use lowercase letters, numbers and dashes');
/** Uploaded ImageKit URL, an existing /path, or empty. */
const imageUrl = z.string().trim().max(500).refine((v) => v === '' || v.startsWith('/') || /^https:\/\//.test(v), 'Invalid image URL');
const price = z.number().int().min(0).max(100000);
/** Required image: same rules, but never empty. */
const requiredImage = imageUrl.refine((v) => v !== '', 'Upload a photo');

/*
 * Field rules carry no defaults: zod fills a default in even on a .partial() schema, so an
 * update that only switches a dish off would also blank its note, badge and photo.
 * Defaults belong to the create schemas only.
 */
const categoryFields = z.object({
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
  is_active: z.boolean(),
});

export const categoryCreateSchema = categoryFields.extend({
  menu_image: imageUrl.default(''),
  dish_image: imageUrl.default(''),
  is_active: z.boolean().default(true),
});

/** Renaming a category also resets its page title so the hero heading matches. */
export const categoryUpdateSchema = categoryFields
  .partial()
  .extend({ sort_order: z.number().int().optional() })
  .transform((values) => (values.name ? { ...values, title_lines: [{ text: values.name, accent: true }] } : values));

const itemFields = z.object({
  slug: slug.optional(),
  name: z.string().trim().min(1).max(80),
  price_inr: price,
  note: z.string().trim().max(200),
  badge: z.enum(badgeIds).nullable(),
  /** Optional: when empty, the category photo is shown instead. */
  photo: imageUrl,
  is_active: z.boolean(),
});

export const itemCreateSchema = itemFields.extend({
  category_id: z.uuid(),
  note: itemFields.shape.note.default(''),
  badge: itemFields.shape.badge.default(null),
  photo: imageUrl.optional(),
  is_active: z.boolean().default(true),
});

export const itemUpdateSchema = itemFields.partial().extend({
  sort_order: z.number().int().optional(),
});

const addonFields = z.object({
  slug: slug.optional(),
  label: z.string().trim().min(1).max(60),
  note: z.string().trim().max(120),
  price_inr: price,
  is_enabled: z.boolean(),
});

export const addonCreateSchema = addonFields.extend({
  category_id: z.uuid().nullable().default(null),
  note: addonFields.shape.note.default(''),
  price_inr: price.default(0),
  is_enabled: z.boolean().default(true),
});

export const addonUpdateSchema = addonFields.partial();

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
