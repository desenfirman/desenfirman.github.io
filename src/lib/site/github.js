import { github } from '#lib/site/config.js';

/**
 * GitHub API helpers. Everything here is server-only: the portfolio routes
 * use `+page.server.js` loads, so this code never runs in the browser
 * (where `process` and `node:fs` do not exist).
 */

/**
 * @param {string} url
 * @param {{ headers?: Record<string, string> }} [opts]
 * @returns {Promise<{ ok: boolean, status: number, json: any, fromCache?: boolean } | null>}
 *          `null` when a cached response is unavailable.
 */
export async function getGithubJson(url, opts = {}) {
	const { cachedGithubJson } = await import('./github-cache.js');
	return cachedGithubJson(url, opts);
}

/** @returns {{ headers: Record<string, string> }} Authorization header when a token is available */
export function githubHeaders() {
	return process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {};
}
