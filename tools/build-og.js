'use strict';
/* Builds the 1200 x 630 share images in site/assets/og/ (what WhatsApp, Facebook, X,
   LinkedIn and search engines show when a page is shared). Two kinds, both from images
   already on the site, never anything new:
     photo:   a shoot frame, cropped, with the house grade (--grade in site.css) and the wordmark
     product: the label designer's packshots on cream, with the product name
   Each page points at its image with og:image. Also writes site/assets/img/logo-512.png
   (Organization.logo in the home page's structured data) and apple-touch-icon.png. Run after changing a page's hero or a
   packshot: node tools/dev-server.js in one terminal, node tools/build-og.js in another.
   Needs Playwright (npm i -D playwright, or a global install). */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const BASE = process.env.BASE || 'http://localhost:4321';
const OUT = path.join(__dirname, '..', 'site', 'assets', 'og');

const IMAGES = {
  home:              { kind: 'photo', src: '/assets/img/og.jpg', pos: '50% 40%', graded: true },
  serves:            { kind: 'photo', src: '/assets/shoot/l-pour-1280.webp', pos: '50% 45%' },
  'find-us':         { kind: 'photo', src: '/assets/shoot/cooler-above-1280.webp', pos: '50% 50%' },
  contact:           { kind: 'photo', src: '/assets/shoot/cracking-1280.webp', pos: '50% 40%' },
  cans:              { kind: 'product', eyebrow: 'The cans', title: 'Four cans. One cooler box.', cans: ['margarita', 'spicy-margarita', 'paloma', 'non-alc-margarita'] },
  margarita:         { kind: 'product', eyebrow: 'Real tequila · 7% · 250ml', title: 'Margarita', cans: ['margarita'], colour: 'var(--forest)' },
  'spicy-margarita': { kind: 'product', eyebrow: 'Jalapeño tequila · 7% · 250ml', title: 'Spicy Margarita', cans: ['spicy-margarita'], colour: 'var(--chilli)' },
  paloma:            { kind: 'product', eyebrow: 'Real tequila · 7% · 250ml', title: 'Paloma', cans: ['paloma'], colour: 'var(--coral-deep)' },
  'non-alc-margarita': { kind: 'product', eyebrow: 'No alcohol · 300ml', title: 'Non-Alc Margarita', cans: ['non-alc-margarita'], colour: 'var(--leaf)' },
  tequila:           { kind: 'product', eyebrow: 'Fuego Tequila · 750ml', title: 'Blanco. Jalapeño. Reposado.', cans: ['blanco', 'jalapeno', 'reposado'], bottles: true },
};

const css = `
@font-face { font-family: Bevan; src: url(${BASE}/assets/fonts/Bevan-400.woff2); }
@font-face { font-family: Oswald; src: url(${BASE}/assets/fonts/Oswald-400.woff2); }
html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
.wm { font-family: Bevan; text-transform: uppercase; letter-spacing: .01em; line-height: .95; }
.wm small { display: block; font-family: Oswald; font-size: .3em; letter-spacing: .3em; margin-top: 8px; text-align: center; }
.photo { position: relative; width: 1200px; height: 630px; background: #0B3D1E; }
.photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
.photo .tag { position: absolute; left: 44px; bottom: 40px; background: #F3ECDC; color: #4C8A2E; padding: 16px 22px 12px; border-radius: 6px; font-size: 34px; box-shadow: 0 8px 24px rgba(0,0,0,.25); }
.photo .tag small { color: #14522A; }
.prod { width: 1200px; height: 630px; background: #F3ECDC; display: grid; grid-template-columns: 1fr auto; align-items: center; padding: 0 70px; box-sizing: border-box; gap: 40px; border-bottom: 14px solid #14522A; }
.prod .wm.brand { color: #4C8A2E; font-size: 30px; display: inline-block; margin-bottom: 46px; }
.prod .wm.brand small { color: #14522A; }
.prod .eyebrow { font-family: Oswald; text-transform: uppercase; letter-spacing: .22em; color: #A00000; font-size: 24px; margin-bottom: 18px; }
.prod h1 { font-family: Bevan; font-weight: 400; text-transform: uppercase; margin: 0; font-size: 76px; line-height: 1; color: #14522A; max-width: 9.5em; }
.prod .shots { display: flex; align-items: flex-end; gap: 6px; height: 560px; }
.prod .shots img { height: 100%; width: auto; filter: drop-shadow(0 22px 18px rgba(11,61,30,.25)); }
.prod .shots.many img { height: 74%; }
.prod .shots.bottles img { height: 88%; }
`;

function html(id, o) {
  const varsCss = fs.readFileSync(path.join(__dirname, '..', 'site', 'assets', 'css', 'tokens.css'), 'utf8');
  const grade = 'sepia(.14) saturate(.95) contrast(.93) brightness(1.03)';
  const wm = (cls) => `<span class="wm ${cls}">Doña Fuego<small>— Tequila —</small></span>`;
  if (o.kind === 'photo') {
    return `<style>${varsCss}${css}</style><div class="photo"><img src="${BASE}${o.src}" style="object-position:${o.pos};${o.graded ? '' : `filter:${grade}`}">${wm('tag')}</div>`;
  }
  const shots = o.cans.map((c) => `<img src="${BASE}/assets/products/${c}-1280.webp">`).join('');
  return `<style>${varsCss}${css}</style><div class="prod"><div>${wm('brand')}<div class="eyebrow">${o.eyebrow}</div>
    <h1 style="${o.colour ? `color:${o.colour}` : ''}">${o.title}</h1></div><div class="shots ${o.bottles ? 'bottles' : o.cans.length > 1 ? 'many' : ''}">${shots}</div></div>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await p.goto(`${BASE}/robots.txt`);   // same origin as the fonts, or the browser blocks them
  for (const [id, o] of Object.entries(IMAGES)) {
    await p.setContent(html(id, o), { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const file = path.join(OUT, `${id}.jpg`);
    await p.screenshot({ path: file, type: 'jpeg', quality: 86 });
    console.log('wrote', path.relative(path.join(__dirname, '..'), file));
  }
  // The logo search engines show beside results (Organization.logo), and the home-screen icon
  const ICONS = [
    ['logo-512.png', 512, `<div class="sq" style="background:#F3ECDC;color:#4C8A2E;font-size:92px"><span class="wm">Doña<br>Fuego<small style="color:#14522A">— Tequila —</small></span></div>`],
    ['apple-touch-icon.png', 180, `<div class="sq" style="background:#14522A;color:#F3ECDC;font-size:84px"><span class="wm">DF</span></div>`],
  ];
  for (const [name, size, body] of ICONS) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<style>${css}html,body{width:${size}px;height:${size}px}.sq{width:${size}px;height:${size}px;display:grid;place-items:center;text-align:center}</style>${body}`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const file = path.join(__dirname, '..', 'site', 'assets', 'img', name);
    await p.screenshot({ path: file, type: 'png' });
    console.log('wrote', path.relative(path.join(__dirname, '..'), file));
  }
  await b.close();
})();
