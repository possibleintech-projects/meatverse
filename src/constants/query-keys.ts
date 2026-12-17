export const QUERY_KEYS = {
  menu: ['menu'] as const,
  shop: ['shop'] as const,
  orders: ['orders'] as const,
  order: (id: string) => ['orders', id] as const,
  display: ['display'] as const,
  adminOrders: (view: string) => ['orders', 'admin', view] as const,
  revenue: (from: string, to: string) => ['orders', 'revenue', from, to] as const,
  overview: (from: string, to: string) => ['orders', 'overview', from, to] as const,
  adminMenu: ['menu', 'admin'] as const,
  customers: ['customers'] as const,
  customer: (phone: string) => ['customers', phone] as const,
} as const;
