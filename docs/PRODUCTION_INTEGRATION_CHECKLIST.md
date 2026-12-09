# Production integration checklist

This is the work required to turn the prototype journeys into live insurance services.

## Identity and account
- Complete UAE PASS service-provider enrollment.
- Obtain staging and production client credentials and approved redirect URIs.
- Implement OAuth 2.0 authorization-code flow, state/nonce validation, token exchange, profile retrieval and secure token handling.
- Confirm the required identity assurance level and consent for profile/document sharing.
- Connect approved email and SMS OTP delivery providers.
- Add device/session management, account recovery controls and security notifications.

## Insurance products
- Contract with licensed UAE insurer(s) or an authorised broker/distribution partner.
- Obtain product APIs, rating rules, underwriting questions, eligibility rules, exclusions, policy wordings and approved add-on catalogue.
- Replace indicative calculator outputs with provider-sourced quotations.
- Implement quote expiry, underwriting referrals, declines, quote versioning and audit trails.
- Implement real policy issuance, certificate generation and policy schedule retrieval.

## Claims
- Connect insurer/TPA claim submission and tracking APIs.
- Confirm accident/police report requirements, document schemas, claim types, status mapping and resubmission rules.
- Add secure attachment storage, malware scanning, retention rules and evidence access controls.
- Ensure status changes originate from the insurer/claims administrator, not the customer UI.

## Payments and renewals
- Select a UAE-supported payment service provider and complete merchant onboarding.
- Implement hosted/tokenised checkout, server-side payment confirmation, webhook signature validation, refunds and reconciliation.
- Do not store PAN or CVV data in Inshift.
- Connect policy renewal eligibility, live renewal offers, payment confirmation and replacement policy documents.

## Garage and roadside assistance
- Obtain the insurer's approved garage directory, locations, services, operating hours and contact data.
- Integrate geocoding/maps with explicit location permission and privacy controls.
- Connect roadside assistance dispatch, provider availability, case references, ETA and status updates.

## Legal, privacy and security
- Obtain UAE legal review of the insurance distribution model, customer terms, privacy notice, consent wording and complaints process.
- Confirm the applicable UAE data protection regime, data residency and cross-border processing requirements.
- Define retention/deletion policies, customer access/export requests and incident response.
- Add HTTPS, production secure cookies, rate limiting, CSRF protections, secrets management, backups, monitoring, audit retention, vulnerability scanning and penetration testing.
- Complete accessibility and device/browser testing before release.
