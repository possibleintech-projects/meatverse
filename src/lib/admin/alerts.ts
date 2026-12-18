'use client';

import { ADMIN_COPY } from '@/constants/admin';

type ConfirmOptions = {
  title: string;
  text?: string;
  confirmText: string;
  danger?: boolean;
};

const button = 'mx-1.5 inline-flex min-h-11 items-center rounded-full px-6 text-sm font-bold uppercase tracking-button';

/** Loaded on demand so SweetAlert2 never ships in public-page bundles. */
async function swal() {
  const { default: Swal } = await import('sweetalert2');
  return Swal;
}

const baseClasses = {
  popup: 'rounded-3xl! border border-admin-line bg-admin-bg! text-admin-ink!',
  title: 'font-display! text-2xl! font-black! uppercase italic text-admin-ink!',
  htmlContainer: 'text-sm! text-admin-muted!',
  actions: 'gap-2',
};

export async function confirmAction({ title, text, confirmText, danger = false }: ConfirmOptions): Promise<boolean> {
  const Swal = await swal();
  const result = await Swal.fire({
    title,
    text,
    icon: danger ? 'warning' : 'question',
    iconColor: danger ? 'var(--color-neon-deep)' : 'var(--color-admin-ink)',
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: ADMIN_COPY.cancel,
    reverseButtons: true,
    focusCancel: danger,
    buttonsStyling: false,
    customClass: {
      ...baseClasses,
      confirmButton: `${button} ${danger ? 'bg-neon-deep text-admin-bg' : 'bg-admin-ink text-admin-bg'}`,
      cancelButton: `${button} border border-admin-line text-admin-muted`,
    },
  });
  return result.isConfirmed;
}

export async function notifySuccess(title: string): Promise<void> {
  const Swal = await swal();
  void Swal.fire({
    title,
    icon: 'success',
    iconColor: 'var(--color-neon-deep)',
    toast: true,
    position: 'top-end',
    timer: 1800,
    timerProgressBar: true,
    showConfirmButton: false,
    customClass: { popup: 'rounded-2xl! border border-admin-line bg-admin-bg! text-admin-ink!', title: 'text-sm! font-semibold! text-admin-ink!' },
  });
}

export async function notifyError(message: string, title: string = ADMIN_COPY.saveError): Promise<void> {
  const Swal = await swal();
  await Swal.fire({
    title,
    text: message,
    icon: 'error',
    iconColor: 'var(--color-neon-deep)',
    buttonsStyling: false,
    confirmButtonText: ADMIN_COPY.ok,
    customClass: { ...baseClasses, confirmButton: `${button} bg-admin-ink text-admin-bg` },
  });
}
