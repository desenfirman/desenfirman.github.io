import { posts } from '#lib/site/posts.js';

/** @type {import('./$types').PageLoad} */
export function load() {
  // The old site paginated with postsPerPage = 2 (a placeholder that was
  // never updated). With single-digit post counts a single list is enough;
  // pagination can come back once the blog grows again.
  return {
    posts: posts.map((p) => ({
      slug: p.slug,
      title: p.title,
      date: p.date,
      readingTime: p.readingTime,
      excerpt: p.excerpt,
    })),
  };
}
