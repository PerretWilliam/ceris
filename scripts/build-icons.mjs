// Generates every app icon / splash / store PNG from the SVG logo below.
// Run manually after changing the logo: `node scripts/build-icons.mjs` (needs `rsvg-convert`,
// e.g. `brew install librsvg`). Outputs are committed (res/drawable-nodpi, docs/).
// Style: same family as the Ruche icon: honey gradient, engraved honeycomb, cream wax cells.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'app', 'src', 'main', 'res', 'drawable-nodpi');
const docs = join(root, 'docs');
const tmp = mkdtempSync(join(tmpdir(), 'icons-'));

const BRAND = '#F0A030'; // keep in sync with res/values/colors.xml
const M_COLOR = '#8A4A05';

/** Flat-top hexagon path of circumradius r centred on (cx, cy). */
const hex = (cx, cy, r) =>
  'M' + [0, 1, 2, 3, 4, 5].map((k) => {
    const a = (k * Math.PI) / 3;
    return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join('L') + 'Z';

const defs = `<defs>
  <linearGradient id="honey" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFC742"/><stop offset="1" stop-color="#EB6E17"/>
  </linearGradient>
  <radialGradient id="light" cx="0.2" cy="0.12" r="0.75">
    <stop offset="0" stop-color="#fff" stop-opacity="0.34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="wax" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#FFEDCC"/>
  </linearGradient>
  <filter id="drop" x="-20%" y="-20%" width="140%" height="150%">
    <feDropShadow dx="0" dy="9" stdDeviation="11" flood-color="#732900" flood-opacity="0.38"/>
  </filter>
</defs>`;

// Fine honeycomb engraved in the background, over the square [x0, x0+w] x [y0, y0+w].
function comb(x0, y0, w) {
  const fr = w * 0.045, fh = fr * Math.sqrt(3);
  let d = '', col = 0;
  for (let x = x0 - fr; x <= x0 + w + fr; x += 1.5 * fr, col++)
    for (let y = y0 - fh; y <= y0 + w + fh; y += fh) d += hex(x, y + (col % 2 ? fh / 2 : 0), fr * 0.9);
  return `<path d="${d}" fill="none" stroke="#8C3800" stroke-opacity="0.07" stroke-width="4"/>`;
}

/** Honey background (gradient + comb + light) over a square; `rx` > 0 rounds it (squircle). */
function honey(x, y, w, rx = 0) {
  const clip = `<clipPath id="sq"><rect x="${x}" y="${y}" width="${w}" height="${w}" rx="${rx}"/></clipPath>`;
  return `<defs>${clip}</defs>
  <rect x="${x}" y="${y}" width="${w}" height="${w}" rx="${rx}" fill="url(#honey)"/>
  <g clip-path="url(#sq)">${comb(x, y, w)}<rect x="${x}" y="${y}" width="${w}" height="${w}" fill="url(#light)"/></g>`;
}

// The mark: a big cream wax cell carrying an "M", a smaller filled cell upper right, an empty sunk cell lower left.
// Drawn around (512, 512); `scale` shrinks it for safe zones.
const R = 180, r = 80, D = 247; // big radius, small radius, centre distance (touching cells + gap)
const ox = D * Math.cos(Math.PI / 6), oy = D * Math.sin(Math.PI / 6);
const M = 'M432 612 V424 L512 520 L592 424 V612';

function mark({ scale = 1, mono = false } = {}) {
  const big = hex(512, 512, R), full = hex(512 + ox, 512 - oy, r), empty = hex(512 - ox, 512 + oy, r);
  const t = `transform="translate(512 512) scale(${scale}) translate(-512 -512)"`;
  if (mono) {
    // Themed icon: solid big cell with the M cut out, solid small cell, outlined empty cell.
    return `<defs><mask id="cut"><rect width="1024" height="1024" fill="#fff"/>
      <path d="${M}" fill="none" stroke="#000" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/></mask></defs>
    <g ${t}><path d="${big}" fill="#fff" stroke="#fff" stroke-width="14" stroke-linejoin="round" mask="url(#cut)"/>
      <path d="${full}" fill="#fff" stroke="#fff" stroke-width="14" stroke-linejoin="round"/>
      <path d="${empty}" fill="none" stroke="#fff" stroke-width="22" stroke-linejoin="round"/></g>`;
  }
  const cell = (d) => `<g filter="url(#drop)"><path d="${d}" fill="#fff" stroke-linejoin="round"/></g>
    <path d="${d}" fill="url(#wax)" stroke="#fff" stroke-opacity="0.8" stroke-width="5" stroke-linejoin="round"/>`;
  return `<g ${t}>
    <path d="${empty}" fill="#993F00" fill-opacity="0.16" stroke="#fff" stroke-opacity="0.38" stroke-width="7" stroke-linejoin="round"/>
    ${cell(full)}${cell(big)}
    <path d="${M}" fill="none" stroke="${M_COLOR}" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;
}

const svg = (body, size = 1024) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">${defs}${body}</svg>`;

const square = 824, inset = (1024 - square) / 2; // Ruche proportions: squircle at 80% of the canvas
const resPath = (n) => join(out, n);
const files = [
  // Android adaptive icon: the launcher crops to the inner ~66%, so the mark is kept compact.
  ['ic_launcher_background.png', svg(honey(0, 0, 1024)), resPath('ic_launcher_background.png'), 1024],
  ['ic_launcher_foreground.png', svg(mark()), resPath('ic_launcher_foreground.png'), 1024],
  ['ic_launcher_monochrome.png', svg(mark({ mono: true })), resPath('ic_launcher_monochrome.png'), 1024],
  // Splash: the mark on transparent, drawn over the solid brand background in res/values/colors.xml.
  ['splash_icon.png', svg(mark({ scale: 0.9 })), resPath('splash_icon.png'), 1024],
  // README logo: full squircle like the Ruche icon.
  ['docs/logo.png', svg(honey(inset, inset, square, square * 0.225) + mark({ scale: 1.25 })), join(docs, 'logo.png'), 1024],
  // Play Store listing: full-bleed opaque square, Play applies its own rounding.
  ['docs/store-icon.png', svg(honey(0, 0, 1024) + mark({ scale: 1.15 })), join(docs, 'store-icon.png'), 512],
];

for (const [name, content, dest, size] of files) {
  const src = join(tmp, name.replace(/[\/.]/g, '_') + '.svg');
  writeFileSync(src, content);
  execFileSync('rsvg-convert', ['-w', String(size), '-h', String(size), '-o', dest, src]);
  console.log(name);
}
