import { ROUTES } from '@/constants/routes';

export const NAV_LINKS = [
  { href: ROUTES.home, label: 'Home' },
  { href: ROUTES.menu, label: 'Menu' },
  { href: ROUTES.combos, label: 'Combos' },
  { href: ROUTES.about, label: 'About Us' },
  { href: ROUTES.story, label: 'Story' },
  { href: ROUTES.franchise, label: 'Franchise' },
  { href: ROUTES.contact, label: 'Contact' },
] as const;

export const ORDER_LABEL = 'Order Now';
