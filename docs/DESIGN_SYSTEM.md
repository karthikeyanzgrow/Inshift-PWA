# Inshift mobile UI system

## Visual direction from the supplied Inshift reference screens

The supplied mobile screenshots establish a consistent product language:

- White page canvas and pale neutral card surfaces.
- Deep navy primary actions and selected navigation states.
- Small, readable labels and clear section headings.
- Compact cards with subtle borders and restrained shadows.
- Numbered progress indicators for multi-step quote journeys.
- Form fields grouped into logical cards rather than one long undifferentiated form.
- A persistent bottom navigation bar on mobile.
- Clear document rows, policy accordions, claim summaries and status labels.
- Map-led garage discovery and structured roadside-assistance information.

The wider application extends this visual language; it does not copy only the sample screens.

## Tokens

| Token | Value / rule |
|---|---|
| Primary navy | `#203B70` |
| Secondary navy | `#2B4D89` |
| Cyan accent | `#65D4DC` |
| Page background | `#F7F8FA` |
| Card surface | `#FFFFFF` |
| Border | `#E5E9EF` |
| Primary text | `#17243D` |
| Secondary text | `#7C8799` |
| Card radius | 8–12 px |
| Form control radius | 6–8 px |
| Spacing scale | 4, 8, 12, 16, 24, 32 px |
| Mobile content gutter | 16 px |
| Primary action | Full-width where it advances a key mobile journey |

## Component rules

### Navigation
- Mobile: fixed bottom navigation with five high-frequency destinations: Home, Explore, Saved quotes, Policies and Claims.
- Secondary services remain available in the navigation drawer and relevant contextual screens.
- Desktop/tablet: persistent side navigation with a compact top bar.
- Selected state uses navy and a subtle neutral background, never colour alone.

### Forms
- Every field has a persistent visible label; placeholders are examples, not labels.
- Use input types and autocomplete semantics appropriate to the data.
- Validate on submit and show errors beside the relevant field.
- Preserve entered values when moving between quote steps.
- Use explicit units and UAE-specific formats (AED, +971, emirates).
- Group related fields into cards and keep each step focused.

### Quote journeys
- Use a numbered stepper with a clear current, completed and upcoming state.
- Provide back navigation without discarding entered data.
- Summarise the applicant's selected details alongside plan comparisons.
- Show coverage, exclusions, deductible/excess, add-ons, limits and premium period before checkout.
- Clearly distinguish prototype estimates from live insurer quotations.

### Policy screens
- Show policy status, product type, policy number, insured item, effective dates, premium, coverage and deductible.
- Make documents, renewal and claims actions contextual to the selected policy.
- Never show a demo record as active insurance cover.

### Claims
- Collect the relevant policy, incident date/location, event details and supporting evidence.
- Present a timeline with received, review, assessment and decision stages.
- Only an insurer/claims administrator may advance a real claim status.
- Keep customer notes and uploaded documents associated with the claim record.

### Documents
- Display document name, category, date, size and verification state.
- Validate file type and size before upload.
- Store private file content behind authenticated ownership checks.
- Provide preview/download actions where the format supports them.

### Statuses and feedback
- Status is communicated through text plus colour/icon, never colour alone.
- Use neutral grey for demo-only or unverified states.
- Use success only for completed customer actions, not for unverified insurance coverage.
- Use confirmation messages for saves, submissions and payment simulation.

### Accessibility and touch
- Meet WCAG 2.2 AA as the target baseline.
- Ensure text contrast of at least 4.5:1 for normal text and 3:1 for large text.
- Keep touch targets at least 24 × 24 CSS px with adequate spacing; target 44 × 44 px for primary mobile controls where practical.
- Support keyboard navigation, visible focus, semantic labels and screen-reader names.
- Do not rely on icons without labels for important actions.

## Responsive behaviour

- Design from a 360 px mobile viewport upward.
- Use single-column forms on phones and two-column groups only when they remain readable.
- Keep the main action reachable without excessive scrolling.
- Respect safe-area insets for the fixed bottom navigation.
- Avoid horizontal scrolling and fixed-width cards.
