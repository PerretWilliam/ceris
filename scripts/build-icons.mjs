// Generates every app icon / splash / store PNG from the SVG logo below.
// Run manually after changing the logo: `node scripts/build-icons.mjs` (needs `rsvg-convert`,
// e.g. `brew install librsvg`). Outputs are committed (res/drawable-nodpi, docs/).
// Style: same family as the Ruche icon: honey gradient, engraved honeycomb, cream card and a bee.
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

// The mark: a cream flashcard with a bee perched on its upper right corner ("card + bee" concept).
// Built for 48px: big card with 3 bold bars, bee = round head, 2-stripe body, one wing with a dark outline, no legs.
const BEE = 'translate(625 345) rotate(-10) scale(1.45)';
const CARD = 'translate(430 665) rotate(-7)';
const bars = '<rect x="-210" y="-65" width="260" height="46" rx="23"/><rect x="-210" y="25" width="420" height="46" rx="23"/><rect x="-210" y="115" width="240" height="46" rx="23"/>';
const wing = '<ellipse cx="14" cy="-92" rx="46" ry="82" transform="rotate(22 14 -92)"';
const body = '<ellipse cx="0" cy="0" rx="112" ry="86"/><circle cx="-118" cy="-2" r="60"/><path d="M100 -20L162 0L100 20Z"/>';

function mark({ scale = 1, mono = false } = {}) {
  const t = `transform="translate(512 512) scale(${scale}) translate(-520 -480)"`;
  if (mono) {
    // Themed icon: flat card with bars cut out and a gap around the bee; bee body with stripes cut out, wing apart.
    return `<defs><mask id="cut"><rect width="1024" height="1024" fill="#fff"/>
      <g transform="${BEE}" fill="#000" stroke="#000" stroke-width="26" stroke-linejoin="round">${wing}/>${body}</g>
      <g transform="${CARD}" fill="#000">${bars}</g></mask>
    <mask id="cutb"><rect width="1024" height="1024" fill="#fff"/>
      <g transform="${BEE}" fill="#000" stroke="#000" stroke-width="26" stroke-linejoin="round">${body}</g></mask>
    <mask id="stripes"><rect width="1024" height="1024" fill="#fff"/>
      <g transform="${BEE}" fill="#000"><clipPath id="bc"><ellipse cx="0" cy="0" rx="112" ry="86"/></clipPath>
      <g clip-path="url(#bc)"><rect x="-48" y="-100" width="44" height="200"/><rect x="38" y="-100" width="44" height="200"/></g>
      <circle cx="-134" cy="-14" r="14"/></g></mask></defs>
    <g ${t}><g mask="url(#cut)"><rect x="-285" y="-190" width="570" height="380" rx="44" transform="translate(430 670) rotate(-7)" fill="#fff"/></g>
      <g mask="url(#cutb)"><g transform="${BEE}" fill="#fff">${wing}/></g></g>
      <g mask="url(#stripes)"><g transform="${BEE}" fill="#fff">${body}</g></g></g>`;
  }
  return `<g ${t}>
    <g filter="url(#drop)"><rect x="-285" y="-190" width="570" height="380" rx="44" transform="translate(430 670) rotate(-7)" fill="#fff"/></g>
    <rect x="-285" y="-190" width="570" height="380" rx="44" transform="translate(430 670) rotate(-7)" fill="url(#wax)"/>
    <g transform="${CARD}" fill="#C77A1C" transform-origin="0 0">${bars}</g>
    <g transform="${BEE}">
      <g filter="url(#drop)"><g fill="#5E2D00">${body}</g></g>
      <g fill="#FFF3DC" stroke="#5E2D00" stroke-width="14" stroke-linejoin="round">${wing}/></g>
      <g fill="#FFC23A" stroke="#5E2D00" stroke-width="10" stroke-linejoin="round">${body}</g>
      <path d="M100 -20L162 0L100 20Z" fill="#5E2D00"/>
      <clipPath id="bc"><ellipse cx="0" cy="0" rx="112" ry="86"/></clipPath>
      <g clip-path="url(#bc)" fill="#5E2D00"><rect x="-48" y="-100" width="44" height="200"/><rect x="38" y="-100" width="44" height="200"/></g>
      <circle cx="-118" cy="-2" r="60" fill="#5E2D00"/>
      <circle cx="-134" cy="-14" r="14" fill="#FFEDCC"/>
    </g>
  </g>`;
}

const svg = (body, size = 1024) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">${defs}${body}</svg>`;

const square = 824, inset = (1024 - square) / 2; // Ruche proportions: squircle at 80% of the canvas
const resPath = (n) => join(out, n);
const files = [
  // Android adaptive icon: the launcher crops to the inner ~66%, so the mark is kept compact.
  ['ic_launcher_background.png', svg(honey(0, 0, 1024)), resPath('ic_launcher_background.png'), 1024],
  ['ic_launcher_foreground.png', svg(mark({ scale: 0.66 })), resPath('ic_launcher_foreground.png'), 1024],
  ['ic_launcher_monochrome.png', svg(mark({ scale: 0.66, mono: true })), resPath('ic_launcher_monochrome.png'), 1024],
  // Splash: the full honey squircle icon, sized so its corners stay inside Android 12's circular mask
  // (2/3 of the canvas), over the cream / dark `splash` color in res/values(-night)/colors.xml.
  ['splash_icon.png', svg(honey(242, 242, 540, 540 * 0.225) + mark({ scale: 0.59 })), resPath('splash_icon.png'), 1024],
  // README logo: full squircle like the Ruche icon.
  ['docs/logo.png', svg(honey(inset, inset, square, square * 0.225) + mark({ scale: 0.9 })), join(docs, 'logo.png'), 1024],
  // Logo Butine (the app manager) shows for this repo: it probes .github/app-icon.png first.
  ['.github/app-icon.png', svg(honey(inset, inset, square, square * 0.225) + mark({ scale: 0.9 })), join(root, '.github', 'app-icon.png'), 512],
  // Play Store listing: full-bleed opaque square, Play applies its own rounding.
  ['docs/store-icon.png', svg(honey(0, 0, 1024) + mark({ scale: 0.92 })), join(docs, 'store-icon.png'), 512],
];

for (const [name, content, dest, size] of files) {
  const src = join(tmp, name.replace(/[\/.]/g, '_') + '.svg');
  writeFileSync(src, content);
  execFileSync('rsvg-convert', ['-w', String(size), '-h', String(size), '-o', dest, src]);
  console.log(name);
}
