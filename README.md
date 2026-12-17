# Aurevino

Regional Indian coffee e-commerce: Coorg, Chikmagalur, Araku, Wayanad, Nilgiris and the North East.

Built with Next.js 15, TypeScript, Tailwind CSS 4, Framer Motion, Lenis, Zustand and Drizzle ORM (SQLite via libSQL).

## Run locally

```bash
npm install
npm run db:setup   # creates tables and seeds 12 products with per-size stock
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

## Roadmap

| Phase | Scope | Status |
|---|---|---|
| 1 | Theme, animations, catalogue, product pages, cart | Done |
| 2 | Database (Drizzle), seeded products and per-size stock | Done |
| 3 | Login: Google and email/password (Auth.js) | Next |
| 4 | Razorpay checkout (test mode), orders, webhook | |
| 5 | Order history, saved addresses, admin dashboard | |
| 6 | Gemini coffee sommelier chatbot and brew guides | |
| 7 | Security, deployment and polish | |
