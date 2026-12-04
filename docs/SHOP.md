# Moving the Shopify shop onto donafuego.co.za

Plan, 4 December 2026. Goal: one brand on one domain. The bottle shop keeps running on
Shopify (products, payments, orders, delivery, customer emails), but customers only ever
see donafuego.co.za. fuegotequila.co.za stops being a website and becomes a redirect.

## What is there today

Checked live on 4 Dec 2026:

- fuegotequila.co.za is a Shopify Dawn store; www redirects to the bare domain.
- 7 products: `fuego-blanco` (R459), `fuego-jalapeno` (R469), `fuego-reposade` (R469),
  and the four cans: `margarita`, `paloma`, `spicy-margarita` (R200 each),
  `n-a-margarita` (R160). All in stock.
- Pages: `/pages/contact`. Collections: `/collections/all`, `frontpage`, `our-tequila`.
  Blog: `/blogs/news`. Plus Shopify's own `/cart`, `/account`, `/policies/*`, `/search`.
- donafuego.co.za links to it in four places: the three Buy buttons on `/tequila`
  (`site/tequila.html`), the `/shop` redirect in `vercel.json`, and the `shop_click`
  event in `site/assets/js/main.js`.

Two mismatches to settle with Danielle before anything moves:
- Blanco is R459 on Shopify and R469 on `/tequila`.
- The cans are on sale on Shopify, but the site sends every can to Checkers Sixty60.

## The shape

```
donafuego.co.za           Vercel, this repo. Brand site. Every Buy button goes to the shop.
shop.donafuego.co.za      Shopify, primary domain. Product, cart, checkout, account.
fuegotequila.co.za        Vercel, this project. 301s only, path by path. No pages.
```

Why a subdomain and not Shopify on donafuego.co.za itself: Shopify needs to own the
whole host it serves. A subdomain keeps the brand site on Vercel and puts checkout,
receipts and order emails under the Doña Fuego name. This is the standard setup.

Why not a cart built into this site (Storefront API): it is a real build (cart state,
stock, variants, checkout hand-off) for three bottles. Cart permalinks
(`shop.donafuego.co.za/cart/<variant-id>:1`) give one-click "Buy" straight into
checkout with no code. Revisit only if bottle sales justify it.

## Steps

### 0. Access and decisions (Danielle)
See the WhatsApp. Nothing below starts without Shopify staff access and the domain login.

### 1. Audit the Shopify store (1 hour, with access)
- Sales channels and apps installed (Facebook & Instagram, Google, PayFast/Yoco,
  delivery apps). Anything tied to the domain needs re-verifying after step 2.
- Payment provider, shipping zones, age check at checkout.
- Order notification sender address and store name (shows on checkout and receipts).
- Export the URL redirects already set up in Shopify (Online Store, Navigation, URL redirects).
- Where fuegotequila.co.za DNS lives, and whether any email runs on that domain (MX).

### 2. Put Shopify on shop.donafuego.co.za (30 min, DNS at GoDaddy)
- GoDaddy, DNS for donafuego.co.za: CNAME `shop` to `shops.myshopify.com`.
- Shopify, Settings, Domains: connect `shop.donafuego.co.za`, wait for the SSL, set it
  as **primary**. Shopify then redirects the old domain to it on its own, so nothing
  breaks while steps 3 and 4 happen.
- Store name to "Doña Fuego" (if Danielle agrees), sender email to an address on a
  domain we can authenticate.
- Fix the `fuego-reposade` handle to `fuego-reposado`; Shopify adds its own redirect.
- Re-verify the domain for Meta and Google channels if installed.
- Place one real order end to end and refund it.

### 3. Make the shop look like the site (half a day)
Dawn theme, no new theme bought:
- Logo, colours and fonts from `site/assets/css/tokens.css`.
- Header nav points home to donafuego.co.za (Cans, Serves, Bottles, Find us).
- Footer: age line and responsible-drinking line exactly as the site has them.
- Home page of the shop (`/`) redirects to donafuego.co.za/tequila, so the only shop
  pages anyone sees are product, cart and checkout.
- Age gate on the shop (Shopify app or theme snippet), same 18+ question as the site.
- Product pages: fix copy and specs to match `/tequila` once Danielle confirms ABV.

### 4. Repoint this repo (1 hour, one commit)
- `site/tequila.html`: Buy buttons to `https://shop.donafuego.co.za/cart/<variant-id>:1`
  (straight to checkout) or `/products/<handle>` (product page first). Recommend
  product page while the shop page is being tidied, permalinks after.
- `vercel.json`: `/shop` to `https://shop.donafuego.co.za/collections/all`.
- `site/assets/js/main.js`: `shop_click` on host `shop.donafuego.co.za`; bump `?v=` in
  `footer.html`, sync partials.
- GA4: add `shop.donafuego.co.za` to the data stream's cross-domain list, and connect
  the Shopify Google & YouTube app to the same Measurement ID so purchases land in one
  property. Update `docs/ANALYTICS.md` and the privacy page.
- `CLAUDE.md`, `docs/SITE.md`: the shop lives on shop.donafuego.co.za.
- `node tools/check-pages.js`.

### 5. Retire fuegotequila.co.za (1 hour, then watch for 2 weeks)
- Add `fuegotequila.co.za` and `www.fuegotequila.co.za` to the `donafuegosite` Vercel
  project. Point DNS at Vercel (A `76.76.21.21`, CNAME www to `cname.vercel-dns.com`).
  Keep any MX records exactly as they are.
- Remove the domain from Shopify, Settings, Domains.
- Host-matched 301s in `vercel.json` (`"has": [{"type": "host", "value": "fuegotequila.co.za"}]`):

  | Old path | Goes to |
  |---|---|
  | `/products/fuego-blanco`, `fuego-jalapeno` | `shop.donafuego.co.za/products/<same>` |
  | `/products/fuego-reposade` | `shop.donafuego.co.za/products/fuego-reposado` |
  | `/products/margarita`, `paloma`, `spicy-margarita`, `n-a-margarita` | `donafuego.co.za/cans/<slug>` (`n-a-margarita` to `non-alc-margarita`), or the shop if cans stay on sale there |
  | `/collections/*` | `donafuego.co.za/tequila` |
  | `/cart`, `/account*`, `/checkouts/*`, `/orders/*` | `shop.donafuego.co.za/<same>` |
  | `/pages/contact` | `donafuego.co.za/contact` |
  | `/policies/privacy-policy`, `terms-of-service` | `donafuego.co.za/legal/privacy`, `/legal/terms` |
  | `/policies/refund-policy`, `shipping-policy` | `shop.donafuego.co.za/policies/<same>` |
  | `/blogs/*`, everything else | `donafuego.co.za/` |

- Search Console: add fuegotequila.co.za as a domain property, run Change of Address
  to donafuego.co.za, watch the redirects index over the next two weeks.
- QR codes and print pointing at fuegotequila.co.za keep working through the redirects.
  Keep the domain registered for at least two more years.

## Order of play

1, 2 and 4 can happen in one sitting once access is in; the shop is never down because
Shopify redirects the old domain the moment the new one is primary. 3 can follow over a
few days. 5 goes last, once checkout has run clean on the new domain for a week.

## Risks

- **Email on fuegotequila.co.za.** Moving DNS without copying MX kills it. Check first.
- **Domain bought through Shopify.** Then DNS is edited in Shopify, and the domain must
  stay or be transferred out before it is removed there. Transfer takes up to 5 days.
- **Meta/Instagram shop tags** point at product URLs; re-verify the domain and re-sync
  the catalogue after step 2.
- **Price and range drift** between `/tequila` and Shopify. One source of truth: Shopify
  for prices, this repo shows the same number.
