# 🎟️ TicketNova 2.0 — Your Ticket to Everything

A premium, production-style **all-in-one ticket booking platform** built with React + Vite + TypeScript and Node.js + Express + MongoDB. Discover and book **movies, flights, trains, buses, and live events** in one polished experience, with a natural-language Smart Search Assistant, unified user dashboard, unpaid booking drafts, and an analytics-powered admin dashboard.

> **Real accounts, email + password primary:** Accounts and bookings are stored in **MongoDB** with bcrypt-hashed passwords and JWT sessions. Registration needs only a name, email and password; a mobile number is optional. **Mobile OTP login is optional** and uses real SMS (Twilio Verify or Twilio Programmable SMS) when credentials are configured. Forgot-password recovery sends a single-use, hashed 30-minute link through an authorized email service when configured. There are **no demo accounts, no demo OTP sandbox, and no in-memory demo store**.
>
> **No payment gateway connected:** **Razorpay, PhonePe and all other payment gateways are disconnected.** Checkout offers a clearly labelled **Demo checkout (preview only)** with selectable payment methods (UPI, credit card, debit card, net banking, digital wallets), a price breakdown, an order review screen, and **“Live payments coming soon”**. You can save only an **unpaid booking draft** — no card numbers, CVV, UPI PINs or banking credentials are collected, no payment QR is generated, no charge is made, and no confirmed ticket is issued. Unconfigured genuine provider adapters return `503 PROVIDER_NOT_CONFIGURED` instead of substituting preview data.

---

## ✨ Highlights

| Area | What's included |
| --- | --- |
| **Design** | Midnight navy / electric violet / cyan palette, glassmorphism, animated gradient hero, animated logo preloader, dark/light theme toggle, responsive layouts, skeleton loaders, toast notifications, empty states, image fallbacks, print styles, keyboard-accessible controls |
| **Home** | Sticky glass navbar, multi-category hero search, trending movies, popular destinations, upcoming events, offers, services, testimonials, FAQs, rich footer |
| **Movies** | Poster cards with subtle 3D tilt, language/genre/city filters, theatre & showtime selection, interactive seat map with booked/selected states, dynamic pricing by format & seat tier, trailer modal with authorised-embed support |
| **Flights** | One-way / round-trip, airport autocomplete with IATA codes, route & date filters, stops/airline/price sorting, cabin class selection, baggage info, passenger forms |
| **Trains** | Station autocomplete with codes, journey date, class-based availability (SL / 3A / 2A / CC), simulated seat selection |
| **Buses** | Operator filter, AC / non-AC / sleeper / seater filters, interactive seat layout, boarding & dropping points, amenities |
| **Events** | Concerts, festivals, workshops, college events and exhibitions, ticket tiers (General / Premium / VIP) with quantity-based pricing |
| **Auth** | Email + password primary registration/login (bcrypt hashing, JWT in `localStorage`, persistent MongoDB accounts, `/api/auth/me` revalidation), editable profile & change password, single-use hashed 30-minute email recovery links, optional **6-digit mobile OTP login** via real Twilio SMS with HMAC-hashed OTPs (5-min TTL, 30s resend cooldown, 5 attempts), protected routes, `user` / `admin` roles |
| **Checkout** | Animated, responsive 3-step checkout: passenger/attendee details, **payment method selection** (UPI, credit card, debit card, net banking, digital wallets with brand-style logos), **order review**, clearly labelled **Demo checkout (preview only)**, ticket price / convenience fee / total breakdown, saved preference, and **unpaid draft** save — **no credential inputs, QR codes or payment processing** |
| **My Bookings** | Unpaid drafts + history, draft detail/removal; no paid ticket/QR until a gateway is connected |
| **Admin** | Recharts analytics with honest record counts, draft/booking management + CSV export, full CRUD for all five catalogs, user statistics, **payment status page (gateway not connected)**, responsive sidebar |
| **Smart Search Assistant** | Chatbot-style natural-language discovery (“cheapest flights from Delhi to Mumbai”, “sci-fi movies in Mumbai”) sharing one deterministic engine (`shared/assistantEngine.js`) between API and client, with explicit **Backend API vs local suggestion** source labels; available on `/assistant` and as a floating launcher |
| **User Dashboard** | `/dashboard` with overview stats, booking history, favourites, recently viewed, notifications, support centre tickets, simulated cancellation & refund status, plus profile and admin shortcuts |
| **Booking UX** | 5-step booking progress indicator, global navbar search, route-level code splitting, advanced filters & sorting, interactive seat layouts, favourites and recently viewed tracking, explicit preview notices, printable and downloadable HTML ticket previews |
| **Payments** | **Disconnected.** UI-only demo checkout with modular method catalog, quote calculator and gateway adapter contract; all `/api/payments/*` processing endpoints return `503 PAYMENT_GATEWAY_NOT_CONNECTED`.
| **Company & legal pages** | About Us, Contact Us, Help Centre, Privacy Policy, Terms and Conditions, Cancellation and Refund Policy — legal/policy pages clearly marked **DRAFT** pending review |

---

## 🧱 Tech Stack

- **Frontend:** React 18, Vite 8, TypeScript, Tailwind CSS, Framer Motion, Lucide React, React Router 7, Recharts, `qrcode`
- **Backend:** Node.js, Express, Mongoose 9 (MongoDB), Twilio REST SMS API, authorized email webhook / SMTP transport, JWT (`jsonwebtoken`), `bcryptjs`, CORS, `dotenv`, `helmet`, `express-rate-limit`, `zod`
- **Shared logic:** `shared/catalog.json` and `shared/assistantEngine.js` used by both client and server; `server/scripts/sync-shared.js` and `client/scripts/sync-shared.js` mirror shared assets for independent server/frontend deployment
- **Shared data:** `shared/catalog.json` — imported by both the offline preview catalog and the server store so listings stay consistent

---

## 🗂️ Project Structure

```text
TicketNova/
├── package.json                 # root scripts (setup, dev, build, typecheck)
├── .env.example                 # combined env reference
├── shared/
│   ├── catalog.json             # movies, flights, trains, buses, events, coupons, content
│   └── assistantEngine.js       # deterministic natural-language search shared with client
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── vercel.json              # Vercel serverless API deployment
│   ├── api/index.js             # serverless Express handler (MongoDB-backed)
│   ├── scripts/
│   │   ├── create-admin.js      # create a real administrator in MongoDB
│   │   ├── export-data.js       # export MongoDB data (no secrets)
│   │   ├── sync-shared.js       # copies shared assets into server/shared/
│   │   ├── verify-auth.mjs      # real Twilio OTP + email recovery verification (stubs outbound HTTP)
│   │   ├── verify-live-auth.mjs # live fictional-account smoke against the running API
│   │   └── verify-razorpay.mjs  # disabled-gateway + unpaid-draft verification
│   └── src/
│       ├── index.js             # connects MongoDB, starts Express
│       ├── app.js               # Express app, helmet, CORS, rate limits, routes, structured errors
│       ├── config/              # env.js (secure config), db.js (Mongoose connection)
│       ├── models/              # User, Booking, Listing, Favourite, RecentView, Notification, SupportTicket, PaymentOrder, PasswordResetToken
│       ├── auth/                # phone.js (E.164), sms.js (Twilio / webhook), otp.js (HMAC OTP lifecycle), passwordReset.js (recovery)
│       ├── email/               # mailer.js (authorized email webhook / SMTP for recovery messages only)
│       ├── lib/                 # JWT, errors (ApiError), wrap, shared.js
│       ├── middleware/          # auth.js, security.js, validate.js (Zod)
│       ├── providers/           # separate flight/train/bus/movie/event adapters
│       ├── payments/gateway.js  # disabled gateway boundary (fail-closed 503) + future adapter seam
│       ├── payments/razorpay.js # DORMANT reference adapter (not wired; never active)
│       ├── routes/              # auth, catalog, bookings, admin, dashboard, assistant, payments, providers
│       ├── seed.js              # MongoDB catalog seed script (--reset optional)
│       └── store/mongoStore.js  # Mongoose-backed API store
└── client/
    ├── package.json
    ├── .env.example
    ├── vercel.json              # SPA rewrite /(.*) -> /index.html for refresh-safe routing
    ├── vite.config.ts           # dev proxy /api -> :4000, vendor chunking
    ├── tailwind.config.js
    ├── scripts/sync-shared.js   # mirrors ../shared into client/shared/ during monorepo builds
    ├── shared/                  # committed mirror of shared/* for standalone client deployment
    └── src/
        ├── App.tsx              # routes & providers with React.lazy code splitting
        ├── types/index.ts       # shared TypeScript interfaces
        ├── lib/
        │   ├── api.ts           # fetch wrapper, health probe & offline preview fallback (auth never offline)
        │   ├── demoEngine.ts    # localStorage-backed offline preview catalog/checkout state (no accounts/OTPs)
        │   ├── format.ts        # currency, dates, reference & coupon math
        │   └── ticketPreview.ts # downloadable HTML ticket preview
        ├── context/             # Theme, Toast, Auth, Catalog, Booking, Workspace providers
        ├── components/
        │   ├── assistant/       # SmartAssistant chat widget
        │   ├── payment/         # Demo checkout UI (method selector, logos, order review, price breakdown), future gateway adapter contract, digital ticket, tests
        │   ├── layout/          # Navbar (global search), Footer, Layout, AdminLayout
        │   ├── ui/              # Button, Modal, SeatMap, AutocompleteField, TiltCard, Avatar, PhoneOtpPanel, etc.
        │   ├── cards/           # MovieCard, EventCard
        │   └── sections/        # Hero, HomeSections
        └── pages/               # Home, booking pages, Dashboard, Assistant, info/*, auth, checkout, admin/*
```

---

## 🚀 Quick Start (Windows / PowerShell)

### Prerequisites

- **Node.js 20.19+ or 22.12+** and npm — [download](https://nodejs.org/)
- **MongoDB** (required): install [MongoDB Community Server](https://www.mongodb.com/try/download/community) locally or use a [MongoDB Atlas](https://www.mongodb.com/atlas) connection URI.
- **Twilio account** (optional, only for mobile OTP sign-in): [Twilio Console](https://console.twilio.com/) — Account SID, Auth Token, and either a Verify Service SID (`VA…`) or a Messaging Service SID (`MG…`) / approved sender number. For Indian `+91` mobile numbers, use a Messaging Service with a DLT-approved template or an India-approved sender number.
- **Authorized email service** (optional, only for forgot-password links): either an HTTP webhook (`EMAIL_PROVIDER_URL`) or SMTP credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`). Without these, password recovery fails closed with `503 PROVIDER_NOT_CONFIGURED`.

### 1. Install dependencies

From the `TicketNova` directory:

```powershell
cd "C:\Users\MITESH M LAMANI\Documents\TicketNova"
npm run setup
```

This runs `npm install` at the root, in `server`, and in `client`.

### 2. Configure environment files

`server\.env` in this workspace already has a generated `JWT_SECRET` and `MONGO_URI=mongodb://127.0.0.1:27017/ticketnova`. To start from templates instead:

```powershell
copy -n client\.env.example client\.env
copy -n server\.env.example server\.env
```

Then set the required values in `server\.env`:

```powershell
# Generate a fresh 32+ char JWT secret (paste into server\.env as JWT_SECRET=...)
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# If using MongoDB Atlas, replace MONGO_URI with your Atlas URI:
# MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/ticketnova?retryWrites=true&w=majority
```

Add your **own Twilio credentials** (never put these in `client/.env` or any `VITE_*` variable):

```powershell
@(
  "",
  "TWILIO_ACCOUNT_SID=AC...",
  "TWILIO_AUTH_TOKEN=...",
  "TWILIO_FROM_NUMBER=MG... or +91..."
) | Add-Content server\.env
```

Alternatively, point `SMS_PROVIDER_URL` at a real SMS gateway that accepts `POST { to, message }` (optional `SMS_PROVIDER_API_KEY` Bearer token).

To enable password recovery links, add your authorized email transport (never in `client/.env`):

```powershell
@(
  "",
  "EMAIL_PROVIDER_URL=https://your-authorized-email-api.example/send",
  "EMAIL_PROVIDER_API_KEY=..."
) | Add-Content server\.env
```

Or use SMTP with STARTTLS / implicit TLS instead: `SMTP_HOST`, `SMTP_PORT` (`587` or `465`), `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`.

- `client\.env` sets `VITE_API_URL=http://localhost:4000/api` — public values only, never secrets.
- `server\.env` sets `PORT=4000`, `CLIENT_URL=http://localhost:5173,http://127.0.0.1:5173`, `MONGO_URI`, `JWT_SECRET` and all provider secrets server-side. CORS also allows local dev origins automatically when `NODE_ENV` is not `production`.

If ports 5173 or 4000 are already held by a stale dev process, free them first:

```powershell
netstat -ano | Select-String ':5173|:4000'
# Replace <PID> with the owning process ID shown above:
Stop-Process -Id <PID> -Force
```

### 3. Start both servers

Single command (both servers concurrently):

```powershell
npm run dev
```

Or in two separate PowerShell terminals:

```powershell
# Terminal 1 — Express API on port 4000
npm --prefix server run dev
```

```powershell
# Terminal 2 — Vite frontend on port 5173
npm --prefix client run dev
```

- **Frontend:** http://localhost:5173
- **API health check:** http://localhost:4000/api/health

```powershell
Invoke-RestMethod http://localhost:4000/api/health | ConvertTo-Json
Invoke-RestMethod http://localhost:5173/api/payments/config | ConvertTo-Json
```

A healthy response has `status: "ok"`, `backendConnected: true` and `livePaymentsEnabled: false`. When the backend is reachable, checkout shows **Backend connected**; if it stops, the frontend automatically recovers as soon as `/api/health` responds again.

### 4. Email + password accounts, recovery, and optional mobile OTP

Primary sign-up and sign-in use **email + password**; a mobile number is optional.

- Register at `/register` with name, email and password (8+ characters) to create a MongoDB account with a bcrypt-hashed password and receive a JWT session immediately. You can add a mobile number (10-digit Indian numbers normalise to `+91…`) in your profile.
- Sign in at `/login` with registered email + password (`POST /api/auth/login`). The JWT is stored in `localStorage.ticketnova_token` and revalidated against MongoDB on `/api/auth/me`; password changes and resets invalidate older sessions.
- Profile (`/profile`) supports editing name, city, optional mobile number and avatar, changing the password, and signing out.
- Forgot password (`/forgot-password` → `/reset-password`): `POST /api/auth/password/forgot` sends a single-use, HMAC-hashed 30-minute link **only** through your authorized email service. Responses never reveal whether an email is registered, and requests are rate-limited (60s cooldown per email). Without a configured email service it fails closed with `503 PROVIDER_NOT_CONFIGURED`.
- Mobile OTP sign-in is **optional**: surfaced only when Twilio is configured. `POST /api/auth/otp/request` sends a 6-digit OTP to the registered phone (verify service or Programmable SMS); `POST /api/auth/otp/verify` checks the 5-minute OTP (max 5 attempts, 30s resend cooldown) and issues a JWT. Missing credentials or delivery failures return `503 PROVIDER_NOT_CONFIGURED`.
- OTP codes and reset tokens are **never** logged or stored in plaintext, and there is no demo OTP sandbox (`/api/auth/otp/sandbox` → `404`).

Verify the full real-provider flows locally (stubs only outbound Twilio/email HTTP calls, uses fictional `@example.test` accounts):

```powershell
npm run verify:auth
```

Verify the running API end-to-end with a unique fictional account (does not start a backend or change `MONGO_URI`):

```powershell
npm run verify:live-auth
```

### 5. Create an administrator

There are **no seeded demo accounts**. Create a genuine admin in MongoDB:

```powershell
npm --prefix server run create-admin
```

You will be prompted for name, email and password (not echoed). Sign in with that email + password to access `/admin` (admin endpoints enforce the `admin` role with a 403 for regular users).

### 6. Seed the preview catalog

The catalog (movies, flights, trains, buses, events, coupons and page content) is loaded automatically from `shared/catalog.json` into MongoDB on first API start. To reset catalog overrides or clear all collections:

```powershell
npm --prefix server run seed
npm --prefix server run seed -- --reset   # wipes users, bookings and catalog overrides
npm --prefix server run export-data       # exports current data (no passwords/secrets)
```

### 7. Payment gateway (intentionally disabled)

**Do not connect Razorpay, PhonePe or any other payment gateway at this stage.** The checkout offers a clearly labelled **Demo checkout (preview only)** with payment-method selection, a transparent ticket price / convenience fee / total breakdown, an order review screen and **"Live payments coming soon"**, and saves unpaid booking drafts only. `livePaymentsEnabled=false` and `gatewayConnected=false`; all `/api/payments/*` processing endpoints return `503 PAYMENT_GATEWAY_NOT_CONNECTED` until an authorized gateway is explicitly requested and integrated.

---

## ⚙️ Environment Variables

### `server/.env` (all required secrets stay here)

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4000` | Express API port |
| `NODE_ENV` | `development` | Environment mode |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| `MONGO_URI` | — | **Required** MongoDB connection URI (no in-memory demo store) |
| `JWT_SECRET` | — | **Required** signing key (at least 32 random characters) |
| `JWT_EXPIRES_IN` | `7d` | JWT expiration |
| `BCRYPT_ROUNDS` | `10` | Password hashing cost |
| `TWILIO_ACCOUNT_SID` | — | Optional Twilio Account SID for real mobile OTPs |
| `TWILIO_AUTH_TOKEN` | — | Optional Twilio Auth Token |
| `TWILIO_VERIFY_SERVICE_SID` | — | Optional Twilio Verify Service SID (`VA…`) for OTP delivery |
| `TWILIO_FROM_NUMBER` | — | Optional Twilio E.164 sender number or Messaging Service SID (`MG…`) |
| `SMS_PROVIDER_URL` | — | Alternative real SMS gateway receiving `POST { to, message }` |
| `SMS_PROVIDER_API_KEY` | — | Optional Bearer key for `SMS_PROVIDER_URL` |
| `EMAIL_PROVIDER_URL` | — | Optional authorized email webhook receiving `POST { to, subject, text, html }` |
| `EMAIL_PROVIDER_API_KEY` | — | Optional Bearer key for `EMAIL_PROVIDER_URL` |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | — | Optional authorized SMTP transport (STARTTLS or TLS) for recovery email |
| `RATE_LIMIT_WINDOW_MS` | `900000` | Rate-limit window (ms) |
| `RATE_LIMIT_MAX` | `600` | General API requests per window per IP |
| `RATE_LIMIT_AUTH_MAX` | `60` | Auth requests per window per IP |
| `RATE_LIMIT_PAYMENT_MAX` | `30` | Payment requests per window per IP |
| *(none)* | — | No payment gateway credentials are configured (gateways disconnected) |
| `<CATEGORY>_PROVIDER_API_KEY` / `_ENDPOINT` | — | `FLIGHT`, `TRAIN`, `BUS`, `MOVIE`, `EVENT` adapter credentials for genuine availability |

### `client/.env`

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:4000/api` | API base URL |

> No real secrets are committed. The frontend never receives Twilio/email secrets, `MONGO_URI` or `JWT_SECRET`. No payment gateway secrets are configured. `.env` files are ignored by Git; only `.env.example` templates are included.

---

## 📜 Scripts

| Command | Description |
| --- | --- |
| `npm run setup` | Install root, server, and client dependencies |
| `npm run dev` | Run Express API + Vite dev server concurrently |
| `npm run dev:server` | Run only the API (`node --watch`) |
| `npm run dev:client` | Run only the frontend |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`) |
| `npm --prefix client run test` | Vitest auth (email+password, optional OTP, recovery), payment-method/checkout draft flow, assistant, ticket preview, platform/health |
| `npm run build` | Type-check + production Vite build into `client/dist` |
| `npm start` | Start the Express API alone |
| `npm --prefix server run create-admin` | Create a genuine administrator account in MongoDB |
| `npm --prefix server run seed` | Seed MongoDB preview catalog (`-- --reset` clears collections) |
| `npm --prefix server run export-data` | Export MongoDB data to JSON without secrets |
| `npm run verify:auth` | Verify real-provider Twilio OTP, email recovery, password change/session invalidation & DB error sanitization with fictional accounts (stubs outbound HTTP) |
| `npm run verify:live-auth` | Live fictional-account smoke against the running API (`http://localhost:4000/api`) |
| `npm run verify:backend` | Verify `/api/health`, CORS, disabled-gateway 503s, and unpaid-draft-only booking flow (no real payments) |

---

## 🔌 REST API

All responses are wrapped as `{ "data": ... }` (errors as `{ "message": ... }`). Authenticated endpoints expect `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | Health + backend connectivity (`backendConnected: true`) |
| `GET` | `/api/platform/status` | — | Version, inventory mode, provider configuration & payment config |
| `GET` | `/api/payments/config` | — | Disabled gateway config (`mode: disabled`, notice "Payment gateway integration coming soon.", 5 method groups) |
| `GET` | `/api/payments/checkout/options` | — | Read-only demo checkout capability/method catalog (no credentials, QR or money movement) |
| `GET` | `/api/assistant/suggestions` | — | Suggested natural-language queries |
| `POST` | `/api/assistant/query` | — | `{ query }` → deterministic preview-catalog answer + links |
| `GET` | `/api/providers/status` | — | Provider adapter configuration & `previewNotice` |
| `GET` | `/api/providers/:category/search` | — | Genuine provider search; `503 PROVIDER_NOT_CONFIGURED` when unset |
| `GET` | `/api/dashboard/favourites` | User | Saved favourites |
| `POST` | `/api/dashboard/favourites` | User | Save a favourite |
| `DELETE` | `/api/dashboard/favourites/:category/:itemId` | User | Remove a favourite |
| `GET` / `POST` | `/api/dashboard/recently-viewed` | User | List / record recently viewed items |
| `GET` | `/api/dashboard/notifications` | User | Notifications |
| `PATCH` | `/api/dashboard/notifications/:id/read` | User | Mark one notification read |
| `PATCH` | `/api/dashboard/notifications/read-all` | User | Mark all notifications read |
| `GET` / `POST` | `/api/dashboard/support/tickets` | User | List / create support tickets |
| `POST` | `/api/payments/*` (order/verify/refund/webhook) | — | **503 PAYMENT_GATEWAY_NOT_CONNECTED** (gateway integration coming soon) |
| `POST` | `/api/auth/login` | — | Email + password login (registered phone optional); returns `{ token, user }` |
| `POST` | `/api/auth/register` | — | Register with name, email, password and optional phone; returns `{ token, user, otpRequired: false }` |
| `POST` | `/api/auth/logout` | User | Confirms client JWT session termination |
| `GET` | `/api/auth/otp/config` | — | Login method (`email+password`), optional OTP & SMS delivery mode (no secrets) |
| `POST` | `/api/auth/otp/request` | — | `{ email, phone }` → sends 6-digit OTP by real SMS when Twilio is configured (else 503) |
| `POST` | `/api/auth/otp/verify` | — | `{ email, phone, otp }` → verifies OTP and returns `{ token, user }` |
| `GET` | `/api/auth/recovery/config` | — | Whether an authorized email service is configured |
| `POST` | `/api/auth/password/forgot` | — | `{ email }` → sends single-use 30-minute recovery link when email service is configured (else 503) |
| `POST` | `/api/auth/password/validate-token` | — | `{ token }` → checks a recovery link token |
| `POST` | `/api/auth/password/reset` | — | `{ token, password }` → resets password and invalidates older sessions |
| `POST` | `/api/auth/password/change` | User | `{ currentPassword, newPassword }` → changes password and returns a refreshed JWT |
| `GET` | `/api/auth/me` | User | Current user as `{ user }` |
| `PUT` | `/api/auth/profile` | User | Update name / phone / city / avatar (data URL), returns `{ user }` |
| `GET` | `/api/catalog` | — | All listings + coupons + homepage content |
| `GET` | `/api/coupons` | — | Available coupon codes |
| `POST` | `/api/coupons/validate` | — | `{ code, amount }` → `{ coupon, discount }` |
| `GET` | `/api/bookings` | User | Own bookings (all for admin) |
| `POST` | `/api/bookings` | User | Create an unpaid booking draft (`status: draft`, `paymentStatus: unpaid`) |
| `GET` | `/api/bookings/ref/:reference` | User | Booking by unique reference |
| `DELETE` | `/api/bookings/:id/draft` | User | Delete an unpaid draft |
| `POST` | `/api/bookings/:id/cancel` | User | Cancel a booking (preview) |
| `GET` | `/api/admin/stats` | Admin | Revenue, category & monthly analytics |
| `GET` | `/api/admin/bookings` | Admin | All bookings |
| `PATCH` | `/api/admin/bookings/:id` | Admin | Set status to `draft` / `cancelled` |
| `GET` | `/api/admin/users` | Admin | Users with booking counts and spend |
| `GET` | `/api/admin/payments` | Admin | Returns empty list (no gateway connected) |
| `GET` | `/api/admin/catalog` | Admin | Full catalog |
| `POST` | `/api/admin/catalog/:plural` | Admin | Create listing (`movies`, `flights`, `trains`, `buses`, `events`) |
| `PUT` | `/api/admin/catalog/:plural/:id` | Admin | Update listing |
| `DELETE` | `/api/admin/catalog/:plural/:id` | Admin | Delete listing |

Preview coupon codes: `NOVA20` (20% off), `FIRSTFLIGHT` (flat ₹750 off flights), `WEEKEND15` (15% off), `NOVA100` (flat ₹100 off).

---

## 💳 Demo checkout & payment method selection (gateway disconnected)

- Responsive, animated 3-step flow: **Details & payment method → Order review → Demo checkout (preview only)**.
- Five distinct selectable groups with brand-style logos/icons (self-contained SVG/text marks, no external tracking):
  - **UPI:** Google Pay, PhonePe, Paytm UPI, BHIM
  - **Credit Card:** Visa, Mastercard, RuPay, Amex
  - **Debit Card:** Visa, Mastercard, RuPay
  - **Net Banking:** HDFC, ICICI, SBI, Axis, Kotak
  - **Digital Wallets:** Paytm, Amazon Pay, MobiKwik, Freecharge
- Transparent **price breakdown** showing ticket price, coupon discount (if applied), convenience fee (`₹0 (preview)`) and total amount.
- Clearly labelled **Demo checkout (preview only)** with **"Live payments coming soon"** and **"Payment gateway integration coming soon."** on the checkout page.
- **Actual payment processing is disabled.** The app **does not** collect card numbers, CVV, UPI PINs or banking credentials, does not generate payment QR codes, does not collect money, and does not produce fake successful payments or confirmed tickets.
- Saving creates an **unpaid booking draft** (`status: draft`, `paymentStatus: unpaid`, `confirmationType: unpaid_draft`). No QR/confirmed ticket is issued.
- Modular future gateway seam: `client/src/lib/paymentCatalog.ts` + `client/src/components/payment/checkoutQuote.ts` + `PaymentGatewayAdapter.ts` and `server/src/payments/gateway.js` (server processing endpoints already fail closed with 503).

## 🔎 Preview vs. genuine availability

| Aspect | Preview (current default) | Genuine provider (adapter configured) |
| --- | --- | --- |
| Listings, fares, seats | Simulated catalogue (`shared/catalog.json`) | Authorised provider API via `server/src/providers/*` |
| Provider unconfigured | Price & seat previews shown with `PreviewNotice` | `503 PROVIDER_NOT_CONFIGURED` — never substituted with preview data |
| Bookings | `inventorySource: 'preview'`, `status: 'draft'`, `paymentStatus: 'unpaid'`, `confirmationType: 'unpaid_draft'` | Real provider confirmation only after adapter + payment integration |
| Tickets | Printable / downloadable HTML ticket **preview**, non-payable QR | Official provider ticket |
| Payments | **Disabled** — method selection + unpaid draft only, no charges | Connected only after explicit request + authorization |

## 📄 Company & legal pages

`/about`, `/contact`, `/help`, `/faq`, `/privacy`, `/terms`, `/cancellation-refund` are linked from the navbar and footer. Privacy Policy, Terms and Conditions, and Cancellation and Refund Policy are prominently marked **DRAFT — pending legal review** and must be reviewed by qualified counsel before any real transactions.

## ▲ Vercel deployment

- **Frontend (`client/`):** Vite build with `client/vercel.json` (`buildCommand`: `npm run build`, `outputDirectory`: `dist`) rewriting `/(.*)` → `/index.html` so React Router refreshes and deep links work on Vercel. Set the Vercel **Root Directory** to `client`, **Build Command** to `npm run build` and **Output Directory** to `dist`. `client/shared/` holds a committed copy of the canonical `shared/catalog.json`, `shared/assistantEngine.js` and `shared/assistantEngine.d.ts` so the frontend builds standalone when Vercel deploys only `client/`; `client/scripts/sync-shared.js` refreshes that mirror from `../shared` during local/monorepo builds. Set `VITE_API_URL` to your deployed API (`https://<your-api-domain>/api`). Route-level `React.lazy` keeps the 419 kB Recharts chunk out of the initial load.
- **Static `TicketNova-Deploy/`:** compiled `client/dist` assets plus `vercel.json` SPA rewrite, with no `.env`, keys or secrets. Re-sync after builds with PowerShell:
  ```powershell
  npm run build
  Copy-Item client\dist\* TicketNova-Deploy\ -Recurse -Force
  ```
- **API (`server/`):** separate backend hosting via `server/vercel.json` + `server/api/index.js` (Express serverless function — **not** a static site) or any Node host. In Vercel Project Settings set **Root Directory** to `server`, **Framework Preset** to **Other** (`"framework": null`), **Build Command** to `npm run build` (`node scripts/sync-shared.js`, which refreshes `server/shared/` from the monorepo `shared/` when present and otherwise uses the committed mirror), and **Output Directory** to `public`. `server/public/` contains only `robots.txt` so Vercel never publishes the `server/` source tree as static files; `/(.*)` rewrites all requests (including `/api/health`) to the `api/index.js` serverless function. Configure `MONGO_URI`, a 32+ character `JWT_SECRET`, and `CLIENT_URL` in the host's server-side environment variables. Add Twilio credentials (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_VERIFY_SERVICE_SID` or `TWILIO_FROM_NUMBER`) only if you want optional mobile OTP login, and `EMAIL_PROVIDER_URL`/`EMAIL_PROVIDER_API_KEY` or `SMTP_*` only if you want forgot-password links. No payment gateway secrets; live payments stay disabled.

## 🧪 Verification

The project has been verified with:
- `npm run typecheck` — clean (no TypeScript errors)
- `npm --prefix client run test` — 24/24 passing (email+password auth UI, optional OTP & recovery capability handling, 5-group demo payment method selector, price breakdown, order review + unpaid-draft checkout flow, shared assistant engine, downloadable ticket preview escaping, preview workspace, backend health/reconnect)
- `npm run build` — clean production Vite build with lazy-loaded routes
- `npm run verify:auth` — 79/79 passing (real-provider Twilio SMS/Verify OTP, email recovery + password change + session invalidation, DB error sanitization, `/api/auth/otp/sandbox` → 404)
- `npm run verify:live-auth` — 23/23 passing against the live MongoDB API with a unique fictional `@example.test` account (registration, login, `/auth/me`, profile, favourites, notifications, bookings, RBAC, disabled gateway/provider 503s, password change, logout)
- `npm run verify:backend` — passing (health, CORS, all gateway endpoints 503 `PAYMENT_GATEWAY_NOT_CONNECTED`, unpaid-draft-only booking CRUD)

---

## 🛠️ Troubleshooting

- **`Port 4000 already in use`:** Change `PORT` in `server/.env`, and update `VITE_API_URL` in `client/.env` accordingly.
- **`MONGO_URI is required` / `JWT_SECRET must be set`:** These are mandatory in this real-only build. Set both in `server/.env` and restart `npm --prefix server run dev`.
- **`503 PROVIDER_NOT_CONFIGURED` on mobile OTP:** Optional OTP is only offered when Twilio is configured. Check `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_VERIFY_SERVICE_SID` or `TWILIO_FROM_NUMBER` in `server/.env`, verify the sender/phone number is allowed in your Twilio Console, and restart the API. For `+91` numbers use a Messaging Service (`MG…`) or an India-approved sender with a DLT-approved template. There is no demo OTP fallback; email + password sign-in works without Twilio.
- **`503 PROVIDER_NOT_CONFIGURED` on forgot password:** Configure `EMAIL_PROVIDER_URL` (+ optional `EMAIL_PROVIDER_API_KEY`) or `SMTP_*` in `server/.env` with an authorized email service and restart the API. No recovery link is generated without a working provider.
- **OTP never arrives:** Confirm the registered phone is in E.164 format (e.g. `+919876543210`), the Twilio message logs show `queued`/`delivered`, and the resend cooldown (30s) has elapsed.
- **App shows the offline preview banner:** The Express API is not reachable. Catalog/checkout previews still work locally, but sign-up, login and accounts require the Express API with MongoDB running.
- **Admin dashboard says "Administrator access required":** Create a real admin with `npm --prefix server run create-admin` and sign in with that email + password.
- **`503 DATABASE_UNAVAILABLE` / "Database connection is unavailable":** `GET /api/health` now pings the database and reports `databaseConnected: false` with `backendConnected: false` when it cannot be reached (instead of falsely reporting healthy). Confirm `mongod` is running (or your Atlas URI/network access allows this machine's public IP — an Atlas TLS `internal error` / alert 80 during handshake usually means the IP is not whitelisted), check `MONGO_URI`, restart the API, and run `npm --prefix server run seed` if the catalog is empty. Request responses include a `requestId` for server-log correlation.
- **Reset offline preview data:** In DevTools console run `localStorage.clear()` and reload.

---

## ⚠️ Security & Production Notes

- `JWT_SECRET` is mandatory (≥32 random characters); rotate it if ever exposed.
- Set `NODE_ENV=production`, restrict `CLIENT_URL`, and serve the built `client/dist` behind HTTPS.
- Store all secrets in server-side environment variables only; never prefix them with `VITE_`.
- **No payment gateway is connected.** Keep `/api/payments/*` disabled until you explicitly request and authorize a gateway; never collect card/UPI PIN/banking credentials in the app.
- Admin analytics report **honest counts** derived from actual stored records (no synthetic multipliers).
- Multi-instance hosting requires MongoDB, a shared stable `JWT_SECRET`, and shared rate-limit storage.

---

Built with ❤️ as **TicketNova — Your Ticket to Everything**.
