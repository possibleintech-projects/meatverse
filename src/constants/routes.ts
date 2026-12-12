export const ROUTES = {
  home: '/',
  menu: '/menu',
  combos: '/combos',
  about: '/about',
  story: '/story',
  franchise: '/franchise',
  contact: '/contact',
  register: '/register',
  privacyPolicy: '/privacy-policy',
  termsAndConditions: '/terms-and-conditions',
  order: '/order',
  checkout: '/checkout',
  display: '/display',
} as const;

export const ADMIN_ROUTES = {
  root: '/admin',
  login: '/admin/login',
  orders: '/admin/orders',
  payments: '/admin/payments',
  revenue: '/admin/revenue',
  menu: '/admin/menu',
} as const;

export function categoryPath(slug: string): string {
  return `${ROUTES.menu}/${slug}`;
}

export function orderStatusPath(orderId: string): string {
  return `${ROUTES.order}/${orderId}/status`;
}

export function orderSectionPath(categorySlug: string): string {
  return `${ROUTES.order}#${categorySlug}`;
}
