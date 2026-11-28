'use strict';
/* Colour maths for per-client themes. Everything derives from two colours: primary (dark) and accent (call to action). */

const PRESETS = {
  'slate-oak':        { primary: '#2E3A42', accent: '#9C6B3F' },
  'navy-copper':      { primary: '#1F3347', accent: '#B0612F' },
  'forest-brass':     { primary: '#2C4A3E', accent: '#8F6A1E' },
  'charcoal-sage':    { primary: '#2B2F33', accent: '#4F7A63' },
  'espresso-clay':    { primary: '#3A2E2A', accent: '#B4552F' }
};

const hex = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const toHex = (rgb) => '#' + rgb.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = (h) => { const [r, g, b] = hex(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

function resolve(theme) {
  const t = typeof theme === 'string' ? (PRESETS[theme] || null) : theme;
  if (!t) throw new Error(`Unknown theme "${theme}". Presets: ${Object.keys(PRESETS).join(', ')}, or {"primary":"#hex","accent":"#hex"}`);
  const primary = t.primary, accent = t.accent;
  const whiteOn = contrast(accent, '#FFFFFF'), darkOn = contrast(accent, '#1E272D');
  const onAccent = whiteOn >= darkOn ? '#FFFFFF' : '#1E272D';
  const accentDark = mix(accent, '#000000', 0.14);
  const warnings = [];
  const btn = Math.max(whiteOn, darkOn);
  if (btn < 4.5) warnings.push(`Accent ${accent} gives only ${btn.toFixed(1)}:1 contrast for button text (needs 4.5). Pick a darker or lighter accent.`);
  const onStone = contrast(accentDark, '#F4F5F4');
  if (onStone < 4.5) warnings.push(`Accent links/headline emphasis on the page background reach only ${onStone.toFixed(1)}:1 (needs 4.5). Use a darker accent.`);
  const css = `:root{--slate:${primary};--slate-deep:${mix(primary, '#000000', 0.22)};--oak:${accent};--oak-dark:${accentDark};--oak-soft:${mix(accent, '#FFFFFF', 0.86)};--accent-light:${mix(accent, '#FFFFFF', 0.38)};--on-accent:${onAccent}}`;
  return { css, primary, accent, warnings };
}

module.exports = { PRESETS, resolve, contrast };
