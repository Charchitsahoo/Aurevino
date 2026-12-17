# Aurevino

Regional Indian coffee e-commerce: Coorg, Chikmagalur, Araku, Wayanad, Nilgiris and the North East.

Built with Next.js 15, TypeScript, Tailwind CSS 4, Framer Motion, Lenis, Zustand, Drizzle ORM (SQLite via libSQL) and Auth.js.

## Run locally

```bash
npm install
cp .env.example .env.local     # then set AUTH_SECRET (see the file for the command)
npm run db:setup               # creates tables and seeds 12 products with per-size stock
npm run dev
```

Open http://localhost:3000.

| Script | What it does |
|---|---|
| `npm run db:push` | Create or update tables from `src/db/schema.ts` |
| `npm run db:seed` | Reset and reseed regions, products and stock |
| `npm run db:studio` | Browse the database in Drizzle Studio |

The database is a local file at `data/aurevino.db` (not committed). Set `DATABASE_URL`
(and `DATABASE_AUTH_TOKEN`) to use a hosted libSQL/Turso database instead.

## Login

Email and password works out of the box. Passwords are hashed with bcrypt (cost 12),
sign-in is rate limited per email, and sign-up is rate limited per IP.

### Enable "Continue with Google" (free)

1. Go to https://console.cloud.google.com/ and create a project.
2. **APIs & Services → OAuth consent screen**: choose External, fill in the app name and your email, save.
   While in "Testing" mode, add your own Google account under **Test users**.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**, type **Web application**.
4. Under **Authorised redirect URIs** add `http://localhost:3000/api/auth/callback/google`
   (later also `https://YOUR-DOMAIN/api/auth/callback/google`).
5. Copy the client ID and secret into `.env.local` as `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`, then restart `npm run dev`.

The Google button appears on `/login` automatically once both values are set.

## Payments (Razorpay, test mode)

1. Create a free account at https://razorpay.com and switch the dashboard to **Test Mode**.
2. **Settings → API Keys → Generate Test Key.** Put the Key Id and Key Secret in `.env.local`
   as `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (never commit them), then restart `npm run dev`.
3. Test payments: use card `4111 1111 1111 1111`, any future expiry, any CVV, and OTP `1234`
   (or UPI id `success@razorpay`). No real money moves in test mode.
4. **Webhook (recommended, needed once deployed):** Settings → Webhooks → Add. URL
   `https://YOUR-DOMAIN/api/webhooks/razorpay`, events `payment.captured` and `order.paid`,
   and a secret of your choice, which you also set as `RAZORPAY_WEBHOOK_SECRET`.
   It confirms orders even if the customer closes the tab right after paying.

How it stays safe: the browser sends only product, size and quantity. The server prices the cart
from the database, checks stock, creates the Razorpay order, and only marks it paid after verifying
Razorpay's HMAC signature (or a signed webhook). Stock is deducted once, however many confirmations arrive.

### Deploying the new tables to a hosted database

```powershell
$env:DATABASE_URL="libsql://YOUR-DB.turso.io"; $env:DATABASE_AUTH_TOKEN="YOUR-TOKEN"; npm run db:init
```

`db:init` only creates missing tables. Don't run `db:seed` against production again: it resets stock.

## Admin dashboard

`/admin` (Overview, Orders, Inventory) is only for users whose role is `admin`. Everyone else gets a 404.

1. Sign up on the site normally.
2. Grant yourself admin (works against whichever `DATABASE_URL` is set):

```powershell
npm run make-admin -- you@example.com
```

Sign out and back in to see the **Admin** link in the account menu. The role is checked in the
database on every admin page and action, so `npm run make-admin -- you@example.com revoke`
takes effect immediately.

- **Overview:** revenue, orders to ship, 14-day sales chart, best sellers, low stock.
- **Orders:** filter by status and move orders paid → shipped → delivered. Awaiting-payment orders can be
  cancelled. Paid orders can't be cancelled here because they need a refund from the Razorpay dashboard.
- **Inventory:** edit price and stock per size. The shop updates straight away.

New tables on a hosted database: run `npm run db:init` (see Payments section). It only adds what's missing.

## Going live checklist (Phase 7)

**Environment variables to add in Vercel** (Settings, Environment Variables, then redeploy):

| Variable | Why |
|---|---|
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Free Redis at upstash.com so login/checkout limits are shared across all servers |
| `CRON_SECRET` | Any long random string. Lets the daily job (`/api/cron/cleanup`) cancel orders left unpaid for 24 hours |
| `NEXT_PUBLIC_SITE_URL` | Your public address, e.g. `https://aurevino.vercel.app` (used for the sitemap and share previews) |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Shown on the policy pages |

**Before taking real money**
1. Complete Razorpay KYC, then replace the test `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` with **live** keys, and create the webhook again in Live mode with its own secret.
2. Replace the starter text in `src/lib/legal.ts` with policies reviewed for your business (it is a template, not legal advice), and add your registered business name and address.
3. Turso keeps backups; also export a copy now and then: `turso db shell <name> .dump > backup.sql`.
4. Use a strong `AUTH_SECRET` that is different from your local one. Never reuse test and live secrets.
5. Place a real small order yourself and confirm: payment, order page, admin shows it, stock drops.

**Already handled in code:** security headers and a Content-Security-Policy that allows Razorpay (set `CSP_REPORT_ONLY=1` in Vercel to log instead of block if a future change trips it), a sitemap and `robots.txt`, structured product data for Google, a share-preview image, branded 404/error pages, a mobile menu, keyboard focus outlines, a skip link, and reduced-motion support.

## Roadmap

| Phase | Scope | Status |
|---|---|---|
| 1 | Theme, animations, catalogue, product pages, cart | Done |
| 2 | Database (Drizzle), seeded products and per-size stock | Done |
| 3 | Login: Google and email/password (Auth.js), account page | Done |
| 4 | Razorpay checkout (test mode), orders, webhook | Done |
| 5 | Order history, saved addresses, admin dashboard | Done |
| 6 | Gemini coffee sommelier chatbot and brew guides | Skipped for now |
| 7 | Security, deployment and polish | Done |
