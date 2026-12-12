import type { ApiResponse } from '@/types/common';

/** Client fetch helper for `{ data, error }` routes. Throws on error so TanStack Query can surface it. */
export async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    cache: 'no-store',
  });
  const body = (await response.json().catch(() => ({ data: null, error: response.statusText }))) as ApiResponse<T>;
  if (!response.ok || body.error || body.data === null) {
    throw new Error(body.error ?? `Request failed (${response.status})`);
  }
  return body.data;
}

export function jsonBody(value: unknown): Pick<RequestInit, 'body'> {
  return { body: JSON.stringify(value) };
}
