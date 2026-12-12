export type TitleLine = {
  text: string;
  accent: boolean;
};

export type MenuBadge = 'bestseller' | 'best-value' | 'most-ordered' | 'family' | 'starter' | 'entry-pick';

export type MenuFilterId =
  | 'all'
  | 'wings'
  | 'popcorn'
  | 'lollipop'
  | 'burgers'
  | 'fried-chicken'
  | 'strips'
  | 'shawaya';

export type MenuItem = {
  id: string;
  name: string;
  priceInr: number;
  note: string;
  badge?: MenuBadge;
};

export type MenuCategory = {
  slug: string;
  name: string;
  hook: string;
  filter: Exclude<MenuFilterId, 'all'>;
  menuImage: string;
  dishImage: string;
  photo: string;
  titleLines: readonly TitleLine[];
  foodLeads: boolean;
  items: readonly MenuItem[];
  addons?: readonly MenuItem[];
};

export type Combo = {
  id: string;
  name: string;
  priceInr: number;
  note: string;
  categorySlug: string;
};

export type MenuFilter = {
  id: MenuFilterId;
  label: string;
};

/** Active menu as served to the public site, from Supabase or the static fallback. */
export type PublicMenu = {
  categories: readonly MenuCategory[];
  /** Global order modifiers (extra spicy, no mayo). Empty when none are enabled. */
  modifiers: readonly MenuItem[];
};
