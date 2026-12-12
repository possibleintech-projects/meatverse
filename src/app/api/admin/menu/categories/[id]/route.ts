import { rowHandlers } from '@/lib/api/menu-handlers';
import { categoryUpdateSchema } from '@/lib/checkout/admin-schemas';
import { MENU_TABLES } from '@/lib/db/admin-menu';

export const { PATCH, DELETE } = rowHandlers(MENU_TABLES.categories, categoryUpdateSchema);
