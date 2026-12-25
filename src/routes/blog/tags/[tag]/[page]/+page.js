import { error } from '@sveltejs/kit';
import { postsByTag, summarize, tagGroups, tagPageCount, POSTS_PER_PAGE } from '#lib/site/posts.js';

export function entries() {
  const out = [];
  for (const t of tagGroups) {
    for (let p = 2; p <= tagPageCount(t.count); p++) {
      out.push({ tag: t.slug, page: String(p) });
    }
  }
  return out;
}

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
  const group = tagGroups.find((t) => t.slug === params.tag);
  if (!group) error(404, 'Unknown tag');
  if (!/^\d+$/.test(params.page)) error(404, 'Page not found');

  const page = Number(params.page);
  const totalPages = tagPageCount(group.count);
  if (page < 2 || page > totalPages) error(404, 'Page not found');

  const all = postsByTag(group.slug);
  return {
    tag: group.tag,
    slug: group.slug,
    page,
    totalPages,
    posts: all
      .slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE)
      .map(summarize),
  };
}
