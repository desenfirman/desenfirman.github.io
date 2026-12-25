/**
 * Small shared helpers used across pages (replaces the old lodash /
 * `src/components/utils` usage).
 */

/** @param {string} filename "2020-08-07-Kesan Pertama-i3.md" → "2020-08-07-Kesan Pertama-i3"
 * Case and spaces are preserved so URLs stay verbatim what the old Gatsby
 * site published (e.g. `/blog/2019-12-27-Birthday%20Reflection/`). */
export function slugFromFilename(filename) {
  return filename.replace(/\.md$/, '');
}

/** @param {string} slug %-encoded URL path of a post (spaces → %20 etc.) */
export function postUrl(slug) {
  return `/blog/${encodeURIComponent(slug)}/`;
}

/**
 * Tag slug matching the old Gatsby `slugify` behaviour: lowercase,
 * spaces → `-`, and a `-` between a letter and a digit ("i3" → "i-3").
 * @param {string} value
 */
export function tagSlug(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/([a-z])(\d)/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/** @param {string | Date} value "07 August 2020" style, en-GB */
export function formatDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/** @param {string} utcTimestamp long locale format for GitHub timestamps */
export function toLocalTime(utcTimestamp) {
  const date = new Date(utcTimestamp);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** @param {string} markdown raw markdown body (frontmatter already removed)
 * Parity with the old `gatsby-remark-reading-time`: every whitespace-separated
 * token counts (code blocks included), 200 words per minute, rounded up. */
export function readingMinutes(markdown) {
  const words = markdown.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/** @param {string} text */
export function readingTimeText(minutes) {
  return minutes === 1 ? '1 min read' : `${minutes} min read`;
}

/**
 * Plain-text excerpt from a markdown body.
 *
 * @param {string} markdown raw markdown body (frontmatter already removed)
 * @param {number} limit
 */
export function excerptFrom(markdown, limit = 280) {
  const text = markdown
    .replace(/```toc[\s\S]*?```/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<!--more-->/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~|]/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= limit) return text;
  return `${text.slice(0, limit).trimEnd()}…`;
}
