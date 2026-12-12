---
name: Meatverse Order Admin
overview: Convert Meatverse from static export to a Next.js server app with Supabase as DB-only, NextAuth admin login, dual order paths (WhatsApp bulk + PhonePe cart), kitchen/customer token boards, and a mobile-first admin panel.
todos:
  - id: platform
    content: Remove static export; add deps, env example, update cursor rules for server app
    status: completed
  - id: db-seed
    content: Supabase clients, migrations (admins/menu/orders/tokens/addons), seed from menu.ts + admin
    status: completed
  - id: auth-admin-shell
    content: NextAuth credentials, proxy protection, responsive admin layout (white/red/black)
    status: completed
  - id: menu-crud
    content: Admin menu CRUD, active toggles, priced optional modifiers; public menu from DB
    status: completed
  - id: shop-toggle
    content: Admin shop open/closed toggle; gate Order & pay when shop inactive
    status: completed
  - id: cart-phonepe
    content: Cart + checkout + PhonePe pay/status/callback; IST daily tokens; status page
    status: completed
  - id: kitchen-flow
    content: Admin FIFO queue Preparing/Ready, sound/vibrate, revenue + pending/failed tabs
    status: completed
  - id: display-board
    content: Public /display Preparing/Ready board + TanStack invalidate/poll
    status: completed
  - id: ctas-polish
    content: Keep WhatsApp bulk; add Order & pay CTAs; search/filter on admin lists
    status: completed
isProject: false
---

# Meatverse Orders, Admin & PhonePe

## Locked decisions

- Keep WhatsApp bulk/events; add separate **Order & pay** cart + PhonePe.
- Order kitchen flow: `paid` → **Preparing** → **Ready** (Ready moves to Revenue).
- Customer post-pay screen: **huge token** + personal status; public `/display` board shows Preparing / Ready lists.
- Seed menu from [`src/data/menu.ts`](D:\meatverse\src\data\menu.ts); varieties stay separate dishes under a category.
- Active/inactive only (category-wide or per dish).
- **Shop-level active/inactive** from admin: when inactive, Order & pay is closed (menu browse + WhatsApp bulk still available); show a clear “shop closed” state on cart/checkout.
- Admin-configurable **order notes/modifiers** with optional price; hidden when disabled.
- Kitchen sound/vibration on new paid order.
- PhonePe: reuse VS OilMill V2 sandbox / V1 production pattern; env names as you listed (sandbox first).
- NextAuth Credentials + bcrypt in Supabase tables (**no Supabase Auth**).
- Drop `output: 'export'`; update Meatverse cursor rules (Phase 1 static ban ends).
- Mirror Gifwoods standards: constants, `{ data, error }`, types in `src/types/`, TanStack Query + `invalidateQueries`, files &lt; 200 lines.
- Admin theme: white background, black + neon red (site tokens); tablet/mobile first.
- Token numbers reset daily at **midnight IST**.

Defaults for items you did not answer: no GST line items (simple INR total); no cancel/refund UI in v1 (failed/pending stay in a separate Payments tab); schema supports more admins later but seed one; no print/share bill in v1.

**Security:** never commit admin password or PhonePe secrets. Seed admin from env (`ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH` or one-time seed script). Change the password shared in chat.

## Architecture

```mermaid
flowchart LR
  Customer --> Cart
  Cart --> Checkout
  Checkout --> PhonePe
  PhonePe --> Webhook
  Webhook --> PaidQueue
  PaidQueue --> AdminTablet
  AdminTablet -->|Preparing| Boards
  AdminTablet -->|Ready| Revenue
  Boards --> CustomerTokenPage
  Boards --> PublicDisplay
  BulkWhatsApp --> WhatsApp
```

## Schema (Supabase Postgres)

Migrations under `supabase/migrations/`:

- **`admins`** — `id`, `email` unique, `password_hash`, `role` (`admin`), `created_at`
- **`shop_settings`** — singleton row: `is_open` (bool, default true), `updated_at` (optional message later)
- **`menu_categories`** — slug, name, hook, filter, images, sort_order, `is_active`, marketing fields needed by current UI
- **`menu_items`** — category_id, name, price_inr, note/description nullable, badge, sort_order, `is_active` (variety = row)
- **`menu_addons`** — optional category-scoped addons (existing cheese/kuboos) + **global/configurable note modifiers** with `is_enabled`, `price_inr`, label (e.g. spice / no mayo)
- **`orders`** — token_number, token_date (IST date), customer_name, phone nullable, notes summary, status (`pending_payment` | `paid` | `preparing` | `ready` | `failed`), payment_status, totals, phonepe ids, timestamps
- **`order_items`** — order_id, menu_item snapshot (name, price), qty, selected addons/modifiers snapshot
- **`daily_tokens`** — `token_date` PK, `last_token` for atomic IST daily sequence

RLS: public read of **active** menu; public read of display board fields (token + kitchen status only); writes only via Next.js service role. No anon writes to orders except through API.

Seed: import current `MENU` + combos strategy (combos remain browseable; paid cart uses menu items + enabled modifiers). Seed admin email `meatversedgl@gmail.com` from env hash.

## Platform / deps

- Remove `output: 'export'` in [`next.config.ts`](D:\meatverse\next.config.ts); enable optimized images if ImageKit allows.
- Add: `next-auth@beta`, `@supabase/supabase-js`, `@tanstack/react-query`, `bcryptjs`, `zod`, `date-fns-tz` (or equivalent IST helpers).
- Env (document in `.env.example`): Supabase URL + anon + **service role**, `AUTH_SECRET`, admin seed, PhonePe keys (same names as VS OilMill), `NEXT_PUBLIC_SITE_URL`, callback username/password.
- Copy PhonePe modules from VS OilMill into `src/lib/payment/` (adapt imports/constants; do not copy secrets).
- Align cursor rules with Gifwoods-style dynamic app rules (allow `(admin)`, API routes, Supabase DB).

## Auth & protection

- NextAuth Credentials against `admins` (bcrypt compare); JWT session with `role: admin`.
- Routes: `/admin/login`, `/admin/*` protected via Next.js proxy/middleware (Gifwoods-style).
- Single admin for now; `role` column ready for more later.

## Customer Order & pay flow

Reuse existing menu display patterns (`MenuCard`, `PriceList`, `QtyStepper`, `ItemPicker` patterns) but:

1. **Cart provider** (client) — add dishes/varieties + enabled priced modifiers; persist in `sessionStorage`.
2. Routes: `/order` (menu cart), `/checkout` (name required, phone optional), redirect to PhonePe.
3. APIs: `POST /api/orders` (create pending + line items), `POST /api/payment/phonepe`, `POST /api/payment/phonepe/status`, `POST /api/payment/phonepe/callback`.
4. On paid: assign next IST token, set `paid`, invalidate order queries.
5. Success page `/order/[id]/status` — **large token**, name/phone, line items, status badge; TanStack Query poll ~2s; sections for Preparing / Ready context (personal highlight).
6. Keep existing Bulk Order WhatsApp dialog unchanged (separate CTA: Order & pay vs Bulk / events).

Inactive category → hide all dishes; inactive dish → hide that variety only. Menu pages switch from static `MENU` import to server/API fetch of active rows (cache short TTL + client invalidate after admin edits via public menu query key).

**Shop closed (`shop_settings.is_open = false`):** block `POST /api/orders` and checkout UI; cart shows closed message; Order & pay CTAs disabled or route to closed state. Existing paid kitchen flow continues. WhatsApp bulk enquiry stays available.

## Public kitchen display

- Route `/display` (TV/tablet, no login): two columns/sections — **Preparing** tokens, **Ready** tokens.
- Poll with TanStack Query (2s) or Supabase Realtime on `orders` status changes (prefer Realtime if trivial; else polling matching status page).
- Auto-clear Ready tokens after a short window (e.g. 5–10 min) so the board stays usable — constant in `src/constants/`.

## Admin panel (mobile/tablet first)

Theme: `bg-white`, `text-black`, accents `text-neon` / `bg-neon-deep`; bottom nav or collapsible sidebar for phone.

| Area          | Behavior                                                                                                 |
| ------------- | -------------------------------------------------------------------------------------------------------- |
| Login         | Credentials form                                                                                         |
| Shop          | Prominent **Shop open / closed** toggle (tablet-friendly); invalidates public shop + order queries       |
| Live orders   | FIFO paid → preparing queue; actions **Preparing** then **Ready**; new-order sound + `navigator.vibrate` |
| Payments      | Failed / pending payment lists (not in kitchen queue)                                                    |
| Revenue       | Ready orders; filters today / week / month / year / custom range; totals                                 |
| Menus         | CRUD categories + items; toggle active category or item; modifiers enable + price                        |
| Search/filter | Shared search input on all list pages (client filter like Gifwoods, Query-backed)                        |

Mutations: `useMutation` → onSuccess `queryClient.invalidateQueries` for `QUERY_KEYS.orders`, `menu`, `shop`, `revenue`, `display`.

## Performance & responsiveness

- RSC for admin shells where useful; client islands for tables/actions.
- Query `staleTime` tuned per surface (menu longer; live orders/display near 0).
- Mobile-first admin: large tap targets for Preparing/Ready; horizontal scroll tables only as fallback; card list on small screens.
- Avoid shipping unused admin JS to public routes (route-group split `(admin)` vs public).

## Key files to add/adapt

- Adapt from Gifwoods: auth shape, `ApiResponse`, admin list/search UI patterns, QueryProvider, routes/api constants.
- Adapt from VS OilMill: PhonePe auth/pay/status/callback.
- Meatverse reuse: menu types/UI, `QtyStepper`, `FormField`, `cn`, design tokens, WhatsApp bulk order, PostHog events for new funnel.

## Implementation order

1. Platform unlock (config, deps, env example, rules update).
2. Supabase clients + migrations + seed menu/admin.
3. NextAuth + admin shell (responsive) + shop open/closed toggle + menu CRUD + active toggles.
4. Public menu from DB + cart + checkout (gated by shop open) + PhonePe + status page.
5. Admin live queue (Preparing/Ready) + sound + revenue + payments tab.
6. Public `/display` board + query invalidation/polling polish.
7. Wire Order & pay CTA beside existing WhatsApp order; smoke-test sandbox payment.
