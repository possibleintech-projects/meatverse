import { CHECKOUT_LIMITS } from '@/constants/orders';

export const INDIAN_MOBILE = /^[6-9]\d{9}$/;

/** Keeps only digits and never more than a 10-digit Indian mobile. */
export function digitsOnlyPhone(value: string): string {
  return value.replace(/\D/g, '').slice(0, CHECKOUT_LIMITS.phoneDigits);
}

/** Strips spaces, dashes and a leading +91 / 0 so 98765 43210 and +91-9876543210 both pass. */
export function normalisePhone(value: string): string {
  return value.replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '');
}

/** 98765 43210: easier to read back to a customer. */
export function formatPhone(phone: string): string {
  return phone.replace(/^(\d{5})(\d{5})$/, '$1 $2');
}
