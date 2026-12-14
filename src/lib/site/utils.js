/**
 * Small shared helpers used across pages (replaces the old lodash /
 * `src/components/utils` usage).
 */

/** @param {string} value @returns {string} lodash-style kebab case */
export function kebabCase(value) {
  return value
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]/gi, '')
    .toLowerCase();
}

/** @param {string} filename "2020-08-07-Kesan Pertama-i3.md" → "2020-08-07-kesan-pertama-i3" */
export function slugFromFilename(filename) {
  return filename
    .replace(/\.md$/, '')
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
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

/** @param {string} markdown raw markdown body (frontmatter already removed) */
export function readingMinutes(markdown) {
  const words = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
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
