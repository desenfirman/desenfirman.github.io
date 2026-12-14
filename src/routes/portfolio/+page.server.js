import { github } from '#lib/site/config.js';
import { getGithubJson, githubHeaders } from '#lib/site/github.js';

/**
 * Portfolio list, fetched from the GitHub REST API at build time.
 *
 * The old site fetched this client-side on every visit (and hit rate limits /
 * showed a loading spinner). Doing it in `load` during prerender bakes the
 * result into the static HTML.
 */

/** @type {import('./$types').PageLoad} */
export async function load() {
  const query = `user:${github.user}+topic:${github.topic}+fork:true`;
  const response = await getGithubJson(
    `https://api.github.com/search/repositories?q=${query}&per_page=30`,
    {
      headers: githubHeaders(),
    }
  );

  if (!response?.ok) {
    return { failed: true, repos: [] };
  }

  return {
    failed: false,
    repos: response.json.items.map((repo) => ({
      name: repo.name,
      description: repo.description,
      lastUpdate: repo.pushed_at,
      thumbnailUrl: repo.homepage || null,
    })),
  };
}
