# meatverse

## Order & pay, kitchen and admin

The site runs as a Next.js server app with Supabase as the database (no Supabase Auth), NextAuth credentials for the admin, and PhonePe for payments. WhatsApp bulk / event enquiries are unchanged.

| Route | Who | What |
|---|---|---|
| `/order` | Customer | Build a cart from the live menu, with add-ons and modifiers |
| `/checkout` | Customer | Name (required), phone (optional), pay with PhonePe |
| `/order/[id]/status` | Customer | Huge token number and live status |
| `/display` | TV / tablet | Preparing and Ready token board (ready tokens clear after 10 min) |
| `/admin` | Staff | Live queue, payments, revenue, menu, shop open / closed |

### Setup

1. Copy `.env.example` to `.env.local` and fill in Supabase, `AUTH_SECRET`, PhonePe sandbox keys and callback credentials.
2. Apply the schema: run `supabase/migrations/20261212000000_orders_admin.sql` in the Supabase SQL editor (or `supabase db push`).
3. Create the admin password hash: `npm run admin:hash -- "a-strong-password"` and paste the output into `.env.local`.
4. Seed the menu and admin: `npm run db:seed`. Re-running is safe; it never overwrites menu edits made in the admin.
5. In the PhonePe dashboard, set the webhook to `https://<your-domain>/api/payment/phonepe/callback` with the same username / password as `PHONEPE_CALLBACK_USERNAME` / `PHONEPE_CALLBACK_PASSWORD`.

Without Supabase env vars the public site still builds from `src/data/menu.ts`, and Order & pay shows as closed.

### Flow

`pending_payment` → (PhonePe success) `paid` + daily token → **Start preparing** → `preparing` → **Mark ready** → `ready` (counts in Revenue). Tokens restart at 1 every day at midnight IST. Failed and abandoned payments appear only under Admin → Payments.
