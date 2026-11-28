'use strict';
/* Renders index.html and quote.html from a merged client config. Pure functions, no dependencies. */

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const ICONS = {
  cabinet: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="6" width="30" height="28" rx="1.5"/><path d="M20 6v28M5 20h30"/><path d="M16 13v3M24 13v3M16 25v3M24 25v3"/></svg>',
  bench: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16h32v6H4z"/><path d="M7 22v12M33 22v12"/><path d="M10 16c4-3 6 2 10-1s6 1 10-1"/></svg>',
  design: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 32l6-1 18-18-5-5L7 26l-1 6z"/><path d="M22 10l5 5"/><path d="M5 36h30"/></svg>',
  kitchen: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h30v8H5z"/><path d="M5 16v18h30V16"/><circle cx="14" cy="25" r="3"/><circle cx="26" cy="25" r="3"/></svg>',
  pantry: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="4" width="26" height="32" rx="1.5"/><path d="M7 14h26M7 24h26"/><path d="M13 9h4M13 19h4M13 29h4"/></svg>'
};
const SHIELD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>';
const LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="1.5"/><path d="M8 10V7a4 4 0 018 0v3"/></svg>';
const PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
const CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>';
const MENU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';

function ctx(c) {
  const fill = (s) => String(s == null ? '' : s).replace(/\{city\}/g, c.city).replace(/\{state\}/g, c.state).replace(/\{name\}/g, c.name).replace(/\{region\}/g, c.region || c.city);
  const t = (s) => esc(fill(s));                                // escaped + filled
  const em = (s) => t(s).replace(/\*(.+?)\*/g, '<em>$1</em>');   // *emphasis* -> <em>
  const has = (v) => Array.isArray(v) ? v.length > 0 : !!(v && String(v).trim());
  const tel = c.contact.phone ? 'tel:' + String(c.contact.phone).replace(/[^\d+]/g, '') : '';
  return { fill, t, em, has, tel };
}

function logoHtml(c, x, href, label) {
  const inner = c.logo.image
    ? `<img class="logo__img" src="images/logo${c._logoExt}" alt="${esc(c.name)}" height="40">`
    : `<span class="logo__mark" aria-hidden="true"></span><span class="logo__text">${esc(c.logo.text || c.name)}${x.has(c.logo.sub) ? `<small>${esc(c.logo.sub)}</small>` : ''}</span>`;
  return `<a class="logo" href="${href}" aria-label="${esc(c.name)}, home">${inner}</a>`;
}

function fontsLink(c) {
  const f = c.fonts || { display: 'Archivo', body: 'Inter' };
  const fam = (n) => n === 'Archivo' ? 'Archivo:wdth,wght@100..125,400..800' : `${n.replace(/ /g, '+')}:wght@400;500;600;700;800`;
  return `https://fonts.googleapis.com/css2?family=${fam(f.display)}&family=IBM+Plex+Mono:wght@400;500&family=${fam(f.body)}&display=swap`;
}

function head(c, x, o, { title, description, canonical, robots }) {
  const url = c.url ? c.url.replace(/\/$/, '') : '';
  const first = o.imgs.hero || o.imgs.projects[0];
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${robots ? `<meta name="robots" content="${robots}">` : ''}
${canonical && url && !o.preview ? `<link rel="canonical" href="${url}${canonical}">` : ''}
<meta name="theme-color" content="${c._theme.primary}">
${!o.preview ? `<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">${url ? `<meta property="og:url" content="${url}/">` : ''}${first && url ? `<meta property="og:image" content="${url}/${first.s1600}">` : ''}<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 20'%3E%3Crect width='30' height='20' rx='2' fill='%23${c._theme.primary.slice(1)}'/%3E%3Crect y='14' width='30' height='6' fill='%23${c._theme.accent.slice(1)}'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${fontsLink(c)}">
<link rel="stylesheet" href="css/styles.css">
<style>${c._theme.css}</style>`;
}

const previewBar = (o) => o.preview ? `<div class="previewbar">Design preview. This is a draft, not the live website.</div>` : '';

function topbar(c, x) {
  const items = [];
  if (c.claims.licensed) items.push('Licensed professionals');
  if (c.claims.insured) items.push('Fully insured');
  items.push(`${esc(c.city)} based`);
  if (x.has(c.licence)) items.push(`Licence ${esc(c.licence)}`);
  if (c.offer.free) items.push('Free consultations');
  return `<div class="topbar"><div class="wrap"><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>${x.tel ? `<a data-track="call_click" href="${x.tel}">Call ${esc(c.contact.phoneDisplay || c.contact.phone)}</a>` : ''}</div></div>`;
}

function header(c, x, o) {
  const links = [['services', 'Services'], ['projects', 'Projects'], ['process', 'Process']];
  if (c.sections.includes('reviews') && x.has(c.reviews)) links.push(['reviews', 'Reviews']);
  if (c.sections.includes('faq')) links.push(['faq', 'FAQ']);
  const present = (id) => id === 'services' ? c.sections.includes('services') : id === 'projects' ? (c.sections.includes('projects') && o.imgs.projects.length) : id === 'process' ? c.sections.includes('process') : true;
  return `<header class="header" id="top"><div class="wrap">
${logoHtml(c, x, '#top')}
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav" aria-label="Open menu">${MENU}</button>
<nav class="nav" id="nav" aria-label="Main"><ul>${links.filter(l => present(l[0])).map(l => `<li><a href="#${l[0]}">${l[1]}</a></li>`).join('')}</ul>
<a class="btn btn--sm header__cta" href="quote.html" data-track="cta_click_header">${esc(c.offer.label)}</a></nav></div></header>`;
}

function hero(c, x, o) {
  const img = o.imgs.hero || o.imgs.projects[0];
  const h = c.hero, p = c.proof;
  const ratingText = x.has(p.rating) ? (x.has(p.reviewCount) ? `${esc(p.rating)} from ${esc(p.reviewCount)} Google reviews` : `${esc(p.rating)} on Google`) : '';
  const ratingHref = x.has(p.reviewsUrl) ? ` href="${esc(p.reviewsUrl)}" target="_blank" rel="noopener"` : (x.has(c.reviews) ? ' href="#reviews"' : '');
  const imgTag = img ? `<img src="${img.s1600}" srcset="${img.s800} 800w, ${img.s1600} 1600w" sizes="(max-width: 900px) 100vw, 560px" ${img.w ? `width="${img.w}" height="${img.h}"` : ''} alt="${esc(c.images.heroAlt)}" fetchpriority="high">` : '';
  return `<section class="hero" aria-labelledby="hero-h"><div class="wrap">
<div class="hero__copy">
${ratingText ? `<a class="rating"${ratingHref}><b aria-hidden="true">★★★★★</b><span>${ratingText}</span></a>` : ''}
<h1 id="hero-h" class="display">${x.em(h.headline)}</h1>
<p class="lede">${x.t(h.sub)}</p>
${x.has(p.priceFrom) ? `<p class="price-anchor">Full kitchen renovations from ${esc(p.priceFrom)}.</p>` : ''}
<form class="suburb-form" action="quote.html" method="get" data-track="hero_suburb_start"><input type="text" name="suburb" placeholder="${esc(h.placeholder)}" aria-label="Your suburb or postcode" autocomplete="postal-code"><button type="submit">${esc(h.button)}</button></form>
<div class="hero__ctas">${c.sections.includes('projects') && o.imgs.projects.length ? '<a class="btn btn--ghost btn--sm" href="#projects">See recent projects</a>' : ''}${c.offer.free ? '<span class="micro">Free consultation. No obligation.</span>' : ''}</div>
</div>
${img ? `<div class="hero__media"><div class="hero__img">${imgTag}</div>${h.tags.length ? `<div class="hero__tag" aria-hidden="true">${h.tags.map(g => `<span>${esc(g)}</span>`).join('')}</div>` : ''}</div>` : ''}
</div></section>`;
}

function proof(c, x) {
  const p = c.proof, it = [];
  if (c.claims.licensed) it.push([SHIELD, 'Licensed professionals', x.has(c.licence) ? esc(c.licence) : '']);
  if (c.claims.insured) it.push([LOCK, 'Fully insured', 'Your home is protected']);
  it.push([PIN, `${esc(c.city)} based`, 'Local team, local suppliers']);
  if (c.offer.free) it.push([CAL, 'Free consultations', 'Site visit and initial planning']);
  const stat = (v, l) => `<div class="proof__item proof__item--stat"><b>${v}</b><div>${l}</div></div>`;
  if (x.has(p.kitchensCompleted)) it.push(['', '', '', stat(esc(p.kitchensCompleted) + '+', 'kitchens completed')]);
  if (x.has(p.yearsTrading)) it.push(['', '', '', stat(esc(p.yearsTrading), 'years trading')]);
  if (x.has(p.rating)) it.push(['', '', '', stat(esc(p.rating) + '★', 'average Google rating')]);
  return `<section class="proof" aria-label="Why homeowners choose ${esc(c.name)}"><div class="wrap">${it.map(i => i[3] ? i[3] : `<div class="proof__item">${i[0]}<div>${i[1]}${i[2] ? `<small>${i[2]}</small>` : ''}</div></div>`).join('')}</div></section>`;
}

function head2(id, s, x, extra = '') {
  return `<div class="section__head"><span class="eyebrow">${x.t(s.eyebrow)}</span><h2 id="${id}-h" class="h2">${x.t(s.title)}</h2>${s.intro ? `<p class="lede">${x.t(s.intro)}</p>` : ''}${extra}</div>`;
}

const SECTIONS = {
  services(c, x) {
    const s = c.services;
    return `<section class="section" id="services" aria-labelledby="services-h"><div class="wrap">${head2('services', s, x)}<div class="services">${s.items.map(i => `<article class="service">${ICONS[i.icon] || ICONS.kitchen}<h3>${x.t(i.title)}</h3><p>${x.t(i.text)}</p><a href="quote.html?type=${esc(i.key)}" data-track="service_${esc(i.key)}">${x.t(i.cta)} <span aria-hidden="true">→</span></a></article>`).join('')}</div></div></section>`;
  },
  projects(c, x, o) {
    const P = o.imgs.projects, s = c.projects, n = P.length;
    if (!n) return '';
    const meta = c.images.projects;
    const tile = (img, i, cls) => `<figure class="tile ${cls}"><img src="${img.s800}" srcset="${img.s800} 800w, ${img.s1600} 1600w" sizes="(max-width: 820px) 100vw, 700px" ${img.w ? `width="${img.w}" height="${img.h}"` : ''} loading="lazy" alt="${esc(meta[i].alt)}"><figcaption>${(meta[i].tags || []).length ? `<span class="eyebrow">${meta[i].tags.map(esc).join(' · ')}</span>` : ''}<a href="quote.html?style=${esc(slug(meta[i].style || meta[i].tags && meta[i].tags[0] || 'project-' + (i + 1)))}" data-track="project_${i + 1}">${x.t(s.cta)}</a></figcaption></figure>`;
    const grid = n === 3
      ? `<div class="gallery">${tile(P[0], 0, 'tile--wide')}${tile(P[1], 1, 'tile--tall')}${tile(P[2], 2, 'tile--wide')}</div>`
      : `<div class="gallery gallery--even">${P.map((im, i) => tile(im, i, 'tile--wide')).join('')}</div>`;
    return `<section class="section projects" id="projects" aria-labelledby="projects-h"><div class="wrap">${head2('projects', s, x)}${grid}<div class="projects__cta"><p class="micro" style="font-size:.95rem;max-width:46ch">${c.offer.free ? x.t(s.footnote) : ''}</p><a class="btn" href="quote.html" data-track="cta_click_projects">${esc(c.offer.label)}</a></div></div></section>`;
  },
  process(c, x) {
    const s = c.process;
    return `<section class="section process" id="process" aria-labelledby="process-h"><div class="wrap">${head2('process', s, x)}<div class="steps">${s.steps.map(st => `<div class="step"><h3>${x.t(st.title)}</h3><p>${x.t(st.text)}</p></div>`).join('')}</div></div></section>`;
  },
  expect(c, x) {
    const s = c.expect, items = [];
    if (c.claims.licensed || c.claims.insured) {
      const title = c.claims.licensed && c.claims.insured ? 'A licensed, insured team' : c.claims.licensed ? 'A licensed team' : 'An insured team';
      items.push({ title, text: 'Qualified professionals working in your home' + (c.claims.insured ? ', with the insurance to protect it.' : '.') });
    }
    s.items.forEach(i => items.push(i));
    return `<section class="section" aria-labelledby="expect-h"><div class="wrap"><div class="section__head"><span class="eyebrow">${x.t(s.eyebrow)}</span><h2 id="expect-h" class="h2">${x.t(s.title)}</h2></div><div class="expect">${items.map(i => `<div class="expect__item"><h3>${x.t(i.title)}</h3><p>${x.t(i.text)}</p></div>`).join('')}</div></div></section>`;
  },
  reviews(c, x) {
    if (!x.has(c.reviews)) return '';
    const s = c.reviewsSection, link = x.has(c.proof.reviewsUrl) ? `<a href="${esc(c.proof.reviewsUrl)}" target="_blank" rel="noopener">Read all our Google reviews →</a>` : '';
    return `<section class="section reviews" id="reviews" aria-labelledby="reviews-h"><div class="wrap">${head2('reviews', s, x, link)}<div class="review-grid">${c.reviews.map(r => `<figure class="review"><blockquote>“${esc(r.quote)}”</blockquote><figcaption><b>${esc(r.name)}${r.suburb ? ', ' + esc(r.suburb) : ''}</b>${esc(r.project || '')}</figcaption></figure>`).join('')}</div></div></section>`;
  },
  faq(c, x) {
    const s = c.faq, items = faqItems(c);
    return `<section class="section" id="faq" aria-labelledby="faq-h"><div class="wrap faq"><div class="section__head" style="margin-bottom:0"><span class="eyebrow">${x.t(s.eyebrow)}</span><h2 id="faq-h" class="h2">${x.t(s.title)}</h2><p class="lede">${x.t(s.intro)}</p><a class="btn btn--ghost btn--sm" style="width:fit-content" href="quote.html" data-track="cta_click_faq">${esc(s.button)}</a></div><div class="faq__list">${items.map(i => `<details><summary>${x.t(i.q)}</summary><div><p>${x.t(i.a)}</p></div></details>`).join('')}</div></div></section>`;
  },
  final(c, x) {
    const s = c.final;
    return `<section class="section final" aria-labelledby="final-h"><div class="wrap"><div style="display:grid;gap:1rem"><span class="eyebrow">${x.t(s.eyebrow)}</span><h2 id="final-h" class="h2">${x.t(s.title)}</h2><p class="lede">${x.t(s.intro)}</p>${x.tel ? `<a data-track="call_click" class="btn btn--light btn--sm" style="width:fit-content" href="${x.tel}">Or call ${esc(c.contact.phoneDisplay || c.contact.phone)}</a>` : ''}</div><div class="final__panel"><h3>${x.t(s.panel)}</h3><div class="chips">${c.funnel.types.map(tp => `<a class="chip" href="quote.html?type=${esc(tp.key)}" data-track="final_${esc(tp.key)}">${esc(tp.label)}</a>`).join('')}</div><p class="micro">${esc(s.note)}${c.offer.free ? ' Free consultation, no obligation.' : ''}</p></div></div></section>`;
  }
};

function faqItems(c) {
  const items = c.faq.items.filter(i => !(i.needs === 'free' && !c.offer.free));
  if (c.claims.licensed || c.claims.insured) {
    const what = c.claims.licensed && c.claims.insured ? 'licensed and insured' : c.claims.licensed ? 'licensed' : 'insured';
    const lic = c.licence ? ` Our licence number is ${c.licence}.` : '';
    const idx = Math.min(2, items.length);
    items.splice(idx, 0, { q: `Are you ${what}?`, a: `Yes. ${c.name} is ${what}.${lic}` });
  }
  return items;
}

function footer(c, x) {
  const contact = [];
  if (x.tel) contact.push(`<li><a data-track="call_click" href="${x.tel}">${esc(c.contact.phoneDisplay || c.contact.phone)}</a></li>`);
  if (x.has(c.contact.email)) contact.push(`<li><a href="mailto:${esc(c.contact.email)}">${esc(c.contact.email)}</a></li>`);
  contact.push(`<li>${esc(c.city)}, ${esc(c.state)}</li><li><a href="quote.html">Request a free consultation</a></li>`);
  const comp = [];
  if (x.has(c.licence)) comp.push(`<li>Licence: ${esc(c.licence)}</li>`);
  if (x.has(c.abn)) comp.push(`<li>ABN: ${esc(c.abn)}</li>`);
  if (c.claims.insured) comp.push('<li>Fully insured</li>');
  return `<footer class="footer"><div class="wrap footer__grid"><div>${logoHtml(c, x, '#top')}<p style="margin-top:1rem;max-width:30ch">${esc(c.city)}'s kitchen renovation specialists.${c.claims.licensed && c.claims.insured ? ' Licensed and fully insured.' : ''}</p></div>
<div><h4>Explore</h4><ul><li><a href="#services">Services</a></li>${c.sections.includes('projects') ? '<li><a href="#projects">Recent projects</a></li>' : ''}<li><a href="#process">Our process</a></li><li><a href="#faq">FAQ</a></li><li><a href="quote.html">Get a free quote</a></li></ul></div>
<div><h4>Contact</h4><ul>${contact.join('')}</ul></div>
${comp.length ? `<div><h4>Licensed &amp; insured</h4><ul>${comp.join('')}</ul></div>` : ''}</div>
<div class="wrap footer__base">&copy; ${new Date().getFullYear()} ${esc(c.name)}. All rights reserved.</div></footer>`;
}

function mbar(c, x) {
  return `<div class="mbar" role="region" aria-label="Quick actions">${x.tel ? `<a data-track="call_click_mobile" class="btn btn--ghost" href="${x.tel}">Call</a>` : ''}<a class="btn" href="quote.html" data-track="cta_click_mobilebar">${c.offer.free ? 'Free consult' : 'Get a quote'}</a></div>`;
}

function jsonLd(c, x, o) {
  if (o.preview) return '';
  const url = c.url ? c.url.replace(/\/$/, '') + '/' : undefined;
  const biz = { '@context': 'https://schema.org', '@type': 'HomeAndConstructionBusiness', name: c.name, description: `Kitchen renovation specialists in ${c.city}.`, areaServed: { '@type': 'City', name: c.city }, address: { '@type': 'PostalAddress', addressLocality: c.city, addressRegion: c.state, addressCountry: 'AU' } };
  if (url) biz.url = url;
  if (x.has(c.contact.phoneDisplay || c.contact.phone)) biz.telephone = c.contact.phoneDisplay || c.contact.phone;
  if (x.has(c.contact.email)) biz.email = c.contact.email;
  if (x.has(c.proof.rating) && x.has(c.proof.reviewCount)) biz.aggregateRating = { '@type': 'AggregateRating', ratingValue: c.proof.rating, reviewCount: c.proof.reviewCount };
  const faq = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqItems(c).map(i => ({ '@type': 'Question', name: x.fill(i.q), acceptedAnswer: { '@type': 'Answer', text: x.fill(i.a) } })) };
  const safe = (j) => JSON.stringify(j).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${safe(biz)}</script><script type="application/ld+json">${safe(faq)}</script>`;
}

function renderIndex(c, o) {
  const x = ctx(c);
  const body = [topbar(c, x), header(c, x, o), '<main id="main">', hero(c, x, o), proof(c, x)];
  for (const id of c.sections) if (SECTIONS[id]) body.push(SECTIONS[id](c, x, o));
  body.push('</main>', footer(c, x), mbar(c, x));
  return `<!doctype html>
<html lang="en-AU"><head>
${head(c, x, o, { title: x.fill(c.seo.title), description: x.fill(c.seo.description), canonical: '/', robots: o.preview ? 'noindex, nofollow' : '' })}
${jsonLd(c, x, o)}
</head>
<body class="has-mbar">
<a class="skip" href="#main">Skip to content</a>
${previewBar(o)}
${body.join('\n')}
<script src="js/config.js"></script>
<script src="js/main.js" defer></script>
</body></html>
`;
}

function renderQuote(c, o) {
  const x = ctx(c);
  return `<!doctype html>
<html lang="en-AU"><head>
${head(c, x, o, { title: `Get a Free Kitchen Quote | ${c.name}`, description: `Tell us about your ${c.city} kitchen in six quick questions and book a free site visit with ${c.name}.`, canonical: '', robots: 'noindex, follow' })}
</head>
<body>
<a class="skip" href="#quote">Skip to the form</a>
${previewBar(o)}
<header class="q-header"><div class="wrap">${logoHtml(c, x, 'index.html')}<div style="display:flex;gap:1.2rem;align-items:center;flex-wrap:wrap;justify-content:flex-end">${x.tel ? `<a data-track="call_click" class="btn btn--ghost btn--sm" href="${x.tel}">Call ${esc(c.contact.phoneDisplay || c.contact.phone)}</a>` : ''}<a class="back" href="index.html">← Back to site</a></div></div></header>
<main class="q-main wrap" id="quote"><div class="q-shell">
<div class="progress" id="progress" aria-hidden="true"><div class="progress__bar"><i id="progressFill"></i></div><div class="progress__row"><span class="eyebrow" id="progressLabel">Step 1 of 6</span><span class="eyebrow">About a minute</span></div></div>
<div class="q-card" id="stepRoot" aria-live="polite"><noscript><p>This form needs JavaScript. Please enable it${x.tel ? ' or call us on ' + esc(c.contact.phoneDisplay || c.contact.phone) : ''}.</p></noscript></div>
<div class="q-trust">${c.claims.licensed ? '<span>Licensed professionals</span>' : ''}${c.claims.insured ? '<span>Fully insured</span>' : ''}${c.offer.free ? '<span>Free consultation</span>' : ''}${x.has(c.licence) ? `<span>Licence ${esc(c.licence)}</span>` : ''}</div>
</div></main>
<script src="js/config.js"></script>
<script src="js/main.js" defer></script>
<script src="js/funnel.js" defer></script>
</body></html>
`;
}

module.exports = { renderIndex, renderQuote, faqItems, slug };
