import { createHandler } from '@/lib/api/menu-handlers';
import { categoryCreateSchema } from '@/lib/checkout/admin-schemas';
import { MENU_TABLES } from '@/lib/db/admin-menu';

export const POST = createHandler(MENU_TABLES.categories, categoryCreateSchema, (values) => ({
  ...values,
  filter: values.filter ?? values.slug,
  title_lines: [{ text: values.name, accent: true }],
}));
