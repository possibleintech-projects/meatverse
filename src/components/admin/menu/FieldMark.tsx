import { ADMIN_COPY } from '@/constants/admin';

/** Red asterisk for required fields, muted "(optional)" otherwise. */
export function FieldMark({ required }: { required: boolean }) {
  return required ? (
    <span className="text-neon-deep" aria-label={ADMIN_COPY.required}>*</span>
  ) : (
    <span className="font-normal">({ADMIN_COPY.optional})</span>
  );
}
