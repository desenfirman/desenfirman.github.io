/**
 * Central site configuration (replaces the old Gatsby `config.js`).
 *
 * All URLs here are absolute — the old config had a `url` without a protocol
 * plus a duplicate `siteUrl`, which produced broken canonical/og:url values.
 */
export const site = {
  title: 'Dese Narfa Firmansyah · Back End Devs & Artificial Intelligence Enthusiast',
  shortTitle: 'Dese Narfa Firmansyah',
  titleTemplate: '%s · Dese Narfa Firmansyah',
  description:
    'Backend developer with an AI/ML background — writes about Linux tooling, machine learning and web development.',
  url: 'https://desenfirman.github.io',
  image: '/assets/images/banner.jpg',
  twitterUsername: '@desenfirman',
  defaultKeywords:
    'desenfirman, backend developer, data engineer, machine learning, python',
  nav: [
    { path: '/', name: 'Home', icon: 'house' },
    { path: '/blog', name: 'Blog', icon: 'pen' },
    { path: '/playground', name: 'Playground', icon: 'flask' },
    { path: '/portfolio', name: 'Portfolio', icon: 'laptop-code' },
    { path: '/about', name: 'About', icon: 'user' },
  ],
};

/**
 * GA4 measurement id.
 *
 * The old site still pointed at a dead Universal Analytics property
 * (UA-128555718-2), so tracking silently stopped in mid-2023.
 * Set as a default here (overridable via VITE_GA4_ID in .env / CI);
 * while empty no analytics script is injected at all.
 */
export const ga4MeasurementId = import.meta.env.VITE_GA4_ID ?? 'G-WZWJY38QC7';

export const github = {
  user: 'desenfirman',
  topic: 'portfolio',
};

export const disqus = {
  shortname: 'desenfirman',
};

/**
 * Browser tab title — matches the old Gatsby `SEO` component, which passed
 * `titleTemplate: '%s · Dese Narfa Firmansyah'` to react-helmet.
 * @param {string} [title]
 */
export function formatTitle(title = site.title) {
  return site.titleTemplate.replace('%s', title);
}
