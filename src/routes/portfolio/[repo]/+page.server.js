import { error } from '@sveltejs/kit';
import { github } from '#lib/site/config.js';
import { getGithubJson, githubHeaders } from '#lib/site/github.js';
import { renderMarkdown, absolutizeReadmeImages } from '#lib/site/markdown.js';
import { toLocalTime } from '#lib/site/utils.js';

/**
 * Portfolio repo detail, also prerendered from the GitHub REST API
 * (replaces the old client-side fetch in `portfolio/r.js`).
 */

async function listPortfolioRepos() {
  const query = `user:${github.user}+topic:${github.topic}+fork:true`;
  const response = await getGithubJson(
    `https://api.github.com/search/repositories?q=${query}&per_page=30`,
    {
      headers: githubHeaders(),
    }
  );
  if (!response?.ok) return [];
  return response.json.items.map((repo) => repo.name);
}

export async function entries() {
  const names = await listPortfolioRepos();
  return names.map((repo) => ({ repo }));
}

/** @type {import('./$types').PageLoad} */
export async function load({ params }) {
  const { repo: name } = params;
  const base = `https://api.github.com/repos/${github.user}/${name}`;

  try {
    const [repoRes, readmeRes] = await Promise.all([
      getGithubJson(base, { headers: githubHeaders() }),
      getGithubJson(`${base}/readme`, { headers: githubHeaders() }),
    ]);

    // GitHub says 404 for a missing repo — that's a real 404.
    // Anything else (rate limiting, network hiccups) should not break the build.
    if (repoRes?.status === 404) error(404, 'Repository not found');

    const repo = repoRes?.json ?? null;
    const readme = readmeRes?.json ?? null;
    const readmeMd = readme?.content
      ? Buffer.from(readme.content, 'base64').toString('utf8')
      : '<No README.md provided>';
    const html = await renderMarkdown(
      absolutizeReadmeImages(
        readmeMd,
        github.user,
        name,
        repo?.default_branch ?? 'main'
      )
    );

    return {
      repo: {
        name: repo?.name ?? name,
        description: repo?.description ?? '<no description provided>',
        createdAt: toLocalTime(repo?.created_at ?? ''),
        pushedAt: toLocalTime(repo?.pushed_at ?? ''),
        language: repo?.language ?? '<no language provided>',
        license: repo?.license?.name ?? '<no license provided>',
        forked: repo?.fork ? 'Yes' : 'No',
        htmlUrl: repo?.html_url ?? `https://github.com/${github.user}/${name}`,
      },
      readmeHtml: html,
    };
  } catch (e) {
    // Rethrow SvelteKit's own error() so 404s still work.
    if (e && typeof e === 'object' && 'status' in e) throw e;
    return {
      repo: {
        name,
        description: '<no description provided>',
        createdAt: '',
        pushedAt: '',
        language: '',
        license: '',
        forked: '',
        htmlUrl: `https://github.com/${github.user}/${name}`,
      },
      readmeHtml: '<p>Could not load repository data from GitHub :(</p>',
    };
  }
}
