<div align="center">

<img src="public/logo.svg" alt="PixelMart logo" width="84" height="84">

# PixelMart

**Digital assets, inspected before you buy.**

A multi-vendor marketplace where independent creators sell templates, UI kits, source code, graphics, e-books and fonts, and buyers download them securely after paying.

[![Live site](https://img.shields.io/badge/Live_site-pixelmart--bd.vercel.app-c0f550?style=for-the-badge&labelColor=0b0f14)](https://pixelmart-bd.vercel.app)
[![Server repository](https://img.shields.io/badge/Server-Express_API-c0f550?style=for-the-badge&labelColor=0b0f14)](https://github.com/febappi/PixelMart-Server)

![Next.js](https://img.shields.io/badge/Next.js_16-0b0f14?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-0b0f14?logo=react&logoColor=61DAFB)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-0b0f14?logo=tailwindcss&logoColor=38BDF8)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-0b0f14?logo=shadcnui&logoColor=white)
![Better Auth](https://img.shields.io/badge/Better_Auth-0b0f14?logo=betterauth&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-0b0f14?logo=mongodb&logoColor=47A248)
![Stripe](https://img.shields.io/badge/Stripe-0b0f14?logo=stripe&logoColor=635BFF)

<a href="https://pixelmart-bd.vercel.app"><img src="docs/screenshots/home.png" alt="PixelMart home page with a search bar and a preview of a real product" width="100%"></a>

[Purpose](#purpose) · [Features](#key-features) · [Roles](#three-roles) · [Authentication](#how-the-express-server-verifies-better-auth) · [Packages](#npm-packages) · [Run it](#run-it-locally) · [Deploy](#deploying-to-vercel)

</div>

---

## Purpose

Buying digital files usually means paying first and finding out later. PixelMart shows the real preview images, file type, file size, rating and sales before the buyer pays. An admin checks every product before it goes live, only people who paid can review it, and the files stay in a private store.

Creators apply to sell, set their own prices and keep **90%** of every sale.

This repository is the Next.js app. It also runs Better Auth, which signs users in and issues the tokens the Express API checks.

## Screenshots

| Explore, with filters in the URL | Product details |
|:---:|:---:|
| <img src="docs/screenshots/explore.png" alt="Explore page with category, price and search filters"> | <img src="docs/screenshots/details.png" alt="Product page with previews, price and buy buttons"> |

<div align="center">
<img src="docs/screenshots/phones.png" alt="Home, product details and explore pages on a phone" width="100%">
</div>

## Key features

| | |
|---|---|
| **Search that works together** | Search, category, price, rating, file type, sorting and pagination all run on the server and live in the URL, so any result can be shared. |
| **AI recommendations** | Describe a project and Google Gemini picks matching products and says why. A chat assistant on the public pages suggests products and answers questions about PixelMart, from contact details to refunds and selling. If the AI is unavailable, keyword matches take over. |
| **Safe checkout** | The server prices the order and opens Stripe Checkout. Nothing unlocks until Stripe confirms the payment. |
| **Private downloads** | Product files are never public. Only a buyer who paid, the seller who owns the file or an admin can download it. |
| **Verified reviews** | One review per purchased product, which the buyer can edit or delete. Sellers cannot review their own products. |
| **Live dashboards** | Separate buyer, seller and admin dashboards with charts built from real database records. |
| **Quick search** | Press `Ctrl K` or `/` on any page to find products and pages. |
| **Made for every screen** | Responsive from small phones to desktop, with scroll and hover animations, loading skeletons, and custom loading, error and 404 pages. |

### Optional features included

| Feature | What it does |
|---|---|
| Wishlist | Save products and find them later in the dashboard |
| Product comparison | Compare up to three products; the better value in each row is marked |
| Coupons | Codes with an expiry date, minimum order and usage limit, once per buyer |
| Seller verification | Sellers apply, an admin decides, and a badge appears on their profile and products |
| Product update notices | A notification bell tells past buyers when a product they own changes |

## Three roles

| Buyer | Seller | Admin |
|---|---|---|
| Search, compare and save products | Add products with a private file | Approve, reject or archive products |
| Pay with Stripe and use coupons | See sales, commission and earnings | Manage users: change role, block, unblock |
| Download purchases | Read reviews of their products | Review seller applications and badge requests |
| Write, edit and delete reviews | Ask for the verified badge | Watch orders, payments and reviews |
| Apply to become a seller | Buy from other creators | Create coupons |

Every new account is a buyer, by email or Google. Seller access comes only from an approved application or an admin's decision, and nobody can choose a role when they register. Orders cannot be marked paid by hand, not even by an admin.

<details>
<summary><b>All pages and who can open them</b></summary>

<br>

| Route | Who can open it |
|---|---|
| `/`, `/products`, `/products/[id]`, `/sellers/[id]`, `/compare` | Everyone |
| `/become-seller`, `/about`, `/contact`, `/privacy`, `/terms` | Everyone |
| `/login`, `/register` | Signed-out visitors |
| `/cart`, `/checkout`, `/payment/success`, `/payment/failed`, `/payment/cancelled` | Signed-in users |
| `/profile` | Signed-in users (opens the profile in their dashboard) |
| `/dashboard/buyer` and its pages: purchases, wishlist, reviews, become-seller, profile | Buyers |
| `/dashboard/seller` and its pages: products, sales, earnings, reviews, purchases, wishlist, profile | Sellers |
| `/dashboard/admin` and its pages: users, sellers, verifications, products, orders, payments, coupons, reviews, profile | Admins |
| `/unauthorized` | Shown when someone opens a page for another role |

</details>

## How the Express server verifies Better Auth

Better Auth runs inside this app. The Express server never sees the session cookie; it checks a short-lived signed token instead.

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js + Better Auth
    participant E as Express API
    participant M as MongoDB
    B->>N: Log in (email or Google)
    N->>M: Save user and session
    B->>N: Ask for a token
    N-->>B: Signed JWT, valid for 15 minutes
    B->>E: Request with Bearer token
    E->>M: Read Better Auth's public keys
    E->>E: Check signature, issuer, audience, expiry
    E->>M: Load the user's role and blocked status
    E-->>B: Data, or 401 / 403
```

1. **Token.** Better Auth's JWT plugin signs it with an EdDSA key. The issuer and audience are this app's URL. `src/lib/api.js` sends it from the browser, and `getServerToken()` in `src/lib/session.js` does the same for server pages.
2. **Check.** The `verifyToken` middleware verifies the token with Better Auth's public keys, read from the shared `jwks` collection, with `/api/auth/jwks` as a fallback.
3. **Role.** The role and blocked status come from the database, not from the token, so a role change or a block takes effect at once.
4. **Access.** `verifyAdmin`, `verifySeller` and `verifyBuyer` guard the routes. Ownership is checked in each handler.

Pages are protected here too: `src/proxy.js` sends signed-out visitors to the login page, and each dashboard layout checks the role on the server with `requireRole()`.

## npm packages

| Package | Used for |
|---|---|
| `next`, `react`, `react-dom` | Framework (App Router) and UI |
| `better-auth` | Email and Google login, sessions, JWT plugin |
| `mongodb` | Database driver for Better Auth's MongoDB adapter |
| `tailwindcss`, `tw-animate-css` | Styling |
| `shadcn`, `@base-ui/react`, `class-variance-authority`, `cn` | UI components and their class names |
| `motion` | Scroll and hover animations (Framer Motion) |
| `recharts` | Dashboard charts |
| `sonner` | Toast messages |
| `lucide-react` | Icons |
| `server-only` | Keeps server code out of the browser |

The project is written in JavaScript. Images are uploaded to ImgBB through this app's `/api/upload` route, so the key never reaches the browser.

## Run it locally

Start the [PixelMart server](https://github.com/febappi/PixelMart-Server) first, then:

```bash
npm install
cp .env.example .env.local     # then fill in the values
npm run create-admin           # creates the admin account from the ADMIN_* values
npm run dev                    # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build`, `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run create-admin` | Creates or promotes the admin account; never changes an existing password |

<details>
<summary><b>Environment variables</b></summary>

<br>

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Express API URL, e.g. `http://localhost:5000` |
| `BETTER_AUTH_SECRET` | Long random string |
| `BETTER_AUTH_URL` | This app's URL, e.g. `http://localhost:3000` |
| `MONGODB_URI`, `DB_NAME` | Same database as the server |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google login. When empty, the button shows a "not set up yet" message |
| `IMGBB_API_KEY` | Image uploads |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used once by `npm run create-admin` |

Put a value in quotes if it contains `#`. Env files are ignored by Git; only `.env.example` is committed.

</details>

<details>
<summary><b>Project structure</b></summary>

<br>

```
src/
  app/
    (main)/        public pages, cart, checkout, payment results
    (auth)/        login and register
    dashboard/     buyer, seller and admin dashboards (role-guarded layouts)
    api/           Better Auth handler and the image upload route
  components/      UI grouped by feature (home, explore, buyer, seller, admin, ...)
  hooks/           useApi, useCompare, useInbox
  lib/             auth, session, API helpers, formatting, constants
  proxy.js         sends signed-out visitors to the login page
scripts/
  create-admin.mjs
```

</details>

## Deploying to Vercel

1. Import the repository and add every variable above except the `ADMIN_*` ones. Use `https://` URLs with no trailing slash for `BETTER_AUTH_URL` and `NEXT_PUBLIC_API_URL`.
2. Redeploy after changing a `NEXT_PUBLIC_` value, because it is built into the bundle.
3. In Google Cloud, add `https://<your-site>/api/auth/callback/google` as an authorised redirect URI.
4. Set the server's `CLIENT_URL` to this site's URL, or CORS and token checks will fail.

---

<div align="center">

Built by [Fozle Elahe Bappi](https://github.com/febappi)

**[Open the live site](https://pixelmart-bd.vercel.app)**

</div>
