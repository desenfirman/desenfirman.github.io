import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

/**
 * Generates sitemap.xml.
 *
 * Default (pre-build) mode writes `static/sitemap.xml` with all build-time
 * known routes, so adapter-static copies it into the output verbatim.
 *
 * `--post-build` mode re-derives the same list after `vite build`, adds the
 * prerendered portfolio detail pages (scanned from the build directory), and
 * writes the final sitemap into build/ — the deployed artifact.
 */

const SITE_URL = 'https://desenfirman.github.io';
const BLOG_DIR = 'src/content/blog';
const POSTS_PER_PAGE = 2;
const POST_BUILD = process.argv.includes('--post-build');
const OUT_DIR = POST_BUILD ? 'build' : 'static';
const today = new Date().toISOString().slice(0, 10);

/** @type {Record<string, {priority: string, changefreq: string}>} */
const STATIC_ROUTES = {
  '/': { priority: '1.0', changefreq: 'monthly' },
  '/blog/': { priority: '0.8', changefreq: 'weekly' },
  '/portfolio/': { priority: '0.8', changefreq: 'weekly' },
  '/portfolio/r/': { priority: '0.5', changefreq: 'monthly' },
  '/about/': { priority: '0.6', changefreq: 'monthly' },
  '/playground/': { priority: '0.5', changefreq: 'monthly' },
  '/search/': { priority: '0.4', changefreq: 'monthly' },
};

/** @param {string} value same rule as src/lib/site/utils.js `tagSlug` */
function tagSlug(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/([a-z])(\d)/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/** @param {string} file @returns {{ date: string | null, tags: string[] }} */
function readFrontmatter(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return { date: null, tags: [] };
  let date = null;
  /** @type {string[]} */
  const tags = [];
  let inTags = false;
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (kv) {
      inTags = kv[1] === 'tags' && kv[2].trim() === '';
      if (kv[1] === 'date') {
        const value = kv[2].trim().replace(/^['"]|['"]$/g, '');
        if (!Number.isNaN(Date.parse(value))) date = value;
      }
      continue;
    }
    if (inTags) {
      const item = line.match(/^\s*-\s+(.*)$/);
      if (item) tags.push(item[1].trim().replace(/^['"]|['"]$/g, ''));
    }
  }
  return { date, tags };
}

/** @type {{ route: string, lastmod?: string, priority: string, changefreq: string }[]} */
const urls = Object.entries(STATIC_ROUTES).map(([route, meta]) => ({
  route,
  ...meta,
}));

if (fs.existsSync(BLOG_DIR)) {
  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.md')).sort();
  /** @type {{ slug: string, date: string, tagSlugs: string[] }[]} */
  const entries = [];
  /** @type {Map<string, string>} tag slug → latest post date */
  const tagDates = new Map();

  for (const file of files) {
    const { date, tags } = readFrontmatter(path.join(BLOG_DIR, file));
    const slug = file.replace(/\.md$/, '');
    const lastmod = date ?? today;
    entries.push({ slug, date: lastmod, tagSlugs: tags.map(tagSlug) });
    urls.push({
      route: `/blog/${encodeURIComponent(slug)}/`,
      lastmod,
      priority: '0.7',
      changefreq: 'yearly',
    });
  }

  // Blog list pagination: `/blog/` + `/blog/2/`, …
  const pageCount = Math.max(1, Math.ceil(entries.length / POSTS_PER_PAGE));
  for (let p = 2; p <= pageCount; p++) {
    urls.push({ route: `/blog/${p}/`, priority: '0.6', changefreq: 'weekly' });
  }

  // Tag pages and their pagination (mirrors `src/lib/site/posts.js`)
  /** @type {Map<string, number>} tag slug → post count */
  const tagCounts = new Map();
  for (const entry of entries) {
    for (const s of new Set(entry.tagSlugs)) {
      tagCounts.set(s, (tagCounts.get(s) ?? 0) + 1);
      const prev = tagDates.get(s);
      if (!prev || entry.date > prev) tagDates.set(s, entry.date);
    }
  }
  for (const [s, count] of [...tagCounts].sort((a, b) => a[0].localeCompare(b[0]))) {
    urls.push({
      route: `/blog/tags/${s}/`,
      lastmod: tagDates.get(s) ?? today,
      priority: '0.5',
      changefreq: 'weekly',
    });
    const tagPages = Math.max(1, Math.ceil(count / POSTS_PER_PAGE));
    for (let p = 2; p <= tagPages; p++) {
      urls.push({ route: `/blog/tags/${s}/${p}/`, priority: '0.4', changefreq: 'weekly' });
    }
  }
}

// Portfolio detail pages only exist once `vite build` has prerendered them.
if (POST_BUILD && fs.existsSync('build/portfolio')) {
  for (const name of fs.readdirSync('build/portfolio')) {
    if (name === 'r' || !fs.statSync(path.join('build/portfolio', name)).isDirectory()) continue;
    urls.push({
      route: `/portfolio/${encodeURIComponent(name)}/`,
      priority: '0.6',
      changefreq: 'monthly',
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
console.log(`${OUT_DIR}/sitemap.xml written with ${urls.length} URLs`);
