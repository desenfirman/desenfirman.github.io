// Prerender the whole site — everything is build-time data (markdown content,
// GitHub portfolio data). No server runtime needed on GitHub Pages.
export const prerender = true;

// Match the old Gatsby URLs that all ended with a trailing slash.
export const trailingSlash = 'always';

/** @type {import('./$types').LayoutLoad} */
export function load({ url }) {
  return {
    // '' for the home page, '/blog' etc. otherwise (trailing slash stripped)
    pathname: url.pathname.replace(/\/$/, ''),
  };
}
