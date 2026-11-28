# Playbook: selling the $500 site

## The offer
"I already built your new website. If you like it, it is yours for $500. One payment, no monthly fees."
The pre-built design is your edge: the client judges a finished thing, not a portfolio.

**Define "the whole website" in writing before you send it:**
- Included: the site on their domain, quote form wired to their inbox, mobile and desktop, basic SEO tags, one round of text/photo changes within 14 days.
- Not included: ongoing edits, ads, Google Business Profile work, new pages, copywriting from scratch. Offer these as separate, priced extras. Keep "no monthly" true for the $500.
- Hosting: free static hosting (Netlify, Cloudflare Pages, Vercel) has no monthly cost. Say who owns the hosting account (best: the client, so nothing is ever held hostage).

## Picking leads (about 10 minutes each)
Search Google Maps "kitchen renovation [suburb]" and keep a business only if:
1. 4.5+ stars and 20+ reviews (they can afford it, and the reviews are a selling point you can show off).
2. Recent reviews (they are active, with work coming in).
3. A weak site: slow, no reviews, no phone button, tiny photos, a generic contact form.
4. A real owner you can reach (see OUTREACH.md for channels when there is no email).

Track each lead in a sheet: name, suburb, state, rating, reviews, site problems, channel, date, status.

## Per-client workflow
1. `node new.js` (1 minute). Add 3 of their best photos, taken from their own site, Facebook or Google profile.
2. Fill `client.json` (5 to 10 minutes, or paste into Claude with BRIEF-PROMPT.md).
3. `node build.js <client> --preview`, host the preview privately (noindex is automatic), record a 60 to 90 second screen recording.
4. Outreach (OUTREACH.md). Follow up 2 to 3 times over about 10 days.
5. On a yes: confirm every claim, collect payment first, then `node build.js <client>`, connect their form, point their domain, hand over the account logins.

## Money and volume (assumptions, not promises)
Cold outreach reply rates published by vendors range roughly 3 to 6%, and far fewer replies become sales. Treat that as a planning guess and replace it with your own numbers after your first 50 contacts. If 100 contacts give about 4 replies and 1 sale, that is $500 per 100 contacts. Your edge is that each preview costs minutes, not hours. Track it:
contacts, replies, positive replies, sales. Improve the weakest number first.

## Protect yourself
- **Photos and brand:** you are using their name and images in a private preview. Keep previews noindex and unlisted, and do not deploy to their domain or share publicly until they have agreed and paid.
- **Claims:** keep `claims.licensed` and `claims.insured` false until the client confirms and gives their licence number. Never invent reviews, ratings, prices or years in business. Misleading claims on a business website can be the business's legal problem, and yours.
- **Results:** do not promise more leads or rankings. Promise what you deliver: a fast, clear, mobile-ready site with a working quote form.
- **Payment:** take the $500 before handing over the production build and logins. A simple one-page agreement covering scope, IP transfer on payment and the 14-day change window is enough.
- **Law:** commercial emails and SMS to Australian businesses need your name, accurate contact details and a working opt-out. Check ACMA's guidance, and for cold phone calls check the Do Not Call Register rules before you ring. This is general information, not legal advice.

## Upsell ladder (only after the sale)
Google Business Profile tidy-up, review-request SMS flow, extra pages (a page per service or suburb), logo refresh, a monthly care plan. Offer them as options, never required.

## Quality bar
Every site passes QA-CHECKLIST.md before the client sees a production build. One broken form costs far more than the $500.
