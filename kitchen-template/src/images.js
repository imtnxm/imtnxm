'use strict';
/* Optimise client images to 800w and 1600w WebP. Uses sharp if installed, else ImageMagick, else copies as-is (with a warning). */
const fs = require('fs'), path = require('path'), cp = require('child_process');

let sharp = null; try { sharp = require('sharp'); } catch (e) { /* optional */ }
const has = (bin) => { try { cp.execFileSync(bin, ['-version'], { stdio: 'ignore' }); return true; } catch (e) { return false; } };
const IM = !sharp && (has('magick') ? 'magick' : has('convert') ? 'convert' : null);
const IDENT = IM === 'magick' ? ['magick', 'identify'] : ['identify'];

async function process_(srcFile, outDir, name, warn) {
  const out = (w) => path.join(outDir, `${name}-${w}.webp`);
  fs.mkdirSync(outDir, { recursive: true });
  if (sharp) {
    const meta = await sharp(srcFile).metadata();
    for (const w of [800, 1600]) await sharp(srcFile).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toFile(out(w));
    return { s800: `images/${name}-800.webp`, s1600: `images/${name}-1600.webp`, w: meta.width, h: meta.height };
  }
  if (IM) {
    const dims = cp.execFileSync(IDENT[0], [...IDENT.slice(1), '-format', '%w %h', srcFile + '[0]']).toString().trim().split(' ').map(Number);
    for (const w of [800, 1600]) cp.execFileSync(IM, [srcFile + '[0]', '-auto-orient', '-resize', `${w}x${w * 3}>`, '-quality', '80', out(w)]);
    // dims from identify are pre-orient; fine for the aspect-ratio hint
    return { s800: `images/${name}-800.webp`, s1600: `images/${name}-1600.webp`, w: dims[0], h: dims[1] };
  }
  warn(`No image tool found (install sharp: "npm i sharp", or ImageMagick). Copying "${path.basename(srcFile)}" unoptimised.`);
  const ext = path.extname(srcFile); fs.copyFileSync(srcFile, path.join(outDir, name + ext));
  return { s800: `images/${name}${ext}`, s1600: `images/${name}${ext}`, w: 0, h: 0 };
}

module.exports = { optimise: process_ };
