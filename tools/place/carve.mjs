// Carves the mountains and writes them to web/place/rock.bin and rock-fine.bin.  node tools/place/carve.mjs [--voxel 1.2] [--faces 120000]
//
// The composition is by hand (RIDGES): ranges that rise to a host peak and step down to the water, with gaps between where
// the far country shows. Along each ridge stand blocks of rock, each cut by its own few planes at its own angles, with
// smaller blocks leaning on their flanks, so that one mountain is many crowns, one behind another, as in the scroll. The
// solid is worked out on a grid, skinned, and thinned to the faces that matter from the lake. Each point of the skin also
// carries: how near the crown of its own block it is, how the surface bends, which paint, and how high the rock stands
// round it in eight directions, which gives open sky and the mountains' shadows on each other for any sun.
// (Claude Opus 5.6.)
import { writeFileSync, readFileSync } from "node:fs"; import { gzipSync } from "node:zlib"; import { registerHooks } from "node:module"; import { pathToFileURL, fileURLToPath } from "node:url"; import path from "node:path";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), at = p => pathToFileURL(path.join(ROOT, p)).href;
registerHooks({ resolve: (s, c, next) => (s === "three" ? { url: at("web/vendor/three/three.module.min.js"), shortCircuit: true } : s.startsWith("/shared/") ? { url: at(s.slice(1)), shortCircuit: true } : s.startsWith("/place/") ? { url: at("web" + s), shortCircuit: true } : next(s, c)) });
globalThis.CARVING = true;                                                   // mountains.js: don't look for the file we're making
const { heightAt, shoreAt } = await import(at("web/place/land.js")), { LEDGE, PILLARS, PLACES, FACE } = await import(at("shared/shore.js"));
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i < 0 ? d : +process.argv[i + 1]; }, VOX = arg("voxel", 1.2), FACES = arg("faces", 120000), t0 = Date.now(), say = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + " s", ...a);
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// Smooth noise, about -0.8..0.8.
const PERM = new Uint8Array(512), GX = new Float32Array(256), GY = new Float32Array(256), GZ = new Float32Array(256);
{ const r = rng(3), p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) PERM[i] = p[i & 255]; for (let i = 0; i < 256; i++) { const z = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - z * z); GX[i] = Math.cos(a) * q; GY[i] = Math.sin(a) * q; GZ[i] = z; } }
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), a = x - i, b = y - j, c = z - k, u = a * a * a * (a * (a * 6 - 15) + 10), v = b * b * b * (b * (b * 6 - 15) + 10), w = c * c * c * (c * (c * 6 - 15) + 10), X = i & 255, Y = j & 255, Z = k & 255;
  const g = (dx, dy, dz) => { const h = PERM[PERM[PERM[(X + dx) & 255] + ((Y + dy) & 255)] + ((Z + dz) & 255)]; return GX[h] * (a - dx) + GY[h] * (b - dy) + GZ[h] * (c - dz); };
  const x00 = mix(g(0, 0, 0), g(1, 0, 0), u), x10 = mix(g(0, 1, 0), g(1, 1, 0), u), x01 = mix(g(0, 0, 1), g(1, 0, 1), u), x11 = mix(g(0, 1, 1), g(1, 1, 1), u); return mix(mix(x00, x10, v), mix(x01, x11, v), w) * 1.35;
}

// ---- the composition: x, z, height, radius along each ridge; tall: how sheer; hue: 0 green .. 1 blue
const HIGH = 0.86, RIDGES = [
  // the host, north-east, coming down west to the water and south to the hills
  { line: [[176, -122, 150, 30], [146, -98, 132, 26], [122, -92, 96, 20], [100, -96, 62, 15], [80, -101, 34, 11]], hue: 0.7 },
  { line: [[158, -84, 104, 22], [150, -52, 74, 18], [144, -24, 46, 15], [140, 0, 26, 12]], hue: 0.35 },
  { line: [[222, -104, 128, 36], [212, -46, 104, 32], [218, 12, 74, 28]], hue: 0.8, back: true },
  // north: lower, then a gap
  { line: [[50, -136, 62, 17], [28, -146, 92, 21], [4, -152, 58, 18], [-18, -148, 28, 13]], hue: 0.5, gone: true },          // where the great face is now: HAIR, below
  { line: [[74, -214, 118, 34], [18, -232, 92, 32]], hue: 0.8, back: true },
  // north-west, over the town: a leaning crag
  { line: [[-70, -158, 46, 16], [-92, -142, 80, 19], [-112, -126, 118, 23], [-134, -104, 70, 19], [-150, -80, 36, 14]], hue: 0.75, lean: [0.35, 0.25] },
  { line: [[-150, -188, 124, 34], [-204, -128, 92, 32]], hue: 0.7, back: true },
  // west: low, so there's sky for the sun to go down in
  { line: [[-166, -34, 24, 13], [-172, -6, 46, 17], [-170, 24, 32, 15], [-160, 50, 18, 11]], hue: 0.4 },
  { line: [[-226, -56, 60, 28], [-238, 4, 86, 32], [-226, 70, 62, 28]], hue: 0.7, back: true },
  // south-west and south, behind the willow hills
  { line: [[-128, 96, 40, 15], [-106, 118, 86, 21], [-76, 140, 58, 18], [-46, 154, 32, 14]], hue: 0.6 },
  { line: [[4, 178, 44, 18], [34, 180, 104, 24], [62, 172, 70, 19], [84, 158, 36, 14]], hue: 0.45, lean: [-0.3, 0] },
  { line: [[-40, 234, 84, 34], [110, 226, 112, 34]], hue: 0.8, back: true },
  // south-east: a pair of needles and what fell from them
  { line: [[112, 124, 40, 12], [128, 108, 104, 14], [146, 88, 72, 13], [158, 62, 34, 12]], hue: 0.65, tall: 1.4 },
  { line: [[200, 120, 86, 30], [212, 66, 60, 26]], hue: 0.7, back: true },
];

const rocks = []; let R0 = rng(1113);
// One block: a few sheer sides, each at its own lean, and a crown of tilted planes.
function block(x, z, H, R, { hue = 0.5, tall = 1, lean = [0, 0], flat = false, kind, back = false, deep = 0 } = {}) {
  const r = R0, n = 5 + Math.floor(r() * 3), a0 = r() * TAU, sides = [], tops = [], K = kind ?? r(), crest = r() * TAU;
  for (let i = 0; i < n; i++) { const a = a0 + (i + (r() - 0.5) * 0.7) / n * TAU, taper = (flat ? 0.04 + 0.22 * r() : 0.22 + 0.5 * r()) / tall; sides.push({ c: Math.cos(a), s: Math.sin(a), a: 0.80 + 0.28 * r() + taper * 0.35, t: taper, n: 1 / Math.hypot(1, taper * R / H) }); }
  // a slab with a tilted top, a wedge with a crest, or a pointed one
  const plane = (a, g) => tops.push({ x: Math.cos(a) * g, z: Math.sin(a) * g, n: 1 / Math.hypot(1, g) });
  if (flat) plane(0, 0); else if (K < 0.40) { plane(crest, 0.35 + 0.4 * r()); plane(crest + 2 + r(), 0.3 + 0.8 * r()); } else if (K < 0.75) { const s = 0.9 + 1.0 * r(); plane(crest, s); plane(crest + Math.PI + (r() - 0.5), s * (0.5 + r())); plane(crest + 1.57, 0.25 + 0.5 * r()); } else for (let i = 0; i < 3; i++) plane(crest + i * 2.1 + r() * 0.6, 1.5 + 1.6 * r());
  const q = { x, z, H, R, y0: -3, sides, tops, lx: lean[0] * R, lz: lean[1] * R, seed: r() * 100, hue: clamp(hue + (r() - 0.5) * 0.9), shear: (r() - 0.5) * 0.9, rib: flat ? 1.5 : 0.8 + 0.6 * r(), flare: flat ? 0.16 : 0.26 + 0.34 * r(), flat, back, deep, span: Math.min(H, 9 + 0.50 * H) };
  q.reach = R * 1.9 + Math.hypot(q.lx, q.lz); rocks.push(q); return q;
}
const crowded = PLACES.filter(p => !p.aloft && !p.afloat && !p.later), clear = (x, z, r) => crowded.every(p => Math.hypot(p.x - x, p.z - z) > r * 1.5 + 9) && shoreAt(x, z) > r * 0.55 + (Math.hypot(x, z) < 120 ? 2 : 0);
for (const g of RIDGES) {
  const from = rocks.length;
  const L = g.line, r = R0; for (let i = 0; i < L.length; i++) {
    const [x, z, h, rad] = L[i], o = { hue: g.hue, tall: g.tall, lean: g.lean, back: g.back }, H = h * HIGH, top = block(x, z, H, rad, { ...o, kind: h > 80 ? 0.45 + 0.5 * r() : undefined });
    // between this and the next along the ridge, a shoulder or two
    if (i < L.length - 1) { const [x2, z2, h2, r2] = L[i + 1], n = g.back ? 1 : 2; for (let k = 1; k <= n; k++) { const t = k / (n + 1) + (r() - 0.5) * 0.15, R = mix(rad, r2, t) * (0.55 + 0.2 * r()), px = mix(x, x2, t) + (r() - 0.5) * rad * 0.6, pz = mix(z, z2, t) + (r() - 0.5) * rad * 0.6; if (clear(px, pz, R)) block(px, pz, mix(h, h2, t) * HIGH * (0.62 + 0.36 * r()), R, o); } }
    // what leans on it, most of it on the side toward the lake, lower and smaller going down
    const face = Math.atan2(-z, -x), n = g.back ? 7 : 10 + Math.round(rad * 0.35); for (let k = 0; k < n; k++) { const a = face + (r() + r() - 1) * (g.back ? 1.7 : 2.6), u = (k + r()) / n, d = rad * (0.42 + 0.95 * u) * (0.85 + 0.3 * r()), R = rad * mix(0.52, 0.22, u) * (0.75 + 0.5 * r()), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, hh = H * mix(0.92, 0.14, u ** 0.8) * (0.75 + 0.35 * r()); if (!clear(px, pz, R)) continue; block(px, pz, Math.max(hh, R * 0.9), R, { ...o, lean: [(r() - 0.5) * 0.5, (r() - 0.5) * 0.5], deep: 1 }); }
    // the near ones have boulders at their feet
    if (!g.back) for (let k = 0; k < 6; k++) { const a = face + (r() - 0.5) * 2.8, d = rad * (1.15 + 0.7 * r()), R = 1.8 + rad * 0.12 * (0.5 + r()), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (clear(px, pz, R)) block(px, pz, R * (1.1 + 1.6 * r()), R, { ...o, deep: 2 }); }
  }
  if (g.gone) rocks.length = from;                                             // still drawn from the same chances, so that nothing after it changes
}
// the ledge people fly to, with the mountain behind it, and the two rocks standing in the lake
{ const o = { hue: 0.55 }; const L = block(LEDGE.x, LEDGE.z, LEDGE.y + 3, 10.5, { ...o, flat: true }), [bx, bz, bd] = LEDGE.brow;
  // Cut back on the side toward the lake, so that someone standing there has it below them; and small crags behind, to stand against.
  L.still = 0.35; L.sides = L.sides.filter(e => e.c * bx + e.s * bz < 0.55); L.sides.push({ c: bx, s: bz, a: (bd + 0.5) / 10.5, t: 0.03, n: 1 }, { c: 0.10, s: 0.995, a: 0.86, t: 0.10, n: 1 }, { c: -0.72, s: -0.69, a: 0.80, t: 0.10, n: 1 });
  block(119.5, -66, 78, 12, { ...o, kind: 0.9 }); block(112.5, -61, 58, 3.9, { ...o, hue: 0.9, kind: 0.9 }); block(108.2, -61.8, 53.5, 3.0, { ...o, hue: 0.1, kind: 0.6 }); block(113.6, -55, 54.5, 3.5, { ...o, hue: 0.3, kind: 0.6 }); block(111.8, -49.6, 50.2, 2.7, { ...o, hue: 0.8, kind: 0.9 }); block(104.6, -61.6, 49.4, 2.1, { ...o, hue: 0.7, kind: 0.2 }); block(110, -45, 47.6, 2.6, { ...o, hue: 0.5, kind: 0.2 });
  block(112, -43, 34, 8, o); block(108, -66, 47, 6.5, o); block(96.5, -63, 30, 6.5, o); block(LEDGE.x + bx * 7.6, LEDGE.z + bz * 7.6, LEDGE.y - 5, 3.6, { ...o, hue: 0.8, kind: 0.2 }); block(98, -43, 24, 5.5, { ...o, hue: 0.2 }); block(123, -46, 52, 10, o); block(91, -50, 13, 5, o);
  const [a, b] = PILLARS; block(a.x, a.z, a.y + 3, a.r + 1.2, { ...o, flat: true }); block(a.x + 7.5, a.z - 6.5, 41, 5, { ...o, kind: 0.6 }); block(a.x + 9, a.z + 2, 21, 5, o); block(a.x - 7.5, a.z - 5, 17, 4.6, { ...o, hue: 0.1 }); block(a.x + 1, a.z - 10, 27, 5, { ...o, hue: 0.2 }); block(a.x + 5, a.z + 8, 9, 3.8, o); block(a.x - 9, a.z + 4, 6, 3, o); block(a.x - 14, a.z - 7, 5, 3, o);
  block(b.x, b.z, b.y + 3, b.r + 1.2, { ...o, flat: true }); block(b.x - 6.5, b.z - 5, 30, 4.4, { ...o, hue: 0.9, kind: 0.9 }); block(b.x - 8, b.z + 3, 14, 4.2, o); block(b.x + 5, b.z - 7, 12, 4, { ...o, hue: 0.1 }); block(b.x + 4, b.z + 7, 5, 2.8, o); block(b.x + 12, b.z - 4, 3.5, 2.4, o); }
// The sleeper's hair is the mountain: swept up from the brow and back, higher behind, and down past the temples on both sides. x from
// its middle, z from the front of its jaw, height, radius.
{ R0 = rng(4127); const HAIR = [
    [0, -4.8, 43, 5.4, 0.9], [-7, -5.6, 42, 5.0, 1.0], [7.6, -5.6, 43.5, 5.2, 0.7], [-13, -8, 40, 4.8, 0.8], [13.8, -8, 41, 5.0, 1.0],     [0, -25, 60, 13, 0.95], [-12, -23, 55, 10.5, 0.7], [13, -24, 57, 11, 1.0], [-24, -25, 47, 11, 0.95], [26, -26, 50, 12, 0.6], [2, -46, 72, 17, 0.8], [-20, -52, 54, 15, 0.5], [26, -54, 62, 17, 0.9],
    [-5, -14.5, 45, 5.2, 0.9], [6, -14, 46.5, 5.4, 1.0], [-13, -13, 42, 5.0, 1.0], [14, -13, 43, 5.0, 0.8], [-19, -9.5, 38, 4.6, 0.9], [19.6, -9, 39, 4.7, 1.0],
    [-21.4, -4.5, 32, 4.0, 0.7], [21.8, -4, 33.5, 4.1, 0.95], [-21.8, 0.2, 24, 3.4, 1.0], [22, 0.6, 22.5, 3.4, 0.6], [-23.4, 3.6, 15, 3.0, 0.6], [23.8, 4, 16.5, 3.1, 0.9], [-26.5, -9, 34, 6, 0.8], [27.5, -9, 36, 6.4, 0.7],
    [-27.5, 0, 20, 4.6, 0.3], [28.6, 0.6, 21, 4.8, 0.9], [-34, -14, 27, 8, 0.6], [37, -15, 30, 8.5, 0.8], [-31.5, 4.5, 9.5, 3.4, 0.7], [32.6, 5, 10.5, 3.6, 0.4], [-46, -24, 17, 7, 0.6], [50, -26, 20, 8, 0.8], [-37, -2, 13, 5, 0.4], [40, -3, 15, 5.4, 0.7], [58, -36, 12, 7, 0.4], [-54, -32, 10, 6, 0.8]];
  for (const [x, z, h, r, hue] of HAIR) block(FACE.x + (z > -12 && Math.abs(x) < 24 && Math.abs(x) > 15 ? x * 0.92 : x), FACE.z + z - (z > -12 ? 1.6 : 1.5), h, r, { hue: hue, tall: 1.35, lean: [-Math.sign(x) * 0.16, -0.12], kind: x === 0 || Math.abs(x) < 7 ? 0.5 : undefined }); }
say(rocks.length, "blocks");
// Nothing comes through the face, into its mouth, or up through the court: how far in metres a point is outside what's kept clear there.
const { metres: FM, foot: FF, rows: FD } = JSON.parse(readFileSync(path.join(ROOT, "art/gate/depths.json"), "utf8")), FN = FD.length;
function kept(x, y, z) {
  const u = x - FACE.x, v = z - FACE.z, court = Math.hypot(x - FACE.court.x, z - FACE.court.z) - FACE.court.r - 1.2; if (Math.abs(u) > 24 || v < -30 || v > 26) return v > -6 ? court : 9;
  let out = v > -4 ? court : 9; if (Math.abs(u) < 9.5 && y < 13) out = Math.min(out, -13 - v);
  const i = Math.floor((u / FM + 0.5) * FN), j = Math.floor((1 - (y - FACE.y + FF) / FM) * FN); if (i >= 0 && j >= 0 && i < FN && j < FN) { const d = FD[j][i]; if (d > -90) out = Math.min(out, d - 1.6 - v); } return out;
}

// ---- the solid. In metres, about: more than 0 inside.
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
function inBlock(q, x, y, z) {
  const R = q.R, u = clamp((y - q.y0) / q.H, -0.2, 1.3), f = 1 / (R * 1.15), s = q.seed, still = q.still ?? 1, wob = R * (q.flat ? 0.16 : 0.22) * still;
  const nx = noise(x * f + s, y * f * 0.6, z * f), nz = noise(x * f, y * f * 0.6 + s, z * f + 40), qx = x - q.x - q.lx * u + nx * wob, qz = z - q.z - q.lz * u + nz * wob, fl = 1 + q.flare * Math.max(0, 1 - u * 1.15) ** 2.4;
  let m = 1e3; const k = Math.min(3.2, R * 0.16); for (const e of q.sides) m = smin(m, (e.a * R * fl - e.t * u * R - e.c * qx - e.s * qz) * e.n, k);
  let t = 1e3; const Y = q.y0 + q.H - y; for (const e of q.tops) t = smin(t, (Y - (q.flat ? 0 : e.x * qx + e.z * qz)) * e.n, k); if (m < -4 || t < -4) return Math.min(m, t);
  // folds that run down the rock, slanting, gathered into sharp creases; and broken ledges across them
  const l = 1.5 + R * 0.17, c = R * 0.95 / l, h = Math.hypot(qx, qz) + 1e-3, sl = y * q.shear * 0.55 / l, ca = qx / h * c, sa = qz / h * c, big = smin(Math.abs(noise(ca + s, y / (l * 9), sa + sl)), 0.33, 0.12), mid = smin(Math.abs(noise(ca * 2.3 + s, y / (l * 6) + 9, sa * 2.3 + sl * 2)), 0.34, 0.12), body = smooth(0.0, 0.18, u) * mix(1, 0.55, smooth(0.75, 1, u));
  m += ((big * 3.1 - 0.62) * R * 0.155 + (mid * 2.4 - 0.5) * R * 0.040) * q.rib * still * body;
  if (R < 14) { const g = noise(x * 0.62 + s, y * 0.30, z * 0.62), g2 = noise(x * 1.5, y * 0.8 + s, z * 1.5); m += (Math.abs(g) * 0.55 + Math.abs(g2) * 0.22 - 0.16) * Math.min(1, R * 0.13) * body; }                              // small faces, for those one can come close to
  const S = 3.6 + R * 0.36, L = (y + qx * q.shear * 0.5 + qz * (q.shear * 0.3 - 0.1) + noise(x * 0.09, y * 0.05, z * 0.09 + s) * S * 0.8) / S, fr = L - Math.floor(L), step = noise(x * 0.055 + s, y * 0.06, z * 0.055); m += (smooth(0, 0.22, fr) - fr) * R * 0.15 * smooth(0.02, 0.26, step) * body;
  if (!q.flat) t += (big * 1.6 - 0.4) * Math.min(3, R * 0.12) + noise(x * 0.16, 3, z * 0.16) * Math.min(1.4, R * 0.08);
  return smin(m, t, q.flat ? 1.2 : k * 1.1);
}
const X0 = -290, X1 = 290, Y0 = -4, Y1 = 146, NEAR = [[LEDGE.x + 3, LEDGE.z - 2, 17, 0.42], ...PILLARS.map(p => [p.x, p.z, 13, 0.8]), [FACE.x, FACE.z - 10, 27, 0.9]];
const lines = (a, b, at) => { const L = [a]; while (L.at(-1) < b) L.push(L.at(-1) + at(L.at(-1))); return Float64Array.from(L); }, step = (v, c) => NEAR.reduce((m, q) => Math.min(m, mix(q[3], VOX, smooth(q[2], q[2] + 9, Math.abs(v - q[c])))), VOX);
const XS = lines(X0, X1, v => step(v, 0)), ZS = lines(X0, X1, v => step(v, 1)), YS = lines(Y0, Y1, v => mix(0.42, VOX, smooth(8, 16, Math.abs(v - LEDGE.y - 3)))), NX = XS.length, NY = YS.length, NZ = ZS.length, after = (L, v) => { let a = 0, b = L.length - 1; while (a < b) { const m = (a + b) >> 1; L[m] < v ? (a = m + 1) : (b = m); } return a; };
const F = new Float32Array(NX * NY * NZ).fill(-3), id = (i, j, k) => (k * NX + i) * NY + j, UNION = 0.9;
const smax = (a, b, k) => -smin(-a, -b, k);
for (const q of rocks) { const i0 = after(XS, q.x - q.reach), i1 = after(XS, q.x + q.reach), k0 = after(ZS, q.z - q.reach), k1 = after(ZS, q.z + q.reach), j1 = after(YS, q.y0 + q.H + R0over(q)); for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) { const x = XS[i], z = ZS[k]; for (let j = 0; j <= j1; j++) { const v = inBlock(q, x, YS[j], z); if (v < -3) continue; const o = id(i, j, k); F[o] = Math.min(8, smax(F[o], v, UNION)); } } }
for (let k = after(ZS, FACE.z - 32), e = after(ZS, FACE.z + 28); k <= e; k++) for (let i = after(XS, FACE.x - 26), f = after(XS, FACE.x + 26); i <= f; i++) for (let j = 0; j < NY; j++) { const o = id(i, j, k); if (F[o] > -3) F[o] = Math.min(F[o], kept(XS[i], YS[j], ZS[k])); }
function R0over(q) { return q.flat ? 2 : 4 + q.R * 0.5; }
say("solid", NX, NY, NZ);

// ---- its skin: one point in each cell the surface goes through, at the middle of the crossings
let V = [], T = []; {
  const cell = new Int32Array(NX * NY * NZ).fill(-1), E = [[0, 0, 0, 1, 0, 0], [0, 1, 0, 1, 1, 0], [0, 0, 1, 1, 0, 1], [0, 1, 1, 1, 1, 1], [0, 0, 0, 0, 1, 0], [1, 0, 0, 1, 1, 0], [0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1], [0, 0, 0, 0, 0, 1], [1, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 1], [1, 1, 0, 1, 1, 1]];
  for (let k = 0; k < NZ - 1; k++) for (let i = 0; i < NX - 1; i++) for (let j = 0; j < NY - 1; j++) { const o = id(i, j, k), a = F[o] > 0; if (a === F[o + 1] > 0 && a === F[o + NY] > 0 && a === F[o + NY + 1] > 0 && a === F[o + NX * NY] > 0 && a === F[o + NX * NY + 1] > 0 && a === F[o + NX * NY + NY] > 0 && a === F[o + NX * NY + NY + 1] > 0) continue;
    let x = 0, y = 0, z = 0, n = 0; for (const [a1, b1, c1, a2, b2, c2] of E) { const p = F[id(i + a1, j + b1, k + c1)], q = F[id(i + a2, j + b2, k + c2)]; if (p > 0 === q > 0) continue; const t = p / (p - q); x += mix(a1, a2, t); y += mix(b1, b2, t); z += mix(c1, c2, t); n++; } cell[o] = V.length / 3; V.push(mix(XS[i], XS[i + 1], x / n), mix(YS[j], YS[j + 1], y / n), mix(ZS[k], ZS[k + 1], z / n)); }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? T.push(a, c, b, a, d, c) : T.push(a, b, c, a, c, d); };
  for (let k = 1; k < NZ - 1; k++) for (let i = 1; i < NX - 1; i++) for (let j = 1; j < NY - 1; j++) { const o = id(i, j, k), p = F[o] > 0, a = NY, b = NX * NY; if (p !== F[o + a] > 0) quad(cell[o], cell[o - 1], cell[o - 1 - b], cell[o - b], !p); if (p !== F[o + 1] > 0) quad(cell[o], cell[o - b], cell[o - b - a], cell[o - a], !p); if (p !== F[o + b] > 0) quad(cell[o], cell[o - a], cell[o - a - 1], cell[o - 1], !p); }
}
V = Float64Array.from(V); say("skin", V.length / 3, "points", T.length / 3, "faces");

// ---- leave out the skin of hollows shut inside the rock: those turn their faces inward, so their volume comes out below nothing
{ const up = Int32Array.from({ length: V.length / 3 }, (_, i) => i), root = v => { while (up[v] !== v) v = up[v] = up[up[v]]; return v; }; for (let t = 0; t < T.length; t += 3) { up[root(T[t])] = root(T[t + 1]); up[root(T[t + 1])] = root(T[t + 2]); }
  const vol = new Float64Array(up.length); for (let t = 0; t < T.length; t += 3) { const [a, b, c] = [T[t] * 3, T[t + 1] * 3, T[t + 2] * 3]; vol[root(T[t])] += (V[a] * (V[b + 1] * V[c + 2] - V[b + 2] * V[c + 1]) - V[a + 1] * (V[b] * V[c + 2] - V[b + 2] * V[c]) + V[a + 2] * (V[b] * V[c + 1] - V[b + 1] * V[c])) / 6; }
  const n = T.length; T = T.filter((_, i) => vol[root(T[i - i % 3])] > 0); say("hollows left out:", (n - T.length) / 3, "faces of", n / 3); }

// ---- leave out what's under the ground, and what faces away from everywhere anyone can be
const EYES = []; for (const [r, y] of [[0, 2], [40, 2], [80, 3], [100, 40], [148, 3], [148, 88], [60, 88]]) for (let i = 0; i < (r ? 20 : 1); i++) EYES.push([Math.cos(i / 20 * TAU) * r, y, Math.sin(i / 20 * TAU) * r]);
{ const g = new Map(), low = v => { if (!g.has(v)) g.set(v, V[v * 3 + 1] < heightAt(V[v * 3], V[v * 3 + 2]) - 1.2); return g.get(v); }, out = [], near1 = new Uint8Array(V.length / 3);
  for (let t = 0; t < T.length; t += 3) { const [a, b, c] = [T[t], T[t + 1], T[t + 2]]; if (V[a * 3 + 1] < 14 && low(a) && low(b) && low(c)) continue; const p = [0, 1, 2].map(k => (V[a * 3 + k] + V[b * 3 + k] + V[c * 3 + k]) / 3), u = [0, 1, 2].map(k => V[b * 3 + k] - V[a * 3 + k]), v = [0, 1, 2].map(k => V[c * 3 + k] - V[a * 3 + k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; const s = EYES.some(e => { const d = [e[0] - p[0], e[1] - p[1], e[2] - p[2]]; return (n[0] * d[0] + n[1] * d[1] + n[2] * d[2]) / l > 0; }); if (s) near1[a] = near1[b] = near1[c] = 1; out.push(a, b, c); }
  for (let k = 0; k < 3; k++) { const more = near1.slice(); for (let t = 0; t < out.length; t += 3) if (near1[out[t]] || near1[out[t + 1]] || near1[out[t + 2]]) more[out[t]] = more[out[t + 1]] = more[out[t + 2]] = 1; near1.set(more); }
  T = []; for (let t = 0; t < out.length; t += 3) if (near1[out[t]] && near1[out[t + 1]] && near1[out[t + 2]]) T.push(out[t], out[t + 1], out[t + 2]); say("seen", T.length / 3, "faces"); }

// ---- thinning: fold up whichever edge changes the shape least, counting change by how near the lake it is
const nearness = (x, y, z) => { const d = Math.max(28, Math.hypot(Math.max(0, Math.hypot(x, z) - 45), y * 0.6)); const by = NEAR.reduce((m, q) => Math.max(m, (q[3] < 0.5 ? 90 : q[0] === FACE.x ? 1.2 : 5) * smooth(q[2] * 1.5, q[2] * 0.7, Math.hypot(x - q[0], z - q[1])) * (q[3] < 0.5 ? smooth(LEDGE.y - 12, LEDGE.y - 4, y) * smooth(LEDGE.y + 26, LEDGE.y + 12, y) : 1)), 0); return (1 + by) / (d * d); };
function thin(T, want) {
  const n = V.length / 3, nt = T.length / 3, tri = Int32Array.from(T), dead = new Uint8Array(nt), Q = new Float64Array(n * 10), around = Array.from({ length: n }, () => []), stamp = new Int32Array(n); let left = nt;
  const add = (v, a, b, c, d, w) => { const o = v * 10; Q[o] += a * a * w; Q[o + 1] += a * b * w; Q[o + 2] += a * c * w; Q[o + 3] += a * d * w; Q[o + 4] += b * b * w; Q[o + 5] += b * c * w; Q[o + 6] += b * d * w; Q[o + 7] += c * c * w; Q[o + 8] += c * d * w; Q[o + 9] += d * d * w; };
  const normal = (a, b, c) => { const ux = V[b * 3] - V[a * 3], uy = V[b * 3 + 1] - V[a * 3 + 1], uz = V[b * 3 + 2] - V[a * 3 + 2], vx = V[c * 3] - V[a * 3], vy = V[c * 3 + 1] - V[a * 3 + 1], vz = V[c * 3 + 2] - V[a * 3 + 2]; return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; };
  const edges = new Map(), key = (a, b) => (a < b ? a * n + b : b * n + a);
  for (let t = 0; t < nt; t++) { const [a, b, c] = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]], N = normal(a, b, c), l = Math.hypot(...N) || 1e-9, d = -(N[0] * V[a * 3] + N[1] * V[a * 3 + 1] + N[2] * V[a * 3 + 2]) / l, w = l * 0.5 * nearness(V[a * 3], V[a * 3 + 1], V[a * 3 + 2]); for (const v of [a, b, c]) { add(v, N[0] / l, N[1] / l, N[2] / l, d, w); around[v].push(t); } for (const [p, q] of [[a, b], [b, c], [c, a]]) edges.set(key(p, q), (edges.get(key(p, q)) ?? 0) + 1); }
  const rim = new Uint8Array(n); for (const [k, m] of edges) if (m === 1) { rim[Math.floor(k / n)] = rim[k % n] = 1; }
  const err = (o, p) => { const x = V[p * 3], y = V[p * 3 + 1], z = V[p * 3 + 2], q = i => Q[o * 10 + i] + Q[p * 10 + i]; return q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9); };
  // a heap of [cost, from, to, stamp]
  const H = [], up = i => { const e = H[i]; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= e[0]) break; H[i] = H[p]; i = p; } H[i] = e; }, push = e => { H.push(e); up(H.length - 1); }, pop = () => { const top = H[0], e = H.pop(); if (H.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= e[0]) break; H[i] = H[c]; i = c; } H[i] = e; } return top; };
  const offer = (a, b) => { if (rim[a] !== rim[b]) { if (rim[a]) [a, b] = [b, a]; } else if (err(b, a) < err(a, b)) [a, b] = [b, a]; const d = (V[a * 3] - V[b * 3]) ** 2 + (V[a * 3 + 1] - V[b * 3 + 1]) ** 2 + (V[a * 3 + 2] - V[b * 3 + 2]) ** 2; push([err(a, b) + d * 2e-8 + (rim[a] ? 1e-3 : 0), a, b, stamp[a] + stamp[b]]); };       // a goes, b stays
  for (const k of edges.keys()) offer(Math.floor(k / n), k % n); edges.clear();
  while (left > want && H.length) {
    const [, a, b, s] = pop(); if (stamp[a] < 0 || stamp[b] < 0 || stamp[a] + stamp[b] !== s) continue;
    let ok = true, shared = 0; for (const t of around[a]) { if (dead[t]) continue; const o = t * 3, has = tri[o] === b || tri[o + 1] === b || tri[o + 2] === b; if (has) { shared++; continue; } const p = [tri[o], tri[o + 1], tri[o + 2]], N = normal(...p), M = normal(...p.map(v => (v === a ? b : v))), l = Math.hypot(...N) * Math.hypot(...M); if (l < 1e-9 || N[0] * M[0] + N[1] * M[1] + N[2] * M[2] < 0.25 * l) { ok = false; break; } } if (!ok || shared > 2) continue;
    for (const t of around[a]) { if (dead[t]) continue; const o = t * 3; if (tri[o] === b || tri[o + 1] === b || tri[o + 2] === b) { dead[t] = 1; left--; } else { for (let k = 0; k < 3; k++) if (tri[o + k] === a) tri[o + k] = b; around[b].push(t); } }
    for (let k = 0; k < 10; k++) Q[b * 10 + k] += Q[a * 10 + k]; stamp[a] = -1e9; stamp[b]++; around[a] = null; around[b] = around[b].filter(t => !dead[t]); const seen = new Set(); for (const t of around[b]) for (let k = 0; k < 3; k++) { const v = tri[t * 3 + k]; if (v !== b && !seen.has(v)) { seen.add(v); offer(b, v); } }
  }
  const out = []; for (let t = 0; t < nt; t++) if (!dead[t]) out.push(tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]); return out;
}
const LOD = [thin(T, FACES)]; say("thinned to", LOD[0].length / 3); LOD.push(thin(LOD[0], FACES * 0.315)); LOD.push(thin(LOD[1], FACES * 0.12)); say("and", LOD[1].length / 3, LOD[2].length / 3);

// ---- what each point carries
const used = new Int32Array(V.length / 3).fill(-1), points = []; for (const v of LOD[0]) if (used[v] < 0) { used[v] = points.length; points.push(v); }
// how the thinned faces themselves lie at each point: the solid's own slope can be too fine for them, and shows as patches close to
const lie = new Float64Array(V.length); for (let t = 0; t < LOD[0].length; t += 3) { const [a, b, c] = [LOD[0][t] * 3, LOD[0][t + 1] * 3, LOD[0][t + 2] * 3], u = [0, 1, 2].map(k => V[b + k] - V[a + k]), v = [0, 1, 2].map(k => V[c + k] - V[a + k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const p of [a, b, c]) for (let k = 0; k < 3; k++) lie[p + k] += n[k]; }
const CELL = 24, near = new Map(); rocks.forEach((q, i) => { for (let a = Math.floor((q.x - q.reach) / CELL); a <= Math.floor((q.x + q.reach) / CELL); a++) for (let b = Math.floor((q.z - q.reach) / CELL); b <= Math.floor((q.z + q.reach) / CELL); b++) { const k = a * 1000 + b; near.has(k) || near.set(k, []); near.get(k).push(q); } });
const field = (x, y, z, own) => { let m = -3, best = -1e9, q0 = null; for (const q of near.get(Math.floor(x / CELL) * 1000 + Math.floor(z / CELL)) ?? []) { const v = inBlock(q, x, y, z); if (v > best) { best = v; q0 = q; } if (v > -3) m = smax(m, v, UNION); } if (own) own.q = q0; return m; };
// how high the rock stands over each square metre or so, for the horizons and for what flies into it
const G = 2, GN = 300, top = new Float32Array(GN * GN).fill(-4); for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) { let j = NY - 1; while (j >= 0 && F[id(i, j, k)] <= 0) j--; if (j < 0) continue; const y = YS[j] + clamp(F[id(i, j, k)] / 1, 0, VOX), a = Math.floor(XS[i] / G + GN / 2), b = Math.floor(ZS[k] / G + GN / 2); if (a >= 0 && b >= 0 && a < GN && b < GN) top[b * GN + a] = Math.max(top[b * GN + a], y); }
const topOver = (x, z) => { const a = Math.floor(x / G + GN / 2), b = Math.floor(z / G + GN / 2); return a < 0 || b < 0 || a >= GN || b >= GN ? -4 : top[b * GN + a]; };
const N = points.length, P = new Uint16Array(N * 4), A = new Int8Array(N * 4), S = new Uint8Array(N * 4), C = new Uint8Array(N * 4), BOX = [X0, Y0, X1 - X0, Y1 - Y0];
points.forEach((v, i) => {
  const x = V[v * 3], y = V[v * 3 + 1], z = V[v * 3 + 2], own = {}, e = 0.55, m = field(x, y, z, own), q = own.q, g = [field(x - e, y, z) - field(x + e, y, z), field(x, y - e, z) - field(x, y + e, z), field(x, y, z - e) - field(x, y, z + e)], l = Math.hypot(...g) || 1, n = g.map(c => c / l), lg = Math.hypot(lie[v * 3], lie[v * 3 + 1], lie[v * 3 + 2]) || 1, m2 = n.map((c, k) => c * 0.4 + lie[v * 3 + k] / lg * 0.6), l2 = Math.hypot(...m2) || 1, shown = m2.map(c => c / l2);
  const w = 2.2, bend = field(x + n[0] * w, y + n[1] * w, z + n[2] * w) + field(x - n[0] * w, y - n[1] * w, z - n[2] * w) - 2 * m; let round = 0; { const a = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], s = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], ls = Math.hypot(...s), d = s.map(c => c / ls), u = [n[1] * d[2] - n[2] * d[1], n[2] * d[0] - n[0] * d[2], n[0] * d[1] - n[1] * d[0]]; for (const t of [d, u]) for (const f of [1.6, -1.6]) round += field(x + t[0] * f, y + t[1] * f, z + t[2] * f) - m; }
  const crown = clamp(1 - (q.y0 + q.H - y) / q.span);
  P.set([Math.round((x - X0) / BOX[2] * 65535), Math.round((y - Y0) / BOX[3] * 65535), Math.round((z - X0) / BOX[2] * 65535), Math.round(crown * 255) * 257], i * 4); A.set([...shown.map(c => Math.round(c * 127)), Math.round(clamp(round * 0.45, -1, 1) * 127)], i * 4);
  const hz = []; for (let a = 0; a < 8; a++) { const c = Math.cos(a / 8 * TAU), s = Math.sin(a / 8 * TAU); let m = 0; for (let d = 3; d < 240; d *= 1.13) { const h = (topOver(x + n[0] * 1.5 + c * d, z + n[2] * 1.5 + s * d) - y - 0.6) / d; if (h > m) m = h; } hz.push(Math.round(Math.atan(m) / (Math.PI / 2) * 15)); }
  S.set([0, 1, 2, 3].map(k => hz[k] | hz[k + 4] << 4), i * 4); C.set([Math.round(q.hue * 255), Math.round(clamp(bend * 0.3 + 0.5) * 255), Math.round((q.seed % 1) * 255), q.deep * 100], i * 4);
});
say(N, "points");

// ---- where a pine could stand: a crown or a ledge with a drop below it
const pines = [], few = []; { const r = rng(77), order = points.map((_, i) => i).sort(() => r() - 0.5); for (const i of order) { const x = V[points[i] * 3], y = V[points[i] * 3 + 1], z = V[points[i] * 3 + 2], ny = A[i * 4 + 1] / 127, R = Math.hypot(x, z); if (y < heightAt(x, z) + 3 || ny < 0.45 || R > 215) continue; if (PILLARS.concat(LEDGE).some(p => Math.hypot(p.x - x, p.z - z) < (p.r ?? 8) + 1)) continue; const out = [-x / R, -z / R], drop = y - topOver(x + out[0] * 5, z + out[1] * 5); if (drop < 4) continue; const list = R < 178 ? pines : few; if (list.every(p => Math.hypot(p[0] - x, p[1] - y, p[2] - z) > (R < 120 ? 6 : 9))) list.push([+x.toFixed(1), +y.toFixed(1), +z.toFixed(1)]); } }
say(pines.length, "+", few.length, "places for pines");

// ---- in slices round the lake, each in three finenesses, packed small
const SL = 20, slice = t => { const x = (V[t[0] * 3] + V[t[1] * 3] + V[t[2] * 3]) / 3, z = (V[t[0] * 3 + 2] + V[t[1] * 3 + 2] + V[t[2] * 3 + 2]) / 3; return Math.min(SL - 1, Math.floor((Math.atan2(z, x) / TAU + 0.5) * SL)) * 2 + (Math.hypot(x, z) > 180 ? 1 : 0); };
function walk(T) {                                                            // an order that keeps to its neighbours, for the card's memory and for packing
  const n = T.length / 3, by = new Map(), done = new Uint8Array(n), out = [], recent = []; for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) { const v = T[t * 3 + k]; by.has(v) || by.set(v, []); by.get(v).push(t); }
  let next = 0; while (out.length < T.length) { let t = -1, best = -1; for (let i = recent.length - 1; i >= Math.max(0, recent.length - 14); i--) for (const c of by.get(recent[i])) if (!done[c]) { let s = 0; for (let k = 0; k < 3; k++) { const at = recent.lastIndexOf(T[c * 3 + k]); if (at >= 0) s += 2 + (at - recent.length + 16) / 16; } if (s > best) { best = s; t = c; } } if (t < 0) { while (done[next]) next++; t = next; } done[t] = 1; for (let k = 0; k < 3; k++) { const v = T[t * 3 + k]; out.push(v); const at = recent.indexOf(v); if (at >= 0) recent.splice(at, 1); recent.push(v); } while (recent.length > 24) recent.shift(); } return out;
}
// Two files: rock.bin has the two plainer finenesses and every point they use; rock-fine.bin the rest of the points and the
// finest faces, which small machines never fetch and others fetch after the first picture.
const lists = LOD.map(L => { const by = Array.from({ length: SL * 2 }, () => []); for (let t = 0; t < L.length; t += 3) by[slice(L.slice(t, t + 3))].push(L[t], L[t + 1], L[t + 2]); return by.map(walk); }), some = lists[0].map((_, s) => s).filter(s => lists[0][s].length);
const order = new Map(), index = [[], []], where = some.map(() => []); for (const [f, L] of [[0, 1], [0, 2], [1, 0]]) some.forEach((s, c) => { where[c][L] = [index[f].length, lists[L][s].length]; for (const v of lists[L][s]) { if (!order.has(v)) order.set(v, order.size); index[f].push(order.get(v)); } if (L === 2 && s === some.at(-1)) order.first = order.size; });
const re = [...order.keys()].map(v => used[v]);
function pack(name, from, to, ix, extra, tail) {
  const bytes = [], n = to - from, split = (get, wide) => { const a = new Uint8Array(n), b = wide && new Uint8Array(n); let was = 0; for (let i = 0; i < n; i++) { const v = get(from + i), d = (v - was) << (wide ? 16 : 24) >> (wide ? 16 : 24), z = (d << 1) ^ (d >> 31); was = v; a[i] = z & 255; if (wide) b[i] = z >> 8 & 255; } bytes.push(a); if (wide) bytes.push(b); };
  for (let k = 0; k < 3; k++) split(i => P[re[i] * 4 + k], true); split(i => P[re[i] * 4 + 3] & 255); for (const D of [A, S, C]) for (let k = 0; k < 4; k++) split(i => D[re[i] * 4 + k]);
  const m = ix.length, q = [new Uint8Array(m), new Uint8Array(m), new Uint8Array(m)]; let high = from; ix.forEach((o, i) => { const d = Math.max(high, 0) - o, z = d; if (o === high) high++; for (let k = 0; k < 3; k++) q[k][i] = z >> 8 * k & 255; }); bytes.push(...q, ...tail);
  const head = Buffer.from(JSON.stringify({ n, m, ...extra })), len = Buffer.alloc(4); len.writeUInt32LE(head.length); const packed = gzipSync(Buffer.concat([len, head, ...bytes.map(b => Buffer.from(b))]), { level: 9 }); writeFileSync(path.join(ROOT, "web/place/" + name), packed); say("web/place/" + name, n, "points", m / 3, "faces", (packed.length / 1024).toFixed(0), "KB");
}
const tops = new Uint8Array(GN * GN); for (let i = 0; i < tops.length; i++) tops[i] = top[i] < 0 ? 0 : Math.min(255, Math.round(top[i] / 0.6) + 1);
pack("rock.bin", 0, order.first, index[0], { box: BOX, grid: [GN, G], pines, few, chunks: where.map(c => [...c[1], ...c[2]]) }, [tops]);
pack("rock-fine.bin", order.first, re.length, index[1], { chunks: where.map(c => c[0]) }, []);
