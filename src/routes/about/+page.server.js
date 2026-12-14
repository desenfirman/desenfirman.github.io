import summary from '../../content/about/summary.md?raw';
import workExperience from '../../content/about/work-experience.md?raw';
import credit from '../../content/about/credit-and-tool-for-web.md?raw';
import contactMe from '../../content/about/contact-me.md?raw';
import { renderMarkdown } from '#lib/site/markdown.js';

/** @type {import('./$types').PageLoad} */
export async function load() {
  const [summaryHtml, workHtml, creditHtml, contactHtml] = await Promise.all([
    renderMarkdown(summary),
    renderMarkdown(workExperience),
    renderMarkdown(credit),
    renderMarkdown(contactMe),
  ]);

  return { summaryHtml, workHtml, creditHtml, contactHtml };
}
