# Aurevino

A small online coffee shop I built around Indian coffee. Most people think of coffee as something that comes from far away, but a lot of great beans are grown here: in the shade of pepper vines in Coorg, on the hill slopes of Chikmagalur, in the Araku valley, in Wayanad, in the Nilgiris and in the North East. Aurevino sorts the shop by region, so you can browse by where a coffee grew, not just by how dark it's roasted.

Live site: https://aurevino.vercel.app

## What you can do on it

- Browse coffees by region and by type: whole beans, ground, filter kaapi blends, instant and cold brew.
- Pick a pack size (250 g, 500 g or 1 kg), a grind, and how many you want. The price and stock for each size come straight from the database, so a sold-out size says so.
- Keep a cart that stays with you as you browse, and check out with UPI, cards or netbanking through Razorpay.
- Create an account with an email and password, or continue with Google. Once you're in you can see your past orders and save delivery addresses so you don't type them again.

Whoever runs the shop gets a private dashboard to see sales, move orders from paid to shipped to delivered, and change prices and stock.

## How it's built

The front end is Next.js (App Router) with React, TypeScript and Tailwind CSS. The animations come from Framer Motion and smooth scrolling from Lenis. The cart lives in Zustand. Data is stored with Drizzle ORM on SQLite while developing and on Turso (hosted libSQL) in production, and sign-in is handled by Auth.js. It's deployed on Vercel.

A few things I cared about while building it:

- **The browser is never trusted with money.** It only sends which coffee, which size and how many. The server looks up the price, checks stock, and creates the payment order itself.
- **Orders are only marked paid after Razorpay's signature is verified**, either from the checkout or from Razorpay's own webhook. If both arrive, or the same one arrives twice, stock still goes down just once.
- **Passwords are hashed with bcrypt**, sign-in and sign-up attempts are rate limited, and the admin area is checked against the database on every request, so removing someone's admin rights takes effect immediately.
- **If the database has a bad moment, the site stays up** with a friendly message instead of falling over.

## Configuration

Secrets such as the auth secret, database credentials and payment keys live in environment variables and are never committed. `.env.example` lists everything the app reads.

## Notes

The policy pages (shipping, returns, privacy, terms) are plain starter text and should be reviewed before real customers rely on them.
