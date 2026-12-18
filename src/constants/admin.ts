import { ADMIN_ROUTES } from '@/constants/routes';

export { ADMIN_COPY } from '@/constants/admin-copy';

export const ADMIN_ROLE = 'admin';

export const ADMIN_NAV = [
  { href: ADMIN_ROUTES.dashboard, label: 'Dashboard', icon: 'dashboard' },
  { href: ADMIN_ROUTES.orders, label: 'Live', icon: 'flame' },
  { href: ADMIN_ROUTES.cash, label: 'Cash', icon: 'cash' },
  { href: ADMIN_ROUTES.customers, label: 'Customers', icon: 'people' },
  { href: ADMIN_ROUTES.payments, label: 'Payments', icon: 'card' },
  { href: ADMIN_ROUTES.revenue, label: 'Revenue', icon: 'chart' },
  { href: ADMIN_ROUTES.menu, label: 'Menu', icon: 'menu' },
] as const;

/** SweetAlert2 copy for menu edits. `{name}` is replaced with the row's name. */
export const MENU_CONFIRM = {
  resource: { categories: 'category', items: 'dish', addons: 'option' },
  create: { title: 'Add {name}?', text: 'It will be added as a new {resource}.', confirm: 'Add', done: '{name} added' },
  update: { title: 'Save changes?', text: 'Update {name} on the menu.', confirm: 'Save', done: 'Changes saved' },
  show: { title: 'Show {name}?', text: 'Customers will see this {resource} again.', confirm: 'Show', done: '{name} is visible' },
  hide: { title: 'Hide {name}?', text: 'Customers will not see this {resource} until you switch it back on.', confirm: 'Hide', done: '{name} hidden' },
  delete: {
    title: 'Delete {name}?',
    text: 'This removes the {resource} permanently and cannot be undone.',
    textCategory: 'This removes the category and every dish and add-on in it. It cannot be undone.',
    confirm: 'Delete',
    done: '{name} deleted',
  },
} as const;

export const REVENUE_PRESETS = [
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
  { id: 'year', label: 'Year' },
  { id: 'custom', label: 'Custom' },
] as const;

/** Loud "ding-dong" for a new paid order: each round plays tonesHz in order; volume is 0–1 per tone. */
export const NEW_ORDER_ALERT = {
  tonesHz: [1318, 988],
  toneMs: 380,
  gapMs: 60,
  rounds: 3,
  roundGapMs: 250,
  volume: 0.9,
  wave: 'square' as OscillatorType,
  vibratePattern: [400, 150, 400, 150, 400],
} as const;
