import { error } from '@sveltejs/kit';
import { postsByTag, summarize, tagGroups, tagPageCount, POSTS_PER_PAGE } from '#lib/site/posts.js';

export function entries() {
  return tagGroups.map((t) => ({ tag: t.slug }));
}

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
  const group = tagGroups.find((t) => t.slug === params.tag);
  if (!group) error(404, 'Unknown tag');

  return {
    tag: group.tag,
    slug: group.slug,
    page: 1,
    totalPages: tagPageCount(group.count),
    posts: postsByTag(group.slug).slice(0, POSTS_PER_PAGE).map(summarize),
  };
}
