'use client';

import { useState } from 'react';
import { FileDown } from 'lucide-react';
import { BusyLabel } from '@/components/admin/BusyLabel';
import { adminButton } from '@/components/admin/menu/fields';
import { ADMIN_BUSY } from '@/constants/admin-busy';
import { ADMIN_PDF_COPY } from '@/constants/admin-pdf';
import { notifyError } from '@/lib/admin/alerts';
import { cn } from '@/lib/utils/cn';

type DownloadPdfButtonProps = {
  /** Builds and saves the PDF. Load the report module inside it so jsPDF stays out of the page bundle. */
  onDownload: () => Promise<void>;
  disabled?: boolean;
};

/** Outline button that makes a PDF of what the page shows; busy until the file is handed to the browser. */
export function DownloadPdfButton({ onDownload, disabled }: DownloadPdfButtonProps) {
  const [busy, setBusy] = useState(false);

  async function download() {
    if (busy) return;
    setBusy(true);
    try {
      await onDownload();
    } catch (error) {
      console.error(error);
      await notifyError(ADMIN_PDF_COPY.failedHint, ADMIN_PDF_COPY.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={download}
      disabled={disabled || busy}
      aria-busy={busy}
      className={cn(adminButton, 'touch-manipulation border border-admin-line bg-admin-bg text-admin-ink hover:border-admin-ink pointer-coarse:min-h-11')}
    >
      <BusyLabel busy={busy} busyText={ADMIN_BUSY.pdf}>
        <FileDown className="size-4 shrink-0" aria-hidden />
        {ADMIN_PDF_COPY.download}
      </BusyLabel>
    </button>
  );
}
