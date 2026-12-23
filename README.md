<img src="public/logo.svg" alt="PixelMart logo" width="64" height="64">

# PixelMart (client)

PixelMart is a multi-vendor marketplace for digital products: website templates, UI kits, source code, graphics, illustrations, e-books, presentation templates and fonts. Independent creators apply to sell, list products after admin approval, and keep 90% of each sale. Buyers search, compare, pay with Stripe and download their files from a private store.

This repository is the Next.js frontend. It also runs Better Auth, which signs users in and issues the tokens the Express API checks.

- **Live site:** https://pixelmart-bd.vercel.app
- **Live API:** https://pixelmart-bd-server.vercel.app
- **Client repository:** https://github.com/febappi/PixelMart · **Server repository:** https://github.com/febappi/PixelMart-Server

## Contents

- [Features](#features)
- [Pages](#pages)
- [How the Express server verifies Better Auth](#how-the-express-server-verifies-better-auth)
- [Tech stack and npm packages](#tech-stack-and-npm-packages)
- [Run it locally](#run-it-locally)
- [Environment variables](#environment-variables)
- [Deploying to Vercel](#deploying-to-vercel)
- [Project structure](#project-structure)

## Features

**Everyone**
- Home page with a search bar, a hero that shows one real product per asset type with its previews, size and price, featured products, products by type, a trending sales log, how it works, AI recommendations, why PixelMart, latest reviews, a creators index and an earnings calculator for sellers.
- Explore page with search, category, price range, rating and file-type filters, five sort orders and pagination. Every filter lives in the URL and is applied by the server, so results can be shared and bookmarked.
- Product details with a gallery, an "inspection report" (format, file size, sales, rating, dates), seller card, verified-purchase reviews and similar products.
- Quick search on every page (`Ctrl K` or `/`): products as you type, plus every page the user can open.
- Compare up to three products side by side; the better value in each row is marked.
- Public seller pages, plus About, Contact, Become a Seller, Privacy and Terms pages.
- Custom 404, error, loading and "access denied" pages, plus a short loading animation between pages.

**Accounts**
- Register with name, email, optional photo and a password that needs an uppercase letter, a lowercase letter and at least 6 characters, checked live as you type.
- Log in with email and password or Google. A show/hide password button and toasts for every result.
- After logging in you go back to the page you came from, for example the product you were about to buy.
- Every new account is a buyer. Blocked accounts cannot log in.

**Buyers**
- Cart and checkout. The server prices the order from the database and opens Stripe Checkout; the browser never decides the price.
- Coupon codes at checkout. If a product in the cart can no longer be bought, checkout names it and offers to remove it and continue.
- Payment success, failed and cancelled pages. The success page asks the server to confirm the payment with Stripe before anything unlocks.
- Dashboard: overview, purchases with order details and downloads, wishlist, reviews (write, edit, delete), seller application and profile.

**Buyers, sellers and admins**
- A notification bell: product updates, sales, reviews and admin decisions. Admins see what is waiting for review, also as counts in the menu.

**Sellers**
- Apply to sell from the buyer dashboard; an admin approves or rejects with a reason.
- Add and edit products with a thumbnail, 1 to 6 preview images, tags, price and discount. The product file (ZIP, PDF, EPUB, FIG, PSD, AI, SKETCH, PPTX, KEY, SVG, PNG, TTF, OTF, up to 4 MB) is stored privately.
- When a seller replaces a file, past buyers keep the approved one until an admin approves the new one.
- Ask for the verified seller badge from the profile page.
- A pricing summary shows the 10% commission and the 90% the seller keeps.
- Dashboard: overview with charts, my products (archive, restore, delete), sales, earnings by month, reviews, purchases, wishlist and profile. Sellers can also buy other creators' products.

**Admins**
- Overview with platform totals and charts for revenue, registrations, orders and products by category.
- Manage users (search, filter, change role, block and unblock), seller applications, products (approve, reject with a reason, archive, delete, inspect the file), orders, payments and reviews (remove with a reason).
- Create coupons and see what each one has sold. Review seller verification requests.
- Orders cannot be marked paid by hand. "Check with Stripe" asks Stripe again and Stripe's answer decides.

**AI assistant and recommendations**
- A chat bubble on the public pages finds products in the catalogue and answers questions about buying, downloads, refunds and selling. The conversation stays in the browser tab.
- "Not sure what you need?" on the home page: describe what you need and Google Gemini picks matching products and says why. If the AI is unavailable, it shows keyword matches instead.

**Optional features**
- Wishlist, product comparison, coupons, seller verification with a badge, and update notices for past buyers.
- Earnings calculator for sellers.

## Pages

| Route | Who can open it |
|---|---|
| `/`, `/products`, `/products/[id]`, `/sellers/[id]`, `/compare` | Everyone |
| `/become-seller`, `/about`, `/contact`, `/privacy`, `/terms` | Everyone |
| `/login`, `/register` | Signed-out visitors |
| `/cart`, `/checkout`, `/payment/success`, `/payment/failed`, `/payment/cancelled` | Signed-in users |
| `/profile` | Signed-in users (opens the profile in their dashboard) |
| `/dashboard/buyer/*` | Buyers |
| `/dashboard/seller/*` | Sellers |
| `/dashboard/admin/*` | Admins |
| `/unauthorized` | Shown when someone opens a page for another role |

## How the Express server verifies Better Auth

Better Auth runs inside this Next.js app, and the Express server never shares a session cookie with it. They connect like this:

1. **Sign in.** Better Auth (with the MongoDB adapter) creates the user and session in the shared MongoDB database.
2. **Token.** Before calling the API, the browser asks Better Auth's JWT plugin for a token (`/api/auth/token`). The token lasts 15 minutes, is signed with an EdDSA key, and its issuer and audience are this app's URL.
3. **Request.** `src/lib/api.js` sends the token as `Authorization: Bearer <token>` to Express. Server pages use `getServerToken()` in `src/lib/session.js` the same way.
4. **Check.** Express's `verifyToken` middleware checks the signature with Better Auth's public keys (read from the shared `jwks` collection, or from `/api/auth/jwks` as a fallback), and checks the issuer, audience and expiry.
5. **User.** It then loads the user from MongoDB. The role and blocked status come from the database, not from the token, so a role change or block takes effect at once.
6. **Role.** `verifyAdmin`, `verifySeller` and `verifyBuyer` guard each route, and ownership checks (a seller's own product, a buyer's own order) run inside the handlers.

Pages are also protected in this app: `src/proxy.js` sends signed-out visitors to the login page, and each dashboard layout checks the role on the server with `requireRole()`.

## Tech stack and npm packages

| Package | Used for |
|---|---|
| `next` 16 (App Router), `react` 19 | Framework and UI |
| `better-auth` | Email/password and Google login, sessions, JWT plugin |
| `mongodb` | Better Auth's MongoDB adapter |
| `tailwindcss` 4, `shadcn` (Base UI), `@base-ui/react` | Styling and UI components |
| `motion` | Scroll and hover animations (Framer Motion) |
| `recharts` | Dashboard charts |
| `sonner` | Toast messages |
| `lucide-react` | Icons |
| `server-only` | Keeps server code out of the browser bundle |

The UI uses JavaScript only (no TypeScript). Images are uploaded to ImgBB through this app's `/api/upload` route, so the ImgBB key never reaches the browser.

## Run it locally

Start the PixelMart server first (see its README), then:

```bash
npm install
cp .env.example .env.local     # then fill in the values
npm run create-admin           # creates the admin account from ADMIN_* values
npm run dev                    # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run create-admin` | Creates or promotes the admin account; it never changes an existing admin's password |

There is no admin option on the register page. The only way to get an admin account is `npm run create-admin` or an existing admin changing a user's role.

## Environment variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Express API URL, e.g. `http://localhost:5000` |
| `BETTER_AUTH_SECRET` | Long random string |
| `BETTER_AUTH_URL` | This app's URL, e.g. `http://localhost:3000` |
| `MONGODB_URI`, `DB_NAME` | Same database as the server |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google login. When these are empty, the button shows a "not set up yet" message |
| `IMGBB_API_KEY` | Image uploads |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used once by `npm run create-admin` |

Put a value in quotes if it contains `#`.

## Deploying to Vercel

1. Import the repository and add every variable above. Use `https://` URLs for `BETTER_AUTH_URL` and `NEXT_PUBLIC_API_URL`, with no trailing slash.
2. `NEXT_PUBLIC_` values are built into the bundle, so redeploy after changing them.
3. In Google Cloud, add `https://<your-site>/api/auth/callback/google` as an authorised redirect URL.
4. Set the server's `CLIENT_URL` to this site's URL, or CORS and token checks will fail.

## Project structure

```
src/
  app/
    (main)/        public pages, cart, checkout, payment results
    (auth)/        login and register
    dashboard/     buyer, seller and admin dashboards (role-guarded layouts)
    api/           Better Auth handler and the image upload route
  components/      UI grouped by feature (home, products, explore, buyer, seller, admin, ...)
  hooks/           useApi, useCompare, useInbox
  lib/             auth, session, API helpers, formatting, constants
  proxy.js         redirects signed-out visitors away from protected pages
scripts/create-admin.mjs
```
