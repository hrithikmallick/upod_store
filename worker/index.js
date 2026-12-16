// Serves the built store, and passes /api/* to the API Worker so both share one origin.
// The two reads every visit makes are kept in Cloudflare's cache, which spares the API's small CPU allowance.

const FRESH_MS = 30_000;
const KEPT_AT = 'x-kept-at';

async function refreshContent(address, env) {
  const response = await env.API.fetch(address);
  if (response.ok) {
    const copy = new Response(response.clone().body, response);
    copy.headers.set('cache-control', 'public, max-age=604800');
    copy.headers.set(KEPT_AT, String(Date.now()));
    await caches.default.put(address, copy);
  }
  return response;
}

// Answers from the kept copy at once, and fetches a new one behind it when that is older than FRESH_MS.
async function content(address, env, ctx) {
  const kept = await caches.default.match(address);
  if (!kept) return refreshContent(address, env);
  if (Date.now() - Number(kept.headers.get(KEPT_AT)) > FRESH_MS) ctx.waitUntil(refreshContent(address, env).catch(() => {}));
  const response = new Response(kept.body, kept);
  response.headers.set('cache-control', 'no-cache');
  response.headers.delete(KEPT_AT);
  return response;
}

// A picture's address changes whenever the picture does, so a kept copy is always right.
async function picture(request, env, ctx) {
  const kept = await caches.default.match(request);
  if (kept) return kept;
  const response = await env.API.fetch(request);
  if (response.ok) ctx.waitUntil(caches.default.put(request, response.clone()));
  return response;
}

export default {
  async fetch(request, env, ctx) {
    const { pathname, origin, search } = new URL(request.url);
    if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (request.method === 'GET') {
      if (pathname === '/api/content') return content(origin + pathname, env, ctx);
      if (/^\/api\/(media|images)\/\d+$/.test(pathname) && search.startsWith('?v=')) return picture(request, env, ctx);
    }
    const response = await env.API.fetch(request);
    // What the admin just published, or a picture they replaced, shows on their next visit.
    if (response.ok && /^\/api\/admin\/(content\/[^/]+\/publish|media\/\d+)$/.test(pathname)) {
      await refreshContent(origin + '/api/content', env).catch(() => {});
    }
    return response;
  },
};
