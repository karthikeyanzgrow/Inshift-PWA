# Inshift UI/UX research notes

This note separates observations from public references from implementation decisions.

## Public UAE insurance app patterns

### ADNIC mobile application
The ADNIC mobile app guide documents email/password sign-in with OTP and UAE PASS as an authentication route. Its customer dashboard groups medical and motor services, with actions for claims, policy details, provider search, documents, enquiries, contact and FAQs.

ADNIC's published app-store notes also describe motor policy renewal, policy document access, roadside assistance, motor claim submission, garage discovery, enquiry submission and in-app assistance. These support the decision to make policy servicing and claims first-class areas rather than burying them in a generic dashboard.

### UAE PASS
The official UAE PASS documentation describes service-provider integration for authentication, digital signature/eSeal and data/document sharing. The integration documentation uses OAuth 2.0 authorization-code flows. An app should therefore show UAE PASS as a real integration entry point but must not claim a user is authenticated until the service-provider enrollment, credentials, redirect URI and token/profile exchange are implemented.

### Accessibility
W3C WCAG 2.2 sets a 4.5:1 minimum contrast ratio for normal text and a 24 × 24 CSS pixel minimum target-size criterion at AA (with stated exceptions). The mobile guidance is used as the accessibility baseline; larger touch targets are preferred for primary actions.

## Sources

- ADNIC Mobile App User Guide: https://adnic.ae/documents/20126/0/ADNIC%2BMobile%2BApp%2BUser%2BGuide%2B_Final2025.pdf
- ADNIC App Store listing and feature history: https://apps.apple.com/ae/app/adnic/id1082185427
- UAE PASS developer enrollment: https://uaepass.ae/developers
- UAE PASS official documentation: https://docs.uaepass.ae/
- W3C WCAG 2.2: https://www.w3.org/TR/wcag/
- W3C guidance for mobile applications: https://www.w3.org/TR/wcag2mobile-22/

## Product decisions based on the research

- Put UAE PASS and normal account authentication on the welcome screen.
- Use a policy-first dashboard and contextual shortcuts.
- Give motor and medical services strong visibility, while retaining travel and home products in discovery.
- Treat quotes as staged journeys with a stepper and a persistent details summary.
- Give claims a dedicated submission and tracking experience.
- Keep policy documents, renewal, garages, roadside assistance, enquiries and FAQs discoverable.
- Keep all screens consistent with the supplied Inshift reference visual language: navy primary actions, white/light-grey surfaces, compact cards, clear field labels, progress indicators and mobile bottom navigation.
