import { error } from '@sveltejs/kit';
import { blogPageCount, blogPagePosts, getPost, posts, summarize } from '#lib/site/posts.js';
import { renderMarkdown } from '#lib/site/markdown.js';

export function entries() {
  const postEntries = posts.map((p) => ({ slug: p.slug }));
  // Numeric slugs are the paginated blog list pages — page 1 lives at /blog/
  const pageEntries = [];
  for (let p = 2; p <= blogPageCount(); p++) pageEntries.push({ slug: String(p) });
  return [...postEntries, ...pageEntries];
}

/** @type {import('./$types').PageLoad} */
export async function load({ params }) {
  // /blog/2/ … — the paginated post list, same shape as the /blog/ page
  if (/^\d+$/.test(params.slug)) {
    const page = Number(params.slug);
    if (page < 2 || page > blogPageCount()) error(404, 'Page not found');
    return {
      kind: 'list',
      page,
      totalPages: blogPageCount(),
      posts: blogPagePosts(page).map(summarize),
    };
  }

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
    kind: 'post',
    post: {
      slug: post.slug,
      title: post.title,
      date: post.date,
      tags: post.tags,
      tagSlugs: post.tagSlugs,
      readingTime: post.readingTime,
      excerpt: post.excerpt,
    },
    html,
    previous: previous ? { slug: previous.slug, title: previous.title } : null,
    next: next ? { slug: next.slug, title: next.title } : null,
  };
}
