'use strict';
/* Tells IndexNow search engines (Bing, which ChatGPT search draws on, Yandex, Seznam, Naver)
   that pages changed, so they recrawl now instead of whenever. Run after a deploy:
     node tools/indexnow.js            every URL in the sitemap
     node tools/indexnow.js /cans /    just these paths
   The key is public by design: site/<key>.txt proves we own the domain. */
const fs = require('fs');
const path = require('path');
const KEY = '01fd5277aae0f1d7928119d19f1defad';
const HOST = 'donafuego.co.za';
const sitemap = fs.readFileSync(path.join(__dirname, '..', 'site', 'sitemap.xml'), 'utf8');
const args = process.argv.slice(2);
const urlList = args.length ? args.map((p) => `https://${HOST}${p}`) : [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
}).then((r) => console.log(`IndexNow: ${r.status} ${r.statusText} for ${urlList.length} URL(s)`))
  .catch((e) => { console.error('IndexNow failed:', e.message); process.exit(1); });
