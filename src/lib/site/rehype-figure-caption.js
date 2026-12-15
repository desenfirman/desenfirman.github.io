import { visit } from 'unist-util-visit';

/**
 * Wraps images that sit alone in a paragraph into Bootstrap's
 * `figure` / `figcaption` markup — the rehype counterpart of the old
 * `gatsby-remark-figure-caption` + `rehype-custom` combination.
 *
 * @type {import('unified').Plugin<[], import('hast').Root>}
 */
export default function rehypeFigureCaption() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (!parent || parent.tagName !== 'p' || node.tagName !== 'img') return;

      const alt =
        typeof node.properties.alt === 'string' ? node.properties.alt : '';
      parent.tagName = 'figure';
      parent.properties = { className: ['figure'] };
      node.properties.className = ['figure-img', 'img-fluid', 'rounded'];
      node.properties.alt = '';
      parent.children = [
        node,
        {
          type: 'element',
          tagName: 'figcaption',
          properties: { className: ['figure-caption'] },
          children: [{ type: 'text', value: alt }],
        },
      ];
      return visit.SKIP;
    });
  };
}
