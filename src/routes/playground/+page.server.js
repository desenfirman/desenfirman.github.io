import colabNotebooks from '../../content/playground/colab-notebooks.md?raw';
import { renderMarkdown } from '#lib/site/markdown.js';

/** @type {import('./$types').PageLoad} */
export async function load() {
  return {
    html: await renderMarkdown(colabNotebooks),
  };
}
