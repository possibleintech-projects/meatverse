import { NextResponse } from 'next/server';
import type { ApiResponse } from '@/types/common';

export function ok<T>(data: T, status = 200): NextResponse<ApiResponse<T>> {
  return NextResponse.json({ data, error: null }, { status });
}

export function fail(message: string, status = 500, cause?: unknown): NextResponse<ApiResponse<never>> {
  if (cause) console.error(message, cause);
  return NextResponse.json({ data: null, error: message }, { status });
}

export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}
