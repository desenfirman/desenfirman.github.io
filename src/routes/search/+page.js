import { posts, tagGroups } from '#lib/site/posts.js';

/** @type {import('./$types').PageLoad} */
export function load() {
  return {
    posts: posts.map((p) => ({
      slug: p.slug,
      title: p.title,
      date: p.date,
      tags: p.tags,
      readingTime: p.readingTime,
      excerpt: p.excerpt,
    })),
    tagGroups,
  };
}
