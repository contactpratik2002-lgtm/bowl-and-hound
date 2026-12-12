# Bowl & Hound

A dog food storefront built with Next.js App Router, TypeScript, and Tailwind. It includes a mock catalog of ten products, free club pricing, and Stripe Checkout in test mode.

## Run locally

Use Node.js 22.13 or newer.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open [localhost:3000](http://localhost:3000). To test checkout, set `STRIPE_SECRET_KEY` to your Stripe test secret key in `.env.local`. Set `APP_URL` to the origin where the app is running if you use a different port. Keep the secret key on the server.

## Try the storefront

1. Open **Shop** to search, filter by category or price, and browse six products at a time.
2. Add **Chicken & Rice** to the bag. Turn on Bowl & Hound Club pricing and check that one bag goes from AED 79.00 to AED 69.00.
3. Start checkout. Use Stripe's test card `4242 4242 4242 4242`, a future expiry, any three-digit CVC, and a test email. Cancelling returns you to the bag. A completed payment returns you to the test payment confirmation.
4. Open **Turkey & Pea Stew** to see the sold-out state.

## How checkout works

The catalog in `data/products.json` stores prices in AED fils. The bag is saved in browser storage and restored against the current catalog. The browser sends SKUs, quantities, and the membership choice. The server validates quantities against stock and calculates each line price before creating the AED-only Stripe session.

Membership applies pricing in the bag. Stock comes from the mock catalog, and checkout runs in Stripe test mode. Payment confirmation checks the session with Stripe. A production version would reserve stock in a database and fulfil orders from verified Stripe webhooks.

For a hosted preview, set `APP_URL` to the deployed HTTPS origin and configure the Stripe test key as a server environment variable.

## Verification

```sh
npm test
npm run lint
npm run build
```

## Shopify integration plan

[Read the one-page PDF](docs/Shopify_Integration_Plan.pdf) or [view the Markdown version](docs/shopify-integration.md).
