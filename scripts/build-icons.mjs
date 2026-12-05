// Generates every app icon / splash / store PNG from the SVG logo below.
// Run manually after changing the logo: `node scripts/build-icons.mjs` (needs `rsvg-convert`,
// e.g. `brew install librsvg`). Outputs are committed (res/drawable-nodpi, docs/).
// Style: Ruche app icon family (honey squircle, engraved comb, wax); mark: a cloze card whose honey blank drips.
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

// The mark: a small stack of wax cards; the top one is a cloze whose honey blank overflows into one drop.
// Drawn around (MX, MY), the centre of the whole mark, so `scale` sizes it directly.
const MX = 512, MY = 540;
const X = 212, Y = 350, W = 600, H = 400, R = 40; // top card
const PX = X + 215, PW = 190, PY = Y + 172, PH = 62; // honey blank
const DX = PX + PW - 60, DY = PY + PH - 2, DL = 80, DR = 25, DS = 18, DN = DR * 0.72; // the drop
const card = (dy, extra = '') => `<rect x="${X}" y="${Y + dy}" width="${W}" height="${H}" rx="${R}" ${extra}/>`;
const BACK = 'rotate(8 512 540)', MID = 'rotate(-4 512 540)';
const back = (f) => `<g transform="${BACK}">${card(-40, f)}</g>`;
const mid = (f) => `<g transform="${MID}">${card(-20, f)}</g>`;
const top = (f) => card(0, f);
const LINES = [[70, 110, 460], [70, 190, 120], [430, 190, 100], [70, 290, 200]]
  .map(([x, y, w]) => `<rect x="${X + x}" y="${Y + y}" width="${w}" height="26" rx="13"/>`).join('');
const DROP = `M${DX - DR - DS} ${DY - 1}C${DX - DN} ${DY} ${DX - DN} ${DY + DL * 0.35} ${DX - DN} ${DY + DL * 0.55}`
  + `C${DX - DN} ${DY + DL * 0.75} ${DX - DR} ${DY + DL - DR * 0.6} ${DX - DR} ${DY + DL}A${DR} ${DR} 0 0 0 ${DX + DR} ${DY + DL}`
  + `C${DX + DR} ${DY + DL - DR * 0.6} ${DX + DN} ${DY + DL * 0.75} ${DX + DN} ${DY + DL * 0.55}`
  + `C${DX + DN} ${DY + DL * 0.35} ${DX + DN} ${DY} ${DX + DR + DS} ${DY - 1}Z`;
const HONEY = `<rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="${PH / 2}"/><path d="${DROP}"/>`;
const HG = `<linearGradient id="hg" gradientUnits="userSpaceOnUse" x1="0" y1="${PY}" x2="0" y2="${DY + DL + DR}"><stop offset="0" stop-color="#FFC23A"/><stop offset="1" stop-color="#E26A0C"/></linearGradient>`;
const RIM = 'fill="none" stroke="#fff" stroke-opacity="0.8" stroke-width="5"';
const waxCard = (g) => `<g filter="url(#drop)">${g('fill="#fff"')}</g>${g('fill="url(#wax)"')}${g(RIM)}`;
const grow = 'fill="#000" stroke="#000" stroke-width="60" stroke-linejoin="round"';

function mark({ scale = 1, mono = false } = {}) {
  const t = `transform="translate(512 512) scale(${scale}) translate(${-MX} ${-MY})"`;
  if (mono) {
    // Themed icon: each layer cut by the 30px-dilated silhouette of the layers above it; lines cut out of the top card.
    const mask = (id, inner) => `<mask id="${id}"><rect x="-200" y="-200" width="1424" height="1424" fill="#fff"/>${inner}</mask>`;
    return `<defs>${mask('mt', `<g ${grow}>${HONEY}</g><g fill="#000">${LINES}</g>`)}${mask('mm', top(grow))}${mask('mb', top(grow) + mid(grow))}</defs>
    <g ${t}><g mask="url(#mb)">${back('fill="#fff"')}</g><g mask="url(#mm)">${mid('fill="#fff"')}</g>
      <g mask="url(#mt)">${top('fill="#fff"')}</g><g fill="#fff">${HONEY}</g></g>`;
  }
  return `<defs>${HG}</defs><g ${t}>
    <g opacity="0.9">${waxCard(back)}</g>${waxCard(mid)}${waxCard(top)}
    <g fill="#993F00" fill-opacity="0.32">${LINES}</g>
    <g filter="url(#dropS)" fill="url(#hg)">${HONEY}</g>
    <path d="M${PX + 26} ${PY + 17}H${PX + 92}" stroke="#FFF3C4" stroke-width="9" stroke-linecap="round" stroke-opacity="0.75"/>
    <ellipse cx="${DX - DR * 0.35}" cy="${DY + DL - DR * 0.3}" rx="${DR * 0.22}" ry="${DR * 0.32}" transform="rotate(-25 ${DX - DR * 0.35} ${DY + DL - DR * 0.3})" fill="#FFF3C4" fill-opacity="0.75"/>
  </g>`;
}

const svg = (body, size = 1024) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">${defs}${body}</svg>`;

const square = 824, inset = (1024 - square) / 2; // Ruche proportions: squircle at 80% of the canvas
const resPath = (n) => join(out, n);
const files = [
  // Android adaptive icon: the launcher crops to the inner ~66%; at 0.76 the card corners stay inside the 66dp safe circle.
  ['ic_launcher_background.png', svg(honey(0, 0, 1024)), resPath('ic_launcher_background.png'), 1024],
  ['ic_launcher_foreground.png', svg(mark({ scale: 0.76 })), resPath('ic_launcher_foreground.png'), 1024],
  ['ic_launcher_monochrome.png', svg(mark({ scale: 0.76, mono: true })), resPath('ic_launcher_monochrome.png'), 1024],
  // Splash: the full honey squircle icon, sized so its corners stay inside Android 12's circular mask
  // (2/3 of the canvas), over the cream / dark `splash` color in res/values(-night)/colors.xml.
  ['splash_icon.png', svg(honey(242, 242, 540, 540 * 0.225) + mark({ scale: 0.64 })), resPath('splash_icon.png'), 1024],
  // README logo: full squircle like the Ruche icon.
  ['docs/logo.png', svg(honey(inset, inset, square, square * 0.225) + mark({ scale: 1 })), join(docs, 'logo.png'), 1024],
  // Logo Butine (the app manager) shows for this repo: it probes .github/app-icon.png first.
  ['.github/app-icon.png', svg(honey(inset, inset, square, square * 0.225) + mark({ scale: 1 })), join(root, '.github', 'app-icon.png'), 512],
  // Play Store listing: full-bleed opaque square, Play applies its own rounding.
  ['docs/store-icon.png', svg(honey(0, 0, 1024) + mark({ scale: 1.08 })), join(docs, 'store-icon.png'), 512],
];

for (const [name, content, dest, size] of files) {
  const src = join(tmp, name.replace(/[\/.]/g, '_') + '.svg');
  writeFileSync(src, content);
  execFileSync('rsvg-convert', ['-w', String(size), '-h', String(size), '-o', dest, src]);
  console.log(name);
}
