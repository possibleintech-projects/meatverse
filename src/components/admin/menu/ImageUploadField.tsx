'use client';

import { useId, useRef, useState } from 'react';
import { ImageUp, Loader2, X } from 'lucide-react';
import { API } from '@/constants/api';
import { IMAGE_UPLOAD, UPLOAD_COPY } from '@/constants/upload';
import { compressImage } from '@/lib/admin/compress-image';
import { resolveMedia } from '@/lib/media/url';
import { FieldMark } from '@/components/admin/menu/FieldMark';
import { cn } from '@/lib/utils/cn';
import type { ApiResponse } from '@/types/common';

type ImageUploadFieldProps = {
  label: string;
  /** Stored value: an ImageKit URL (or a legacy /path), empty when unset. */
  value: string;
  /** Used for the uploaded file name, e.g. "wing-storm-photo". */
  name: string;
  onChange: (url: string) => void;
  onBusyChange?: (busy: boolean) => void;
  required?: boolean;
  /** Shown under the label, e.g. what happens when left empty. */
  hint?: string;
  /** Parent-side validation message (e.g. required and missing). */
  invalid?: string;
};

async function upload(file: File, name: string): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  form.append('name', name);
  const response = await fetch(API.admin.upload, { method: 'POST', body: form });
  const body = (await response.json().catch(() => null)) as ApiResponse<{ url: string }> | null;
  if (!response.ok || !body?.data) throw new Error(body?.error ?? UPLOAD_COPY.failed);
  return body.data.url;
}

/** Pick an image → compress to WebP → upload to ImageKit → keep only the URL. */
export function ImageUploadField({ label, value, name, onChange, onBusyChange, required = false, hint, invalid }: ImageUploadFieldProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    if (!(IMAGE_UPLOAD.accept as readonly string[]).includes(file.type)) return setError(UPLOAD_COPY.badType);
    setBusy(true);
    onBusyChange?.(true);
    try {
      const compressed = await compressImage(file);
      if (compressed.size > IMAGE_UPLOAD.maxBytes) throw new Error(UPLOAD_COPY.tooLarge);
      onChange(await upload(compressed, name));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : UPLOAD_COPY.failed);
    } finally {
      setBusy(false);
      onBusyChange?.(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div>
      <p id={`${id}-label`} className="text-xs font-semibold text-admin-muted">
        {label} <FieldMark required={required} />
      </p>
      {hint ? <p className="text-[0.7rem] text-admin-muted">{hint}</p> : null}
      <div className={cn('mt-1 flex items-center gap-3 rounded-2xl border p-2', invalid ? 'border-neon-deep' : 'border-admin-line')}>
        <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-admin-soft">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary uploaded URL
            <img src={resolveMedia(value)} alt="" className="size-full object-cover" />
          ) : (
            <ImageUp className="size-5 text-admin-muted" aria-hidden />
          )}
          {busy ? (
            <span className="absolute inset-0 flex items-center justify-center bg-admin-bg/70">
              <Loader2 className="size-5 animate-spin text-neon-deep" aria-hidden />
            </span>
          ) : null}
        </div>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <label htmlFor={id} className={cn('inline-flex min-h-10 cursor-pointer items-center rounded-full border border-admin-ink px-4 text-xs font-semibold', busy && 'pointer-events-none opacity-50')}>
            {busy ? UPLOAD_COPY.uploading : value ? UPLOAD_COPY.replace : UPLOAD_COPY.upload}
          </label>
          <input ref={input} id={id} type="file" accept={IMAGE_UPLOAD.accept.join(',')} aria-labelledby={`${id}-label`} className="sr-only" disabled={busy} onChange={(e) => void pick(e.target.files?.[0])} />
          {value && !busy ? (
            <button type="button" onClick={() => onChange('')} className="inline-flex size-10 items-center justify-center rounded-full text-admin-muted hover:text-neon-deep">
              <X className="size-4" aria-hidden />
              <span className="sr-only">{`${UPLOAD_COPY.remove}: ${label}`}</span>
            </button>
          ) : null}
          {!value && !busy ? <span className="text-xs text-admin-muted">{UPLOAD_COPY.empty}</span> : null}
        </div>
      </div>
      {error || invalid ? <p role="alert" className="mt-1 text-xs text-neon-deep">{error || invalid}</p> : null}
    </div>
  );
}
