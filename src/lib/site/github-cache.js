import fs from 'node:fs';
import path from 'node:path';

/**
 * Server-only (build-time) GitHub API helper with a small disk cache.
 *
 * Unauthenticated GitHub API calls are limited to 60/hour per IP, which is
 * easy to exhaust with several builds in a row. Successful responses are
 * cached under .svelte-kit/cache/github/ and reused for a day when a request
 * fails (rate limit, network hiccup) so a build never breaks because of API
 * flakiness.
 */

const CACHE_DIR = '.svelte-kit/cache/github';
const TTL_MS = 24 * 60 * 60 * 1000;

/** @param {string} url @param {{ headers?: Record<string, string> }} [opts] */
export async function cachedGithubJson(url, opts = {}) {
  const key = Buffer.from(url).toString('base64url');
  const cacheFile = path.resolve(CACHE_DIR, `${key}.json`);

  let response;
  try {
    response = await fetch(url, opts);
    if (response.ok) {
      const json = await response.json();
      try {
        fs.mkdirSync(CACHE_DIR, { recursive: true });
        fs.writeFileSync(cacheFile, JSON.stringify({ t: Date.now(), json }));
      } catch {
        // cache write failures must never break a build
      }
      return { ok: true, status: response.status, json };
    }
    // 403 / 429 rate limit or 5xx — fall through to the cache below
  } catch {
    // network failure — fall through to the cache below
  }

  try {
    const cached = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
    if (Date.now() - cached.t < TTL_MS) {
      return { ok: true, status: 200, json: cached.json, fromCache: true };
    }
  } catch {
    // no usable cache available
  }

  return { ok: false, status: response?.status ?? 503, json: null };
}
