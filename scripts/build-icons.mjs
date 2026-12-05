// Generates every app icon / splash / store PNG from the SVG logo below.
// Run manually after changing the logo: `node scripts/build-icons.mjs` (needs `rsvg-convert`,
// e.g. `brew install librsvg`). Outputs are committed (res/drawable-nodpi, docs/).
// Style: same family as the Ruche icon: honey gradient, engraved honeycomb, dark amber wax seal and cream stamp.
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
  <linearGradient id="seal" x1="0.2" y1="0" x2="0.8" y2="1">
    <stop offset="0" stop-color="#E5851C"/><stop offset="0.5" stop-color="#C2620B"/><stop offset="1" stop-color="#8F4605"/>
  </linearGradient>
  <linearGradient id="amber" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFB52E"/><stop offset="1" stop-color="#E26A0C"/>
  </linearGradient>
  <filter id="dropS" x="-25%" y="-25%" width="150%" height="160%">
    <feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#4A2000" flood-opacity="0.35"/>
  </filter>
  <filter id="inset" x="-10%" y="-10%" width="120%" height="120%">
    <feComponentTransfer in="SourceAlpha" result="inv"><feFuncA type="table" tableValues="1 0"/></feComponentTransfer>
    <feGaussianBlur in="inv" stdDeviation="7" result="b"/><feOffset in="b" dx="7" dy="9" result="o"/>
    <feFlood flood-color="#8C3800" flood-opacity="0.5" result="c"/><feComposite in="c" in2="o" operator="in" result="s"/>
    <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s2"/></feMerge>
  </filter>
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

// The mark: a dark amber wax seal imprinted with a card, and a cream stamp lifting off at the upper right.
// Concept coordinates (seal centred on 512,580), re-centred on the canvas; `scale` shrinks it for safe zones.
// Few large lobes and a big card keep the imprint readable at 48px (the concept used 7 small lobes).
const SEAL = { x: 512, y: 580 };
const blob = (() => {
  const pts = [];
  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * 2 * Math.PI;
    const rad = 252 + 14 * Math.sin(5 * a + 0.6) + 8 * Math.sin(3 * a + 1);
    pts.push(`${(SEAL.x + rad * Math.cos(a)).toFixed(1)} ${(SEAL.y + rad * Math.sin(a)).toFixed(1)}`);
  }
  return 'M' + pts.join('L') + 'Z';
})();
// Card with a folded corner, ~25% bigger than the concept's.
const imprint = 'M-92 -122H58Q92 -122 92 -88V38L0 122H-58Q-92 122 -92 88V-88Q-92 -122 -58 -122Z';
const fold = 'M92 38L0 122V68Q0 38 30 38Z';
const stamp = '<rect x="-120" y="44" width="240" height="56" rx="16"/><rect x="-40" y="-70" width="80" height="120" rx="22"/><circle cx="0" cy="-96" r="62"/>';
const stampT = 'translate(728 286) rotate(22)', imprintT = `translate(${SEAL.x} ${SEAL.y}) rotate(-8)`;

function mark({ scale = 1, mono = false } = {}) {
  const t = `transform="translate(512 512) scale(${scale}) translate(-561 -527)"`;
  if (mono) {
    // Themed icon: flat seal with the card and a gap around the stamp cut out, solid stamp.
    return `<defs><mask id="cut"><rect width="1024" height="1024" fill="#fff"/>
      <g transform="${stampT}" fill="#000" stroke="#000" stroke-width="34" stroke-linejoin="round">${stamp}</g>
      <g transform="${imprintT}"><path d="${imprint}" fill="#000"/></g></mask></defs>
    <g ${t}><g mask="url(#cut)"><path d="${blob}" fill="#fff"/></g>
      <g transform="${stampT}" fill="#fff">${stamp}</g></g>`;
  }
  return `<g ${t}>
    <g filter="url(#drop)"><path d="${blob}" fill="#7A3E02"/></g>
    <path d="${blob}" fill="url(#seal)"/>
    <path d="${blob}" fill="none" stroke="#FFD28A" stroke-opacity="0.6" stroke-width="5"/>
    <g filter="url(#inset)"><circle cx="${SEAL.x}" cy="${SEAL.y}" r="196" fill="#B5560A"/></g>
    <circle cx="${SEAL.x}" cy="${SEAL.y}" r="196" fill="none" stroke="#FFD28A" stroke-opacity="0.55" stroke-width="5"/>
    <g transform="${imprintT}">
      <path d="${imprint}" fill="#fff" filter="url(#dropS)"/>
      <path d="${imprint}" fill="url(#wax)"/>
      <path d="${fold}" fill="url(#amber)"/>
    </g>
    <g transform="${stampT}"><g filter="url(#drop)"><g fill="#fff">${stamp}</g></g>
      <g fill="url(#wax)">${stamp}</g>
      <rect x="-120" y="84" width="240" height="16" rx="8" fill="#E8B878" fill-opacity="0.7"/></g>
  </g>`;
}

const svg = (body, size = 1024) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">${defs}${body}</svg>`;

const square = 824, inset = (1024 - square) / 2; // Ruche proportions: squircle at 80% of the canvas
const resPath = (n) => join(out, n);
const files = [
  // Android adaptive icon: the launcher crops to the inner ~66%, so the mark is kept compact.
  ['ic_launcher_background.png', svg(honey(0, 0, 1024)), resPath('ic_launcher_background.png'), 1024],
  ['ic_launcher_foreground.png', svg(mark({ scale: 0.78 })), resPath('ic_launcher_foreground.png'), 1024],
  ['ic_launcher_monochrome.png', svg(mark({ scale: 0.78, mono: true })), resPath('ic_launcher_monochrome.png'), 1024],
  // Splash: the mark on transparent, drawn over the solid brand background in res/values/colors.xml.
  ['splash_icon.png', svg(mark({ scale: 0.62 })), resPath('splash_icon.png'), 1024],
  // README logo: full squircle like the Ruche icon.
  ['docs/logo.png', svg(honey(inset, inset, square, square * 0.225) + mark({ scale: 0.9 })), join(docs, 'logo.png'), 1024],
  // Play Store listing: full-bleed opaque square, Play applies its own rounding.
  ['docs/store-icon.png', svg(honey(0, 0, 1024) + mark({ scale: 0.92 })), join(docs, 'store-icon.png'), 512],
];

for (const [name, content, dest, size] of files) {
  const src = join(tmp, name.replace(/[\/.]/g, '_') + '.svg');
  writeFileSync(src, content);
  execFileSync('rsvg-convert', ['-w', String(size), '-h', String(size), '-o', dest, src]);
  console.log(name);
}
