# ADR 0002: Direct GA4 (`gtag.js`) instead of Google Tag Manager

- **Status**: Accepted — implemented in commits `457dd6f`, `76b43a5`
- **Date**: 2026-12-26
- **Related**: [ADR 0001](0001-sveltekit-migration-and-production-parity.md)

## Context

The old Gatsby site loaded Universal Analytics `UA-128555718-2`, which was sunset in
2023, so analytics silently stopped. After the SvelteKit static migration (ADR 0001),
GA4 was wired but dormant until a Measurement ID existed. The owner created a GA4
property and supplied the `G-…` Measurement ID through a private secret-input card
(not pasted in chat), then asked about the role of Google Tag Manager in GA4.

The site is a **fully prerendered static SvelteKit app** with client-side SPA routing.

## Decision

Use **GA4 directly via `gtag.js`** — no Google Tag Manager container.

1. `src/lib/site/config.js` holds the Measurement ID as a default:
   `export const ga4MeasurementId = import.meta.env.VITE_GA4_ID ?? 'G-…'`.
   It is a public identifier (baked into the static client bundle), not a credential;
   `VITE_GA4_ID` can override it per environment.
2. The root layout (`src/routes/+layout.svelte`) bootstraps GA4 **in the browser**:
   `window.dataLayer`, `window.gtag`, `gtag('js', new Date())`,
   `gtag('config', id, { send_page_view: false })`, then appends
   `https://www.googletagmanager.com/gtag/js?id=<id>` async.
3. `afterNavigate` fires `page_view` with `page_path` and `page_title` on every
   navigation (including initial load, where `from === null`), so SPA route changes
   are tracked and the initial view is counted exactly once.

### Why no inline SSR `<script>` snippet

Svelte 5 treats `<script>` contents in `<svelte:head>` as raw text: both
`<script>{ga4Snippet}</script>` and `<script>{@html ga4Snippet}</script>` were emitted
verbatim into the built HTML instead of interpolated. Moving the bootstrap to
browser-side layout JS avoids script-string escaping entirely and works identically
on prerendered pages and hydration.

### Clarifying `googletagmanager.com`

`gtag.js` is hosted on `googletagmanager.com` even when **no GTM container is used**.
The distinction is the URL and ID:

- Direct GA4: `googletagmanager.com/gtag/js?id=G-…`
- GTM container: `googletagmanager.com/gtm.js?id=GTM-…` (+ `<noscript>` iframe `ns.html?id=GTM-…`)

## Consequences

### Positive

- Analytics is active on the deployed static site without requiring a CI variable
  (the default ID is in `config.js`), with `VITE_GA4_ID` available as an override.
- One lightweight async script; no extra GTM container or iframe.
- Correct `page_view` accounting for client-side navigation.

### Negative / trade-offs

- Adding/mutating other marketing tags (Meta Pixel, Ads conversions, heatmaps) or
  changing tracking behaviour requires a code change + rebuild + deploy; GTM would
  allow doing that from its web UI.
- The Measurement ID is visible in the static bundle — acceptable because it is a
  public property identifier and grants no access to GA4 data.

## Alternatives considered

- **Google Tag Manager container**: rejected for now because the site only needs GA4;
  a GTM container would add a second script/iframe and UI-managed config for no
  immediate benefit. Revisit if multiple marketing tags are added later.
- **Inline SSR GA4 snippet in `svelte:head`**: rejected after verification showed
  Svelte 5 emits `<script>` contents literally.
- **Keep Universal Analytics**: rejected — property sunset, no data collected.
