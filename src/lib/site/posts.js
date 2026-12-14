import fs from 'node:fs';
import path from 'node:path';
import {
  excerptFrom,
  kebabCase,
  readingMinutes,
  slugFromFilename,
} from './utils.js';

/**
 * Build-time blog post registry.
 *
 * During prerendering (and dev) this reads the markdown files straight from
 * disk; in the client bundle it falls back to Vite's raw glob import so the
 * metadata needed by list/search/tag pages is available after hydration.
 *
 * NOTE: frontmatter is parsed with a tiny YAML-subset parser on purpose —
 * this module is also shipped to the client (list/search/tag pages), and a
 * full YAML dependency (gray-matter/js-yaml) would bloat it. Keep post
 * frontmatter to scalar fields and simple `- item` lists.
 */

const BLOG_DIR = path.resolve('src/content/blog');

/** @type {string[]} filenames of the markdown posts */
let filenames;
/** @type {string[]} raw markdown bodies, aligned with filenames */
let raws;

try {
  filenames = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.md'));
  raws = filenames.map((f) => fs.readFileSync(path.join(BLOG_DIR, f), 'utf8'));
} catch {
  const rawModules = import.meta.glob('/src/content/blog/*.md', {
    query: '?raw',
    import: 'default',
    eager: true,
  });
  const entries = Object.entries(rawModules);
  filenames = entries.map(([p]) => path.basename(p));
  raws = entries.map(([, raw]) => /** @type {string} */ (raw));
}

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

/** @typedef {{ slug: string, file: string, title: string, date: string, tags: string[], tagKebabs: string[], readingTime: string, excerpt: string, minutes: number, content: string }} Post */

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
      tagKebabs: tags.map(kebabCase),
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

/** @type {{ tag: string, kebab: string, count: number }[]} */
export const tagGroups = Object.entries(
  posts.reduce((acc, post) => {
    for (const tag of post.tags) acc[tag] = (acc[tag] ?? 0) + 1;
    return acc;
  }, /** @type {Record<string, number>} */ ({}))
)
  .map(([tag, count]) => ({ tag, count, kebab: kebabCase(tag) }))
  .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));

/** @param {string} kebab @returns {Post[]} */
export function postsByTag(kebab) {
  return posts.filter((p) => p.tagKebabs.includes(kebab));
}
