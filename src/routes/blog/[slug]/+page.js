import { error } from '@sveltejs/kit';
import { getPost, posts } from '#lib/site/posts.js';
import { renderMarkdown } from '#lib/site/markdown.js';

export function entries() {
  return posts.map((p) => ({ slug: p.slug }));
}

/** @type {import('./$types').PageLoad} */
export async function load({ params }) {
  const post = getPost(params.slug);
  if (!post) error(404, 'Post not found');

  const index = posts.indexOf(post);
  // Old behaviour: list sorted newest first → "previous" is the older post,
  // "next" is the newer one.
  const previous = index < posts.length - 1 ? posts[index + 1] : null;
  const next = index > 0 ? posts[index - 1] : null;

  // Markdown is rendered at build time with the shared unified pipeline
  // (GFM, ```toc``` blocks, figure/figcaption, heading anchors, shiki code).
  const html = await renderMarkdown(post.content);

  return {
    post: {
      slug: post.slug,
      title: post.title,
      date: post.date,
      tags: post.tags,
      tagKebabs: post.tagKebabs,
      readingTime: post.readingTime,
      excerpt: post.excerpt,
    },
    html,
    previous: previous ? { slug: previous.slug, title: previous.title } : null,
    next: next ? { slug: next.slug, title: next.title } : null,
  };
}
