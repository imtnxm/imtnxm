# Kitchen site template

One `client.json` in, one finished conversion-focused website out. Built for selling a
ready-made kitchen renovation site to Australian businesses for a flat price.
The structure never changes; only the client's name, photos and details do.

No dependencies. Needs Node 18+. Install ImageMagick or run `npm i sharp` for image optimisation.

## The 4-command workflow (zero AI tokens)

```bash
node new.js "Acme Kitchen Renovations" Brisbane QLD   # 1. scaffold clients/acme-kitchen-renovations/
# 2. drop 3 photos in clients/acme.../images/ (project-1.jpg, project-2.jpg, project-3.jpg)
#    and edit client.json (about 15 lines, see below)
node build.js acme-kitchen-renovations --preview      # 3. -> dist/acme...-preview/  (noindex + preview bar)
node build.js acme-kitchen-renovations                # 4. -> dist/acme.../  (after they pay)
```

Host `dist/<client>/` anywhere static: Netlify Drop (drag the folder), Cloudflare Pages, Vercel.
`node build.js` with no name builds every client.

## What you edit per client (`clients/<slug>/client.json`)

| Key | What it does |
| --- | --- |
| `name`, `city`, `state` | Required. `{city}` and `{name}` fill into all default copy |
| `theme` | `"slate-oak"`, `"navy-copper"`, `"forest-brass"`, `"charcoal-sage"`, `"espresso-clay"`, or `{"primary":"#hex","accent":"#hex"}`. Contrast is checked for you |
| `logo` | `{"image":"logo.png"}` or `{"text":"Acme","sub":"Kitchen Renovations"}` |
| `contact` | `phone` (digits), `phoneDisplay`, `email`. Empty = hidden |
| `licence`, `abn` | Shown in top bar, footer, FAQ. Empty = hidden |
| `claims` | `licensed` / `insured`. **Leave false until the client confirms.** Controls every "licensed / insured" line |
| `proof` | `rating`, `reviewCount`, `reviewsUrl`, `yearsTrading`, `kitchensCompleted`, `priceFrom`. Each appears only when filled |
| `reviews` | `[{ "quote", "name", "suburb", "project" }]`. Real reviews only. Section hides if empty |
| `formEndpoint` | Where quote requests go (Formspree or similar, a JSON POST). **Required before launch** |
| `images` | `hero`, `heroAlt`, and `projects: [{ file, alt, tags, style }]` (1 to 6 photos; exactly 3 gives the editorial layout) |
| `url` | Their domain. Enables canonical, sitemap, social tags |

Everything else (services, process, FAQ, headline, buttons) has safe, claim-free defaults in
`defaults.json`. Override any of it in `client.json` only when the client needs it; objects merge, arrays replace.

## Cheapest way to fill `client.json`

Paste the client's site text (or screenshots) into Claude with `docs/BRIEF-PROMPT.md`. It returns only the
JSON, so a client costs well under a few thousand tokens. Or fill it by hand for zero.

## Structure (never changes)

Top bar > header with one primary button > hero with suburb quick-start > trust strip > services >
projects > process > what to expect > reviews (if any) > FAQ > final CTA > footer, plus a sticky
mobile Call / Free consult bar. `quote.html` is a 6-step funnel with no main nav.
Why each piece is where it is: `docs/UX-LAWS.md`.

## Before every handover

The build prints warnings (missing form endpoint, unverified claims, missing alt text, low contrast).
Fix them all, then run `docs/QA-CHECKLIST.md`.

## Licence regulators (to confirm a client's licence number)

QLD: QBCC. NSW: NSW Fair Trading. VIC: Victorian Building Authority. SA: Consumer and Business Services.
WA: Building Commission. TAS: CBOS. ACT: Access Canberra. NT: Building Practitioners Board.
Check each regulator's public register yourself; rules differ by state and job size.

## Files

`build.js` build one/all clients. `new.js` scaffold a client. `defaults.json` all default copy.
`src/render.js` the page structure. `src/assets/` CSS and JS. `clients/` one folder per client.
`clients/example-kitchens` is a layout test with dummy details, never ship it.
