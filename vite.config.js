import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// SvelteKit 3: configuration is passed straight to the `sveltekit()` vite
// plugin, flat (the old `svelte.config.js` and its `kit` namespace are gone).
// @type {import('@sveltejs/kit').Config}
const config = {
  // Svelte options (passed through to vite-plugin-svelte)
  preprocess: [vitePreprocess()],

  // SvelteKit options (flat — no `kit` namespace in SvelteKit 3)

  // Static site for GitHub Pages.
  // User site (desenfirman.github.io) is served from the domain root, so base stays ''.
  // If the repo is ever served from a subpath, set paths.base to '/<repo-name>'.
  adapter: adapter({
    // GitHub Pages has no SPA rewrite config: ship the SPA shell as 404.html
    // so unmatched legacy URLs (e.g. old blog slugs) hit our error page.
    fallback: '404.html',
    strict: false,
  }),
  paths: {
    base: '',
  },
};

export default defineConfig({
  plugins: [sveltekit(config)],

  // Dev server only: allow access through ngrok (or any tunnel/LAN host),
  // and don't watch the static build output (running `npm run build` while
  // `vite dev` is up used to reload/error mid-build).
  server: {
    allowedHosts: true,
    watch: {
      ignored: ['build/**'],
    },
  },
});
