// Where feet go in the built place, what stops a body, what's underfoot, and what's overhead: plain sums, no three, so
// the Worker could use it as well. y is where the feet are now; left out, the lowest floor there is. (Claude Opus 5.6.)
import { TERRACE as T, FLOOR as F, GALLERY, HALL, GATE, DECK, ARM, STAIR, ROOF, COLUMNS, LANTERN_R, LANTERN_Y, WALK, BRIDGE, FLOATS, MOORING, JETTY, BLOSSOM, FAR_PAVILION as FP, HUTS, BENCHES, BENCH, TABLE, FRAME, STONE, DRUM, GONG } from "./plan.js";

// While the hall's up (shared/rising.js) its floors and the lake's are two different grounds: which is meant now. "both" when it's down.
let part = "both"; export const only = which => { part = which; };
const stairAt = x => GALLERY - Math.max(0, x - STAIR.x0) / (STAIR.x1 - STAIR.x0) * (GALLERY - F.y), onStair = (x, z) => x > STAIR.x0 && x < STAIR.x1 + 0.05 && Math.abs(z) > STAIR.z0 && Math.abs(z) < STAIR.z1;
const near = (x, z, a, b, half) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1, t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / l)); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) < half; };
const alongLine = (x, z, line, half) => { for (let i = 1; i < line.length; i++) if (near(x, z, line[i - 1], line[i], half)) return true; return false; };
const upper = (x, z) => { const w = Math.abs(z); return (x > DECK.back && x < DECK.front && w < DECK.z) || (x >= DECK.front && x < DECK.armEnd + 0.02 && w > DECK.armIn && w < DECK.z); };
const inFar = (x, z) => Math.hypot(x - FP.x, z - FP.z), hutAt = (x, z) => { for (const h of HUTS) { const c = Math.cos(h.facing), s = Math.sin(h.facing), dx = x - h.x, dz = z - h.z, a = dx * c - dz * s, b = dx * s + dz * c; if (Math.abs(a) < 2.8 && b > -2 && b < 2.9) return [h, a, b]; } return null; };

// Every floor at a point: [height, what it's made of], lowest first.
function floors(x, z) {
  const r = Math.hypot(x, z), out = [];
  if (part !== "lake" && r < T.steps[1][0]) {
    const boards = x > F.x0 && x < F.x1 && Math.abs(z) < F.z; out.push(boards ? [F.y, "boards"] : r < T.r ? [T.y, "terrace"] : r < T.steps[0][0] ? [T.steps[0][1], "terrace"] : [T.steps[1][1], "terrace"]);
    if (onStair(x, z)) out.push([stairAt(x), "stairs"]); if (upper(x, z)) out.push([GALLERY, "boards"]);
  }
  if (part === "hall") return out.sort((a, b) => a[0] - b[0]);
  if (x < WALK.x0 && x > WALK.x1 - 0.2 && Math.abs(z) < WALK.half) out.push([WALK.y, "jetty"]); if (Math.hypot(x - WALK.end.x, z - WALK.end.z) < WALK.end.r + 0.03) out.push([WALK.y, "jetty"]);
  if (x > -14 && z > 15 && (alongLine(x, z, BRIDGE.line, BRIDGE.half) || BRIDGE.line.some((p, i) => i && i < BRIDGE.line.length - 1 && Math.hypot(p[0] - x, p[1] - z) < BRIDGE.half + 0.2))) out.push([BRIDGE.y, "jetty"]);
  if (x > 9 && x < 30) { const { a, b, y } = FLOATS; if (near(x, z, ...FLOATS.plank, 0.66) || near(x, z, ...FLOATS.gang, 0.74)) out.push([y + FLOATS.deck, "jetty"]); else if (Math.hypot(x - a.x, z - a.z) < a.r * 0.96 || Math.hypot(x - b.x, z - b.z) < b.r * 0.96) out.push([y, "boat"]); if (near(x, z, MOORING.from, MOORING.to, MOORING.half)) out.push([MOORING.y, "jetty"]); }
  if (x > 22 && z < -8 && z > -32) for (const b of [BLOSSOM.white, BLOSSOM.red]) { const [ux, uz] = BLOSSOM.along, dx = x - b.x, dz = z - b.z; if (((dx * ux + dz * uz) / b.l) ** 2 + ((dz * ux - dx * uz) / b.w) ** 2 < 0.8) out.push([BLOSSOM.deck, "boat"]); }
  if (x > 40) { const q = inFar(x, z); if (q < 2.72) out.push([FP.y, "terrace"]); else if (q < 3.02) out.push([FP.y - 0.17, "terrace"]); else if (near(x, z, JETTY.from, JETTY.to, JETTY.half)) out.push([JETTY.y, "jetty"]); }
  if (z < -50) { const h = hutAt(x, z); if (h) out.push([h[0].y, "jetty"]); }
  return out.sort((a, b) => a[0] - b[0]);
}
function pick(x, z, y) { const f = floors(x, z); if (!f.length) return null; if (y === undefined || y === null) return f[0]; let best = null; for (const q of f) if (q[0] <= y + 0.6) best = q; return best ?? (f[0][0] - y < 1.2 ? f[0] : null); }
export const deckAt = (x, z, y) => pick(x, z, y)?.[0] ?? null;
export const surfaceAt = (x, z, y) => pick(x, z, y)?.[1] ?? null;                 // "boards" | "stairs" | "terrace" | "jetty" | "boat", or null off the built place
// 0 under the open sky, 1 on the ground floor with the gallery overhead, 2 upstairs under the roof.
export function storeyAt(x, y, z) { if (part === "lake") return 0; if (y > GALLERY - 0.4) return x > ROOF.x - ROOF.b && x < ROOF.x + ROOF.b && Math.abs(z) < ROOF.a ? 2 : 0; return upper(x, z) ? 1 : 0; }
// The height of a roof's tiles over a point, or null.
export function roofAt(x, z) {
  const o = ROOF, px = Math.abs(x - o.x), pz = Math.abs(z), cone = (px, pz, a, y, rise) => { const d = a - Math.max(px, pz); return d < 0 ? null : y + rise * (0.5 * d / a + 0.5 * (d / a) ** 2); };
  if (part !== "lake" && px < o.b + 0.3 && pz < o.a + 0.3) { const dF = Math.max(0, o.b - px), dE = Math.max(0, o.a - pz), d = pz <= o.a - o.hip ? dF : Math.min(dF, dE), t = d / o.b, L = Math.max(0, 1 - Math.max(dF, dE) / o.reach) ** 2; return o.y + o.rise * (0.5 * t + 0.5 * t * t) + o.lift * L; }
  if (part === "hall") return null; if (x > 55) { const c = Math.cos(FP.facing), s = Math.sin(FP.facing), dx = x - FP.x, dz = z - FP.z; return cone(Math.abs(dx * c - dz * s), Math.abs(dx * s + dz * c), 2.75, FP.y + 2.87, 1.75); }
  const h = hutAt(x, z); return h ? h[0].y + 1.9 + 1.25 * (1 - Math.min(1, Math.abs(h[2]) / 2.4)) : null;
}

// ---- what stops a body ----
const round = [], lines = [];                                                     // [x, z, radius, from height, to height]; [a, b, half thickness, from, to]
const G0 = F.y, G1 = GALLERY - 0.1, U0 = GALLERY, U1 = GALLERY + 3;
for (const [x, z] of COLUMNS) round.push([x, z, 0.66, T.y, 3.9]);
for (const x of [HALL.front, HALL.back]) for (const z of HALL.z) { round.push([x, z, HALL.r + 0.03, G0, G1]); if (Math.abs(z) !== 8.3) round.push([x, z, HALL.r + 0.03, U0, U1]); }
for (const e of [-1, 1]) { for (const x of ARM.x) for (const z of ARM.z) round.push([x, e * z, HALL.r + 0.02, G0, G1]);
  lines.push([[HALL.front, e * 1.9], [HALL.front, e * 6.1], 0.07, G0, G1], [[HALL.front, e * 0.72], [HALL.front, e * 1.9], 0.10, G0, G1]);
  lines.push([[HALL.back, e * 10.3], [HALL.back, e * 0.86], 0.06, G0, G0 + 1], [[HALL.back, e * 10.3], [ARM.x[1], e * 10.3], 0.06, G0, G0 + 1]);
  const w = DECK.z - 0.1, i = DECK.armIn + 0.1; lines.push([[DECK.back + 0.1, e * w], [DECK.armEnd, e * w], 0.06, U0, U0 + 1], [[DECK.front - 0.1, e * i], [DECK.armEnd, e * i], 0.06, U0, U0 + 1]);
  for (const x of [-1, 1]) for (const z of [-1, 0, 1]) if (e > 0) { const c = Math.cos(FP.facing), s = Math.sin(FP.facing); round.push([FP.x + x * 1.75 * c + z * 1.75 * s, FP.z - x * 1.75 * s + z * 1.75 * c, 0.15, FP.y, FP.y + 2.6]); } }
lines.push([[DECK.back + 0.1, -DECK.z], [DECK.back + 0.1, DECK.z], 0.06, U0, U0 + 1], [[DECK.front - 0.1, -DECK.armIn], [DECK.front - 0.1, DECK.armIn], 0.06, U0, U0 + 1]);
for (const [x, z, a] of BENCHES) { const c = Math.cos(a) * BENCH.l / 2, s = Math.sin(a) * BENCH.l / 2; lines.push([[x - c, z + s], [x + c, z - s], BENCH.d * 0.4, G0, G0 + 0.8]); }
lines.push([[TABLE.x, TABLE.z - TABLE.l / 2], [TABLE.x, TABLE.z + TABLE.l / 2], TABLE.w / 2, G0, G0 + 1.1], [[STONE.x, STONE.z - 0.55], [STONE.x, STONE.z + 0.55], 0.28, T.y, T.y + 2.6]); round.push([DRUM.x, DRUM.z, 0.5, G0, G0 + 1.6], [GONG.x, GONG.z, 0.55, G0, G0 + 1.9]);
{ const { x, z, w, d } = FRAME; lines.push([[x, z - (d - w) / 2 - 0.35], [x, z + (d - w) / 2 + 0.35], w / 2 - 0.10, G0, G0 + 0.8]); }
round.push([...FLOATS.table, FLOATS.y, FLOATS.y + 0.6]);
const BODY = 0.2, SHUT = [];                                                      // rails either side of the bridge and the gangways
{ // at a bend they meet in a corner, so there's no gap to fall through on its outside, nor one rail's end across the way on its inside
  const side = (line, half) => { const L = line.slice(1).map((b, i) => { const a = line[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), at = line.map((p, i) => { const n = L[i - 1] ?? L[i], k = L[i] ?? n, x = n[0] + k[0], z = n[1] + k[1], q = 2 * half / (x * x + z * z); return [p, x * q, z * q]; }); for (const s of [-1, 1]) for (let i = 1; i < line.length; i++) SHUT.push([i - 1, i].map(j => [at[j][0][0] + at[j][1] * s, at[j][0][1] + at[j][2] * s])); }; side(BRIDGE.line, BRIDGE.half); side(FLOATS.gang, 0.74); side(FLOATS.plank, 0.66); }

const hers = ([x, z]) => Math.hypot(x, z) < 16, STANDS = { both: { round, lines }, hall: { round: round.filter(hers), lines: lines.filter(q => hers(q[0])) }, lake: { round: round.filter(q => !hers(q)), lines: lines.filter(q => !hers(q[0])) } };
// Whether someone may stand here with their feet at y. Land, water and rocks are for whoever calls.
export function canStand(x, z, y) {
  const r0 = Math.hypot(x, z), rim = T.steps[1][0]; if (part === "hall" && r0 > rim - 0.25) return false; if (part === "lake" && r0 < rim) return true; const { round, lines } = STANDS[part];
  if (Math.abs(x) > 32 && x < 55 || z < -14 && x < 55) return true; const f = y ?? deckAt(x, z) ?? 0;
  for (const [cx, cz, r, lo, hi] of round) if (f < hi && f > lo - 1.2 && Math.hypot(x - cx, z - cz) < r + BODY) return false;
  for (const [a, b, h, lo, hi] of lines) if (f < hi && f > lo - 1.2 && near(x, z, a, b, h + BODY)) return false;
  const w = Math.abs(z); if (x > STAIR.x0 - 0.1 && x < STAIR.x1 + 0.2 && w > STAIR.z0 - 0.25 && w < STAIR.z1 + 0.25) { const s = stairAt(x), edge = Math.min(Math.abs(w - STAIR.z0), Math.abs(w - STAIR.z1)); if (edge < 0.24 && x > STAIR.x0 && x < STAIR.x1 - 0.12 && Math.abs(s - f) < 1.0) return false; if (s - f > 0.6 && s - f < 2.0) return false; }        // its rails, and too low beneath it
  if (x > 9 && x < 30 && z > 10 && f > 0.3) for (const c of [FLOATS.a, FLOATS.b]) { const d = Math.hypot(x - c.x, z - c.z); if (d > c.r * 0.93 - BODY && d < c.r + 0.15 && !near(x, z, ...FLOATS.gang, 0.5) && !near(x, z, ...FLOATS.plank, 0.42)) return false; }
  if (z > 14 && f > 0.2) for (const [a, b] of SHUT) if (near(x, z, a, b, BODY * 0.75)) return false;
  return true;
}

// What gets in the way of seeing: how far from a to b (0..1) until something solid, or null. Rails and lattice don't count.
function solid(x, y, z) {
  if (part === "lake") return false;
  if (y > T.y && y < 6.4) for (const [cx, cz] of COLUMNS) { const d = Math.hypot(x - cx, z - cz); if (d < (y < 4.6 ? 0.42 : 0) || Math.hypot(d, y - LANTERN_Y) < LANTERN_R + 0.05) return true; }
  if (x < DECK.armEnd + 5 && x > -12) {
    if (y > GALLERY - 0.32 && y < GALLERY + 0.02 && upper(x, z)) return true; const r = roofAt(x, z); if (r !== null && y < r + 0.1 && y > r - 0.45 && x < 0) return true;
    if (y < HALL.head) for (const c of round) if (y > c[3] && y < (c[4] > U0 ? HALL.head : c[4]) && c[2] < 0.6 && Math.hypot(x - c[0], z - c[1]) < c[2]) return true;
    if (Math.abs(x - GATE.x) < 0.09 && y > F.y && y < HALL.beam && Math.abs(z) < 6.1 && (Math.abs(z) > 1.9 ? y < F.y + 0.85 : Math.hypot(z, y - GATE.y) > GATE.r)) return true; if (onStair(x, z) && Math.abs(y - stairAt(x) + 0.1) < 0.16) return true;
  }
  return Math.abs(x - STONE.x) < 0.2 && Math.abs(z - STONE.z) < 0.75 && y < T.y + 2.4 && y > 0;
}
export function wallBetween(a, b) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.ceil(L / 0.12)); for (let i = 1; i < n; i++) { const t = i / n; if (solid(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)) return t; } return null; }
