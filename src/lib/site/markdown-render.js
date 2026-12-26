/**
 * Markdown → HTML for prerendered content (blog posts, about sections,
 * playground, GitHub READMEs).
 *
 * The heavy unified + shiki pipeline only ever runs during SSR/prerender —
 * see `markdown.js`, which lazy-loads this module server-side so the shiki
 * grammars never reach the client bundle.
 */

/** @type {import('unified').Processor | undefined} */
let processorPromise;

async function getProcessor() {
  if (!processorPromise) {
    processorPromise = (async () => {
      const { unified } = await import('unified');
      const { default: remarkParse } = await import('remark-parse');
      const { default: remarkGfm } = await import('remark-gfm');
      const { default: remarkRehype } = await import('remark-rehype');
      const { default: rehypeSlug } = await import('rehype-slug');
      const { default: rehypeAutolinkHeadings } =
        await import('rehype-autolink-headings');
      const { default: rehypeStringify } = await import('rehype-stringify');
      const { default: rehypeShiki } = await import('@shikijs/rehype');
      const { default: rehypeFigureCaption } =
        await import('./rehype-figure-caption.js');
      const { default: remarkTocBlock } = await import('./remark-toc-block.js');

      return (
        unified()
          .use(remarkParse)
          .use(remarkGfm)
          // ```toc``` fences become a static list of the document headings
          .use(remarkTocBlock)
          .use(remarkRehype, { allowDangerousHtml: true })
          // images alone in a paragraph become Bootstrap figure/figcaption
          .use(rehypeFigureCaption)
          .use(rehypeSlug)
          // heading anchors: '#' before the text (like the old
          // gatsby-remark-autolink-headers), hidden until the heading is
          // hovered/tapped — see .heading-anchor in components.scss
          .use(rehypeAutolinkHeadings, {
            behavior: 'prepend',
            content: {
              type: 'element',
              tagName: 'span',
              properties: { className: ['heading-anchor'], 'aria-hidden': 'true' },
              children: [{ type: 'text', value: '#' }],
            },
          })
          // code blocks: shiki with the VS Code Dark+ palette, like the old
          // dark prism blocks on the production site
          .use(rehypeShiki, { theme: 'dark-plus' })
          // raw html nodes (the toc nav, readme badges) must be emitted
          // literally, not escaped as text
          .use(rehypeStringify, { allowDangerousHtml: true })
      );
    })();
  }
  return processorPromise;
}

/** @param {string} markdown @returns {Promise<string>} html string */
export async function renderMarkdown(markdown) {
  const processor = await getProcessor();
  return String(await processor.process(markdown));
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
