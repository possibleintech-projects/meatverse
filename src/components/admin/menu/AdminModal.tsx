'use client';

import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { ADMIN_COPY } from '@/constants/admin';

type AdminModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

/**
 * Admin pop-up: bottom sheet on phones, centred on tablet / desktop. A fixed overlay
 * (not a native <dialog>) so SweetAlert2 confirmations can appear above it.
 */
export function AdminModal({ title, onClose, children }: AdminModalProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.querySelector('.swal2-container')) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('overflow-hidden');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('overflow-hidden');
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-admin-ink/50 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="admin-modal-title" className="max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl bg-admin-bg p-5 text-admin-ink shadow-xl sm:max-w-xl sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="admin-modal-title" className="font-display text-2xl font-black uppercase italic">{title}</h2>
          <button type="button" onClick={onClose} className="inline-flex size-11 items-center justify-center rounded-full border border-admin-line text-admin-muted hover:text-admin-ink">
            <X className="size-4" aria-hidden />
            <span className="sr-only">{ADMIN_COPY.cancel}</span>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
