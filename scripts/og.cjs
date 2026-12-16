// Generates site/img/og.jpg (1200x630 share image) and site/apple-touch-icon.png
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('fs'); const path = require('path');
const S = (...p) => path.join(__dirname, '..', 'site', ...p);
const f = (n) => 'data:font/woff2;base64,' + fs.readFileSync(S('fonts', n)).toString('base64');
(async () => {
  fs.mkdirSync(S('img'), { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await pg.setContent(`<html><style>
@font-face{font-family:C;src:url(${f('cormorant-garamond-latin-600-normal.woff2')})}@font-face{font-family:CI;src:url(${f('cormorant-garamond-latin-500-italic.woff2')})}@font-face{font-family:M;src:url(${f('manrope-latin-400-normal.woff2')})}
*{margin:0}body{width:1200px;height:630px;overflow:hidden;background:radial-gradient(700px 420px at 90% 0%,rgb(207 232 255 / .22),transparent 70%),linear-gradient(135deg,#1a5fa8,#2b8fd6);color:#fff;font-family:M;padding:70px 80px;box-sizing:border-box;display:flex;flex-direction:column}
.k{letter-spacing:.24em;text-transform:uppercase;color:#cfe8ff;font-size:22px}h1{font-family:C;font-weight:600;font-size:112px;line-height:1;margin-top:auto}em{font-family:CI;font-style:normal;color:#cfe8ff}
.m{margin-top:26px;font-size:26px;color:rgb(255 255 255 / .8)}.c{position:absolute;right:80px;top:66px;font-size:18px;color:rgb(255 255 255 / .8);border:1px solid rgb(207 232 255 / .45);border-radius:99px;padding:8px 16px}</style>
<div class="k">Muthaiga Residency · Nairobi</div><div class="c">Website by Pixel Protocol</div><h1>Find your home in<br><em>leafy Muthaiga.</em></h1><div class="m">Homes for sale &amp; rent</div></html>`);
  await pg.evaluate(() => document.fonts.ready);
  await sharp(await pg.screenshot()).jpeg({ quality: 85, mozjpeg: true }).toFile(S('img/og.jpg'));
  await b.close();
  await sharp(fs.readFileSync(S('favicon.svg')), { density: 400 }).resize(180, 180).png().toFile(S('apple-touch-icon.png'));
  console.log('ok');
})();
