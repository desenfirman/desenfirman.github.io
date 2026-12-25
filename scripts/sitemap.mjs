import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

/**
 * Generates sitemap.xml into `static/` BEFORE `vite build`, so the adapter
 * copies it into the output verbatim (and `vite preview` serves it).
 */

const SITE_URL = 'https://desenfirman.github.io';
const OUT_DIR = 'static';
const BLOG_DIR = 'src/content/blog';

/** @type {Record<string, {priority: string, changefreq: string}>} */
const STATIC_ROUTES = {
  '/': { priority: '1.0', changefreq: 'monthly' },
  '/blog/': { priority: '0.8', changefreq: 'weekly' },
  '/portfolio/': { priority: '0.8', changefreq: 'weekly' },
  '/about/': { priority: '0.6', changefreq: 'monthly' },
  '/playground/': { priority: '0.5', changefreq: 'monthly' },
  '/search/': { priority: '0.4', changefreq: 'monthly' },
};

const today = new Date().toISOString().slice(0, 10);

/** @param {string} file */
function readFrontmatterDate(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const dateLine = match[1]
    .split('\n')
    .find((l) => l.trim().startsWith('date:'));
  if (!dateLine) return null;
  const value = dateLine
    .slice(dateLine.indexOf(':') + 1)
    .trim()
    .replace(/^['"]|['"]$/g, '');
  return Number.isNaN(Date.parse(value)) ? null : value;
}

const urls = Object.entries(STATIC_ROUTES).map(([route, meta]) => ({
  route,
  ...meta,
}));

// Blog post routes derived from markdown file names (same rule as src/lib/site/posts.js).
if (fs.existsSync(BLOG_DIR)) {
  for (const file of fs.readdirSync(BLOG_DIR)) {
    if (!file.endsWith('.md')) continue;
    const slug = file.replace(/\.md$/, '').toLowerCase().replace(/\s+/g, '-');
    const date = readFrontmatterDate(path.join(BLOG_DIR, file)) ?? today;
    urls.push({
      route: `/blog/${slug}/`,
      lastmod: date,
      priority: '0.7',
      changefreq: 'yearly',
    });
  }
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${SITE_URL}${u.route}</loc>
    <lastmod>${u.lastmod ?? today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'sitemap.xml'), xml);
console.log(`static/sitemap.xml written with ${urls.length} URLs`);
