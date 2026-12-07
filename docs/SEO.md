# SEO and AI search

How donafuego.co.za gets found: by Google and Bing, and by the AI assistants people now ask
instead (ChatGPT, Claude, Perplexity, Gemini, Copilot). Everything here is in the repository
except the four dashboard steps at the end.

## What is in the site

| Piece | Where | Notes |
|---|---|---|
| Titles, descriptions, canonicals | each page's `<head>` | `check-pages.js` enforces lengths, one `<h1>`, a canonical |
| Share images | `site/assets/og/*.jpg`, built by `tools/build-og.js` | 1200 × 630, one per page: shoot frames with the house grade, or packshots on cream. Cached for a year, so bump `?v=` in `og:image` and `twitter:image` after a rebuild |
| Logo and icons | `site/assets/img/logo-512.png`, `apple-touch-icon.png` | built by the same script; the logo is `Organization.logo` |
| Structured data | JSON-LD in each page | see below; `check-pages.js` fails if it does not parse or a page lacks breadcrumbs |
| Sitemap | `site/sitemap.xml`, `node tools/build-sitemap.js` | every indexable page |
| robots.txt | `site/robots.txt` | everyone allowed except `/api/`; AI crawlers named one by one |
| llms.txt | `site/llms.txt` | the brand's facts in plain text for AI assistants. Keep it in step with the pages |
| IndexNow | `site/<key>.txt`, `node tools/indexnow.js` | pings Bing and others to recrawl now |
| Preview domains | `vercel.json` | `X-Robots-Tag: noindex` on any `*.vercel.app` host, so only donafuego.co.za is indexed |
| Shopify storefront | theme snippet `retire-redirect` | every storefront page redirects here with a canonical and `noindex`; checkout and `/policies/*` are left alone |

### Structured data

- Home: `Organization` (name, legal name, logo, address, email, Instagram, founder, return
  policy) and `WebSite`.
- Can pages: `Product` with size and alcohol, our offer (price, SKU, delivery R100 or free from
  R900, 2 to 4 days, 7-day returns, return postage on the customer). Sixty60 is on the page
  but not in the markup: Google reads every offer as a merchant listing and wants delivery
  and returns we cannot state for Checkers. `BreadcrumbList`.
- `/tequila`: a `Product` for each bottle, same offer shape.
- `/cans`: `ItemList` of the four cans. Every other page: `BreadcrumbList`. `/contact`: `ContactPage`.

Offers are written by `python3 tools/apply-shop.py` from `tools/shop.json`, for every `Product`
whose `productID` is a shop.json slug. Never edit an `offers` block by hand.

## AI crawlers

All allowed, on purpose: when someone asks an assistant "where can I buy a margarita in a can in
Cape Town", the answer should be us, with the right price. Two kinds, both in `robots.txt`:

- **Search and on-demand fetchers**: OAI-SearchBot and ChatGPT-User (ChatGPT search),
  Claude-SearchBot and Claude-User, PerplexityBot and Perplexity-User, DuckAssistBot,
  MistralAI-User, Amazonbot, YouBot. These decide whether we are cited in answers.
- **Training crawlers**: GPTBot, ClaudeBot, Google-Extended (Gemini), Applebot-Extended,
  CCBot (Common Crawl), meta-externalagent, Bytespider, cohere-ai. These teach the models the
  brand. To opt out of training only, change their group to `Disallow: /`; search stays.

ChatGPT search and Copilot lean on Bing's index, which is why IndexNow and Bing Webmaster Tools
matter as much as Google here.

The age gate is a CSS overlay: the full page is in the HTML, so every crawler reads it.
Google treats a legal age gate as allowed, not as an intrusive interstitial.

## After every deploy that changes pages

    node tools/build-sitemap.js     # if pages were added or removed
    node tools/indexnow.js          # or: node tools/indexnow.js /cans /tequila

## Dashboards

- **Google Search Console**: domain property `sc-domain:donafuego.co.za`, verified by the
  `google-site-verification` TXT record in Vercel DNS. Sitemap submitted 7 December 2026; every
  page indexed. The Composio Search Console connection can list sitemaps and inspect URLs.
- **Bing Webmaster Tools**: imported from Search Console, sitemap submitted. IndexNow key
  accepted (the API answers 200). Bing feeds ChatGPT search and Copilot.
- **Vercel bot protection**: Vercel shows a "Security Checkpoint" to traffic it finds
  suspicious. Verified search and AI crawlers pass it. In Project, Firewall, Bot Management,
  keep "AI Bots" on Allow, and use Attack Challenge Mode only during an actual attack.
- **Google Business Profile** (optional, later): a profile for Doña Distillery, Cape Town,
  linking to donafuego.co.za, helps "near me" and map searches.

Structured-data warnings left on purpose: "missing review / aggregateRating". There are no
reviews to mark up, and they are optional.
