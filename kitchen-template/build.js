#!/usr/bin/env node
'use strict';
/*
 * Build a finished static website for one client (or all of them).
 *   node build.js <client>            production build  -> dist/<client>/
 *   node build.js <client> --preview  preview build     -> dist/<client>-preview/  (noindex + "design preview" bar)
 *   node build.js                     builds every folder in clients/ (production)
 * No npm install needed. Add `sharp` (npm i sharp) or ImageMagick for image optimisation.
 */
const fs = require('fs'), path = require('path');
const { renderIndex, renderQuote } = require('./src/render');
const theme = require('./src/theme');
const { optimise } = require('./src/images');

const ROOT = __dirname;
const args = process.argv.slice(2);
const preview = args.includes('--preview');
const names = args.filter(a => !a.startsWith('--'));
const STATES = ['QLD', 'NSW', 'VIC', 'SA', 'WA', 'TAS', 'ACT', 'NT'];

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const merge = (a, b) => { const o = { ...a }; for (const k in b) o[k] = isObj(a[k]) && isObj(b[k]) ? merge(a[k], b[k]) : b[k]; return o; };
const copyDir = (from, to) => { fs.mkdirSync(to, { recursive: true }); for (const f of fs.readdirSync(from)) { const s = path.join(from, f), d = path.join(to, f); fs.statSync(s).isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d); } };

async function build(slug) {
  const dir = path.join(ROOT, 'clients', slug);
  const file = path.join(dir, 'client.json');
  if (!fs.existsSync(file)) throw new Error(`clients/${slug}/client.json not found`);
  const defaults = JSON.parse(fs.readFileSync(path.join(ROOT, 'defaults.json'), 'utf8'));
  let client; try { client = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { throw new Error(`client.json is not valid JSON: ${e.message}`); }
  const c = merge(defaults, client);
  const warn = [], fail = [];

  for (const k of ['name', 'city', 'state']) if (!c[k]) fail.push(`"${k}" is required`);
  if (c.state && !STATES.includes(c.state)) fail.push(`"state" must be one of ${STATES.join(', ')}`);
  if (fail.length) throw new Error(fail.join('; '));

  // theme
  const th = theme.resolve(c.theme); c._theme = th; th.warnings.forEach(w => warn.push(w));

  // images
  const out = path.join(ROOT, 'dist', slug + (preview ? '-preview' : ''));
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(path.join(out, 'images'), { recursive: true });
  const imgDir = path.join(dir, 'images');
  const cache = new Map();
  const prep = async (name, base) => {
    if (cache.has(name)) return cache.get(name);
    const f = path.join(imgDir, name);
    if (!fs.existsSync(f)) { warn.push(`image not found: clients/${slug}/images/${name}`); return null; }
    const r = await optimise(f, path.join(out, 'images'), base, (m) => warn.push(m));
    cache.set(name, r); return r;
  };
  const imgs = { hero: null, projects: [] };
  if (c.images.hero) imgs.hero = await prep(c.images.hero, 'hero');
  const metas = [];
  for (let i = 0; i < c.images.projects.length; i++) {
    const m = c.images.projects[i]; const meta = typeof m === 'string' ? { file: m } : m;
    const im = await prep(meta.file, `project-${i + 1}`);
    if (im) { imgs.projects.push(im); metas.push({ alt: meta.alt || `Completed kitchen renovation ${i + 1}`, tags: meta.tags || [], style: meta.style }); if (!meta.alt || /^describe the photo/i.test(meta.alt)) warn.push(`project ${i + 1} has no "alt" text (describe the photo for accessibility and SEO)`); }
  }
  c.images.projects = metas;
  if (!imgs.hero && !imgs.projects.length) warn.push('no images supplied: add "images.hero" and/or "images.projects" for a credible site');
  if (c.logo.image) {
    const lf = path.join(imgDir, c.logo.image);
    if (fs.existsSync(lf)) { c._logoExt = path.extname(lf); fs.copyFileSync(lf, path.join(out, 'images', 'logo' + c._logoExt)); } else { warn.push(`logo not found: ${c.logo.image}; using text logo`); c.logo.image = ''; }
  }

  // claims that must be verified
  if (c.claims.licensed && !c.licence) warn.push('claims.licensed is true but "licence" is empty (state your licence number if you claim to be licensed)');
  if (!c.formEndpoint && !preview) warn.push('"formEndpoint" is empty: the quote form will NOT deliver enquiries');
  if (!c.contact.phone && !c.contact.email) warn.push('no phone or email set');
  if (!c.url && !preview) warn.push('"url" is empty: canonical, sitemap and social tags are skipped');

  // write site
  copyDir(path.join(ROOT, 'src', 'assets', 'css'), path.join(out, 'css'));
  copyDir(path.join(ROOT, 'src', 'assets', 'js'), path.join(out, 'js'));
  const siteCfg = { businessName: c.name, phone: c.contact.phone, phoneDisplay: c.contact.phoneDisplay, email: c.contact.email, formEndpoint: c.formEndpoint, bookingUrl: c.bookingUrl, gtmId: c.gtmId, funnel: c.funnel };
  fs.writeFileSync(path.join(out, 'js', 'config.js'), 'window.SITE_CONFIG = ' + JSON.stringify(siteCfg, null, 2) + ';\n');
  const o = { preview, imgs };
  fs.writeFileSync(path.join(out, 'index.html'), renderIndex(c, o));
  fs.writeFileSync(path.join(out, 'quote.html'), renderQuote(c, o));
  if (!preview && c.url) {
    const u = c.url.replace(/\/$/, '');
    fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${u}/</loc></url></urlset>\n`);
    fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${u}/sitemap.xml\n`);
  } else if (preview) {
    fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  }
  return { slug, out: path.relative(process.cwd(), out), warn };
}

(async () => {
  const targets = names.length ? names : fs.readdirSync(path.join(ROOT, 'clients')).filter(d => !d.startsWith('.') && fs.existsSync(path.join(ROOT, 'clients', d, 'client.json')));
  if (!targets.length) { console.error('No clients found. Create one with: node new.js "Business Name" City STATE'); process.exit(1); }
  let bad = 0;
  for (const t of targets) {
    try {
      const r = await build(t);
      console.log(`\n✔ ${r.slug}${preview ? ' (preview)' : ''} -> ${r.out}/`);
      r.warn.forEach(w => console.log('  ! ' + w));
    } catch (e) { bad++; console.error(`\n✘ ${t}: ${e.message}`); }
  }
  process.exit(bad ? 1 : 0);
})();
