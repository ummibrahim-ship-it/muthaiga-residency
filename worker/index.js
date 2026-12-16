/** Muthaiga Residency (concept): serves the packed static site with security and cache headers. */
import files from './files.generated.js';

const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'sha256-Du+OJKJSbdUgz5nrHeWWINvez6XKDDU/tyj/5c2uvwo='; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://images.unsplash.com; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
};
const decoded = new Map();
const body = (p) => { if (!decoded.has(p)) decoded.set(p, Uint8Array.from(atob(files[p].b64), (c) => c.charCodeAt(0))); return decoded.get(p); };
const cache = (p) => /^\/(fonts|css|js)\//.test(p) ? 'public, max-age=31536000, immutable' : p.startsWith('/img/') ? 'public, max-age=2592000' : 'public, max-age=0, must-revalidate';

export default {
  async fetch(request) {
    const url = new URL(request.url);
    let p = decodeURIComponent(url.pathname);
    if (p === '/index.html') return Response.redirect(url.origin + '/', 301);
    if (p === '/') p = '/index.html';
    const f = files[p];
    if (!f) {
      return new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Not found | Muthaiga Residency</title><link rel="stylesheet" href="/css/styles.css"><main class="wrap section" style="text-align:center"><h1>Page not found</h1><p class="lead" style="margin:1rem auto">This page doesn\'t exist.</p><a class="btn" href="/">Back to Muthaiga Residency</a></main>', { status: 404, headers: { ...SECURITY, 'Content-Type': 'text/html; charset=utf-8' } });
    }
    const headers = { ...SECURITY, 'Content-Type': f.type, 'Cache-Control': cache(p), ETag: f.etag };
    if (request.headers.get('if-none-match') === f.etag) return new Response(null, { status: 304, headers });
    return new Response(request.method === 'HEAD' ? null : body(p), { headers });
  },
};
