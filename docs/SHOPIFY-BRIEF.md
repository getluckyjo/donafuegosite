# Brief: Shopify changes for donafuego.co.za

For a Claude session with the Shopify store connected. Written 4 December 2026 by
Johannes's donafuegosite session. Self-contained: you do not need that conversation.

## Context

- The Shopify store behind **fuegotequila.co.za** (Fuego Tequila, Danielle Schoeman's
  store; payments through **PayFast**) keeps taking orders for Doña Fuego.
- The new brand site **donafuego.co.za** (repo `getluckyjo/donafuegosite`, static, on
  Vercel) now sells every can and bottle two ways, side by side: **Buy from us**, a
  Shopify buy-now link (`https://fuegotequila.co.za/cart/<variant-id>:1`) that goes
  straight to Shopify checkout, and **Checkers Sixty60**.
- Our price must match Checkers for the same pack. The site already shows the new
  prices; Shopify does not charge them yet. **The site cannot go live until it does.**
- Prices and variant ids on the site live in `tools/shop.json`; the repo's
  `node tools/check-shop.js` compares them with live Shopify and must pass.

## The 7 products

| Product (handle) | Variant id | Shopify today | Must be |
|---|---|---|---|
| Margarita (`margarita`) | 47609601065117 | R200.00 | **R169.99** |
| Spicy Margarita (`spicy-margarita`) | 47609614958749 | R200.00 | **R169.99** |
| Paloma (`paloma`) | 47609609715869 | R200.00 | **R169.99** |
| N/A Margarita (`n-a-margarita`) | 47609628917917 | R160.00 | R160.00 (no change) |
| FUEGO BLANCO (`fuego-blanco`) | 44633254166685 | R459.00 | **R469.00** |
| FUEGO JALAPENO (`fuego-jalapeno`) | 44633307414685 | R469.00 | R469.00 (no change) |
| FUEGO REPOSADE (`fuego-reposade`) | 44633305940125 | R469.00 | R469.00 (no change) |

Each product has one variant. The can products are a 4-pack.

## Tasks

### 1. Prices (required, do first)
Set the four prices in bold above. Change nothing else on those variants (no SKU,
inventory, compare-at price or tax changes). Do not create, delete or duplicate
products or variants: the site links to these exact variant ids.

### 2. Can descriptions (required)
The three alcoholic cans say "4 x 300ML" (spelling varies) and the N/A says "4X 300ML".
The cans are **250ml**. Change only the size to `4 x 250ml`; leave the rest of the text.
Do not change the N/A product's alcohol wording beyond the size; its on-pack class is
still being confirmed.

### 3. Read-only audit (report back, change nothing)
- Store name as shown on checkout and receipts, and the sender email for order emails.
- Domains: every domain connected, which is primary, and whether fuegotequila.co.za was
  bought through Shopify or is managed elsewhere (and where).
- Sales channels and apps installed (Facebook & Instagram, Google & YouTube, Headless,
  anything for age checks, delivery, reviews, email).
- Payment providers (PayFast expected) and any manual methods.
- Shipping zones and rates; whether delivery is national.
- Checkout settings: age confirmation, required fields, any order notes or terms.
- URL redirects already set up (Online Store, Navigation, URL redirects).
- Inventory and availability for the 7 variants.
- Last 30 days: number of orders and which products, if available (no customer names
  or contact details in the report).

### 4. Do NOT do in this session
- Do not rename handles (`fuego-reposade` stays for now), titles or the store name.
- Do not touch domains, payment settings, staff accounts, themes or apps.
- Do not change the Non-Alc price or any bottle except the Blanco.
These come later, with Danielle's sign-off (plan: `docs/SHOP.md` in the repo).

## Verify

After task 1 and 2, confirm from the public storefront (no login needed):

```bash
curl -s https://fuegotequila.co.za/products.json | python3 -c "import json,sys;[print(p['handle'],p['variants'][0]['id'],p['variants'][0]['price']) for p in json.load(sys.stdin)['products']]"
```

Or, in a checkout of the repo: `node tools/check-shop.js` should print 7 ticks and
`0 problem(s)`. Shopify's public JSON can lag a minute or two behind the admin.

Then open one buy-now link and confirm checkout shows the new price:
`https://fuegotequila.co.za/cart/47609601065117:1` (Margarita 4-pack, R169.99). Do not
complete the order.

## Report back

1. The four price changes, before and after, and the result of the verify step.
2. The description edits made.
3. The audit findings from task 3, as a short list.
4. Anything that looked wrong or risky, flagged rather than fixed.
