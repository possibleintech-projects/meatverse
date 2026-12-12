'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { API } from '@/constants/api';
import { QUERY_KEYS } from '@/constants/query-keys';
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

type MenuMutation =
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
