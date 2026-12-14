/**
 * Thin wrapper over the build-time GitHub API fetcher.
 * The caching implementation is server-only (uses `node:fs`), so it is
 * loaded dynamically and only during SSR/prerender.
 */

/**
 * @param {string} url
 * @param {{ headers?: Record<string, string> }} [opts]
 * @returns {Promise<{ ok: boolean, status: number, json: any, fromCache?: boolean } | null>}
 *          `null` on the client — prerendered pages carry their data already.
 */
export async function getGithubJson(url, opts = {}) {
  if (import.meta.env.SSR) {
    const { cachedGithubJson } = await import('./github-cache.js');
    return cachedGithubJson(url, opts);
  }
  return null;
}

/** @returns {{ headers: Record<string, string> }} Authorization header when a token is available */
export function githubHeaders() {
  return process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {};
}
