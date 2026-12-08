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
} as const;

export function categoryPath(slug: string): string {
  return `${ROUTES.menu}/${slug}`;
}
