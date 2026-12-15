// Builds the Hearthwell Supply 3D fixture models as binary glTF (.glb) from simple shapes:
// lathes (turned profiles), tubes swept along paths and boxes. Every model is original work made
// by this script (see assets/credits.md), well under the 3 MB limit, with no textures.
//
//   node tools/shopify-models.mjs          writes shopify/seed/models/*.glb
//
// Metal parts use the material named "finish" and painted parts the material "body", so the
// theme can recolour them to match the selected Finish or Colour.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const MODEL_DIR = fileURLToPath(new URL('../shopify/seed/models/', import.meta.url));

/* ---------- geometry helpers ---------- */

const SEG = 40;

function lathe(profile, { segments = SEG, at = [0, 0, 0] } = {}) {
  // profile: [[radius, y], ...] from bottom to top, revolved around the Y axis.
  const pos = [];
  const idx = [];
  for (const [r, y] of profile) {
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pos.push([at[0] + r * Math.cos(a), at[1] + y, at[2] + r * Math.sin(a)]);
    }
  }
  const row = segments + 1;
  for (let j = 0; j < profile.length - 1; j++) {
    for (let i = 0; i < segments; i++) {
      const a = j * row + i;
      const b = a + row;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  return { pos, idx };
}

function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function scale(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function norm(a) { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

/** Smooth path through control points (Catmull-Rom), sampled `steps` times per span. */
function curve(points, steps = 10) {
  if (points.length < 3) return points;
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([0, 1, 2].map((k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

function tube(path, radius, { segments = 24, smooth = true, caps = true } = {}) {
  const pts = smooth ? curve(path) : path;
  const pos = [];
  const idx = [];
  let prevN = null;
  for (let i = 0; i < pts.length; i++) {
    const t = norm(sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)]));
    let n = prevN ? norm(sub(prevN, scale(t, prevN[0] * t[0] + prevN[1] * t[1] + prevN[2] * t[2]))) : norm(cross(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
    prevN = n;
    const b = cross(t, n);
    for (let s = 0; s <= segments; s++) {
      const a = (s / segments) * Math.PI * 2;
      pos.push(add(pts[i], add(scale(n, Math.cos(a) * radius), scale(b, Math.sin(a) * radius))));
    }
  }
  const row = segments + 1;
  for (let j = 0; j < pts.length - 1; j++) {
    for (let s = 0; s < segments; s++) {
      const a = j * row + s;
      idx.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  }
  if (caps) {
    for (const [end, flip] of [[0, true], [pts.length - 1, false]]) {
      const c = pos.length;
      pos.push(pts[end]);
      for (let s = 0; s < segments; s++) {
        const a = end * row + s;
        if (flip) idx.push(c, a, a + 1); else idx.push(c, a + 1, a);
      }
    }
  }
  return { pos, idx };
}

function box([w, h, d], [x, y, z]) {
  const hx = w / 2; const hy = h / 2; const hz = d / 2;
  const faces = [
    [[1, 0, 0], [[hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz], [hx, -hy, hz]]],
    [[-1, 0, 0], [[-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz], [-hx, -hy, -hz]]],
    [[0, 1, 0], [[-hx, hy, -hz], [-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz]]],
    [[0, -1, 0], [[-hx, -hy, hz], [-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz]]],
    [[0, 0, 1], [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]]],
    [[0, 0, -1], [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]]],
  ];
  const pos = [];
  const idx = [];
  const nrm = [];
  for (const [n, quad] of faces) {
    const base = pos.length;
    for (const v of quad) {
      pos.push([v[0] + x, v[1] + y, v[2] + z]);
      nrm.push(n);
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  return { pos, idx, nrm };
}

/** Rotate a part 90 degrees about X so a lathe built along Y faces +Z (wall-mounted parts). */
function faceForward(part, pivot = [0, 0, 0]) {
  part.pos = part.pos.map(([x, y, z]) => {
    const dy = y - pivot[1];
    const dz = z - pivot[2];
    return [x, pivot[1] - dz, pivot[2] + dy];
  });
  return part;
}

function smoothNormals(part) {
  if (part.nrm) return part.nrm;
  const acc = part.pos.map(() => [0, 0, 0]);
  for (let i = 0; i < part.idx.length; i += 3) {
    const [a, b, c] = [part.idx[i], part.idx[i + 1], part.idx[i + 2]];
    const n = cross(sub(part.pos[b], part.pos[a]), sub(part.pos[c], part.pos[a]));
    for (const k of [a, b, c]) acc[k] = add(acc[k], n);
  }
  return acc.map(norm);
}

/* ---------- glTF writer ---------- */

const MATERIALS = {
  finish: { baseColorFactor: [0.72, 0.57, 0.25, 1], metallicFactor: 1, roughnessFactor: 0.32 },
  ceramic: { baseColorFactor: [0.97, 0.97, 0.95, 1], metallicFactor: 0, roughnessFactor: 0.15 },
  quartz: { baseColorFactor: [0.93, 0.92, 0.89, 1], metallicFactor: 0, roughnessFactor: 0.35 },
  body: { baseColorFactor: [0.18, 0.29, 0.25, 1], metallicFactor: 0, roughnessFactor: 0.55 },
  dark: { baseColorFactor: [0.12, 0.12, 0.12, 1], metallicFactor: 0, roughnessFactor: 0.6 },
};

function writeGlb(name, parts) {
  // Group parts by material into one primitive each.
  const groups = {};
  for (const { mat, part } of parts) {
    const g = (groups[mat] ||= { pos: [], nrm: [], idx: [] });
    const offset = g.pos.length;
    const normals = smoothNormals(part);
    g.pos.push(...part.pos);
    g.nrm.push(...normals);
    g.idx.push(...part.idx.map((i) => i + offset));
  }
  const chunks = [];
  const bufferViews = [];
  const accessors = [];
  let byteLength = 0;
  const pushView = (typed, target) => {
    const bytes = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength);
    const pad = (4 - (bytes.length % 4)) % 4;
    bufferViews.push({ buffer: 0, byteOffset: byteLength, byteLength: bytes.length, target });
    chunks.push(bytes, Buffer.alloc(pad));
    byteLength += bytes.length + pad;
    return bufferViews.length - 1;
  };
  const materials = [];
  const primitives = [];
  for (const [mat, g] of Object.entries(groups)) {
    const positions = new Float32Array(g.pos.flat());
    const normals = new Float32Array(g.nrm.flat());
    const indices = g.pos.length > 65535 ? new Uint32Array(g.idx) : new Uint16Array(g.idx);
    const min = [0, 1, 2].map((k) => Math.min(...g.pos.map((p) => p[k])));
    const max = [0, 1, 2].map((k) => Math.max(...g.pos.map((p) => p[k])));
    accessors.push({ bufferView: pushView(positions, 34962), componentType: 5126, count: g.pos.length, type: 'VEC3', min, max });
    const posAcc = accessors.length - 1;
    accessors.push({ bufferView: pushView(normals, 34962), componentType: 5126, count: g.pos.length, type: 'VEC3' });
    const nrmAcc = accessors.length - 1;
    accessors.push({ bufferView: pushView(indices, 34963), componentType: indices instanceof Uint32Array ? 5125 : 5123, count: indices.length, type: 'SCALAR' });
    materials.push({ name: mat, pbrMetallicRoughness: MATERIALS[mat], doubleSided: true });
    primitives.push({ attributes: { POSITION: posAcc, NORMAL: nrmAcc }, indices: accessors.length - 1, material: materials.length - 1 });
  }
  const json = {
    asset: { version: '2.0', generator: 'Hearthwell tools/shopify-models.mjs (own work)' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name }],
    meshes: [{ name, primitives }],
    materials,
    accessors,
    bufferViews,
    buffers: [{ byteLength }],
  };
  let jsonBuf = Buffer.from(JSON.stringify(json));
  jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc((4 - (jsonBuf.length % 4)) % 4, 0x20)]);
  const bin = Buffer.concat(chunks);
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(12 + 8 + jsonBuf.length + 8 + bin.length, 8);
  const jsonHead = Buffer.alloc(8);
  jsonHead.writeUInt32LE(jsonBuf.length, 0);
  jsonHead.writeUInt32LE(0x4e4f534a, 4);
  const binHead = Buffer.alloc(8);
  binHead.writeUInt32LE(bin.length, 0);
  binHead.writeUInt32LE(0x004e4942, 4);
  const glb = Buffer.concat([header, jsonHead, jsonBuf, binHead, bin]);
  writeFileSync(`${MODEL_DIR}${name}.glb`, glb);
  return glb.length;
}

/* ---------- parts used by several models (metres) ---------- */

const deckPlate = (x = 0, r = 0.032) => ({ mat: 'finish', part: lathe([[0, 0], [r, 0], [r, 0.006], [r * 0.85, 0.01], [0, 0.01]], { at: [x, 0, 0] }) });
const lever = (base, dir = [0.06, 0.02, 0]) => [
  { mat: 'finish', part: lathe([[0, 0], [0.016, 0], [0.016, 0.03], [0.012, 0.034], [0, 0.034]], { at: base }) },
  { mat: 'finish', part: tube([add(base, [0, 0.03, 0]), add(base, [dir[0] * 0.5, 0.03 + dir[1] * 0.7, dir[2] * 0.5]), add(base, [dir[0], 0.03 + dir[1], dir[2]])], 0.006) },
];
const crossHandle = (base) => [
  { mat: 'finish', part: lathe([[0, 0], [0.014, 0], [0.012, 0.04], [0, 0.04]], { at: base }) },
  { mat: 'finish', part: tube([add(base, [-0.035, 0.042, 0]), add(base, [0.035, 0.042, 0])], 0.006, { smooth: false }) },
  { mat: 'finish', part: tube([add(base, [0, 0.042, -0.035]), add(base, [0, 0.042, 0.035])], 0.006, { smooth: false }) },
  { mat: 'finish', part: lathe([[0, 0], [0.008, 0], [0.008, 0.012], [0, 0.014]], { at: add(base, [0, 0.042, 0]) }) },
];

/* ---------- models ---------- */

export const MODELS = {
  'faucet-basin': {
    alt: 'A compact single-lever basin faucet with a short curved spout',
    parts: () => [
      deckPlate(),
      { mat: 'finish', part: lathe([[0.026, 0.008], [0.024, 0.16], [0.02, 0.17], [0, 0.172]]) },
      { mat: 'finish', part: tube([[0, 0.14, 0], [0.06, 0.15, 0], [0.11, 0.135, 0], [0.12, 0.11, 0]], 0.011) },
      ...lever([0, 0.172, 0], [-0.07, 0.025, 0]),
    ],
  },
  'faucet-pulldown': {
    alt: 'A tall single-lever kitchen faucet with a gooseneck spout and pull-down spray head',
    parts: () => [
      deckPlate(0, 0.036),
      { mat: 'finish', part: lathe([[0.028, 0.008], [0.026, 0.12], [0.02, 0.13], [0.018, 0.14]]) },
      { mat: 'finish', part: tube([[0, 0.13, 0], [0, 0.3, 0], [0.03, 0.39, 0], [0.12, 0.42, 0], [0.2, 0.37, 0], [0.22, 0.3, 0]], 0.014) },
      { mat: 'finish', part: lathe([[0.02, 0.2], [0.021, 0.3], [0.015, 0.305], [0, 0.305]], { at: [0.22, 0, 0] }) },
      { mat: 'dark', part: lathe([[0, 0.199], [0.017, 0.199], [0.017, 0.2], [0, 0.2]], { at: [0.22, 0, 0] }) },
      ...lever([0.028, 0.08, 0], [0.04, 0.06, 0]),
    ],
  },
  'faucet-bridge': {
    alt: 'A bridge kitchen faucet: two cross handles joined by a bar, with a tall gooseneck spout in the middle',
    parts: () => [
      deckPlate(-0.1), deckPlate(0.1),
      { mat: 'finish', part: lathe([[0.018, 0], [0.018, 0.12]], { at: [-0.1, 0, 0] }) },
      { mat: 'finish', part: lathe([[0.018, 0], [0.018, 0.12]], { at: [0.1, 0, 0] }) },
      { mat: 'finish', part: tube([[-0.1, 0.1, 0], [0.1, 0.1, 0]], 0.013, { smooth: false }) },
      { mat: 'finish', part: tube([[0, 0.1, 0], [0, 0.3, 0], [0.02, 0.38, 0], [0.1, 0.41, 0], [0.17, 0.36, 0], [0.18, 0.3, 0]], 0.012) },
      ...crossHandle([-0.1, 0.12, 0]), ...crossHandle([0.1, 0.12, 0]),
    ],
  },
  'faucet-widespread': {
    alt: 'A widespread basin faucet: a curved spout between two separate lever handles',
    parts: () => [
      deckPlate(-0.1, 0.026), deckPlate(0, 0.03), deckPlate(0.1, 0.026),
      { mat: 'finish', part: lathe([[0.022, 0.008], [0.02, 0.09], [0.016, 0.1]]) },
      { mat: 'finish', part: tube([[0, 0.09, 0], [0, 0.15, 0], [0.05, 0.19, 0], [0.11, 0.16, 0], [0.12, 0.12, 0]], 0.011) },
      ...lever([-0.1, 0.008, 0], [-0.05, 0.03, 0.02]),
      ...lever([0.1, 0.008, 0], [0.05, 0.03, 0.02]),
    ],
  },
  'faucet-wall': {
    alt: 'A wall-mounted basin faucet: a round wall plate with a long straight spout and a lever above it',
    parts: () => [
      { mat: 'finish', ...{ part: faceForward(lathe([[0, 0], [0.055, 0], [0.055, 0.008], [0.045, 0.014], [0, 0.014]]), [0, 0, 0]) } },
      { mat: 'finish', part: tube([[0, -0.01, 0.01], [0, -0.01, 0.2]], 0.012, { smooth: false }) },
      { mat: 'finish', part: tube([[0, -0.01, 0.2], [0, -0.04, 0.205]], 0.012, { smooth: false }) },
      { mat: 'finish', part: faceForward(lathe([[0, 0], [0.018, 0], [0.018, 0.04], [0, 0.044]], { at: [0, 0.03, 0.01] }), [0, 0.03, 0.01]) },
      { mat: 'finish', part: tube([[0, 0.03, 0.05], [0, 0.07, 0.07], [0, 0.11, 0.075]], 0.006) },
    ],
  },
  'shower-set': {
    alt: 'A shower set: a round rain head on an arm from the wall, a hand shower on a slide rail and a round valve plate',
    parts: () => [
      { mat: 'finish', part: tube([[0, 2.0, 0], [0, 2.0, 0.3], [0, 1.94, 0.32]], 0.012) },
      { mat: 'finish', part: lathe([[0, 1.9], [0.11, 1.9], [0.115, 1.91], [0.1, 1.925], [0, 1.93]], { at: [0, 0, 0.32] }) },
      { mat: 'finish', part: tube([[0.35, 0.9, 0.03], [0.35, 1.6, 0.03]], 0.011, { smooth: false }) },
      { mat: 'finish', part: tube([[0.35, 1.35, 0.03], [0.35, 1.35, 0.07], [0.33, 1.32, 0.09], [0.31, 1.22, 0.1]], 0.014) },
      { mat: 'finish', part: lathe([[0.02, 1.4], [0.032, 1.4], [0.032, 1.42], [0, 1.42]], { at: [0.31, 0, 0.1] }) },
      { mat: 'finish', part: faceForward(lathe([[0, 0], [0.09, 0], [0.09, 0.008], [0, 0.01]], { at: [0, 1.1, 0] }), [0, 1.1, 0]) },
      { mat: 'finish', part: faceForward(lathe([[0, 0.008], [0.035, 0.008], [0.03, 0.05], [0, 0.055]], { at: [0, 1.1, 0] }), [0, 1.1, 0]) },
    ],
  },
  'vanity-24': {
    alt: 'A 24 inch vanity with two doors, a quartz top, an undermount basin and a brass faucet',
    parts: () => [
      { mat: 'body', part: box([0.6, 0.78, 0.46], [0, 0.39, 0]) },
      { mat: 'body', part: box([0.27, 0.62, 0.02], [-0.142, 0.42, 0.235]) },
      { mat: 'body', part: box([0.27, 0.62, 0.02], [0.142, 0.42, 0.235]) },
      { mat: 'dark', part: box([0.56, 0.06, 0.02], [0, 0.03, 0.225]) },
      { mat: 'finish', part: box([0.012, 0.1, 0.014], [-0.03, 0.62, 0.252]) },
      { mat: 'finish', part: box([0.012, 0.1, 0.014], [0.03, 0.62, 0.252]) },
      { mat: 'quartz', part: box([0.62, 0.03, 0.48], [0, 0.795, 0]) },
      { mat: 'ceramic', part: lathe([[0.15, 0.811], [0.14, 0.805], [0.1, 0.79], [0, 0.785]], { at: [0, 0, 0.02] }) },
      { mat: 'finish', part: lathe([[0.022, 0.81], [0.02, 0.93], [0, 0.935]], { at: [0, 0, -0.17] }) },
      { mat: 'finish', part: tube([[0, 0.91, -0.17], [0, 0.94, -0.12], [0, 0.92, -0.07], [0, 0.89, -0.06]], 0.01) },
    ],
  },
};

export function buildAll() {
  mkdirSync(MODEL_DIR, { recursive: true });
  const sizes = {};
  for (const [name, model] of Object.entries(MODELS)) sizes[name] = writeGlb(name, model.parts());
  return sizes;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const sizes = buildAll();
  for (const [name, bytes] of Object.entries(sizes)) console.log(`${name}.glb  ${(bytes / 1024).toFixed(1)} KB`);
}
