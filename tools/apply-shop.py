#!/usr/bin/env python3
"""Write the buy links from tools/shop.json into the pages.

Two ways to buy every product, side by side:
  - from us: a Shopify buy-now link (/cart/<variant>:<qty>) that goes straight to checkout,
    with a quantity stepper beside it (main.js rewrites the link and total; without JS it buys one)
  - on Checkers Sixty60: the can's product page (cans only)

Every can buy block sits between <!-- shop:KIND:SLUG --> and <!-- /shop:KIND:SLUG -->
markers, so this can be rerun whenever a link or price changes.
KIND is "full" (can pages, Find Us: every option) or "mini" (range cards: the 4-pack).
Links marked data-shop="search" (header, title card, Find Us) get the Sixty60 brand
search URL, partials included. Links marked data-shop="direct:SLUG" get our buy-now
link for SLUG, and elements marked data-price="SLUG" get its price (the bottles).
Run: python3 tools/apply-shop.py, then node tools/sync-partials.js and
node tools/check-shop.js
"""
import html, json, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SHOP = json.load(open(os.path.join(ROOT, 'tools', 'shop.json')))
DIRECT = SHOP['direct']
NAMES = {'margarita': 'Margarita', 'spicy-margarita': 'Spicy Margarita', 'paloma': 'Paloma', 'non-alc-margarita': 'Non-Alc Margarita'}
SELLER = 'Doña Fuego'

def url(u):
    return html.escape(u + ('&' if '?' in u else '?') + SHOP['utm'])

def raw_direct_url(slug):
    return f"https://{DIRECT['domain']}/cart/{DIRECT['items'][slug][2]}:1"

def direct(slug):
    """(pack, price, escaped buy-now url) or None"""
    item = DIRECT['items'].get(slug)
    return (item[0], item[1], url(raw_direct_url(slug))) if item else None

DIRECT_NOTE = ('Into your cart here, then checkout on our shop, paid through PayFast. '
               'Courier to your door anywhere in South Africa, 2 to 4 working days. '
               'Delivery R100, free from R900. Handed to an adult with ID.')

MAX_QTY = 12

def qty(what):
    """Quantity stepper. Hidden without JS; main.js wires it to the buy link beside it."""
    return (f'<span class="qty" data-qty hidden>'
            f'<button type="button" class="qty-btn" data-step="-1" aria-label="One fewer {what}">&minus;</button>'
            f'<input class="qty-n" type="number" inputmode="numeric" min="1" max="{MAX_QTY}" value="1" aria-label="How many {what}s">'
            f'<button type="button" class="qty-btn" data-step="1" aria-label="One more {what}">+</button></span>')

def full(slug):
    name = NAMES[slug]
    out = '<div class="buy">'
    d = direct(slug)
    if d:
        p, r, u = d
        out += (f'<span class="buy-label">Buy the {name} from us</span><div class="buy-row buy-direct">'
                f'<a class="buy-opt" href="{u}" rel="noopener" data-buy="{slug}:{p}" data-seller="direct">'
                f'<strong>{html.escape(p)}</strong><span data-total>{html.escape(r)}</span></a>'
                f'{qty(p.lower())}</div>'
                f'<p class="buy-note">{DIRECT_NOTE}</p>')
    packs = SHOP['cans'][slug]
    if packs:
        opts = ''.join(
            f'<a class="buy-opt" href="{url(u)}" target="_blank" rel="noopener" data-buy="{slug}:{p}">'
            f'<strong>{html.escape(p)}</strong><span>{html.escape(r)}</span></a>' for p, r, u in packs)
        label = 'Or order it on Checkers Sixty60' if d else f'Order the {name} on Checkers Sixty60'
        out += (f'<span class="buy-label">{label}</span>'
                f'<div class="buy-row">{opts}</div>'
                '<p class="buy-note">Opens Checkers Sixty60, on the web or in the app. Delivered to an adult with ID, '
                'during liquor trading hours. If it shows out of stock, your nearest store has sold through.</p>')
    else:
        out += ('<span class="buy-label">Not on Sixty60 yet</span>'
                '<p class="buy-note">Ask for it at your Checkers LiquorShop, or <a href="/contact">tell us where you want it</a>.</p>')
    return out + '</div>'

def mini(slug):
    d = direct(slug)
    packs = SHOP['cans'][slug]
    out = '<span class="buy-pair">'
    if d:
        p, r, u = d
        out += (f'<a class="buy-mini" href="{u}" rel="noopener" data-buy="{slug}:{p}" data-seller="direct">'
                f'<span class="buy-verb">Buy a </span>{html.escape(p.lower())} · {html.escape(r)}</a>')
    if packs:
        p, r, u = packs[0]
        if d:
            out += (f'<a class="buy-mini alt" href="{url(u)}" target="_blank" rel="noopener" data-buy="{slug}:{p}">'
                    f'<span class="buy-verb">Or on </span>Sixty60</a>')
        else:
            out += (f'<a class="buy-mini" href="{url(u)}" target="_blank" rel="noopener" data-buy="{slug}:{p}">'
                    f'<span class="buy-verb">Order a </span>{html.escape(p.lower())} · {html.escape(r)}</a>')
    if not d and not packs:
        out += '<span class="buy-mini off">Not on Sixty60 yet</span>'
    return out + '</span>'

# Delivery and returns, as docs/SHOPIFY-POLICIES.md and /legal/terms state them
SHIPPING = {'@type': 'OfferShippingDetails',
            'shippingRate': {'@type': 'MonetaryAmount', 'value': '100', 'currency': 'ZAR'},
            'shippingDestination': {'@type': 'DefinedRegion', 'addressCountry': 'ZA'},
            'deliveryTime': {'@type': 'ShippingDeliveryTime',
                             'handlingTime': {'@type': 'QuantitativeValue', 'minValue': 0, 'maxValue': 1, 'unitCode': 'DAY'},
                             'transitTime': {'@type': 'QuantitativeValue', 'minValue': 2, 'maxValue': 4, 'unitCode': 'DAY'}}}
FREE_SHIPPING = dict(SHIPPING, shippingRate={'@type': 'MonetaryAmount', 'value': '0', 'currency': 'ZAR'},
                     eligibleTransactionVolume={'@type': 'PriceSpecification', 'minPrice': '900', 'priceCurrency': 'ZAR'})
RETURNS = {'@type': 'MerchantReturnPolicy', 'applicableCountry': 'ZA',
           'returnPolicyCategory': 'https://schema.org/MerchantReturnFiniteReturnWindow',
           'merchantReturnDays': 7, 'returnMethod': 'https://schema.org/ReturnByMail',
           'returnFees': 'https://schema.org/ReturnFeesCustomerResponsibility'}

def offers(slug, page_url):
    """Our offer, on the product's own page, with delivery and returns."""
    out = []
    item = DIRECT['items'].get(slug)
    if item:
        out.append({'@type': 'Offer', 'name': item[0], 'sku': str(item[2]), 'price': item[1].lstrip('R'),
                    'priceCurrency': 'ZAR', 'url': page_url, 'availability': 'https://schema.org/InStock',
                    'itemCondition': 'https://schema.org/NewCondition',
                    'seller': {'@type': 'Organization', 'name': SELLER, 'url': 'https://donafuego.co.za/'},
                    'shippingDetails': [SHIPPING, FREE_SHIPPING], 'hasMerchantReturnPolicy': RETURNS})
    # Sixty60's offers stay on the page but out of the markup: Google reads every Offer as a
    # merchant listing and wants delivery, returns and stock we cannot state for Checkers
    if not out:
        out += [{'@type': 'Offer', 'name': p, 'price': r.lstrip('R'), 'priceCurrency': 'ZAR', 'url': u,
                 'seller': {'@type': 'Organization', 'name': 'Checkers Sixty60'}} for p, r, u in SHOP['cans'].get(slug, [])]
    return out

def page_url(p):
    rel = os.path.relpath(p, os.path.join(ROOT, 'site')).replace(os.sep, '/')
    rel = re.sub(r'(^|/)index\.html$', '', rel).removesuffix('.html')
    return 'https://donafuego.co.za/' + rel

def direct_href(m):
    slug = m.group(2)
    if slug not in DIRECT['items']:
        raise SystemExit(f'data-shop="direct:{slug}" has no entry in shop.json direct.items')
    return m.group(1) + url(raw_direct_url(slug)) + m.group(3)

def price_text(m):
    slug = m.group(2)
    return m.group(1) + html.escape(DIRECT['items'][slug][1]) + m.group(3)

changed = 0
SEARCH = url(SHOP['brand_search'])
for dirpath, _, files in os.walk(os.path.join(ROOT, 'site')):
    for name in files:
        if not name.endswith('.html'):
            continue
        p = os.path.join(dirpath, name)
        s = open(p).read()
        before = s
        s = re.sub(r'(<!-- shop:(full|mini):([a-z-]+) -->).*?(<!-- /shop:\2:\3 -->)',
                   lambda m: m.group(1) + (full if m.group(2) == 'full' else mini)(m.group(3)) + m.group(4), s, flags=re.S)
        s = re.sub(r'(<a [^>]*data-shop="search"[^>]*href=")[^"]*(")', lambda m: m.group(1) + SEARCH + m.group(2), s)
        s = re.sub(r'(<a [^>]*data-shop="direct:([a-z-]+)"[^>]*href=")[^"]*(")', direct_href, s)
        s = re.sub(r'(<[a-z]+ [^>]*data-price="([a-z-]+)"[^>]*>)[^<]*(<)', price_text, s)
        # Product structured data: every Product whose productID is a shop.json slug gets
        # its offers from here, so the markup always matches the buy links
        def ld(match):
            data = json.loads(match.group(1))
            nodes = data.get('@graph', [data])
            hit = False
            for n in nodes:
                if n.get('@type') == 'Product' and n.get('productID') in DIRECT['items']:
                    n['offers'] = offers(n['productID'], page_url(p) + (f"#{n['productID']}" if '@graph' in data else ''))
                    hit = True
            if not hit:
                return match.group(0)
            return '<script type="application/ld+json">\n' + json.dumps(data, indent=2, ensure_ascii=False) + '\n</script>'
        s = re.sub(r'<script type="application/ld\+json">\s*(\{.*?\})\s*</script>', ld, s, flags=re.S)
        if s != before:
            open(p, 'w').write(s)
            changed += 1
            print('updated', os.path.relpath(p, ROOT))
print(changed, 'page(s) updated')
