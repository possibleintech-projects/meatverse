# meatverse

## Order & pay, kitchen and admin

The site runs as a Next.js server app with Supabase as the database (no Supabase Auth), NextAuth credentials for the admin, and PhonePe for payments. WhatsApp bulk / event enquiries are unchanged.

| Route | Who | What |
|---|---|---|
| `/order` | Customer | Build a cart from the live menu, with add-ons and modifiers |
| `/checkout` | Customer | Name (required), phone (optional), pay with PhonePe |
| `/order/[id]/status` | Customer | Huge token number and live status |
| `/display` | TV / tablet | Preparing and Ready token board (ready tokens clear after 10 min) |
| `/admin` | Staff | Live queue, cash walk-in orders, customers by phone, payments, revenue, menu, shop open / closed |

### Setup

1. Copy `.env.example` to `.env.local` and fill in Supabase, `AUTH_SECRET`, `ADMIN_EMAIL` / `ADMIN_PASSWORD`, PhonePe sandbox keys and callback credentials.
2. Apply the schema with the Supabase CLI:
   ```bash
   supabase login        # or npm run db:login
   supabase link         # or npm run db:link — pick the Meatverse project, enter the DB password
   supabase db push      # or npm run db:push — applies supabase/migrations/*
   ```
   New schema changes go in a new file under `supabase/migrations/` (`supabase migration new <name>`), then `supabase db push` again.
3. Seed the menu and admin: `npm run db:seed`. The admin password is hashed with bcrypt before it is stored. Re-running is safe: it never overwrites menu edits made in the admin, and it resets the admin password to the current `ADMIN_PASSWORD`.
4. In the PhonePe dashboard, set the webhook to `https://<your-domain>/api/payment/phonepe/callback` with the same username / password as `PHONEPE_CALLBACK_USERNAME` / `PHONEPE_CALLBACK_PASSWORD`.

Without Supabase env vars the public site still builds from `src/data/menu.ts`, and Order & pay shows as closed.

### Flow

`pending_payment` → (PhonePe success) `paid` + daily token → **Start preparing** → `preparing` → **Mark ready** → `ready` → **Delivered**. Tokens restart at 1 every day at midnight IST. Failed and abandoned payments appear only under Admin → Payments.

Admin → **Cash** creates walk-in orders without PhonePe. Staff tap dishes to add them (tap again for one more), enter a name (phone optional), and choose **Cash received** (default: paid now, counts in Revenue) or **Cash not received** (enters the kitchen unpaid; Revenue waits). Cash orders still get a token when the online shop is closed. Every admin order card shows a **Cash** or **Online** badge. If cash is still due, the ready card says **Collect cash**; tapping **Delivered** asks staff to collect the amount, then marks the order paid and moves it to the **Delivered** tab. Online orders and already-paid cash orders deliver with no cash popup. Unpaid cash orders are not treated as PhonePe payment issues.

Admin → **Customers** groups cash and online orders by 10-digit mobile. The same number on later visits stays one customer, with every order, date, dishes and paid spend. Phone stays optional: orders with no phone stay on Live and Revenue and are not listed under Customers.
