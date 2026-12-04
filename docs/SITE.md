# donafuego.co.za — plan, page map and what is still needed

Last updated 21 October 2026. This is the working document for the consumer site.
`CLAUDE.md` has the rules; this file has the state.

## Why

fuegotequila.co.za is a Shopify Dawn store built for the bottles. The June 2026 UX audit
found no age gate, no policy pages, thin product pages, no hero CTA and a "Reposade"
typo. The cans launched nationally in Checkers in August 2026. Checkers is the only retailer
for them (bars and restaurants can stock them too),
so the job of the site is not to sell cans. It is to make someone want to be at that
braai with that can in their hand, and tell them where to get it.

Reference for structure and pacing: drink818.com (full-bleed hero with one action, product
row, story band, serves, Instagram, footer with the legal). We take the structure, not the
look. Theirs is a celebrity-polish site. Ours has to pass the brand's three tests: could
this be any other drink, would Sunny screenshot it, does it look like a friend made it.

## Decisions (Johannes, 14 Oct 2026)

- Brand site, no cart. Cans: every can page, the range, the cooler box and `/find-us`
  link straight to that can's Checkers Sixty60 product page (4-pack, single, 24-pack).
  Bottles: link out to the existing Shopify product pages. Superseded 4 Dec 2026: every
  can and bottle has a Buy from us option beside the Sixty60 options, into a cart drawer
  on this site with checkout on Shopify (`docs/SHOP.md`).
- New domain donafuego.co.za. fuegotequila.co.za keeps running Shopify until redirected;
  plan is to keep the shop on shop.fuegotequila.co.za.
- Stack: static HTML/CSS/JS on Vercel, same conventions as the other two repositories.

## The idea: a sitcom about one Saturday

Johannes asked for a friends page, not a brand page: the How I Met Your Mother intro,
less brand, more real, a bit retro, built only from the shoot. So the home page is
Season 1, Episode 1, "The Braai":

1. **Cold open.** Disposable prints drop onto a pile, fast, then the title card slams on.
   Silent. Plays once per browser session; Skip and "watch the intro again" are there.
   Twelve prints, so the title lands in about four seconds. Its buttons: "Be in Episode 2"
   and Order on Sixty60.
2. **What was in the cooler box.** Straight after the title card: the four cans as
   packshots with their Sixty60 links.
3. **What's in the can.** Three squares: the tequila (Jalisco, Mexico), the juice (lemon
   and lime, grapefruit in the Paloma), made in Cape Town. Danielle's biggest selling
   point, so it gets its own beat. Then the "Available nationwide" band with the Checkers
   LiquorShop and Sixty60 logos.
4. **Starring.** Nine cast cards, one per person, each a print, a first name and one line. Then
   "Created by" Danielle, which replaces the old story page.
5. **Episode 2 stars you.** The fan wall, straight after the cast: the part that tells a
   new visitor they could be in the next one.
6. **Three scenes.** Arrivals (7 prints), The fire and the pool (8), Sundown (8). Prints
   scattered like they came back from the chemist, each with its camera credit. The best
   of the roll, not all of it, so the page is about the people and the cans more than one
   afternoon.
7. **End credits.** The footer rolls like credits.

Retro comes from treatment, not new colours: white-bordered prints, orange film date
stamps, film grain, one warm house grade on every photo (`--grade` in `site.css`; tune it
there to sit with the Instagram grid), Bevan title cards with a chilli offset shadow on
cream lettering. Green headings carry no red.

## The fan wall: how Danielle runs it

1. Someone tags @drink_fuego_tequila or uses #DonaFuego.
2. If it's a good one, DM them: ask if Doña Fuego can put it on the website, credited.
3. Before saving, check it against `07-compliance.md`: everyone clearly over 18 and
   reading 25+ if there's a can, nobody looks drunk, no cars or driving, no other alcohol
   brands, no phone in their hand if it can be avoided.
4. Save the photo into the **Doña Fuego Fan Wall** folder on Drive (shared with
   danielle@ and sales@ as editors). Put their @handle in the file's description
   (right-click, File information, Description), or name the file `@handle.jpg`.
5. It shows on the site within ten minutes, newest first. To take one down, delete it from
   the folder. It drops off the wall within ten minutes.

How it is wired: the folder lives in johannes@getluckygolfclub.com's Drive. The Google
Cloud project `donafuego-site` holds a service account, `fan-wall@donafuego-site.iam.gserviceaccount.com`,
with no roles and Viewer access on the folder. Its email, its key and the folder ID sit on
the Vercel project as `GOOGLE_SA_EMAIL`, `GOOGLE_SA_PRIVATE_KEY` and `FAN_FOLDER_ID`. The
key may be pasted in any shape (PEM, quoted, bare base64, or the whole JSON file);
`api/_lib/google.js` sorts it out. If the wall goes blank, `/api/fans` returning
`"error":true` points at the function log, which carries Google's reason. To rotate the
key, make a new one on the service account, replace the Vercel value and redeploy.

## Cast consent

Every card is named. For a new card, find out who it is and ask them; once they say yes,
put the first name in `site/index.html`: find `data-cast="<id>"`, type the name inside
the tag and delete `hidden`, and add them to the Starring line in
`site/_partials/footer.html`.

| Card | Frame | Name | Said yes |
|---|---|---|---|
| flag-face | 39_334293_000031 | Phumlani | yes, via Johannes, 16 Oct 2026 |
| beaming-flag | 17_334293_000042 | Yanga | yes, via Johannes, 16 Oct 2026 |
| kodak-cheers | 57_314295_000038 | Angelique | yes, via Johannes, 16 Oct 2026 |
| bunting-laugh | 13_CHAR_028 | Mariette | yes, via Johannes, 16 Oct 2026 |
| mustard-polo | 53_334292_000040 | Nigel | yes, via Johannes, 16 Oct 2026 |
| face-can | 22_CHAR_056 | Bernard | yes, via Johannes, 16 Oct 2026 |
| couple-cheers (two people) | 30_CHAR_109 | Rool (Mariette has her own card) | yes, via Johannes, 16 Oct 2026 |
| fan-eyes | 19_314295_000027 | Anda | yes, via Johannes, 16 Oct 2026 |
| laugh-glass | 44_CHAR_042 | Shaun (Danielle is in the background; not named) | yes, via Johannes, 16 Oct 2026 |

Camera credits name Bernard, Anda, Shaun and Liezl as photographers, as the Brand Kit asks.
Confirm they're happy with that too.

## Liezl's set

Liezl shot the afternoon on a Fuji X100VI: 172 frames in the Google Photos album
"Dona Fuego - Liezl X100VI" (89 of them are also in Drive). Twenty are on the site, graded
toward the film rolls by `tools/build-images.py` so the scenes read as one afternoon.
Her set has hard compliance breaches that must never be used: a red car with its number
plate and a guest in the driver's seat (L068 to L074, L171, L172), a motorbike delivery and
cars (L089 to L091, L141), and a round that reads as shots (L063 to L066). The full list
is in `tools/shoot-manifest.json`.

## Page map

| URL | File | Status |
|---|---|---|
| `/` | `site/index.html` | the episode: cold open, cooler box, what's in the can, cast, fan wall, three scenes |
| `/cans` | `site/cans.html` | drafted |
| `/cans/margarita` `/cans/spicy-margarita` `/cans/paloma` `/cans/non-alc-margarita` | `site/cans/*.html` | drafted; Non-Alc specs TBC |
| `/find-us` | `site/find-us.html` | drafted; Sixty60 buy blocks live, store list to come |
| `/story` | redirect to `/#created-by` | done |
| `/serves` | `site/serves.html` | drafted |
| `/tequila` | `site/tequila.html` | drafted; bottle specs TBC, R469 each |
| `/contact` | `site/contact.html` | drafted; every card and the form go to sales@dona.co.za |
| `/legal/terms` `/legal/privacy` | `site/legal/*.html` | drafted for attorney review |
| `/404` | `site/404.html` | done |
| `/shop` | redirect in `vercel.json` to the Shopify collection | done |
| `/api/subscribe` | `api/subscribe.js` | live through Resend: sign-ups go to the "Doña Fuego" segment, contact messages send from the verified donafuego.co.za domain |
| `/api/fans`, `/api/fan-image` | `api/fans.js`, `api/fan-image.js` | live from the Doña Fuego Fan Wall folder on Drive |

## Sixty60 links

`tools/shop.json` holds every Checkers link and price: the brand search, and one product
URL per pack per can, all tagged `utm_source=donafuego&utm_medium=referral&utm_campaign=brand-site`.
Pages carry `<!-- shop:full:SLUG -->` and `<!-- shop:mini:SLUG -->` markers and any
`<a data-shop="search">`. To change a link or a price, edit the JSON, then:

    python3 tools/apply-shop.py && node tools/sync-partials.js

It also writes the `offers` into each can page's Product schema. A can with no packs
(the Non-Alc) shows "Not on Sixty60 yet". The Margarita listing on Checkers showed out of
stock when the links went in (15 Oct 2026).

## Packshots

The three can renders from Labels/Renders (shared Drive folder, also in
`getluckyjo/donafuego` under `Dona Distillery /09 Fuego X Johannes/Labels/Renders`) are
cut out of their white ground by `tools/build-products.py` into
`site/assets/products/`. They are the product shots on the cooler box, the range and the
can pages. Everything else is the shoot. The Non-Alc render is the new design (lime
band, cream can), supplied 15 Oct 2026; its source is `renders/non-alc-margarita.jpg` in
this repo. It differs from the navy-banded can photographed at the braai.

The 750ml bottle shots on `/tequila` (Blanco, Jalapeño, Reposado) come from the Fuego
Tequila shop's product pages, kept in `renders/` as the shop names them (`blanco.webp`,
`jalapeno-1.webp`, `reposado-1.webp`, transparent, 2000px). `python3
tools/build-products.py --bottles` trims them into `site/assets/products/`.

## Brand, in one paragraph

Real tequila and real juice in a can, built for the cooler box. Four cans, 250ml, 7%:
Margarita (forest), Spicy Margarita (chilli), Paloma (coral), Non-Alc Margarita (leaf).
The occasion is share of cooler box: the braai, the beach, Saturday afternoon. Not the
nightclub. The drinker already drinks tequila and is suspicious of anything that looks
like an advert. Look: vintage cantina, cream, forest, coral, chilli, sun-bleached, hand
drawn. Photography: disposable and point-and-shoot, shot by the guests. Voice: confident,
warm, direct, South African English, facts over adjectives, no exclamation marks.

## Needed to finish, in priority order

Each has a placeholder in the build, so nothing blocks review of the draft.

1. **Logo.** Only a red PNG exists (Shopify). Need the vector wordmark or the can-label
   lettering as SVG. The site uses a typed Bevan wordmark until then.
2. **Non-Alc label wording.** The new-design render says "Tequila" under the logo and
   "Spirit cooler" on a 0% can. Check both with Danielle before it prints: ARA rules want
   non-alcoholic variants kept clearly apart from alcohol. The site's spec list says
   "Fresh juice cocktail, non-alcoholic" and leaves both words out. The render is low
   resolution (1024 × 1536) with a garbled glyph after "made"; ask the designer for the
   full-size file.
3. **Cast names and consent.** See the table above.
4. **Held-back frames.** Eight frames are out pending an age or background check; the list
   is in `tools/shoot-manifest.json`. Clear them with Danielle to use them.
5. **Facts to confirm with Danielle.** Store count for public use; Sixty60 prices in `tools/shop.json`;
   can size (Brand Kit 250ml, Shopify listing says 300ml); Non-Alc
   ABV and on-pack class; launch wording. Every one is marked `tbc` in the pages.
6. **Bottle specs.** ABV, size and tasting notes for Blanco, Jalapeño and Reposado (all
   three are R469). Fix the "reposade" product URL in Shopify and add a redirect.
7. **Contact details.** Email is sales@dona.co.za on every contact card and behind the
   form. The terms page (and the Shopify policies, `docs/SHOPIFY-POLICIES.md`) give the
   street address from Shopify's store settings, 5 Jig Road, Montague Gardens, Cape Town
   7441, marked `tbc` until Danielle confirms it can be public. Also to confirm: the
   company name (the site says Doña Distillery (Pty) Ltd, Shopify says "D distillery PTY
   Ltd"), the registration number, and a phone number, if one should be public.
8. **Social.** Keep @drink_fuego_tequila or move to a Doña Fuego handle. TikTok yes or no.
9. **Company and legal.** Registered entity and number for the footer; attorney review of
   `legal/terms` and `legal/privacy`; information officer's name; confirm the ARA
   responsible-drinking wording.
10. **Shop and redirects.** Shopify moves into this site (cart here, checkout on
    checkout.donafuego.co.za) and fuegotequila.co.za becomes a redirect. `docs/SHOP.md` has the plan, the redirect map and the asks. The
    site itself serves from the `donafuegosite` Vercel project on donafuego.co.za.
11. **Checkers and Sixty60 marks.** The LiquorShop and Sixty60 logos are on the
    "Available nationwide" band (`site/_partials/retail.html`: home and `/cans`). Confirm
    with the Checkers buyer that brand use is fine under the trading terms. Check the links
    in `tools/shop.json` against the ones Danielle emailed, and add the Non-Alc once
    Checkers lists it.
12. **Search Console and Web Analytics.** The build carries Google Analytics 4 (no-cookie
    mode) with its Measurement ID set, Vercel Web Analytics, the click events and the
    sitemap. Still to do in the dashboards: verify the domain in Search Console with a TXT
    record at GoDaddy and submit the sitemap, switch Web Analytics on in the Vercel project.
    `docs/ANALYTICS.md` has every step.
13. **Final copy.** Drafts are in brand voice. Clarissa or Danielle sign off before launch.

## Later, once the above is in

- Curated list of top Checkers stores on `/find-us`.
- A "pouring this weekend" slot on the home page for events and tastings.
- Welcome email, then a replenishment nudge, through Resend.
- Giveaway mechanic and its terms page (18+, CPA-compliant), per the Brand Kit.
- Afrikaans copy where it fits better than English.
