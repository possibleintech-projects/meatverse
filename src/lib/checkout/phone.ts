export const INDIAN_MOBILE = /^[6-9]\d{9}$/;

/** Strips spaces, dashes and a leading +91 / 0 so 98765 43210 and +91-9876543210 both pass. */
export function normalisePhone(value: string): string {
  return value.replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '');
}
