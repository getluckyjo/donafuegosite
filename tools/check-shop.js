#!/usr/bin/env node
/* Check that Shopify charges what the pages say.

   Reads the direct items in tools/shop.json, fetches the live shop's public
   /products.json, and fails if a variant is missing, unavailable, or priced
   differently from the page. Run before pushing any change to prices, and
   after any price change in Shopify. Needs network.
     node tools/check-shop.js
*/
'use strict';
const fs = require('fs');
const path = require('path');

const shop = JSON.parse(fs.readFileSync(path.join(__dirname, 'shop.json'), 'utf8'));
const { domain, items } = shop.direct;

function cents(price) { return Math.round(parseFloat(String(price).replace(/^R/, '')) * 100); }

(async () => {
  const res = await fetch(`https://${domain}/products.json?limit=250`);
  if (!res.ok) { console.error(`${domain}/products.json answered ${res.status}`); process.exit(2); }
  const { products } = await res.json();
  const variants = new Map();
  for (const p of products) for (const v of p.variants) variants.set(v.id, { ...v, handle: p.handle });

  let bad = 0;
  for (const [slug, [pack, price, id]] of Object.entries(items)) {
    const v = variants.get(id);
    if (!v) { console.log(`✗ ${slug}: variant ${id} is not on ${domain}`); bad++; continue; }
    const live = `R${v.price}`;
    if (cents(v.price) !== cents(price)) {
      console.log(`✗ ${slug} (${pack}): the page says ${price}, Shopify charges ${live} (product ${v.handle})`);
      bad++;
    } else if (!v.available) {
      console.log(`✗ ${slug} (${pack}): sold out on Shopify (product ${v.handle})`);
      bad++;
    } else {
      console.log(`✓ ${slug} (${pack}): ${price}`);
    }
  }
  console.log(`\n${Object.keys(items).length} items checked against ${domain}, ${bad} problem(s)`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(2); });
