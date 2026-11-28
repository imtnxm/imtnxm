# Slate Kitchen Renovations website

A fast, dependency-free static site built around one goal: turn visitors into booked
free design consultations. No build step.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Homepage: hero, proof, services, projects, process, FAQ, final CTA |
| `quote.html` | Six-step quote funnel (no main nav, one question per screen) |
| `js/config.js` | **The only file you need to edit.** Business details and form endpoint |
| `js/main.js` | Config injection, header, menu, click tracking |
| `js/funnel.js` | Quote funnel, validation, submission |
| `css/styles.css` | All styles |
| `images/` | Optimised WebP project photos (800px and 1600px) |

## Before launch (required)

1. **Connect the quote form.** Set `formEndpoint` in `js/config.js` to a Formspree URL
   (or any endpoint that accepts a JSON POST) that emails the leads to the owner.
   Until it is set, the form tells visitors it is not connected rather than pretending
   the enquiry was sent.
2. **Add real business details** to `js/config.js`: phone, email, licence number, ABN.
   Anything left empty is hidden. Nothing unverified is ever shown.
3. **Replace the project photos** if the three in `images/` are not Slate's own work.
   Real photos of real jobs convert far better than stock.

## Add proof as it becomes available

Fill these in `js/config.js` and the matching sections appear automatically:
`rating` + `reviewCount` + `reviewsUrl`, `kitchensCompleted`, `yearsTrading`,
`priceFrom`, and `reviews` (real client reviews). Add `bookingUrl` (Calendly or similar)
to offer self-booking after the form, and `gtmId` for Google Tag Manager.

## Tracking

Events are pushed to `window.dataLayer`: `funnel_start`, `funnel_step_2` to
`funnel_step_5`, `lead_submit`, `call_click`, `booking_click`, plus `cta_click_*` for
each button. Mark `lead_submit` and `call_click` as conversions in GA4 and Google Ads.

## Preview locally

```
cd site && python3 -m http.server 8000
```

Then open http://localhost:8000. Deploy by uploading the `site/` folder to any static
host (Vercel, Netlify, Cloudflare Pages).
