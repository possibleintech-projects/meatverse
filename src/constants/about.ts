export const ABOUT_HIGHLIGHTS = [
  {
    id: 'shawaya',
    title: 'Authentic Dindigul Shawaya',
    body: 'Legendary taste with true local roots.',
  },
  {
    id: 'infused',
    title: 'Infused Innovation',
    body: 'Cheese-filled Shawaya that melts in every bite.',
  },
  {
    id: 'beverages',
    title: 'Cosmic Beverages',
    body: 'Boba Blasts with flavors from another galaxy.',
  },
  {
    id: 'chicken',
    title: 'Crispy Fried Chicken',
    body: 'Bold crunch, crafted with passion.',
  },
  {
    id: 'desserts',
    title: 'Heavenly Desserts',
    body: 'Sweet finishes for every cosmic journey.',
  },
] as const;

export type AboutHighlightId = (typeof ABOUT_HIGHLIGHTS)[number]['id'];
