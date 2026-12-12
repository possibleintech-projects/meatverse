import { createHandler } from '@/lib/api/menu-handlers';
import { addonCreateSchema, makeSlug } from '@/lib/checkout/admin-schemas';
import { MENU_TABLES } from '@/lib/db/admin-menu';

export const POST = createHandler(
  MENU_TABLES.addons,
  addonCreateSchema,
  (values) => ({ ...values, slug: values.slug ?? makeSlug(values.label) }),
  'category_id',
);
