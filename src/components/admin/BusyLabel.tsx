import { Loader2 } from 'lucide-react';

type BusyLabelProps = {
  busy: boolean;
  /** Text shown while the action runs, e.g. "Marking ready…". */
  busyText: string;
  children: React.ReactNode;
};

/** A button's label, swapped for a spinner and progress text while its action runs. */
export function BusyLabel({ busy, busyText, children }: BusyLabelProps) {
  if (!busy) return <>{children}</>;
  return (
    <>
      <Loader2 className="size-4 shrink-0 animate-spin motion-reduce:animate-none" aria-hidden />
      <span>{busyText}</span>
    </>
  );
}
