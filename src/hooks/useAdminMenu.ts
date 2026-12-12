'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { API } from '@/constants/api';
import { QUERY_KEYS } from '@/constants/query-keys';
import { MENU_CONFIRM } from '@/constants/admin';
import { confirmAction, notifyError, notifySuccess } from '@/lib/admin/alerts';
import { apiFetch, jsonBody } from '@/lib/api/fetcher';
import type { AdminMenu } from '@/types/admin';

type Resource = 'categories' | 'items' | 'addons';

const COLLECTION: Record<Resource, string> = {
  categories: API.admin.categories,
  items: API.admin.items,
  addons: API.admin.addons,
};

const ROW: Record<Resource, (id: string) => string> = {
  categories: API.admin.category,
  items: API.admin.item,
  addons: API.admin.addon,
};

export type MenuMutation =
  | { action: 'create'; resource: Resource; values: Record<string, unknown> }
  | { action: 'update'; resource: Resource; id: string; values: Record<string, unknown> }
  | { action: 'delete'; resource: Resource; id: string };

function send(mutation: MenuMutation): Promise<unknown> {
  if (mutation.action === 'create') return apiFetch(COLLECTION[mutation.resource], { method: 'POST', ...jsonBody(mutation.values) });
  if (mutation.action === 'update') return apiFetch(ROW[mutation.resource](mutation.id), { method: 'PATCH', ...jsonBody(mutation.values) });
  return apiFetch(ROW[mutation.resource](mutation.id), { method: 'DELETE' });
}

export function useAdminMenu() {
  return useQuery({ queryKey: QUERY_KEYS.adminMenu, queryFn: () => apiFetch<AdminMenu>(API.admin.menu) });
}

/** One mutation for every menu edit. Invalidates admin and public menu queries. */
export function useMenuMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.menu }),
  });
}

type Step = { title: string; text: string; confirm: string; done: string };

function describe(mutation: MenuMutation, name: string): { step: Step; danger: boolean } {
  const fill = (text: string) => text.replaceAll('{name}', name).replaceAll('{resource}', MENU_CONFIRM.resource[mutation.resource]);
  const pick = (step: { title: string; text: string; confirm: string; done: string }, text = step.text) => ({
    title: fill(step.title),
    text: fill(text),
    confirm: step.confirm,
    done: fill(step.done),
  });

  if (mutation.action === 'create') return { step: pick(MENU_CONFIRM.create), danger: false };
  if (mutation.action === 'delete') {
    const text = mutation.resource === 'categories' ? MENU_CONFIRM.delete.textCategory : MENU_CONFIRM.delete.text;
    return { step: pick(MENU_CONFIRM.delete, text), danger: true };
  }
  const visibility = mutation.values.is_active ?? mutation.values.is_enabled;
  if (typeof visibility === 'boolean' && Object.keys(mutation.values).length === 1) {
    return { step: pick(visibility ? MENU_CONFIRM.show : MENU_CONFIRM.hide), danger: !visibility };
  }
  return { step: pick(MENU_CONFIRM.update), danger: false };
}

/**
 * Every admin menu edit goes through here: SweetAlert2 confirm, save, then a success
 * toast or an error popup. Resolves true only when the change was saved.
 */
export function useMenuAction() {
  const mutation = useMenuMutation();

  const run = async (change: MenuMutation, name: string): Promise<boolean> => {
    const { step, danger } = describe(change, name);
    const confirmed = await confirmAction({ title: step.title, text: step.text, confirmText: step.confirm, danger });
    if (!confirmed) return false;
    try {
      await mutation.mutateAsync(change);
      void notifySuccess(step.done);
      return true;
    } catch (error) {
      await notifyError(error instanceof Error ? error.message : '');
      return false;
    }
  };

  return { run, isPending: mutation.isPending };
}
