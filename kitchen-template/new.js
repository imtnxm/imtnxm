#!/usr/bin/env node
'use strict';
/* Create a new client folder:  node new.js "Business Name" City STATE  */
const fs = require('fs'), path = require('path');
const [name, city, state] = process.argv.slice(2);
const STATES = ['QLD', 'NSW', 'VIC', 'SA', 'WA', 'TAS', 'ACT', 'NT'];
if (!name || !city || !STATES.includes((state || '').toUpperCase())) {
  console.error('Usage: node new.js "Business Name" City STATE\n  STATE is one of: ' + STATES.join(', '));
  process.exit(1);
}
const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const dir = path.join(__dirname, 'clients', slug);
if (fs.existsSync(dir)) { console.error(`clients/${slug} already exists`); process.exit(1); }
// split "Acme Kitchen Renovations" into wordmark "Acme" + sub "Kitchen Renovations"
const m = name.match(/^(.*?)\s+(Kitchens?(?:\s+(?:Renovations?|Design|&\s*Bathrooms?))?|Renovations?|Cabinets?|Cabinetry)$/i);
const logo = m ? { text: m[1], sub: m[2] } : { text: name, sub: '' };
const client = {
  name, city, state: state.toUpperCase(), url: '',
  theme: 'slate-oak',
  logo: { image: '', ...logo },
  contact: { phone: '', phoneDisplay: '', email: '' },
  licence: '', abn: '',
  claims: { licensed: false, insured: false },
  proof: { rating: '', reviewCount: '', reviewsUrl: '' },
  formEndpoint: '',
  images: { hero: 'project-1.jpg', heroAlt: 'A completed kitchen renovation', projects: [
    { file: 'project-1.jpg', alt: 'Describe the photo', tags: ['Cabinetry', 'Benchtop'] },
    { file: 'project-2.jpg', alt: 'Describe the photo', tags: ['Cabinetry', 'Benchtop'] },
    { file: 'project-3.jpg', alt: 'Describe the photo', tags: ['Cabinetry', 'Benchtop'] }
  ] }
};
fs.mkdirSync(path.join(dir, 'images'), { recursive: true });
fs.writeFileSync(path.join(dir, 'client.json'), JSON.stringify(client, null, 2) + '\n');
console.log(`Created clients/${slug}/client.json

Next:
  1. Put 3 photos in clients/${slug}/images/ named project-1.jpg, project-2.jpg, project-3.jpg
     (use the client's own photos; make project-2 a portrait photo if you can)
  2. Edit client.json: phone, email, theme, and set claims.licensed / claims.insured to true
     ONLY after the client confirms (and add their licence number)
  3. node build.js ${slug} --preview     (check it, send the preview)
  4. node build.js ${slug}                (production build after they pay)`);
