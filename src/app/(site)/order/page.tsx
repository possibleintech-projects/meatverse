import { redirect } from 'next/navigation';
import { ROUTES } from '@/constants/routes';

/** Ordering happens on the menu pages; keep /order working for old links. */
export default function OrderPage() {
  redirect(ROUTES.menu);
}
