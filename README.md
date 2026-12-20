# MenuMagic (starter)
React + TypeScript + Tailwind + Supabase. Free to run on GitHub Codespaces + Supabase free tier.

## Run it
1. Create a free project at supabase.com. In **SQL Editor**, paste and run `supabase/migrations/001_init.sql`.
2. In Supabase **Authentication > Providers > Email**, turn OFF "Confirm email" while developing (or confirm via email).
3. Copy `.env.example` to `.env` and fill in the URL + anon key (Project Settings > API).
4. `npm install` then `npm run dev`. Open the forwarded port 5173.
5. In Supabase **Authentication > URL Configuration**, set Site URL to your Codespaces URL.

## What works
Landing page, sign up/login, restaurant creation, menu editor (categories, dishes, price edit, availability, delete),
4 themes with live preview, public site at `/restaurant/<slug>` with search, cart and guest pickup/table orders (pay at counter),
order dashboard with statuses (auto-refreshes), QR codes per restaurant/table. Tenant isolation via Row Level Security;
order totals are recalculated server-side in `place_order()`.

## Not built yet
Image uploads, variations/extras, Stripe Connect + webhooks, staff roles, analytics, subscriptions, delivery, tests.
