/**
 * Build: copies site/ to dist/, renders the listings from data/listings.json,
 * fills photo tokens from data/photos.json, then packs everything into
 * worker/files.generated.js for a single-file deploy.
 *   npm run build      npm run deploy
 */
import { readFile, writeFile, readdir, rm, cp, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site'), DIST = path.join(ROOT, 'dist');
const URL = 'https://muthaiga-residency.abdulrahmanalisalat.workers.dev';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };

async function walk(d) { const o = []; for (const e of await readdir(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? o.push(...await walk(p)) : o.push(p); } return o; }
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

await rm(DIST, { recursive: true, force: true });
await mkdir(DIST, { recursive: true });
await cp(SITE, DIST, { recursive: true });
const v = createHash('md5').update(await readFile(path.join(SITE, 'css/styles.css'))).update(await readFile(path.join(SITE, 'js/main.js'))).digest('hex').slice(0, 8);

const { listings } = JSON.parse(await readFile(path.join(ROOT, 'data/listings.json'), 'utf8'));
const { photos } = JSON.parse(await readFile(path.join(ROOT, 'data/photos.json'), 'utf8'));

// Unsplash photo URL at a given size (Unsplash's CDN resizes and serves WebP/AVIF automatically)
const ph = (key, w, h = w) => {
  if (!photos[key]) throw new Error('No photo for: ' + key);
  return `${photos[key].raw}&w=${w}&h=${h}&fit=crop&auto=format&q=70`;
};
const imgTag = (key, w, h, cls, extra = '') =>
  `<img${cls ? ` class="${cls}"` : ''} src="${esc(ph(key, w, h))}" srcset="${esc(ph(key, Math.round(w * 1.6), Math.round(h * 1.6)))} 1.6x" width="${w}" height="${h}" alt="${esc(photos[key].alt || '')}"${extra}>`;

// Prices: KSh 195M for sales, KSh 850,000 / month for rentals
const price = (l) => {
  if (l.mode === 'rent') return `KSh ${l.price.toLocaleString('en-US')}<small> / month</small>`;
  const m = l.price / 1e6;
  return `KSh ${Number.isInteger(m) ? m : m.toFixed(1)}M`;
};

const ids = new Set();
const cards = listings.map((l, i) => {
  if (ids.has(l.id)) throw new Error('Duplicate listing id: ' + l.id);
  ids.add(l.id);
  if (!['sale', 'rent'].includes(l.mode)) throw new Error('mode must be sale or rent: ' + l.id);
  return `      <li class="home reveal" data-home data-mode="${l.mode}" data-beds="${l.beds}" data-area="${esc(l.area)}" data-price="${l.price}" data-order="${i}">
        <div class="home__media">
          ${imgTag(l.photo, 640, 440, '', ' loading="lazy" decoding="async"')}
          <span class="badge badge--${l.mode}">${l.mode === 'sale' ? 'For sale' : 'For rent'}</span>
          ${l.tag ? `<span class="badge badge--tag">${esc(l.tag)}</span>` : ''}
        </div>
        <div class="home__body">
          <p class="home__price">${price(l)}</p>
          <h3>${esc(l.title)}</h3>
          <p class="home__area"><svg aria-hidden="true"><use href="#i-pin"/></svg>${esc(l.area)}, Nairobi</p>
          <ul class="home__specs" aria-label="Key details">
            <li><svg aria-hidden="true"><use href="#i-bed"/></svg>${l.beds} beds</li>
            <li><svg aria-hidden="true"><use href="#i-bath"/></svg>${l.baths} baths</li>
            <li><svg aria-hidden="true"><use href="#i-area"/></svg>${esc(l.size)}</li>
          </ul>
          <ul class="home__features" aria-label="Features">${l.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
          <a class="btn btn--ghost btn--sm btn--full" href="#enquire" data-enquire-home="${esc(l.id)}">Enquire about this home</a>
        </div>
      </li>`;
}).join('\n');

const options = listings.map((l) =>
  `          <option value="${esc(l.id)}">${esc(l.title)}, ${esc(l.area)} (${l.mode === 'sale' ? 'for sale' : 'for rent'})</option>`).join('\n');

const utm = '?utm_source=pixel_protocol_photos&utm_medium=referral';
const seen = new Set();
const credits = Object.values(photos).filter((p) => !seen.has(p.user) && seen.add(p.user))
  .map((p) => `<a href="${esc(p.ulink + utm)}" target="_blank" rel="noopener">${esc(p.user)}</a>`).join(', ');

const html = (await readFile(path.join(SITE, 'index.html'), 'utf8'))
  .replace(/\{\{photo:([a-z0-9-]+):(\d+)x(\d+):?([a-z0-9_ -]*)\}\}/g, (_, k, w, h, cls) =>
    imgTag(k, +w, +h, cls.trim(), k === 'hero' ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'))
  .replace('{{listings}}', cards)
  .replace('{{property_options}}', options)
  .replace('{{photo_credits}}', credits)
  .replaceAll('{{v}}', v).replaceAll('{{url}}', URL);
if (/\{\{[a-z_:]/.test(html)) throw new Error('Unfilled token: ' + html.match(/\{\{[^}]*\}\}/)[0]);
await writeFile(path.join(DIST, 'index.html'), html);
await writeFile(path.join(DIST, 'robots.txt'), 'User-agent: *\nDisallow:\n');

const files = {};
for (const f of await walk(DIST)) {
  const rel = '/' + path.relative(DIST, f).split(path.sep).join('/');
  const buf = await readFile(f);
  files[rel] = { type: TYPES[path.extname(f)] || 'application/octet-stream', etag: '"' + createHash('md5').update(buf).digest('hex').slice(0, 16) + '"', b64: buf.toString('base64') };
}
await writeFile(path.join(ROOT, 'worker/files.generated.js'), '// AUTO-GENERATED by scripts/build.mjs\nexport default ' + JSON.stringify(files) + ';\n');
console.log(`Built ${Object.keys(files).length} files (v ${v})`);
