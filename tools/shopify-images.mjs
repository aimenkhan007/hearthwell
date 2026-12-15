// Draws every Hearthwell Supply product image as SVG and saves it as JPEG in shopify/seed/images/.
// All images are original work made by this script (see assets/credits.md): material close-ups,
// room views for floors and tile, and product drawings for hardware, faucets and vanities.
//
//   node tools/shopify-images.mjs            (about 190 files, 1200 x 1200)
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { products, collections } from '../shopify/seed/catalog.mjs';

export const IMAGE_DIR = fileURLToPath(new URL('../shopify/seed/images/', import.meta.url));
const S = 1200;

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
export const variantsOf = (p) => p.colours || p.finishes;
export const imageName = (p, value, view = 'close') => `${p.handle}--${slug(value)}${view === 'room' ? '--room' : ''}.jpg`;
export const hasRoomView = (p) => p.type === 'Flooring' || p.type === 'Tile';

/* ---------- helpers ---------- */

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hash(str) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) =>
    Math.max(0, Math.min(255, Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount)))
  );
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function lightness(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}

const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const svg = (body, defs = '', w = S, h = S) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${body}</svg>`;

const metalDefs = (hex, id = 'metal') => `
  <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${shade(hex, 0.45)}"/>
    <stop offset="0.45" stop-color="${hex}"/>
    <stop offset="1" stop-color="${shade(hex, -0.35)}"/>
  </linearGradient>
  <linearGradient id="${id}H" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${S}" y2="0">
    <stop offset="0" stop-color="${shade(hex, -0.2)}"/>
    <stop offset="0.5" stop-color="${shade(hex, 0.35)}"/>
    <stop offset="1" stop-color="${shade(hex, -0.25)}"/>
  </linearGradient>
  <radialGradient id="${id}R" cx="0.38" cy="0.35" r="0.7">
    <stop offset="0" stop-color="${shade(hex, 0.6)}"/>
    <stop offset="0.5" stop-color="${hex}"/>
    <stop offset="1" stop-color="${shade(hex, -0.4)}"/>
  </radialGradient>
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>`;

const groutFor = (hex) => (lightness(hex) > 0.55 ? shade(hex, -0.12) : shade(hex, 0.55));

/* ---------- material textures (fill the given box) ---------- */

function grainLines(x, y, w, h, base, rand) {
  let out = '';
  const n = 3 + Math.floor(rand() * 3);
  for (let i = 0; i < n; i++) {
    const yy = y + h * (0.15 + 0.7 * rand());
    const amp = h * 0.12 * rand();
    const c = shade(base, -0.08 - rand() * 0.1);
    out += `<path d="M${x} ${yy} C ${x + w * 0.3} ${yy - amp}, ${x + w * 0.6} ${yy + amp}, ${x + w} ${yy - amp / 2}" fill="none" stroke="${c}" stroke-width="${1.5 + rand() * 2}" opacity="0.7"/>`;
  }
  if (rand() > 0.6) {
    const kx = x + w * (0.2 + 0.6 * rand());
    out += `<ellipse cx="${kx}" cy="${y + h / 2}" rx="${h * 0.22}" ry="${h * 0.13}" fill="none" stroke="${shade(base, -0.2)}" stroke-width="2" opacity="0.6"/>`;
  }
  return out;
}

function texPlanks(W, H, base, rand, widthIn = 7) {
  const bh = widthIn * 17;
  let out = rect(0, 0, W, H, base);
  for (let y = 0, row = 0; y < H; y += bh, row++) {
    let x = -rand() * 600;
    while (x < W) {
      const len = 420 + rand() * 520;
      const tone = shade(base, (rand() - 0.5) * 0.18);
      out += rect(x, y, len, bh, tone);
      out += grainLines(x, y, len, bh, tone, rand);
      out += `<rect x="${x}" y="${y}" width="${len}" height="${bh}" fill="none" stroke="${shade(base, -0.28)}" stroke-width="2"/>`;
      x += len;
    }
  }
  return out;
}

function texHerringbone(W, H, base, rand) {
  const strip = 150;
  const t = 75;
  let out = rect(0, 0, W, H, base);
  for (let s = 0; s * strip < W + strip; s++) {
    const x0 = s * strip;
    for (let y = -strip * 2; y < H + strip; y += t) {
      const tone = shade(base, (rand() - 0.5) * 0.18);
      const pts = s % 2 === 0
        ? `${x0},${y} ${x0 + strip},${y - strip / 2} ${x0 + strip},${y - strip / 2 + t} ${x0},${y + t}`
        : `${x0},${y - strip / 2} ${x0 + strip},${y} ${x0 + strip},${y + t} ${x0},${y - strip / 2 + t}`;
      out += `<polygon points="${pts}" fill="${tone}" stroke="${shade(base, -0.28)}" stroke-width="2"/>`;
    }
  }
  return out;
}

function texCork(W, H, base, rand) {
  let out = rect(0, 0, W, H, base);
  for (let i = 0; i < 2600; i++) {
    const r = 2 + rand() * 7;
    out += `<ellipse cx="${rand() * W}" cy="${rand() * H}" rx="${r}" ry="${r * (0.5 + rand() * 0.6)}" fill="${shade(base, (rand() - 0.5) * 0.45)}" opacity="0.8"/>`;
  }
  // plank seams
  for (let y = 0; y < H; y += 300) out += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${shade(base, -0.3)}" stroke-width="2"/>`;
  return out;
}

function stoneFilter(id, seed, freq = 0.012) {
  return `<filter id="${id}" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="${seed}" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 -0.1"/>
    <feComposite in2="SourceGraphic" operator="in"/>
  </filter>`;
}

function texStone(W, H, base, rand, { w = 24, h = 12, defs, seed }) {
  const tw = w * 22;
  const th = h * 22;
  const grout = groutFor(base);
  let out = rect(0, 0, W, H, grout);
  defs.push(stoneFilter('stone', seed));
  for (let y = 0, row = 0; y < H; y += th, row++) {
    for (let x = row % 2 ? -tw / 2 : 0; x < W; x += tw) {
      const tone = shade(base, (rand() - 0.5) * 0.1);
      out += rect(x + 3, y + 3, tw - 6, th - 6, tone, 'rx="3"');
      out += rect(x + 3, y + 3, tw - 6, th - 6, shade(base, -0.25), 'rx="3" filter="url(#stone)" opacity="0.5"');
    }
  }
  return out;
}

function texMarble(W, H, base, rand, { w = 24, h = 12 }) {
  const tw = w * 22;
  const th = h * 22;
  const dark = lightness(base) < 0.4;
  const vein = dark ? '#E8E4DC' : '#8E8A84';
  let out = rect(0, 0, W, H, groutFor(base));
  for (let y = 0; y < H; y += th) {
    for (let x = 0; x < W; x += tw) {
      out += rect(x + 2, y + 2, tw - 4, th - 4, shade(base, (rand() - 0.5) * 0.06));
      out += `<clipPath id="c${Math.round(x)}_${Math.round(y)}"><rect x="${x + 2}" y="${y + 2}" width="${tw - 4}" height="${th - 4}"/></clipPath>`;
      let v = `<g clip-path="url(#c${Math.round(x)}_${Math.round(y)})">`;
      for (let i = 0; i < 4; i++) {
        const sx = x + rand() * tw;
        const sy = y - 20;
        const ex = sx + (rand() - 0.5) * tw * 1.4;
        v += `<path d="M${sx} ${sy} C ${sx + (rand() - 0.5) * 300} ${y + th * 0.3}, ${ex - (rand() - 0.5) * 300} ${y + th * 0.7}, ${ex} ${y + th + 20}" fill="none" stroke="${vein}" stroke-width="${0.8 + rand() * 2.5}" opacity="${0.35 + rand() * 0.4}"/>`;
      }
      out += `${v}</g>`;
    }
  }
  return out;
}

function glossTile(x, y, w, h, tone, gloss = true, r = 4) {
  let out = rect(x, y, w, h, tone, `rx="${r}"`);
  if (gloss) out += rect(x, y, w, h, 'url(#gloss)', `rx="${r}"`);
  return out;
}

const glossDef = `<linearGradient id="gloss" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#fff" stop-opacity="0.35"/>
  <stop offset="0.35" stop-color="#fff" stop-opacity="0.05"/>
  <stop offset="1" stop-color="#000" stop-opacity="0.08"/></linearGradient>`;

function texSubway(W, H, base, rand) {
  const tw = 220;
  const th = 110;
  const gap = 8;
  let out = rect(0, 0, W, H, groutFor(base));
  for (let y = 0, row = 0; y < H; y += th, row++) {
    for (let x = row % 2 ? -tw / 2 : 0; x < W; x += tw) {
      out += glossTile(x + gap / 2, y + gap / 2, tw - gap, th - gap, shade(base, (rand() - 0.5) * 0.06));
    }
  }
  return out;
}

function texSquare(W, H, base, rand, { size = 8, uneven = false }) {
  const t = Math.max(80, Math.min(400, size * 26));
  const gap = size >= 20 ? 4 : 8;
  let out = rect(0, 0, W, H, groutFor(base));
  for (let y = 0; y < H; y += t) {
    for (let x = 0; x < W; x += t) {
      const tone = shade(base, (rand() - 0.5) * (uneven ? 0.22 : 0.05));
      out += glossTile(x + gap / 2, y + gap / 2, t - gap, t - gap, tone, uneven || size < 20, size >= 20 ? 2 : 6);
      if (uneven) out += `<ellipse cx="${x + t * (0.3 + rand() * 0.4)}" cy="${y + t * (0.3 + rand() * 0.4)}" rx="${t * 0.3}" ry="${t * 0.2}" fill="#fff" opacity="${0.06 + rand() * 0.1}"/>`;
    }
  }
  return out;
}

function texHex(W, H, base, rand) {
  const r = 46;
  const hw = Math.sqrt(3) * r;
  let out = rect(0, 0, W, H, groutFor(base));
  for (let row = -1, y = 0; y < H + r * 2; row++, y = row * r * 1.5) {
    for (let col = -1; col * hw < W + hw; col++) {
      const cx = col * hw + (row % 2 ? hw / 2 : 0);
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i + Math.PI / 6;
        pts.push(`${cx + (r - 4) * Math.cos(a)},${y + (r - 4) * Math.sin(a)}`);
      }
      out += `<polygon points="${pts.join(' ')}" fill="${shade(base, (rand() - 0.5) * 0.07)}"/>`;
    }
  }
  return out;
}

function texStack(W, H, base, rand) {
  const tw = 60;
  const th = 240;
  const gap = 6;
  let out = rect(0, 0, W, H, groutFor(base));
  for (let x = 0; x < W; x += tw) {
    for (let y = 0; y < H; y += th) out += glossTile(x + gap / 2, y + gap / 2, tw - gap, th - gap, shade(base, (rand() - 0.5) * 0.08), true, 3);
  }
  return out;
}

function texScallop(W, H, base, rand) {
  const r = 70;
  let out = rect(0, 0, W, H, groutFor(base));
  for (let row = -1; row * r < H + r; row++) {
    for (let col = -1; col * 2 * r < W + 2 * r; col++) {
      const cx = col * 2 * r + (row % 2 ? r : 0);
      const cy = row * r;
      out += `<circle cx="${cx}" cy="${cy}" r="${r - 4}" fill="${shade(base, (rand() - 0.5) * 0.08)}" stroke="${groutFor(base)}" stroke-width="6"/>`;
      out += `<circle cx="${cx}" cy="${cy}" r="${r - 4}" fill="url(#gloss)"/>`;
    }
  }
  return out;
}

function texture(p, hex, W, H, defs) {
  const rand = rng(hash(p.handle + hex));
  const a = p.art;
  switch (a.kind) {
    case 'planks': return texPlanks(W, H, hex, rand, a.width);
    case 'herringbone': return texHerringbone(W, H, hex, rand);
    case 'cork': return texCork(W, H, hex, rand);
    case 'stone': return texStone(W, H, hex, rand, { ...a, defs, seed: hash(hex) % 100 });
    case 'marble': return texMarble(W, H, hex, rand, a);
    case 'subway': return texSubway(W, H, hex, rand);
    case 'square': return texSquare(W, H, hex, rand, a);
    case 'hex': return texHex(W, H, hex, rand);
    case 'stack': return texStack(W, H, hex, rand);
    case 'scallop': return texScallop(W, H, hex, rand);
    default: return rect(0, 0, W, H, hex);
  }
}

/* ---------- close-up and room views for floors and tile ---------- */

function closeUp(p, hex) {
  const defs = [glossDef];
  const body = texture(p, hex, S, S, defs);
  return svg(`${body}<rect width="${S}" height="${S}" fill="url(#vignette)"/>`, defs.join('') + `
    <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75">
      <stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.18"/>
    </radialGradient>`);
}

const CREAM = '#F3ECDF';
const FOREST = '#1F3D36';
const QUARTZ = '#F4F1EB';

function windowShape(x, y, w, h) {
  return rect(x - 14, y - 14, w + 28, h + 28, '#FFFFFF')
    + rect(x, y, w, h, 'url(#sky)')
    + rect(x + w / 2 - 6, y, 12, h, '#FFFFFF') + rect(x, y + h / 2 - 6, w, 12, '#FFFFFF');
}

function furniture(room, floorY) {
  if (room === 'kitchen') {
    const top = floorY - 360;
    return rect(80, top, 1040, 340, FOREST) + rect(60, top - 34, 1080, 40, QUARTZ)
      + [0, 1, 2, 3].map((i) => rect(110 + i * 255, top + 30, 220, 280, shade(FOREST, 0.08), 'rx="6"') + rect(200 + i * 255, top + 70, 40, 10, '#B8913F', 'rx="5"')).join('')
      + rect(80, floorY - 20, 1040, 20, shade(FOREST, -0.3));
  }
  if (room === 'bathroom' || room === 'powder-room') {
    const top = floorY - 300;
    const x = 280;
    const w = 440;
    return `<ellipse cx="${x + w / 2}" cy="${top - 215}" rx="110" ry="105" fill="#DCE6E4" stroke="#B8913F" stroke-width="12"/>`
      + rect(x, top, w, 300, FOREST) + rect(x - 20, top - 32, w + 40, 34, QUARTZ)
      + rect(x + 26, top + 26, w / 2 - 38, 250, shade(FOREST, 0.08), 'rx="6"') + rect(x + w / 2 + 12, top + 26, w / 2 - 38, 250, shade(FOREST, 0.08), 'rx="6"')
      + rect(x + w / 2 - 40, top + 120, 10, 40, '#B8913F', 'rx="5"') + rect(x + w / 2 + 30, top + 120, 10, 40, '#B8913F', 'rx="5"')
      + `<path d="M${x + w / 2} ${top - 32} v-56 h48" fill="none" stroke="#B8913F" stroke-width="14" stroke-linecap="round"/>`;
  }
  // living: low sofa and a plant
  return rect(170, floorY - 300, 760, 200, '#C9B79A', 'rx="40"') + rect(140, floorY - 200, 820, 170, '#BBA685', 'rx="40"')
    + rect(200, floorY - 30, 20, 30, '#5B4632') + rect(880, floorY - 30, 20, 30, '#5B4632')
    + rect(1000, floorY - 170, 110, 170, '#C4693D', 'rx="14"')
    + `<path d="M1055 ${floorY - 170} C 980 ${floorY - 330}, 1000 ${floorY - 420}, 1040 ${floorY - 470} M1055 ${floorY - 170} C 1120 ${floorY - 330}, 1130 ${floorY - 400}, 1100 ${floorY - 480} M1055 ${floorY - 170} C 1060 ${floorY - 300}, 1070 ${floorY - 380}, 1060 ${floorY - 520}" fill="none" stroke="#3C6B4F" stroke-width="26" stroke-linecap="round"/>`;
}

function roomView(p, hex) {
  const defs = [glossDef, `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFE3EA"/><stop offset="1" stop-color="#EEF5F2"/></linearGradient>
    <linearGradient id="floorShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.18"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <linearGradient id="light" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0.18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`];
  const room = p.rooms[0];
  let body = '';

  if (p.art.wall) {
    // Tile on the wall behind a counter or vanity; plain oak floor.
    const floorY = 1000;
    const tex = texture(p, hex, S, floorY, defs);
    body += `<g>${tex}</g>`;
    body += rect(0, floorY, S, S - floorY, '#C9A57A');
    body += room === 'kitchen' ? furniture('kitchen', floorY) : furniture('bathroom', floorY);
    body += rect(0, 0, S, floorY, 'url(#light)');
  } else {
    const floorY = 720;
    body += rect(0, 0, S, floorY, CREAM);
    body += windowShape(room === 'bathroom' || room === 'powder-room' ? 800 : 120, 110, 300, 380);
    const tex = texture(p, hex, S, (S - floorY) * 2.2, defs);
    body += `<g transform="translate(0 ${floorY}) scale(1 0.4545)">${tex}</g>`;
    body += rect(0, floorY, S, S - floorY, 'url(#floorShade)');
    body += rect(0, floorY - 22, S, 22, '#FFFFFF');
    body += furniture(room, floorY);
  }
  return svg(body, defs.join(''));
}

/* ---------- hardware, faucets and vanities ---------- */

function hardwareImage(p, hex) {
  const door = p.art.kind === 'tab' ? '#EDEBE4' : '#E9E3D6';
  const defs = metalDefs(hex);
  let body = rect(0, 0, S, S, '#F3ECDF');
  // Shaker door panel filling the frame.
  body += rect(120, 60, 960, 1080, door, 'rx="10"') + rect(220, 160, 760, 880, shade(door, -0.04), 'rx="6"')
    + rect(220, 160, 760, 880, 'none', `rx="6" stroke="${shade(door, -0.14)}" stroke-width="6"`);
  const cx = S / 2;
  const cy = S / 2;
  const shadow = (s) => `<g filter="url(#soft)" opacity="0.35" transform="translate(14 22)">${s.replace(/url\(#metal[HR]?\)/g, '#000')}</g>`;
  let part = '';
  switch (p.art.kind) {
    case 'bar': {
      const L = S * p.art.length;
      const t = p.art.heavy ? 44 : 28;
      part = rect(cx - L / 2 + 20, cy - 10, 30, 60, 'url(#metal)', 'rx="10"') + rect(cx + L / 2 - 50, cy - 10, 30, 60, 'url(#metal)', 'rx="10"')
        + rect(cx - L / 2, cy - t / 2 - 10, L, t, 'url(#metal)', `rx="${t / 2}"`);
      break;
    }
    case 'knob':
      part = `<circle cx="${cx}" cy="${cy}" r="120" fill="url(#metalR)"/><circle cx="${cx}" cy="${cy}" r="120" fill="none" stroke="${shade(hex, -0.4)}" stroke-width="3"/>`;
      break;
    case 'knurled': {
      let lines = '';
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        lines += `<line x1="${cx + 100 * Math.cos(a)}" y1="${cy + 100 * Math.sin(a)}" x2="${cx + 124 * Math.cos(a)}" y2="${cy + 124 * Math.sin(a)}" stroke="${shade(hex, -0.35)}" stroke-width="3"/>`;
      }
      part = `<circle cx="${cx}" cy="${cy}" r="124" fill="url(#metalR)"/>${lines}<circle cx="${cx}" cy="${cy}" r="96" fill="url(#metalR)"/>`;
      break;
    }
    case 'tknob':
      part = `<circle cx="${cx}" cy="${cy}" r="46" fill="url(#metal)"/>` + rect(cx - 140, cy - 42, 280, 84, 'url(#metal)', 'rx="42"');
      break;
    case 'cup':
      part = `<path d="M${cx - 230} ${cy - 60} H${cx + 230} V${cy - 30} C ${cx + 220} ${cy + 140}, ${cx - 220} ${cy + 140}, ${cx - 230} ${cy - 30} Z" fill="url(#metal)"/>`
        + `<circle cx="${cx - 180}" cy="${cy - 40}" r="10" fill="${shade(hex, -0.4)}"/><circle cx="${cx + 180}" cy="${cy - 40}" r="10" fill="${shade(hex, -0.4)}"/>`;
      break;
    case 'edge':
      part = rect(cx - 240, 40, 480, 46, 'url(#metal)', 'rx="6"') + rect(cx - 240, 76, 480, 30, shade(hex, -0.25), 'rx="4"');
      break;
    case 'ring':
      part = `<circle cx="${cx}" cy="${cy - 120}" r="70" fill="url(#metalR)"/><circle cx="${cx}" cy="${cy + 40}" r="130" fill="none" stroke="url(#metal)" stroke-width="28"/>`
        + `<circle cx="${cx}" cy="${cy - 120}" r="24" fill="${shade(hex, -0.3)}"/>`;
      break;
    case 'tab':
      part = rect(cx - 70, cy - 220, 140, 440, hex, 'rx="18"') + rect(cx - 52, cy - 202, 104, 404, 'none', `rx="12" stroke="${shade(hex, 0.35)}" stroke-width="4" stroke-dasharray="14 10"`)
        + `<circle cx="${cx}" cy="${cy - 150}" r="22" fill="#B8913F"/><circle cx="${cx}" cy="${cy + 150}" r="22" fill="#B8913F"/>`;
      break;
    default:
      part = `<circle cx="${cx}" cy="${cy}" r="100" fill="url(#metalR)"/>`;
  }
  body += shadow(part) + part;
  return svg(body, defs);
}

function faucetImage(p, hex) {
  const defs = metalDefs(hex);
  const metal = (d, w = 40) => `<path d="${d}" fill="none" stroke="url(#metalH)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let body = rect(0, 0, S, S, '#F3ECDF');
  const counterY = 860;
  const k = p.art.kind;
  if (k === 'shower') {
    body = rect(0, 0, S, S, '#EFEDE8');
    for (let y = 0; y < S; y += 110) for (let x = (y / 110) % 2 ? -110 : 0; x < S; x += 220) body += rect(x + 4, y + 4, 212, 102, '#F7F5F0', 'rx="3"');
    body += metal('M300 120 H 600 V 200', 34) + `<ellipse cx="600" cy="230" rx="170" ry="34" fill="url(#metal)"/>`;
    body += metal('M900 330 V 900', 22) + metal('M900 420 l -40 0', 22);
    body += `<path d="M860 420 C 800 420, 790 520, 820 600" fill="none" stroke="url(#metalH)" stroke-width="26" stroke-linecap="round"/><ellipse cx="830" cy="620" rx="40" ry="60" fill="url(#metalR)"/>`;
    body += `<circle cx="560" cy="760" r="110" fill="url(#metalR)"/><circle cx="560" cy="760" r="46" fill="url(#metal)"/>` + rect(540, 700, 40, 60, shade(hex, -0.3), 'rx="10"');
    return svg(body, defs);
  }
  if (k === 'wall') {
    body += rect(0, 0, S, counterY - 40, '#E8E1D3');
    body += rect(250, counterY - 40, 700, 60, QUARTZ, 'rx="10"') + `<ellipse cx="640" cy="${counterY - 40}" rx="230" ry="36" fill="#FFFFFF" stroke="#D8D3CA" stroke-width="6"/>`;
    body += `<circle cx="480" cy="650" r="80" fill="url(#metalR)"/>` + metal('M480 670 V 690 H 700', 46) + metal('M700 690 V 735', 40);
    body += metal('M480 610 l 110 -70', 26);
    return svg(body, defs);
  }
  body += rect(0, counterY, S, S - counterY, QUARTZ) + rect(0, counterY, S, 14, '#E2DED6');
  if (k === 'bridge') {
    body += metal('M600 860 V 300 C 600 160, 860 160, 860 300 V 420', 44);
    body += metal('M380 860 V 640 H 820 V 860', 34);
    body += metal('M380 640 V 560 M340 560 H 420 M820 640 V 560 M780 560 H 860', 26);
    body += `<circle cx="380" cy="560" r="26" fill="url(#metalR)"/><circle cx="820" cy="560" r="26" fill="url(#metalR)"/>`;
  } else if (k === 'pulldown') {
    body += metal('M600 860 V 330 C 600 170, 860 170, 860 330', 54) + metal('M860 330 V 470', 60);
    body += metal('M600 600 l 110 -70', 26);
  } else if (k === 'basin') {
    body += metal('M600 860 V 560 H 760 V 610', 64) + metal('M600 560 l 30 -110', 26);
  } else if (k === 'widespread') {
    body += metal('M600 860 V 560 C 600 470, 760 470, 760 560 V 600', 48);
    body += metal('M380 860 V 730 l 50 -40', 28) + metal('M820 860 V 730 l -50 -40', 28);
    body += `<circle cx="380" cy="860" r="44" fill="url(#metalR)"/><circle cx="820" cy="860" r="44" fill="url(#metalR)"/>`;
  }
  body += `<ellipse cx="600" cy="${counterY}" rx="70" ry="16" fill="url(#metal)"/>`;
  return svg(body, defs);
}

function vanityImage(p, hex) {
  const a = p.art;
  const defs = metalDefs('#B8913F');
  const floorY = 1040;
  const w = S * a.width;
  const x0 = (S - w) / 2;
  const h = a.floating ? 300 : 460;
  const bottom = a.floating ? floorY - 220 : floorY;
  const top = bottom - h;
  let body = rect(0, 0, S, floorY, '#ECE5D7') + rect(0, floorY, S, S - floorY, '#C9A57A');
  // mirror(s)
  const basins = a.basins || 1;
  for (let i = 0; i < basins; i++) {
    const mx = x0 + (w / basins) * (i + 0.5);
    body += `<ellipse cx="${mx}" cy="${top - 330}" rx="${Math.min(170, w / basins / 2.6)}" ry="210" fill="#DCE6E4" stroke="#B8913F" stroke-width="12"/>`;
  }
  if (a.kind === 'console') {
    const leg = (x) => rect(x, top + 40, 24, floorY - top - 40, 'url(#metal)', 'rx="6"');
    body += leg(x0 + 20) + leg(x0 + w - 44) + rect(x0 + 20, floorY - 170, w - 40, 16, hex, 'rx="8"');
    body += rect(x0 + 20, top + 160, w - 40, 14, hex, 'rx="7"');
    body = body.replaceAll('url(#metal)', hex);
    body += rect(x0 - 20, top, w + 40, 46, '#EEEAE3', 'rx="6"') + `<path d="M${x0 + 40} ${top + 10} C ${x0 + 200} ${top + 30}, ${x0 + 300} ${top + 6}, ${x0 + w - 40} ${top + 36}" stroke="#A8A39B" stroke-width="2" fill="none"/>`;
    body += `<ellipse cx="${S / 2}" cy="${top - 30}" rx="150" ry="40" fill="#FFFFFF" stroke="#D8D3CA" stroke-width="6"/>` + rect(S / 2 - 150, top - 70, 300, 44, '#FFFFFF');
  } else {
    body += rect(x0, top, w, h, hex, 'rx="4"');
    if (!a.floating) body += rect(x0 + 20, bottom - 30, w - 40, 30, shade(hex, -0.35));
    const panel = shade(hex, lightness(hex) > 0.6 ? -0.05 : 0.1);
    const stroke = shade(hex, lightness(hex) > 0.6 ? -0.15 : -0.3);
    const inner = { x: x0 + 24, y: top + 30, w: w - 48, h: h - (a.floating ? 54 : 84) };
    const parts = [];
    const drawers = a.drawers || 0;
    const doors = a.doors || 0;
    if (a.floating) {
      for (let i = 0; i < drawers; i++) parts.push({ x: inner.x, y: inner.y + (inner.h / drawers) * i, w: inner.w, h: inner.h / drawers - 12, pull: 'h' });
    } else if (drawers && doors) {
      const dw = inner.w * 0.32;
      for (let i = 0; i < 3; i++) parts.push({ x: inner.x + inner.w - dw, y: inner.y + (inner.h / 3) * i, w: dw, h: inner.h / 3 - 12, pull: 'h' });
      const rest = inner.w - dw - 12;
      for (let i = 0; i < doors; i++) parts.push({ x: inner.x + (rest / doors) * i, y: inner.y, w: rest / doors - 12, h: inner.h, pull: i % 2 ? 'l' : 'r' });
    } else {
      for (let i = 0; i < doors; i++) parts.push({ x: inner.x + (inner.w / doors) * i, y: inner.y, w: inner.w / doors - 12, h: inner.h, pull: i % 2 ? 'l' : 'r' });
    }
    for (const q of parts) {
      body += rect(q.x, q.y, q.w, q.h, panel, `rx="4" stroke="${stroke}" stroke-width="4"`);
      if (q.pull === 'h') body += rect(q.x + q.w / 2 - 50, q.y + 30, 100, 14, 'url(#metal)', 'rx="7"');
      else body += rect(q.pull === 'r' ? q.x + q.w - 34 : q.x + 20, q.y + 40, 14, 90, 'url(#metal)', 'rx="7"');
    }
    body += rect(x0 - 16, top - 40, w + 32, 44, QUARTZ, 'rx="6"');
  }
  for (let i = 0; i < basins; i++) {
    const mx = x0 + (w / basins) * (i + 0.5);
    const y = a.kind === 'console' ? top - 70 : top - 40;
    body += `<path d="M${mx} ${y} v-80 h56" fill="none" stroke="url(#metal)" stroke-width="16" stroke-linecap="round"/>`;
  }
  return svg(body, defs);
}

/* ---------- run ---------- */

async function save(svgText, name) {
  await sharp(Buffer.from(svgText)).jpeg({ quality: 82, mozjpeg: true }).toFile(IMAGE_DIR + name);
}

export async function drawAll() {
  mkdirSync(IMAGE_DIR, { recursive: true });
  const jobs = [];
  for (const p of products) {
    for (const [name, hex] of variantsOf(p)) {
      if (hasRoomView(p)) {
        jobs.push([closeUp(p, hex), imageName(p, name)]);
        jobs.push([roomView(p, hex), imageName(p, name, 'room')]);
      } else if (p.type === 'Cabinet hardware') {
        jobs.push([hardwareImage(p, hex), imageName(p, name)]);
      } else if (p.type === 'Faucets') {
        jobs.push([faucetImage(p, hex), imageName(p, name)]);
      } else {
        jobs.push([vanityImage(p, hex), imageName(p, name)]);
      }
    }
  }
  // Collection and home images reuse a representative room view or drawing.
  const pick = {
    kitchen: ['arden-gloss-subway-tile', 'Sage', 'room'],
    bathroom: ['penn-hex-mosaic', 'White', 'room'],
    'powder-room': ['bellmore-fish-scale-tile', 'Seafoam', 'room'],
    'living-spaces': ['hollis-engineered-oak-plank', 'Honey', 'room'],
    flooring: ['larkfield-wide-plank-oak', 'Raw', 'room'],
    tile: ['holloway-zellige-look-tile', 'Ocean', 'close'],
    'cabinet-hardware': ['coppice-bar-pull-128', 'Brushed brass', 'close'],
    faucets: ['calder-bridge-kitchen-faucet', 'Brushed brass', 'close'],
    vanities: ['hearth-36-single-vanity', 'Forest green', 'close'],
    'free-samples': ['brookmere-luxury-vinyl-plank', 'Driftwood', 'close'],
    'best-sellers': ['hearth-24-single-vanity', 'Natural oak', 'close'],
    'home-hero': ['arden-gloss-subway-tile', 'Clay', 'room'],
    'home-kits': ['hearth-24-single-vanity', 'Forest green', 'close'],
  };
  const extra = {};
  for (const [key, [handle, value, view]] of Object.entries(pick)) {
    const p = products.find((x) => x.handle === handle);
    extra[key] = imageName(p, value, view);
  }
  await Promise.all(jobs.map(([s, n]) => save(s, n)));
  return { count: jobs.length, extra, collections: collections.map((c) => c.handle) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { count } = await drawAll();
  console.log(`Drew ${count} images into shopify/seed/images/`);
}
