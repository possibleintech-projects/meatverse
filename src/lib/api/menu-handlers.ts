import 'server-only';
import { revalidatePath } from 'next/cache';
import type { z } from 'zod';
import { errorMessage, fail, ok } from '@/lib/api/response';
import { requireAdmin } from '@/lib/auth/require-admin';
import { deleteMenuRow, insertMenuRow, updateMenuRow, type MenuTable } from '@/lib/db/admin-menu';
import { ADMIN_COPY } from '@/constants/admin';

type RouteContext = { params: Promise<{ id: string }> };

/** Public pages read the menu with ISR, so purge them after any admin edit. */
function revalidatePublic(): void {
  revalidatePath('/', 'layout');
}

async function readBody<S extends z.ZodType>(request: Request, schema: S) {
  return schema.safeParse(await request.json().catch(() => null));
}

export function createHandler<S extends z.ZodType>(
  table: MenuTable,
  schema: S,
  prepare: (values: z.infer<S>) => Record<string, unknown>,
  scopeColumn?: string,
) {
  return async function POST(request: Request) {
    const denied = await requireAdmin();
    if (denied) return denied;
    const parsed = await readBody(request, schema);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? 'Invalid input', 400);
    try {
      const row = await insertMenuRow(table, prepare(parsed.data), scopeColumn);
      revalidatePublic();
      return ok(row, 201);
    } catch (error) {
      return fail(errorMessage(error, ADMIN_COPY.saveError), 400, error);
    }
  };
}

export function rowHandlers<S extends z.ZodType>(table: MenuTable, schema: S) {
  async function PATCH(request: Request, { params }: RouteContext) {
    const denied = await requireAdmin();
    if (denied) return denied;
    const { id } = await params;
    const parsed = await readBody(request, schema);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? 'Invalid input', 400);
    try {
      const row = await updateMenuRow(table, id, parsed.data as Record<string, unknown>);
      revalidatePublic();
      return ok(row);
    } catch (error) {
      return fail(errorMessage(error, ADMIN_COPY.saveError), 400, error);
    }
  }

  async function DELETE(_request: Request, { params }: RouteContext) {
    const denied = await requireAdmin();
    if (denied) return denied;
    const { id } = await params;
    try {
      await deleteMenuRow(table, id);
      revalidatePublic();
      return ok({ id });
    } catch (error) {
      return fail(errorMessage(error, ADMIN_COPY.saveError), 400, error);
    }
  }

  return { PATCH, DELETE };
}

export { revalidatePublic };
