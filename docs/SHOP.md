# The shop inside donafuego.co.za

Plan, 4 December 2026 (Johannes). Shopify moves into the brand site. Every can and
bottle on donafuego.co.za can be bought two ways: from us, with a cart on this site, or
on Checkers Sixty60. fuegotequila.co.za stops being a website and becomes a redirect.
This replaces the 14 Oct decision "brand site, no cart".

## Where it stands (4 Dec 2026)

Built: every can and bottle on the site has
a **Buy from us** option, a Shopify buy-now link (`/cart/<variant-id>:1`) that lands on
Shopify checkout with the UTM tags kept, beside the Sixty60 options. Prices and links come
from `tools/shop.json` through `tools/apply-shop.py`. Our price matches Checkers for the
same pack: R169.99 a 4-pack, R160 the Non-Alc 4-pack, R469 a bottle.
`node tools/check-shop.js` compares the pages with live Shopify prices.

Shopify charges the same as of 4 Dec 2026: cans R169.99 a 4-pack, Non-Alc R160 (Johannes,
4 Dec), bottles R469, can descriptions 4 x 250ml. `node tools/check-shop.js` passes 7 of 7.
Selling online beside Checkers is agreed (Johannes, 4 Dec).

Each Buy from us link has a quantity stepper (1 to 12): `main.js` rewrites the link to
`/cart/<variant>:<qty>` and shows the total; without JS the stepper stays hidden and the
link buys one. The note under it: courier anywhere in South Africa, 2 to 4 working days,
R100 delivery, free from R900 (Shopify's General profile).

Before going live: one real order on the Vercel preview, refunded.

**Cart drawer (step 3), built 4 Dec 2026.** Buy from us adds to a cart held by Shopify and
opens a drawer: lines with our names and packshots, quantity, remove, subtotal, how far
off free delivery, Checkout. `site/assets/js/cart.js` talks to the Storefront API at
`5bc6d2-b1.myshopify.com` **without a token** (Shopify opens cart and product reads to
any site, CORS `*`), so the Headless channel is not needed for this. The cart id sits in
`localStorage` (`df_cart`); a cart that went through checkout comes back empty and is
dropped. If the API fails, the link falls back to the buy-now link. Checkout runs on
`checkout.donafuego.co.za`, Shopify's primary domain since 4 Dec 2026 (step 2).

**Product titles and descriptions, 4 Dec 2026.** Titles are the site's names (Margarita,
Spicy Margarita, Paloma, Non-Alc Margarita, Fuego Blanco, Fuego Jalapeño, Fuego
Reposado). Descriptions are the site's copy: the can pages' strapline, paragraph, spec
list and "How to drink it", and the bottle paragraphs from `/tequila`. Bottle strengths
stay off until Danielle confirms them. Change the site first, then the product. Handles
are unchanged (`fuego-reposade` is still to be renamed, with a redirect).

**Product images, 4 Dec 2026.** Each Shopify product has one image: the site's
packshot (`site/assets/products/<slug>-1280.webp`) centred on a white 1500 × 1500
square, saved as `dona-fuego-<slug>.jpg`, with alt text naming the product and pack.
These show at checkout, in order emails and in the Meta and Google catalogues. The
old images (old can designs, extra bottle angles) are detached from the products but
still in Shopify, Content, Files. If a packshot changes, rebuild the square the same
way and swap it on the product.

## What is there today

Checked live on 4 Dec 2026:

- fuegotequila.co.za is a Shopify Dawn store; www redirects to the bare domain.
- 7 products, one variant each: `fuego-blanco` R459, `fuego-jalapeno` R469,
  `fuego-reposade` R469, `margarita`, `paloma`, `spicy-margarita` R200 each,
  `n-a-margarita` R160. All in stock.
- Pages: `/pages/contact`. Collections: `/collections/all`, `frontpage`, `our-tequila`.
  Blog: `/blogs/news`. Plus Shopify's `/cart`, `/account`, `/policies/*`.
- This site sends cans to Sixty60 through `tools/shop.json` and `tools/apply-shop.py`,
  and bottles to Shopify through three hard links in `site/tequila.html`.

Mismatches found then, all settled on 4 Dec: Blanco R459 (now R469), cans R200 (now
R169.99, a 4-pack of 250ml), selling direct next to Checkers (agreed).

Also found in Shopify and settled on 4 Dec (Johannes): the International delivery zone
(R380 to 30+ countries) is deleted, so Shopify delivers in South Africa only. Bottles keep
selling at zero stock on purpose, and so do the cans (stock on hand): all 7 are set to
"continue selling when out of stock".

## The shape

```
donafuego.co.za            Vercel, this repo. Products, prices, cart drawer, both buy options.
checkout.donafuego.co.za   Shopify checkout, payment, order status, customer account.
fuegotequila.co.za         Vercel, this project. 301s only, path by path.
```

Shopify becomes headless: it holds products, stock, prices, payments, orders and
delivery; the shopping happens on this site through the Shopify Storefront API.
Checkout cannot run on Vercel. Shopify hosts it, on our subdomain, in our colours, so
the customer stays on donafuego.co.za from the can page to the receipt. The Shopify
theme storefront is switched off by redirect, so no second shop exists to drift.

How a sale works:
1. Can page shows two options per pack: **Buy from us** (price from Shopify, Add to cart)
   and **Order on Sixty60** (as today).
2. Add to cart opens a cart drawer on the site. Cart lives in Shopify; its id is kept in
   `localStorage` so it survives page changes.
3. Checkout sends the customer to `checkout.donafuego.co.za` (Shopify), pays with
   whatever gateway the store uses today, lands on Shopify's order status page with a
   link back home.

No backend, no build step. The Storefront API's public token is made for browser use.

## Steps

### 0. Access and decisions (Danielle)
See the WhatsApp. Nothing starts without Shopify staff access and the domain login.

### 1. Audit the Shopify store (1 hour, with access)
- Sales channels and apps (Facebook & Instagram, Google, payment, delivery).
- Payment gateway is PayFast (Danielle, 4 Dec). Check delivery zones and rates, and
  the age check at checkout.
- Store name and sender email (show on checkout and receipts).
- Where fuegotequila.co.za DNS lives; any email on that domain (MX).
- Variant ids and stock for all 7 products. Pack sizes for the cans.

### 2. Set Shopify up headless (1 to 2 hours)
- Install the **Headless** sales channel (free on every plan), create a storefront,
  copy the public Storefront API token. Publish all products to it.
- GoDaddy, DNS for donafuego.co.za: CNAME `checkout` to `shops.myshopify.com`.
  Shopify, Settings, Domains: connect `checkout.donafuego.co.za`, set it as primary.
- Checkout branding (Settings, Checkout): logo, colours, fonts from
  `site/assets/css/tokens.css`. Age confirmation line and 18+ delivery note on checkout.
- Store name "Doña Fuego"; sender email on a domain we can authenticate.
- Rename handle `fuego-reposade` to `fuego-reposado`.
- Theme: one snippet in `theme.liquid` that sends every storefront page to its match on
  donafuego.co.za (product to `/cans/<slug>` or `/tequila#<slug>`, everything else home).
  Checkout and account pages are not theme pages and keep working.
- Fill in product titles, descriptions and specs to match the site, for receipts and for
  the Meta and Google catalogues.

### 3. Cart drawer in this repo (2 to 3 days, next phase)
- `tools/shop.json`: each can and bottle gets a `direct` entry (variant id, pack,
  fallback price) beside the Sixty60 entries. `tools/apply-shop.py` writes both options
  into the buy blocks. Prices in the HTML are the fallback; the script refreshes them live
  from Shopify on page load, so Shopify is the one source of truth.
- `site/_partials/cart.html`: cart drawer (lines, quantity, remove, subtotal, delivery
  note, Checkout button). Cart button with count in `header.html`, next to Order on Sixty60.
- `site/assets/js/shop.js`: Storefront API calls (`cartCreate`, `cartLinesAdd`,
  `cartLinesUpdate`, product prices and stock). Sold out shows "Sold out here, try
  Sixty60". If Shopify does not answer, buttons fall back to the Sixty60 option.
- Pages: every can page, `/cans`, the cooler box on home, `/tequila` (bottles: Buy from
  us only, plus the Checkers, Pick n Pay and Spar stores), `/find-us`.
- Copy in brand voice for the two options. Working draft: "From us. Delivered by courier,
  2 to 4 working days." / "Sixty60. In about an hour, where Checkers delivers."
  Delivery times `tbc` until Danielle confirms.
- Compliance: the age gate already blocks the whole site; checkout repeats 18+; footer
  line stays. Nothing ships to a non-adult, per the courier's ID check.
- Analytics: `add_to_cart`, `view_cart`, `begin_checkout` through `track()`; purchases
  from Shopify's Google & YouTube app into the same GA4 property, with
  `checkout.donafuego.co.za` in the cross-domain list. Update `docs/ANALYTICS.md` and
  `legal/privacy` (cart id in `localStorage`, Shopify as processor for orders).
- `legal/terms`: sale terms (delivery, returns, 18+), checked by the attorney with the
  rest. Shopify's refund and shipping policies link to it.
- `CLAUDE.md` and `docs/SITE.md`: shop rules (prices from Shopify only, two options on
  every buy block, `?v=` bumps). `tools/check-pages.js`: fail a buy block that has only
  one option, and allow `checkout.donafuego.co.za`.
- Preview on Vercel, place real orders for one can and one bottle, refund both.

### 4. Retire fuegotequila.co.za (1 hour, then watch for 2 weeks)

**Status, 4 Dec 2026.** Half done.
- Done: the Shopify theme ("Fuego online shop") no longer works as a shop. Each theme
  page sends the visitor to its match on donafuego.co.za, using the table below:
  canonical link, `noindex`, meta refresh and `location.replace`, all in
  `snippets/retire-redirect.liquid`, rendered at the top of `layout/theme.liquid`.
  Pages left alone: customer accounts, policies, the password and gift card pages,
  and the theme editor. All five `/policies/*` pages are filled in and serve on
  checkout.donafuego.co.za. Checkout, order status and
  buy-now links are not theme pages and are unaffected.
- Ready but not live: the host-matched 301s below are in `vercel.json`. They do
  nothing until fuegotequila.co.za points at Vercel.
- Waiting on whoever holds the domain. fuegotequila.co.za's DNS is on Google Cloud
  DNS (`ns-cloud-b1..b4.googledomains.com`) and its mail goes to
  `mx.fuegotequila.co.za.cust.b.hostedemail.com`. That is the pattern for a domain
  bought through Shopify, which edits DNS in Settings, Domains. Then: keep it
  registered at Shopify; in its DNS settings point `@` A at `76.76.21.21` and `www`
  CNAME at `cname.vercel-dns.com`; keep the MX and `_dmarc` records exactly as they
  are; add both hosts to the `donafuegosite` Vercel project. If Shopify will not
  release `@` and `www` while the domain is connected, transfer the domain out
  first (up to 5 days; the risk below).
- Policies: the text for Shopify, Settings, Policies is in `docs/SHOPIFY-POLICIES.md`
  (refund, shipping, terms, privacy, contact), short versions of `/legal/terms`, which
  covers ordering, delivery and returns. Live, and linked from checkout. Edits go in by
  hand in the admin (the connector has no `write_legal_policies` scope); change the doc too.
- Checkout settings: prices include VAT (15%, shown as "Including R… in taxes"), and the
  email sign-up box starts unticked (POPIA). Both set in the admin.
- Add `fuegotequila.co.za` and `www.fuegotequila.co.za` to the `donafuegosite` Vercel
  project; point DNS at Vercel. Keep any MX records exactly as they are. Remove the
  domain from Shopify.
- Host-matched 301s in `vercel.json` (`"has": [{"type": "host", "value": "fuegotequila.co.za"}]`):

  | Old path | Goes to |
  |---|---|
  | `/products/fuego-blanco`, `fuego-jalapeno`, `fuego-reposade` | `/tequila` |
  | `/products/margarita`, `paloma`, `spicy-margarita` | `/cans/<same>` |
  | `/products/n-a-margarita` | `/cans/non-alc-margarita` |
  | `/collections/our-tequila` | `/tequila` |
  | `/collections/*` | `/cans` |
  | `/cart/<variant>:<qty>` (old buy-now links, QR codes) | `checkout.donafuego.co.za/cart/<same>` |
  | `/cart` | `/` (cart drawer) |
  | `/account*`, `/orders/*`, `/checkouts/*`, `/policies/*` | `checkout.donafuego.co.za/<same>` |
  | `/pages/contact` | `/contact` |
  | `/blogs/*`, everything else | `/` |

- Search Console: add fuegotequila.co.za, run Change of Address to donafuego.co.za.
- QR codes and print keep working through the redirects. Keep the domain registered.

## Order of play

1 and 2 in one sitting once access is in; the old shop keeps selling the whole time.
3 is built on a preview and goes live in one deploy. 4 follows after a week of clean
orders on the new checkout.

## Risks

- **Checkers relationship.** Our price next to theirs, on our site. Agree the policy first.
- **Email on fuegotequila.co.za.** Moving DNS without copying MX kills it.
- **Domain bought through Shopify.** Then DNS is edited in Shopify, and the domain must
  be transferred out before it is removed there. Up to 5 days.
- **Liquor licence.** Online sales ship from the licensed premises named on the licence;
  Danielle confirms that the current Shopify fulfilment already does this.
- **Meta/Instagram shop tags** point at old product URLs; re-sync the catalogue.
