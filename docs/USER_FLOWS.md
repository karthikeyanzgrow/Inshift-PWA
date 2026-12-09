# Inshift customer journeys

## Account lifecycle
1. Welcome / sign in or create account.
2. Register with full name, email, UAE mobile and password.
3. Complete account OTP verification.
4. Sign in with email/mobile and password, then OTP.
5. Recover password through a verification challenge.
6. Review profile, language and account settings.
7. Sign out; customer records remain stored in SQLite.

UAE PASS is shown as an authentication option, but must not authenticate a customer until the official service-provider integration is configured.

## Quote and purchase journey
1. Explore a product category.
2. Enter product-specific risk details.
3. Choose coverage preference and optional add-ons.
4. Compare indicative options, deductibles and included benefits.
5. Save the quote or continue to simulated checkout.
6. A simulated payment creates a customer-owned demo payment record and demo policy summary.
7. The app clearly states that no insurance contract or cover has been issued.

## Policy management
1. View customer-owned policy records.
2. Open policy detail and review insured item, dates, premium, coverage and deductible.
3. Download a demo policy summary.
4. Record a simulated renewal payment; do not represent it as an extension of real cover.

## Claim journey
1. Start a claim from a policy.
2. Enter incident type, date, emirate, reference number and description.
3. Attach PDF/JPG/PNG supporting files.
4. Save the claim and supporting files against the authenticated account.
5. View claim status and timeline, add notes and attach further evidence.
6. Do not allow the customer to advance insurer workflow stages.
7. Claim records are not transmitted to an insurer until an approved claims integration exists.

## Customer support
1. Choose enquiry category.
2. Enter subject and message.
3. Save the support ticket against the customer account.
4. Display ticket reference and status in the support screen.

## Garage and roadside
- Garage locator captures emirate, area and service preference. It does not fabricate garages; the approved network directory must be connected.
- Roadside assistance captures service type, policy, vehicle, location and callback number. It records the request but does not dispatch a recovery operator until a provider integration is configured.

## Data ownership
- Every record is owned by the authenticated `users.id`.
- APIs derive the owner from the HTTP-only session; clients never submit a user ID to select whose records are read or written.
- A fresh account starts with empty policy, quote, claim, document, payment, notification and support lists.
