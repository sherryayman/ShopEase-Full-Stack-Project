# ShopEase — Next.js E-Commerce

A full-stack e-commerce app built with Next.js (App Router), MongoDB, NextAuth, Stripe, Cloudinary, and Bootstrap.

## Features

-  **Auth:** email/password + Google OAuth, email verification
-  **Products:** categories, search, filters, reviews, ratings
-  **Persistent cart:** localStorage + DB sync on login
-  **Checkout:** Stripe, PayPal, Cash on Delivery, Wallet
-  **Orders:** tracking, email notifications, cancellation
-  **Wishlist & profile management**
-  **Admin panel:** dashboard, users, products, orders, banners
-  **Seller hub:** registration, product management, sales stats

##  Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- A Cloudinary account (free)
- A Stripe account (test mode is free)
- A Gmail account with [App Password](https://myaccount.google.com/apppasswords) for sending emails

### 1. Install

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Then open `.env.local` and fill in:

| Variable | How to get it |
|---|---|
| `MONGODB_URI` | Local: `mongodb://localhost:27017/ecommerce`. Atlas: paste connection string |
| `NEXTAUTH_SECRET` | Run `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `http://localhost:3000` for local dev |
| `JWT_SECRET` | Another random string (`openssl rand -base64 32`) |
| `CLOUDINARY_*` | cloudinary.com → Dashboard |
| `STRIPE_*` | dashboard.stripe.com → Developers → API keys |
| `EMAIL_USER`, `EMAIL_PASS` | Gmail address + App Password |
| `GOOGLE_CLIENT_*` | Optional. console.cloud.google.com → Credentials |
| `PAYPAL_*` | Optional. developer.paypal.com sandbox |

### 3. Seed sample data (optional but recommended)

```bash
node scripts/seed.js
```

This creates 4 categories and 8 products so the app isn't empty.

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 5. Make yourself an admin

After registering & verifying your email at `/register`:

```bash
node scripts/makeAdmin.js you@example.com
```

Log out and back in. The "Admin Panel" link appears in your user dropdown.

### 6. (Optional) Set up Stripe webhook for local testing

Install the [Stripe CLI](https://stripe.com/docs/stripe-cli), then in a separate terminal:

```bash
stripe login
stripe listen --forward-to localhost:3000/api/payments/stripe/webhook
```

Copy the `whsec_...` secret it prints into `STRIPE_WEBHOOK_SECRET` and restart your dev server.

Use test card `4242 4242 4242 4242` with any future expiry, any CVC.

## Folder Structure

```
app/
  (auth)/        - Login & register pages
  (shop)/        - Public-facing shop pages
  admin/         - Admin panel
  seller/        - Seller dashboard
  api/           - All API routes
components/      - Reusable React components
hooks/           - Custom hooks (cart, wishlist)
lib/             - Mongo, auth, Stripe, Cloudinary helpers
models/          - Mongoose models
services/        - Email and frontend service helpers
scripts/         - Seed and admin scripts
middleware.js    - Route protection
```

##  User Roles

- **customer** — default role on registration. Can shop, place orders, leave reviews.
- **seller** — can list and manage their own products. Apply at `/become-seller`.
- **admin** — full access to admin panel. Promote via `scripts/makeAdmin.js`.

##  Deployment to Vercel

1. Push this project to GitHub
2. Import to [vercel.com/new](https://vercel.com/new)
3. Add all environment variables in Vercel project settings
4. Update `NEXTAUTH_URL` to your production URL
5. In MongoDB Atlas → Network Access → allow `0.0.0.0/0` (Vercel doesn't have static IPs)
6. Add a Stripe webhook endpoint pointing to `https://your-app.vercel.app/api/payments/stripe/webhook` (events: `checkout.session.completed`)
7. Update `STRIPE_WEBHOOK_SECRET` in Vercel with the new webhook's signing secret
8. If using Google OAuth, add `https://your-app.vercel.app/api/auth/callback/google` to authorized redirect URIs

##  Test Credit Cards

| Card | Result |
|---|---|
| `4242 4242 4242 4242` | Success |
| `4000 0025 0000 3155` | Requires 3D-Secure |
| `4000 0000 0000 9995` | Declined |

##  License

MIT — feel free to use this as a starting point for your own projects.
