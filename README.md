# Dese's Personal Website | desenfirman.github.io

Personal website of [Dese Narfa Firmansyah](https://desenfirman.github.io), built with **SvelteKit** (Svelte 5 + mdsvex) and deployed to **GitHub Pages** as a fully static site.

> Migrated from Gatsby 2 (2020). See the migration notes below.

## Stack

|           |                                                                                                                                       |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Framework | [SvelteKit](https://kit.svelte.dev) with `adapter-static` (SPA fallback `404.html`)                                                   |
| Markdown  | [mdsvex](https://mdsvex.pngwn.io) — code highlighting via shiki, heading autolinks via rehype, `toc` blocks via a small remark plugin |
| Styling   | SCSS (Dart Sass) + the vendored Bootstrap 4 sources from the old site, unchanged                                                      |
| Search    | Client-side [fuse.js](https://fusejs.io) over a build-time post index                                                                 |
| Portfolio | GitHub REST API fetched at **build time** during prerender (no client-side loading spinners, no runtime rate limits)                  |
| Analytics | GA4 — disabled until a measurement id is set (the old UA- property is dead)                                                           |
| Deploy    | GitHub Actions → GitHub Pages                                                                                                         |

## Development

```bash
npm install
npm run dev      # local dev server
npm run build    # static build into build/ (adapter-static) + sitemap.xml
npm run preview  # serve the build output
```

Optional environment variables (see `.env.example`):

- `GITHUB_TOKEN` — lifts the GitHub REST API rate limit during build (in CI, the default Actions token is used automatically).
- `VITE_GA4_ID` — GA4 measurement id (`G-…`); while empty, no analytics script is injected.

## Deployment

GitHub Actions workflow (`.github/workflows/deploy.yml`) builds and deploys on every push to `master`. Ensure the repository's **Settings → Pages → Source** is set to _GitHub Actions_.

## Structure

```
src/
├── content/          # markdown content (blog posts, about sections, playground)
│   ├── blog/         #   4 migrated posts (frontmatter: title, date, tags)
│   ├── about/
│   └── playground/
├── lib/
│   ├── components/   # Sidebar, Typewriter, Particles, Disqus, cards, layout
│   └── site/         # config, posts registry, markdown pipeline, utils
├── routes/           # SvelteKit routes (/, /blog, /blog/[slug], /blog/tags/[tag],
│                     # /portfolio, /portfolio/[repo], /search, /playground, /about)
└── assets/sass/      # global styles (main.scss + components.scss + vendored bootstrap/libs)
```

## Migration notes (Gatsby 2 → SvelteKit)

Full rationale, decisions and commit record: [ADR 0001](docs/adr/0001-sveltekit-migration-and-production-parity.md).

- Post slugs preserve the original case and spaces (e.g. `/blog/2019-12-27-Birthday%20Reflection/`), so production URLs still resolve.
- The portfolio detail route moved from `/portfolio/r?name=<repo>` (query param, client-side) to `/portfolio/<repo>` (prerendered); the old URL forwards via a client-side redirect shim. Portfolio list pages use `/portfolio/?p=<n>` (4 repos/page).
- Blog and tag pagination match production: 2 posts/page (`/blog/2/`, `/blog/tags/<tag>/2/`), with `i3` → `i-3` tag slug.
- Algolia search replaced with client-side fuse.js; `gatsby-plugin-offline`, the dead Universal Analytics property and `.travis.yml` (a leftover from the Jekyll era) were removed.
- GA4 is active using the measurement id default in `src/lib/site/config.js` (overridable via `VITE_GA4_ID`); client-side route changes send `page_view` via `afterNavigate`.

## Content plan

Content/positioning improvements (CV data sourced from the private `chronicle` repo) are tracked separately — see the draft plan discussed outside this repo change; it is intentionally **not** part of the stack migration.
