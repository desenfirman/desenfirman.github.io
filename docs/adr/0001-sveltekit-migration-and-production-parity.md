# ADR 0001: SvelteKit static migration and production URL/visual parity

- **Status**: Accepted — implemented on `feat/sveltekit-migration`, PR #2 (base `develop`)
- **Date**: 2026-12-26
- **Deciders**: Site owner (desenfirman) + implementation agent
- **Supersedes**: Gatsby 2 / React Bootstrap static site (last substantive edit 2020)

## Context

The personal site (`desenfirman.github.io`) was a Gatsby 2 site last updated in 2020.
Its toolchain was obsolete, client-side dependencies were fragile (axios → GitHub REST API
on every portfolio visit, Algolia search, `gatsby-plugin-offline` service worker, dead
Universal Analytics `UA-128555718-2`), and the site had drifted from its own source in
`develop` (markdown/post image drift, missing SEO tags).

Goals agreed with the owner:

1. Migrate the stack to **SvelteKit (Svelte 5 runes) + `adapter-static`** for GitHub Pages.
2. **Preserve the existing visual design** — keep the vendored Bootstrap 4 SCSS, PT Sans /
   Oswald / Anonymous Pro / Merriweather / Teko fonts, hatch lines (`hr.style2`), ornamental
   dividers (`.style1`), and mobile menu feel. No Tailwind redesign.
3. Keep **production URLs working** (no 404s on old links), and match layout/typography
   behaviour between the dev build and `https://desenfirman.github.io`.
4. Keep the content/CV rebuild (`IMPROVEMENT_PLAN.md`) **out of scope** for this stack PR;
   it is tracked separately.

## Decision

### 1. Framework & build architecture

- SvelteKit 3 with flat config in `vite.config.js` (`sveltekit(config)`), no
  `svelte.config.js`; `$lib` mapped to `#lib` via `package.json` `imports`.
- `adapter-static` with SPA fallback `404.html`, `static/.nojekyll`, `paths.base ''`
  (GitHub user-site served at domain root), `trailingSlash = 'always'`.
- Heavy loads live in `+page.server.js` / universal `+page.js`; posts are loaded with
  Vite raw glob (`import.meta.glob('?raw')`) plus a mini frontmatter parser so the client
  bundle stays free of `gray-matter` and `node:*` imports.
- Build-time GitHub REST API fetch with a disk cache in `.svelte-kit/cache/github/`.

### 2. Markdown pipeline

mdsvex 1.x changed plugin APIs entirely (no `remarkPlugins`/`rehypePlugins` options), so
all markdown is rendered by a server-only `unified` pipeline (`src/lib/site/markdown-render.js`,
lazy-imported via `markdown.js`):

- `remark-parse` → `remark-gfm` → custom `remark-toc-block` (serialized via
  `mdast-util-to-hast` + `hast-util-to-html`, so emphasis survives) →
  `remark-rehype` → `rehype-autolink-headings` (`behavior: 'prepend'`, `aria-hidden="true"`,
  visible only on hover/tap) → `@shikijs/rehype` (`dark-plus`, matching old VS Code Dark+)
  → `rehype-figure-caption` → `rehype-stringify` (`allowDangerousHtml: true`).
- Reading time matches the old `gatsby-remark-reading-time`: `ceil(words / 200)` over raw
  markdown (code blocks included) — verified 10 / 5 / 8 / 4 min across the four posts.

### 3. URL & pagination parity (no 404s on old links)

| Area | Decision |
|---|---|
| Post slugs | Filename minus `.md`, **case and spaces preserved** (e.g. `/blog/2019-12-27-Birthday%20Reflection/`); all hrefs use `encodeURIComponent`. |
| Blog list | 2 posts/page: `/blog/` + `/blog/2/` (dual-purpose `[slug]` route; numeric slug → list branch). |
| Tag slugs | Reproduce Gatsby `slugify`: lowercase, spaces → `-`, letter→digit split (`i3` → `i-3`). |
| Tag pagination | `/blog/tags/<slug>/2/` etc. (`src/routes/blog/tags/[tag]/[page]/`). |
| Portfolio list | 4 repos/page via `/portfolio/?p=<n>` (browser-only `searchParams` read to keep prerendering valid). |
| Portfolio detail | New prerendered `/portfolio/<repo>/`; legacy `/portfolio/r/?name=<repo>` kept as a client-side redirect shim. |
| Sitemap | Generated into `static/` **before** `vite build` (so preview/adapter serve it), plus a `--post-build` pass appending prerendered portfolio detail URLs into `build/sitemap.xml`. |

Note: production's `/blog/tags/review/2/` rendered an empty page (old Gatsby pagination
context bug); the SvelteKit version renders the third post instead. A minimal prev/next
pager was added (production had orphaned page-2 URLs with no navigation UI).

### 4. Visual & responsive parity

- `ContentLayout` DOM mirrors Gatsby's `Container > Row > Col > Container > BreadcrumbNav + Row`
  structure. Blog/tag/portfolio pages wrap their children in `<div class="container">` so
  `<hr class="style2">` and pager `<ul>` are block-level full-width elements (otherwise they
  shrank to ~20px flex slivers) and get the same 15px horizontal padding.
- Production pager reproduced: `hr.style2` hatch above and below, `« Previous Page`,
  numbered pages with active `disabled`, `Next Page »`.
- Mobile header is `sticky` (in flow) instead of production's `fixed` (out of flow) so
  clicks are never swallowed; `#breadcrumb-nav` margin-top is overridden to `0.75em` in the
  mobile breakpoint to cancel the ~54px double gap. Breadcrumb `<div class="row">` wraps
  `<nav>` from outside so `justify-content-end` stays right-aligned.
- Portfolio card `margin-bottom: 1.75rem` moved from `.card.h-100` to its `.col` wrapper so
  stretched flex rows keep the 28px gap; detail table `Last commit` formatted with
  `toLocalTime()` instead of raw ISO.
- Heading `#` anchors prepended, hidden by default, shown on hover/tap, absolutely
  positioned in the left margin (`right: 100%`) with `scroll-margin-top`; `aria-hidden="true"`.
- Site-wide long-token wrapping: `body { overflow-wrap: break-word; }` with `table`
  forced to `word-break: normal` and `.detail td:first-child { white-space: nowrap; }`.
  `anywhere` / `word-break: break-word` were rejected because they shrink table label
  columns to one character per line on narrow screens. `<pre>` keeps `overflow-x: auto`.
- Browser-tab titles match react-helmet's `titleTemplate` (`'%s · Dese Narfa Firmansyah'`)
  via `formatTitle()`, including the home `defaultTitle` wording.

### 5. SEO, search, analytics, PWA

- Absolute canonical / OG / Twitter meta; `og:image` points to a real 1920×768 banner
  at `/assets/images/banner.jpg` (the old `/assets/images/dese-firmansyah.jpg` 404'd on
  production too). `robots.txt` links `sitemap.xml`.
- Algolia → client-side `fuse.js`; axios → build-time fetch.
- Dead UA GA removed; GA4 **active** with its measurement id set in `config.js` (overridable via `VITE_GA4_ID`). See [ADR 0002](0002-ga4-direct-instead-of-gtm.md) for the direct-`gtag.js` vs GTM decision and SPA `page_view` handling.
- Removed `gatsby-plugin-offline` (no service worker) and `.travis.yml`.
- Restored `favicon-32x32.png`, 8 `icons/icon-*.png`, and `manifest.webmanifest` from
  `master`.

### 6. 404 page

Production served a bare 404 page (no sidebar/footer); dev's 404 keeps the full site
chrome with a sticky footer — **explicitly approved by the owner** ("sesuaikan dengan dev aja").

## Consequences

### Positive

- Build is green on Node 22; ~30+ prerendered pages, 32 sitemap URLs, all production URLs
  return 200 on the dev build, including case/space slugs, `/blog/2/`, `/blog/tags/i-3/`,
  `/blog/tags/review/2/`, and `/portfolio/r/?name=…`.
- Visual parity verified with headless Firefox screenshots (ASCII layout/band analysis):
  blog & post content ink `x=30..359` at 390px (identical to production), vertical bands
  within 2–4px, full-width hatch lines, right-aligned breadcrumb, full pager.
- Portfolio no longer depends on runtime GitHub API calls; cached fallback survives
  403/429 rate limits during build.

### Negative / trade-offs

- Portfolio data is a **build-time snapshot** — requires a rebuild to reflect new repos.
- No offline service worker.
- The GA4 measurement id is baked into the static client bundle (it is a public identifier, not a credential); `VITE_GA4_ID` in CI can override the default.
- Home tab title duplicates the site name (`… · Dese Narfa Firmansyah`), matching
  production's react-helmet behaviour verbatim.
- `/search/` and 404 have descriptive titles with the suffix (production's were empty).
- `.github/workflows/deploy.yml` exists in the worktree but could not be pushed because
  the `gh` token lacks the `workflow` scope; GitHub Pages source must still be set to
  GitHub Actions manually.

## Alternatives considered

- **Stay on Gatsby 2**: rejected — obsolete toolchain, client-side API fragility, dead plugins.
- **Tailwind redesign**: rejected — owner wanted the original visual design preserved.
- **Keep mdsvex 1.x plugins**: rejected — API changed; own unified pipeline gives full control.
- **Client-side GitHub fetch**: rejected — rate limits and blank headless renders.
- **ngrok tunnel for mobile testing**: replaced by a Cloudflare Quick Tunnel after the
  ngrok account hit its monthly TCP connection quota (`ERR_NGROK_729`); LAN preview on
  `0.0.0.0:4321` also available.

## Implementation record (git history on `feat/sveltekit-migration`, 33 commits)

| Phase | Commits (oldest → newest) |
|---|---|
| Plan & core migration | `eb21061` (improvement plan), `35b1284` (Gatsby → SvelteKit), `239da38` (allow tunnel hosts), `3932c90` (server-only loads, no node builtins in client), `dd5b4cf` (`onMount` typewriter), `3c797ca` (Particles resize / watcher), `5fdbd79`, `59af783`, `081ee39`, `37ed5ab`, `d4dd764` (home terminal typewriter sequence), `3fc6ace` (close menu on route change) |
| UI review fixes | `c5eef8c`, `04c752a` (home clickability, TOC truncation, VS Code Dark+), `bb92a70`, `cd446e1`, `1df32dc`, `5be20b0`, `da775eb` (mobile header/menu fit, animation, one-flow wrap), `b55886f`, `bd43ad0`, `93e6399` (heading `#` anchors + separator CSS), `747f1af` (sitemap into `static/`) |
| URL/SEO parity | `af49539` (case/space slugs, pagination, tag `i-3`, portfolio shim, reading time, favicon/manifest, og:image, aria-hidden), `5fd5e03` (prod pager, portfolio `?p=`, card gap, mobile margin), `f73f0ac` (`<Container>` wrappers → full-width hatch lines & padding), `f55d90a` (breadcrumb right-align, `Last commit` format) |
| Wrap/title/cache hardening | `40d2f13`, `892919b` (site-wide long-token wrapping), `b9be3ca` (avoid table column collapse), `2901d2f` (GitHub cache fallback on 403/429), `dc334a5` (`titleTemplate` browser-tab titles) |
| Docs & analytics | `4c1d02f` (ADR 0001 + README), `457dd6f` (GA4 SPA `page_view`), `76b43a5` (activate GA4 id, browser-side bootstrap, ADR/README update), ADR 0002 |

Verification: `npm run build` (Node 22 via `/tmp/opencode/node/node-v22.20.0-linux-arm64/bin`),
`curl` smoke checks on all production URLs, headless Firefox screenshot/band comparison
against `https://desenfirman.github.io`, and `gh pr view 2` (open, 33 commits).
