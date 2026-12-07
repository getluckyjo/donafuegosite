# Doña Fuego consumer site

Public brand site for the cans, donafuego.co.za. Static HTML, CSS and vanilla JS on
Vercel, no build step. Replaces fuegotequila.co.za. Its Shopify store keeps taking the
orders: every can and bottle here has a Buy from us option beside Checkers Sixty60. With
JS it goes into the cart drawer (`site/assets/js/cart.js`, `_partials/cart.html`, Shopify
Storefront API, no token); without JS or if Shopify does not answer, the same link is a
buy-now link straight to Shopify checkout. `docs/SHOP.md` has the plan.

Three repositories share the brand: this one, the investor site
(`getluckyjo/donafuego`) and the private dashboard (`getluckyjo/donafuego-dashboard`).
Nothing from those two belongs here: no investor numbers, no margins, no store counts
beyond what Danielle has confirmed for the public.

## Rules
- **Voice** follows the Brand Kit (`docs/SITE.md` summarises it). Short sentences, South
  African English, specific facts over adjectives. Never: premium, crafted, elevated,
  indulge, unleash, journey, curated, refreshingly, sip, tantalising, "perfect for any
  occasion". No exclamation marks. "No BS" at most once per page, where it lands hardest.
  `node tools/check-pages.js` enforces the banned list and the "No BS" count.
- **Compliance** is not optional. Nobody under 18 or reading under 25 in frame with a can,
  nobody drunk, no vehicles or driving, no other alcohol brands, no health, strength,
  sexual or success claims. Age gate and the responsible-drinking footer line stay on
  every page. Flag a breach loudly rather than working around it.
- **Copy reads as the definitive version.** No "now", "updated", "previously", "no longer".
- **Facts marked `<span class="tbc">`** are unconfirmed. Clear them with Danielle before
  launch; `docs/SITE.md` lists them.
- **Shared blocks** live in `site/_partials/`. Edit there, then `node tools/sync-partials.js`.
  The check script fails if a page drifts.
- **Tokens** in `site/assets/css/tokens.css` are the Brand Kit's `design-tokens.css` and
  match the other two repositories. Change the palette in all three.
- **Bump `?v=`** in `site/_partials/head.html` (CSS) and `footer.html` (JS) on any CSS/JS
  change, then sync. Assets are cached for a year.
- **Images**: shoot frames and approved fan photos, plus the label designer's can renders
  for product shots only (the cooler box, the range, the can pages) and the Fuego Tequila
  shop's 750ml bottle shots on `/tequila`. No stock, no AI, no rendered scenes. Frames
  live in `site/assets/shoot/`, built from `tools/shoot-manifest.json` by
  `tools/build-images.py`; `site/assets/shoot/README.md` says how. Every shoot frame and
  fan photo carries one house grade (`--grade` in `site.css`) so the site reads as one
  roll. Packshots live in `site/assets/products/`, cut from Labels/Renders (bottles from
  `renders/`) by `tools/build-products.py`. Retailer logos (Checkers LiquorShop, Checkers
  Sixty60) live in `site/assets/logos/`, used as supplied, on white, only in the `retail`
  partial. The checker fails on anything else.
- **The idea**: the home page is a sitcom that starts with one Saturday. Cold open (prints
  dropping on a pile), the cooler box, what's in the can, where to get it, the cast, then
  Episode 2 (the fan wall: you could be in the next one), then three scenes of 6 to 8 prints
  each. Keep new content inside that frame rather than adding brand-site sections.
- **Cast names** stay off the page until that guest has said yes: the card keeps an empty,
  hidden `<p class="name" data-cast="<id>" hidden>`. Never guess a name.
- **Prices and buy links** live in `tools/shop.json` only: Sixty60 links per can, and our
  Shopify variants (`direct`). Our price matches Checkers for the same pack. Edit there,
  run `python3 tools/apply-shop.py`, then `node tools/check-shop.js`, which fails if
  Shopify charges anything other than what the pages say. Never hand-edit a buy block.
- **Analytics**: the GA4 Measurement ID and the cookie switch live in `site/_partials/head.html`;
  events are sent through `track()` in `site/assets/js/main.js` and listed in `docs/ANALYTICS.md`.
  Keep that list and the privacy page in step with what the code sends.
- **SEO and AI search**: `docs/SEO.md`. Share images are built by `node tools/build-og.js`
  (bump their `?v=`); structured-data offers come from `apply-shop.py`; keep `site/llms.txt`
  in step with the facts on the pages. AI crawlers are allowed on purpose.
- **Fan wall** shows only what Danielle has put in the Drive Fan Wall folder. Nothing is
  pulled from Instagram automatically, and nothing goes up without the fan's permission.

## Run and check
    node tools/dev-server.js        # http://localhost:4321
    node tools/build-sitemap.js     # after adding or removing a page
    node tools/check-pages.js       # must pass before pushing
    node tools/check-shop.js        # live Shopify prices match the pages; before any deploy
    node tools/indexnow.js          # after a deploy: Bing and others recrawl now (docs/SEO.md)

## Deploy
Fast-forward `main`; the `donafuegosite` Vercel project builds it and serves donafuego.co.za.
Env for the forms: `RESEND_API_KEY`, `RESEND_AUDIENCE_ID`, `CONTACT_TO`, `CONTACT_FROM`.
The first two are set on Production; the sending domain donafuego.co.za is verified in
Resend. Without the key the forms answer politely and log to the function output, which is
what previews do.
Env for the fan wall: `GOOGLE_SA_EMAIL`, `GOOGLE_SA_PRIVATE_KEY`, `FAN_FOLDER_ID`, all set.
`docs/SITE.md` says what each points at. Without
them the wall shows its five invite cards ("This could be you", your friend, your crush,
your mom, your dog); each real fan photo replaces one, and "This could be you" stays. `FANS=demo node tools/dev-server.js`
fills it with stand-in frames locally.
