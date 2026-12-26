import { blogPageCount, blogPagePosts, summarize } from '#lib/site/posts.js';

/** @type {import('./$types').PageLoad} */
export function load() {
  // Same pagination as the old Gatsby site: 2 posts per page at
  // `/blog/`, `/blog/2/`, …
  return {
    page: 1,
    totalPages: blogPageCount(),
    posts: blogPagePosts(1).map(summarize),
  };
}
