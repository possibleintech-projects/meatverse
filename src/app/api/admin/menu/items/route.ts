import { createHandler } from '@/lib/api/menu-handlers';
import { itemCreateSchema, makeSlug } from '@/lib/checkout/admin-schemas';
import { MENU_TABLES } from '@/lib/db/admin-menu';

export const POST = createHandler(
  MENU_TABLES.items,
  itemCreateSchema,
  (values) => ({ ...values, slug: values.slug ?? makeSlug(values.name) }),
  'category_id',
);
