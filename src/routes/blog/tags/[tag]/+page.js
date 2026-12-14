import { error } from '@sveltejs/kit';
import { postsByTag, tagGroups } from '#lib/site/posts.js';

export function entries() {
  return tagGroups.map((t) => ({ tag: t.kebab }));
}

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
  const group = tagGroups.find((t) => t.kebab === params.tag);
  if (!group) error(404, 'Unknown tag');

  return {
    tag: group.tag,
    posts: postsByTag(group.kebab).map((p) => ({
      slug: p.slug,
      title: p.title,
      date: p.date,
      readingTime: p.readingTime,
      excerpt: p.excerpt,
    })),
  };
}
