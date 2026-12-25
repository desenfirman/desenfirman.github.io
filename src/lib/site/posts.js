import {
  excerptFrom,
  readingMinutes,
  slugFromFilename,
  tagSlug,
} from './utils.js';

/**
 * Build-time blog post registry.
 *
 * Post sources are loaded with Vite's raw glob import, which works everywhere
 * this module runs (prerender, dev SSR, dev client bundle) — no `node:fs`
 * here, so the client bundle stays browser-safe. The `content` field is only
 * consumed by server loads (`+page.server.js`).
 *
 * NOTE: frontmatter is parsed with a tiny YAML-subset parser on purpose —
 * this module is also shipped to the client (list/search/tag pages), and a
 * full YAML dependency (gray-matter/js-yaml) would bloat it. Keep post
 * frontmatter to scalar fields and simple `- item` lists.
 */

const rawModules = import.meta.glob('/src/content/blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** @type {string[]} filenames of the markdown posts */
const filenames = Object.keys(rawModules).map((key) => key.split('/').pop());

/** @type {string[]} raw markdown bodies, aligned with filenames */
const raws = Object.values(rawModules).map((raw) => /** @type {string} */ (raw));

/**
 * Minimal frontmatter parser: `key: value` scalars and `key:` + `- item`
 * lists. Values may be quoted.
 *
 * @param {string} source
 * @returns {{ data: Record<string, any>, content: string }}
 */
function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return { data: {}, content: source };

  /** @type {Record<string, any>} */
  const data = {};
  let currentKey = null;

  for (const rawLine of match[1].split(/\r?\n/)) {
    const listMatch = rawLine.match(/^\s*-\s+(.*)$/);
    if (currentKey && listMatch) {
      data[currentKey].push(stripQuotes(listMatch[1].trim()));
      continue;
    }
    const kv = rawLine.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!kv) continue;
    const [, key, rawValue] = kv;
    const value = rawValue.trim();
    if (value === '') {
      data[key] = [];
      currentKey = key;
    } else {
      data[key] = stripQuotes(value);
      currentKey = null;
    }
  }

  return { data, content: source.slice(match[0].length) };
}

/** @param {string} value */
function stripQuotes(value) {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

/** @typedef {{ slug: string, file: string, title: string, date: string, tags: string[], tagSlugs: string[], readingTime: string, excerpt: string, minutes: number, content: string }} Post */

/** @type {Post[]} */
export const posts = filenames
  .map((file, i) => {
    const { data, content } = parseFrontmatter(raws[i]);
    const slug = slugFromFilename(file);
    const tags = Array.isArray(data.tags)
      ? data.tags.map((t) => String(t).trim()).filter(Boolean)
      : [];
    const minutes = readingMinutes(content);
    return /** @type {Post} */ ({
      file,
      slug,
      title: String(data.title ?? slug),
      date: new Date(data.date ?? 0).toISOString(),
      tags,
      tagSlugs: tags.map(tagSlug),
      minutes,
      readingTime: minutes === 1 ? '1 min read' : `${minutes} min read`,
      excerpt: excerptFrom(content),
      // raw markdown body (frontmatter stripped) — rendered at build time
      content,
    });
  })
  .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

/** @type {Map<string, Post>} slug → post */
const bySlug = new Map(posts.map((p) => [p.slug, p]));

/** @param {string} slug @returns {Post | undefined} */
export function getPost(slug) {
  return bySlug.get(slug);
}

/** @type {{ tag: string, slug: string, count: number }[]} */
export const tagGroups = Object.entries(
  posts.reduce((acc, post) => {
    for (const tag of post.tags) acc[tag] = (acc[tag] ?? 0) + 1;
    return acc;
  }, /** @type {Record<string, number>} */ ({}))
)
  .map(([tag, count]) => ({ tag, count, slug: tagSlug(tag) }))
  .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));

/** @param {string} slug tag slug @returns {Post[]} */
export function postsByTag(slug) {
  return posts.filter((p) => p.tagSlugs.includes(slug));
}

/**
 * Blog list pagination — the old Gatsby site showed 2 posts per page
 * (`/blog/`, `/blog/2/`, …).
 */
export const POSTS_PER_PAGE = 2;

/** @returns {number} number of blog list pages (page 1 = `/blog/`) */
export function blogPageCount() {
  return Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));
}

/** @param {number} page 1-based @returns {Post[]} */
export function blogPagePosts(page) {
  return posts.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);
}

/** @param {number} count posts in a tag @returns {number} pages for that tag */
export function tagPageCount(count) {
  return Math.max(1, Math.ceil(count / POSTS_PER_PAGE));
}

/** Compact shape used by list pages (PostListItem / search). */
export function summarize(post) {
  return {
    slug: post.slug,
    title: post.title,
    date: post.date,
    readingTime: post.readingTime,
    excerpt: post.excerpt,
  };
}
