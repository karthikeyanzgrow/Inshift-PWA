# Inshift — UAE Insurance Progressive Web App

A mobile-first, account-based insurance PWA prototype. Customer accounts and customer-owned records are persisted in SQLite through a Node.js API. There are no preloaded sample customer accounts, policies, claims or documents.

## Requirements

- Node.js **22.5 or later** (uses the built-in `node:sqlite` module)
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The development launcher starts the SQLite API on port 3001 and Vite on port 5173. Vite proxies `/api` requests to the API.

You can also start the API and frontend separately with `npm run dev:api` and `npm run dev:web`.

## Customer accounts and data

- Registration requires full name, email, UAE mobile number, password and explicit acceptance of the Terms of Use / Privacy Notice.
- Email and mobile number are unique account identifiers.
- Passwords are stored as salted scrypt hashes, never plaintext.
- Login requires the registered email/mobile and password, followed by OTP verification.
- Forgot-password flow uses an OTP challenge and allows the customer to set a new password.
- Draft Terms of Use and Privacy Notice screens are available for prototype review; they are not final legal terms.
- The local demo verification code is configured server-side as `123456` by default. It is never displayed in the UI. Override it with `DEMO_OTP_CODE` for local testing.
- Successful verification creates an HTTP-only, SameSite=Lax session cookie.
- A new account starts with empty policies, saved quotes, claims, documents, payments, notifications and support requests.
- Customer records are scoped to the authenticated user ID. Logging out does not delete data; signing in again restores that customer's records.
- Document uploads are saved with the owning customer's record in SQLite for this prototype. PDF, JPG and PNG files are accepted within the UI's size limits.

## Included customer journeys

- Registration, sign-in, OTP verification, password reset and account profile
- Home dashboard and insurance discovery
- Motor, health, travel and home quote journeys
- Indicative quote calculations, plan comparison and add-ons
- Save and resume quote records
- Simulated checkout (no card data is collected and no money is charged)
- Customer-owned demo policy records and renewal history
- Claim submission records, claim notes, supporting document uploads and tracking timeline
- Customer document library
- Demo payment records and downloadable demo summaries
- Notifications and support enquiries
- Garage locator request screen and roadside assistance request capture
- PWA manifest and service worker

## SQLite schema

The API creates `server/inshift.db` on first run. Main tables:

- `users`
- `sessions`
- `otp_challenges`
- `policies`
- `claims`
- `documents`
- `payments`
- `notifications`
- `quotes`
- `support_tickets`
- `renewals`
- `audit_events`

Each customer-owned record table has a `user_id` owner column and a composite `(user_id, id)` primary key. All reads and writes are filtered by the authenticated session's user ID.

## Important integration boundaries

The prototype does not claim to provide live insurance cover or insurer services:

- **UAE PASS:** The entry point is present, but live authentication is not simulated. Production integration requires Inshift to be enrolled as a UAE PASS Service Provider with assigned credentials and approved redirect configuration. See the [UAE PASS developer portal](https://uaepass.ae/developers) and [official integration documentation](https://docs.uaepass.ae/).
- **Insurance quotes:** The built-in calculator produces indicative prototype estimates, not live insurer quotes. Real premiums, eligibility, underwriting and policy wording require licensed insurer/broker product APIs and approved rating rules.
- **Policy records:** A successful demo checkout creates a clearly labelled demo record, not an insurance contract or proof of cover.
- **Payments:** Checkout is simulated. No card details are collected and no money is charged.
- **Claims:** Claim details and attachments are stored in the customer's account. They are not transmitted to an insurer or claims administrator until an approved integration is configured.
- **Garage and roadside services:** Requests are captured in the account. There is no live approved-garage directory or recovery dispatch connection yet.
- **Email/SMS:** OTP is a local demo service. Connect an approved provider before production.
- **Compliance:** Before production use, complete UAE insurance distribution, privacy, data residency, retention, consent, audit and security reviews with qualified UAE counsel and relevant licensed parties.

## Build and production run

```bash
npm install
npm run build
npm start
```

The production server serves the built PWA and API from the same origin on port 3001.

## Security and production hardening

This is a development/prototype foundation, not a certified production deployment. Before accepting real customer data, add HTTPS, rate limiting, robust CSRF protections for the final hosting topology, secrets management, strict upload validation and malware scanning, encrypted backups, monitoring, audit retention, security testing and a production OTP delivery provider.
