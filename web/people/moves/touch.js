// Where one body meets another: points on somebody's surface, and finding the pose in which two particular people fit.
import { B } from "../shape.js";
import { AT } from "../rig.js";
import { clamp, lerp, smooth } from "../maths.js";
import * as v from "../vec.js";

/** A point on somebody's trunk, and the way out of it there, in the world as they are now. y: height on the body as
 *  they stand, in metres of a 1.70 m person; a: round it, 0 in front, + to their left. */
export function on(o, y, a, out = 0) {
  const { m, rig } = o, Y = y * m.k, p = m.body(Y, a, out), q = m.body(Y, a, out + 0.05);
  const low = clamp((y - 0.96) / 0.12), mid = clamp((y - 1.10) / 0.12); // the skin follows pelvis, then spine, then chest
  const at = (r) => { const s = rig.point("spine", r); return y < 1.08 ? v.mix(rig.point("pelvis", r), s, low) : v.mix(s, rig.point("chest", r), mid); };
  const P = at(p); return { p: P, n: v.unit(v.sub(at(q), P)) };
}

/** How far (m) a point in the world is inside somebody's trunk, clothes counted as `cloth`; and which way is out. */
export function inside(o, p, cloth = 0.012) {
  const { m, rig } = o; let best = { deep: -1, n: [0, 0, 1] };
  for (const [bone, lo, hi] of [["chest", 1.14, 1.42], ["spine", 1.0, 1.16], ["pelvis", 0.80, 1.02]]) {
    const i = B[bone], q = v.add(v.mv(v.tr(rig.R[i]), v.sub(p, rig.P[i])), rig.rest[i]), y = q[1] / m.k; if (y < lo || y > hi) continue;
    const g = m.girth(q[1]), w = g.w + cloth, d = (q[2] > 0 ? g.f + (y > 1.12 ? m.f.bust * 0.008 : 0) : g.b) + cloth, e = Math.hypot(q[0] / w, q[2] / d), r = Math.hypot(q[0], q[2]) || 1e-6, deep = r / Math.max(e, 1e-3) - r;
    if (deep > best.deep) best = { deep, n: v.mv(rig.R[i], v.unit([q[0] / (w * w), 0, q[2] / (d * d)])) };
  }
  return best;
}
/** How far, and which way, a point has to go to be out of somebody's trunk: for what's moved out of it every picture. inside() is a yes or no, with an edge at the top and
 *  at each join of the trunk; here one part hands over to the next, and nothing comes of the first `slack` of depth all at once, so a hand on an edge doesn't tremble. */
export function outOf(o, p, cloth = 0.012, slack = 0.004) {
  const { m, rig } = o, all = [0, 0, 0];
  for (const [bone, a, b, c, d] of [["chest", 1.13, 1.17, 1.33, 1.43], ["spine", 0.99, 1.03, 1.13, 1.17], ["pelvis", 0.79, 0.84, 0.99, 1.03]]) {
    const i = B[bone], q = v.add(v.mv(v.tr(rig.R[i]), v.sub(p, rig.P[i])), rig.rest[i]), y = q[1] / m.k, part = smooth(a, b, y) * (1 - smooth(c, d, y)); if (part <= 0) continue;
    const g = m.girth(q[1]), w = g.w + cloth, f = (q[2] > 0 ? g.f + smooth(1.10, 1.14, y) * m.f.bust * 0.008 : g.b) + cloth, e = Math.hypot(q[0] / w, q[2] / f), r = Math.hypot(q[0], q[2]) || 1e-6, deep = r / Math.max(e, 1e-3) - r - slack; if (deep <= 0) continue;
    const n = v.mv(rig.R[i], v.unit([q[0] / (w * w), 0, q[2] / (f * f)])); for (let j = 0; j < 3; j++) all[j] += n[j] * deep * part;
  }
  return all;
}
/** The room between two trunks along the way from one to the other: below 0 they're in each other. */
export function room(a, b) {
  let least = 9; const way = v.unit(v.sub(b.rig.at("chest"), a.rig.at("chest")));
  for (const y of [0.92, 1.0, 1.08, 1.16, 1.22, 1.28, 1.34]) for (const [p, q, d] of [[a, b, way], [b, a, v.mul(way, -1)]]) {
    const h = Math.atan2(d[0], d[2]) - Math.atan2(p.rig.turn("chest")[2], p.rig.turn("chest")[8]);
    for (const s of [-0.35, 0, 0.35]) { const at = on(p, y, h + s, 0.012).p; least = Math.min(least, gapTo(q, at, v.mul(d, -1))); }
  }
  return least;
}
/** The room a head has: from the middle of it to the other's trunk, and to their head. */
export function headroom(a, b) {
  const mid = (o) => o.rig.point("head", [0, o.rig.rest[B.head][1] + 18 * o.m.head, o.rig.rest[B.head][2] + 12 * o.m.head]), p = mid(a), q = mid(b), r = 78 * a.m.head;
  let deep = -9; for (const at of [p, v.add(p, [0, -62 * a.m.head, 0])]) deep = Math.max(deep, inside(b, at, r).deep); return Math.min(deep > -1 ? -deep : 9, v.dist(p, q) - (78 + 78) * (a.m.head + b.m.head) / 2);
}
// From a point, how far along -out until somebody's trunk begins (negative: already in).
function gapTo(o, p, out) {
  let best = 9;
  for (const [bone, lo, hi] of [["chest", 1.12, 1.44], ["spine", 1.0, 1.16], ["pelvis", 0.78, 1.04]]) {
    const i = B[bone], R = v.tr(o.rig.R[i]), q = v.add(v.mv(R, v.sub(p, o.rig.P[i])), o.rig.rest[i]), d = v.mv(R, v.mul(out, -1)), y = q[1] / o.m.k; if (y < lo || y > hi) continue;
    const g = o.m.girth(q[1]), w = g.w + 0.012, f = (d[2] < 0 ? g.f + (y > 1.12 ? o.m.f.bust * 0.0095 : 0) : g.b) + 0.012;
    // a ray against the ellipse at this height
    const ax = q[0] / w, az = q[2] / f, bx = d[0] / w, bz = d[2] / f, A = bx * bx + bz * bz, Bq = ax * bx + az * bz, C = ax * ax + az * az - 1, D = Bq * Bq - A * C; if (D < 0 || A < 1e-6) continue;
    best = Math.min(best, (-Bq - Math.sqrt(D)) / A);
  }
  return best;
}

/** Find values for a few parts of a pose (or anything) that bring every miss near nothing, giving the least. free: a list
 *  of {get, set, give (how readily, about the size of an ordinary change), lo, hi}; miss: () => numbers, metres or so. */
export function settle(free, miss, { rounds = 14, reluctance = 0.02 } = {}) {
  const n = free.length, x0 = free.map((f) => f.get()), x = x0.slice();
  const apply = () => free.forEach((f, i) => { x[i] = clamp(x[i], f.lo ?? -9, f.hi ?? 9); f.set(x[i]); });
  const all = () => { apply(); return [...miss(), ...x.map((q, i) => (q - (free[i].home ?? x0[i])) / free[i].give * reluctance)]; };
  let r = all(), cost = r.reduce((s, q) => s + q * q, 0), damp = 1e-2;
  for (let k = 0; k < rounds; k++) {
    const J = free.map((f, i) => { const h = f.give * 0.02, was = x[i]; x[i] = was + (was + h > (f.hi ?? 9) ? -h : h); const step = x[i] - was, q = all(); x[i] = was; return q.map((a, j) => (a - r[j]) / step * f.give); });
    const A = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => J[i].reduce((s, a, q) => s + a * J[j][q], 0) + (i === j ? damp : 0)), -J[i].reduce((s, a, q) => s + a * r[q], 0)]);
    for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; const d = A[i][i] || 1e-9; for (let j = 0; j < n; j++) if (j !== i) { const q = A[j][i] / d; if (q) for (let c = i; c <= n; c++) A[j][c] -= q * A[i][c]; } }
    const was = x.slice(); for (let i = 0; i < n; i++) x[i] += (A[i][n] / (A[i][i] || 1e-9)) * free[i].give;
    const q = all(), c = q.reduce((s, a) => s + a * a, 0);
    if (c < cost) { const done = cost - c < 1e-9; r = q; cost = c; damp *= 0.3; if (done) break; } else { x.splice(0, n, ...was); damp *= 8; if (damp > 1e4) break; }
  }
  apply(); return Math.sqrt(cost);
}
/** A part of a plain object of pose parts, for settle(). */
export const part = (o, name, give, lo, hi) => ({ get: () => o[name] ?? 0, set: (x) => { o[name] = x; }, home: 0, give, lo, hi });

const F = ["index", "middle", "ring", "little", "spread", "thumb", "across"];
/** How fingers lie: four curls from nothing to closed, how far apart, the thumb's bend and how far it comes across. */
export const SHAPES = {
  easy: [0.18, 0.26, 0.32, 0.36, 0.1, 0.18, 0.25], flat: [0.03, 0.04, 0.05, 0.08, 0.15, 0.05, 0.05], open: [0.05, 0.07, 0.10, 0.14, 0.9, 0, -0.15], cup: [0.20, 0.22, 0.25, 0.28, 0.1, 0.10, 0.10], loose: [0.55, 0.60, 0.62, 0.62, 0.1, 0.45, 0.6],
  orchid: [0.10, 0.52, 0.22, 0.10, 0.35, 0.42, 0.85], finger: [0.02, 0.55, 0.62, 0.55, 0.1, 0.50, 0.95], sleeve: [0.30, 0.36, 0.42, 0.46, 0.05, 0.2, 0.4],
  clasp: [0.40, 0.44, 0.46, 0.48, 0.05, 0.30, 0.75], fist: [0.92, 0.95, 0.95, 0.95, 0, 0.75, 0.9], grip: [0.72, 0.74, 0.76, 0.78, 0.05, 0.55, 0.85], pinch: [0.42, 0.50, 0.58, 0.64, 0, 0.35, 0.85], cheek: [0.17, 0.21, 0.26, 0.33, 0.12, 0.10, 0.0], back: [0.12, 0.16, 0.20, 0.27, 0.14, 0.16, 0.15],
};
export const FINGERPARTS = F;
export const slot = (n) => AT[n];
export { lerp };
/** Where somebody's own face has its "mouth", "brow" or "chin", now. */
export const landmark = (o, name) => { const [a, b] = o.m.land[name]; return o.rig.point("head", v.mix(a, b, o.rig.old)); };
/** Between finger and thumb, now. */
export const pinch = (c, s) => { const r = c.me.rig, H = c.m.hand[s]; return v.add(v.mix(r.at("index3" + s), r.at("thumb3" + s), 0.5), v.mul(v.mv(r.R[B["hand" + s]], H.dir), 0.02)); };
