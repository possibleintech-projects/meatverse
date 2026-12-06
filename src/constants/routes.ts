export const ROUTES = {
  home: '/',
  menu: '/menu',
  combos: '/combos',
  about: '/about',
  story: '/story',
  franchise: '/franchise',
  contact: '/contact',
  register: '/register',
} as const;

export function categoryPath(slug: string): string {
  return `${ROUTES.menu}/${slug}`;
}
