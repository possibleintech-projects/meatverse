'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { API } from '@/constants/api';
import { QUERY_KEYS } from '@/constants/query-keys';
import { notifyError } from '@/lib/admin/alerts';
import { apiFetch, jsonBody } from '@/lib/api/fetcher';
import type { AdminMenu } from '@/types/admin';

type Resource = 'categories' | 'items' | 'addons';
type Reorder = { resource: Resource; ids: string[] };

function sortBy<T extends { id: string }>(rows: T[], ids: string[]): T[] {
  if (!ids.every((id) => rows.some((row) => row.id === id))) return rows;
  return ids.map((id, index) => ({ ...rows.find((row) => row.id === id)!, sort_order: index }));
}

/** Applies the new order to the cached admin menu so arrows feel instant. */
function applyOrder(menu: AdminMenu, { resource, ids }: Reorder): AdminMenu {
  if (resource === 'categories') return { ...menu, categories: sortBy(menu.categories, ids) };
  if (resource === 'items') return { ...menu, categories: menu.categories.map((c) => ({ ...c, items: sortBy(c.items, ids) })) };
  return {
    modifiers: sortBy(menu.modifiers, ids),
    categories: menu.categories.map((c) => ({ ...c, addons: sortBy(c.addons, ids) })),
  };
}

/** Moves one row up or down within its list and saves the full order. */
export function useMenuReorder() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (change: Reorder) => apiFetch(API.admin.reorder, { method: 'POST', ...jsonBody(change) }),
    onMutate: async (change) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.adminMenu });
      const previous = queryClient.getQueryData<AdminMenu>(QUERY_KEYS.adminMenu);
      if (previous) queryClient.setQueryData(QUERY_KEYS.adminMenu, applyOrder(previous, change));
      return { previous };
    },
    onError: (error, _change, context) => {
      if (context?.previous) queryClient.setQueryData(QUERY_KEYS.adminMenu, context.previous);
      void notifyError(error.message);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.menu }),
  });

  const move = (resource: Resource, ids: string[], index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= ids.length) return;
    const next = [...ids];
    [next[index], next[target]] = [next[target], next[index]];
    mutation.mutate({ resource, ids: next });
  };

  return { move, isPending: mutation.isPending };
}
