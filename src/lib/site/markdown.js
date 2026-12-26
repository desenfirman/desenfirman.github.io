/**
 * Markdown → HTML for prerendered content (posts, about pages, playground,
 * GitHub READMEs).
 *
 * The actual pipeline lives in `markdown-render.js` and is loaded only on the
 * server — prerendering bakes the resulting HTML into the page data, so the
 * client bundle never needs (and never ships) the shiki/unified machinery.
 */

/** @param {string} markdown @returns {Promise<string>} html string */
export async function renderMarkdown(markdown) {
  if (import.meta.env.SSR) {
    const { renderMarkdown: render } = await import('./markdown-render.js');
    return render(markdown);
  }

  // Prerendered pages already carry the rendered HTML in their data.
  return '';
}

/**
 * Resolves relative image paths inside GitHub READMEs so they point at
 * raw.githubusercontent.com instead of the site's own origin.
 *
 * @param {string} readme raw README.md body
 * @param {string} user GitHub user
 * @param {string} repo repository name
 * @param {string} [branch]
 */
export function absolutizeReadmeImages(readme, user, repo, branch = 'main') {
  return readme.replace(
    /(\]\(|src=")(?!https?:|\/\/|#|mailto:)([^)"\s]+)/g,
    `$1https://raw.githubusercontent.com/${user}/${repo}/${branch}/$2`
  );
}
