// Hands: one skin from the forearm to the fingertips, built as a coarse cage and rounded once. In the hand's own
// frame x runs to the fingers, y to the thumb's side, z out of the back of the hand; metres, for somebody of 1.70 m.
import { STUFF } from "./mesh.js";
import { B } from "./shape.js";
import { clamp, lerp, smooth } from "./maths.js";
import { add, mul, mad, unit, cross, mix, dist } from "./vec.js";

export const FINGERS = ["index", "middle", "ring", "little"];
const LONG = { index: 0.084, middle: 0.093, ring: 0.086, little: 0.069 }, KNUCKLE = { index: 0.094, middle: 0.0975, ring: 0.0925, little: 0.083 };
const WIDE = { index: 0.0088, middle: 0.0090, ring: 0.0086, little: 0.0076 };
const JOINTS = [0, 0.46, 0.75];

/** The cage: points {p, old, bones, tint, nail, shade} and four-sided faces. thick: limbs' thickness, 1 the middling. */
function cage(thick, side) {
  const V = [], F = [], bone = (n) => B[n + side], put = (p, o) => (V.push({ p, old: o.old ?? p, bones: o.bones, tint: o.tint ?? 0, nail: o.nail ?? 0, shade: o.shade ?? 1 }), V.length - 1);
  const t = lerp(1, thick, 0.75);
  // Forearm, wrist and palm: rings of twenty, nine over the back, one by the little finger, nine under, one by the thumb.
  //            x      half width, back, under, middle in y
  const ring = [[-0.16, 0.037, 0.034, 0.034, 0], [-0.10, 0.0325, 0.029, 0.029, 0], [-0.045, 0.027, 0.0205, 0.021, 0], [-0.012, 0.0265, 0.0165, 0.0175, 0], [0.012, 0.031, 0.0155, 0.019, 0.001], [0.036, 0.0385, 0.0148, 0.0185, 0.001], [0.062, 0.0412, 0.0138, 0.0150, 0], [1, 0.0405, 0.0118, 0.0118, 0]];
  const at = ring.map(([x, w, up, down, mid], r) => {
    const last = r === ring.length - 1, ids = [];
    for (let i = 0; i < 20; i++) {
      const over = i < 9 ? i : i === 9 ? 8.6 : i < 19 ? 18 - i : -0.6, u = clamp(over / 8), y = mid + w * t * (1 - 2 * over / 8) * (i === 9 || i === 19 ? 1 : 0.95);
      const arch = Math.pow(Math.max(0, 1 - (1 - 2 * u) ** 2 * 0.82), 0.5), z = i === 9 || i === 19 ? 0 : i < 9 ? up * arch : -down * arch;
      let X = x, zz = z * (r < 4 ? t : 1);
      if (last || r === 6) {
        const f = lerp(KNUCKLE.index, KNUCKLE.little, u) + 0.0065 * Math.sin(u * 2.6);
        X = last ? f + (i % 2 && i < 9 ? 0.001 : 0) : x + (f - 0.092) * 0.6;
        if (last && i < 9) zz += i % 2 ? 0.0022 : -0.0012;                          // knuckles
      }
      if (i > 9 && i < 19 && r > 3) { // the pads of the palm, and its hollow
        zz -= 0.0045 * smooth(0.45, 0, u) * smooth(0.062, 0.03, x) + 0.003 * smooth(0.7, 1, u) * smooth(0.07, 0.03, x);
        zz += 0.004 * Math.exp(-(((u - 0.52) / 0.25) ** 2)) * smooth(0.01, 0.04, x) * (last ? 0.3 : 1);
      }
      const wrist = smooth(-0.03, 0.01, X), b = [[bone("hand"), wrist], [bone("fore"), 1 - wrist]];
      const cord = i < 9 && r > 3 ? (i % 2 ? 0.0012 : -0.0016) : 0;
      ids.push(put([X, y, zz], { bones: b, old: [X, y * (r > 1 ? 0.97 : 0.92), zz * (r > 1 ? 0.95 : 0.9) + cord], tint: last && i < 9 ? (i % 2 ? 0.9 : 0.2) : i > 9 && r > 4 ? 0.45 : 0.1, shade: last && !(i % 2) ? 0.72 : 1 }));
    }
    return ids;
  });
  for (let r = 0; r < at.length - 1; r++) for (let i = 0; i < 20; i++) {
    const j = (i + 1) % 20, thumb = (r === 4 || r === 5) && (i === 18 || i === 19);
    if (!thumb) F.push([at[r][i], at[r][j], at[r + 1][j], at[r + 1][i]]);
  }
  const K = at[at.length - 1], T = (i) => K[i], U = (i) => K[18 - i], web = [K[19]];
  for (let f = 1; f < 4; f++) { const a = V[T(2 * f)], b = V[U(2 * f)]; web.push(put(add(mix(a.p, b.p, 0.5), [0.004, 0, 0]), { bones: a.bones, shade: 0.55 })); }
  web.push(K[9]);
  const joints = {};
  const finger = (name, base, start, dir, up, long, rows, wide) => { // rows: [share of the length, width, depth, bone, bone before, share of it]
    const s = unit(cross(up, dir)); let before = base;
    rows.forEach(([q, w, d, b, b0, k, tint = 0, old = 1], n) => {
      const c = mad(start, dir, long * q), tip = q > 0.8, ids = [];
      for (let i = 0; i < 8; i++) {
        const a = Math.PI * (0.75 - i / 4), y = -Math.cos(a), z = Math.sin(a), box = 1 / Math.pow(Math.abs(y) ** 2.6 + Math.abs(z) ** 2.6, 1 / 2.6), W = wide * w * box * y, D = wide * d * box * z * (z < 0 ? 1.06 : 0.95);
        const p = add(c, add(mul(s, W), mul(up, D)));
        ids.push(put(p, { old: add(c, add(mul(s, W * old), mul(up, D * old))), bones: [[b, 1 - k], [b0, k]], tint, nail: tip && q < 0.99 && (i === 0 || i === 1 || i === 2) ? (i === 1 ? 1 : 0.55) : 0, shade: n === 0 ? 0.8 : 1 }));
      }
      for (let i = 0; i < 8; i++) F.push([before[i], before[(i + 1) % 8], ids[(i + 1) % 8], ids[i]]);
      before = ids;
    });
    const c = before.map((i) => V[i].p).reduce(add), end = put(mad(mul(c, 1 / 8), dir, wide * 0.28), { bones: V[before[0]].bones, tint: 1 });
    for (let i = 0; i < 8; i += 2) F.push([before[i], before[i + 1], before[(i + 2) % 8], end]);
  };
  FINGERS.forEach((name, f) => {
    // The eight that go round this finger's root, from the thumb's side over the back.
    const base = [T(2 * f), T(2 * f + 1), T(2 * f + 2), web[f + 1], U(2 * f + 2), U(2 * f + 1), U(2 * f), web[f]];
    const mid = mix(V[T(2 * f + 1)].p, V[U(2 * f + 1)].p, 0.5), fan = [0.10, 0.02, -0.05, -0.13][f], dir = unit([1, fan, 0.0]), up = [0, 0, 1], L = LONG[name];
    const start = [KNUCKLE[name] - 0.008, mid[1], 0.0]; const [b1, b2, b3] = [1, 2, 3].map((k) => bone(name + k));
    joints[name] = { at: JOINTS.map((q, i) => mad(start, dir, (L + 0.008) * (i ? q : 0))), dir, up };
    finger(name, base, start, dir, up, L + 0.008, [
      [0.24, 0.98, 0.98, b1, b1, 0, 0.1], [0.38, 0.94, 0.94, b1, b2, 0.15, 0.3, 0.92], [0.46, 0.965, 0.95, b2, b1, 0.5, 0.8, 1.10], [0.54, 0.93, 0.92, b2, b1, 0.15, 0.3, 0.92],
      [0.66, 0.87, 0.86, b2, b3, 0.12, 0.2, 0.92], [0.75, 0.88, 0.86, b3, b2, 0.5, 0.6, 1.06], [0.83, 0.82, 0.80, b3, b2, 0.1, 0.5], [0.93, 0.78, 0.70, b3, b3, 0, 0.8], [0.99, 0.55, 0.48, b3, b3, 0, 1]], WIDE[name] * t);
  });
  { // the thumb grows out of the palm's side
    const r4 = at[4], r5 = at[5], r6 = at[6], base = [r4[0], r5[0], r6[0], r6[19], r6[18], r5[18], r4[18], r4[19]];
    const start = [0.016, 0.022, -0.006], dir = unit([0.80, 0.56, -0.20]), up = unit([-0.46, 0.80, 0.38]), L = 0.104, [b1, b2, b3] = [1, 2, 3].map((k) => bone("thumb" + k));
    // It has turned a quarter round from the fingers, so its nail looks to the side.
    const q = [0.10, 0.44, 0.74];
    joints.thumb = { at: q.map((v) => mad(start, dir, L * v)), dir, up };
    finger("thumb", base, start, dir, up, L, [
      [0.36, 1.32, 1.42, b1, bone("hand"), 0.25, 0.2], [0.46, 1.10, 1.16, b2, b1, 0.5, 0.5], [0.58, 0.98, 1.0, b2, b1, 0.05, 0.2], [0.70, 1.02, 1.0, b2, b3, 0.25, 0.4], [0.77, 1.08, 0.98, b3, b2, 0.35, 0.5, 1.05], [0.86, 1.04, 0.86, b3, b2, 0.05, 0.6], [0.95, 0.88, 0.66, b3, b3, 0, 0.9], [0.995, 0.56, 0.42, b3, b3, 0, 1]], 0.0108 * t);
  }
  return { V, F, joints };
}

/** Catmull and Clark's rounding, once. */
function rounded({ V, F }) {
  const keys = ["p", "old"], out = [], faces = [], mean = (list) => { const v = {}; for (const k of keys) v[k] = mul(list.reduce((a, x) => add(a, x[k]), [0, 0, 0]), 1 / list.length);
    for (const k of ["tint", "nail", "shade"]) v[k] = list.reduce((a, x) => a + x[k], 0) / list.length;
    const w = new Map(); for (const x of list) for (const [b, q] of x.bones) w.set(b, (w.get(b) ?? 0) + q / list.length); v.bones = [...w]; return v; };
  const fp = F.map((f) => mean(f.map((i) => V[i]))), edges = new Map(), touch = V.map(() => ({ f: [], e: [] }));
  F.forEach((f, n) => f.forEach((a, i) => { const b = f[(i + 1) % 4], k = a < b ? a * 65536 + b : b * 65536 + a; if (!edges.has(k)) { edges.set(k, { a, b, f: [] }); touch[a].e.push(k); touch[b].e.push(k); } edges.get(k).f.push(n); touch[a].f.push(n); }));
  V.forEach((v, i) => {
    if (!touch[i].f.length) return out.push(v);
    const { f, e } = touch[i], n = f.length, open = e.filter((k) => edges.get(k).f.length < 2), r = { ...v };
    for (const k of keys) {
      if (open.length) { const m = open.map((q) => { const E = edges.get(q); return V[E.a === i ? E.b : E.a][k]; }); r[k] = add(mul(v[k], 0.75), mul(m.reduce(add), 0.25 / m.length)); continue; }
      const Fm = mul(f.map((j) => fp[j][k]).reduce(add), 1 / n), Em = mul(e.map((q) => { const E = edges.get(q); return mul(add(V[E.a][k], V[E.b][k]), 0.5); }).reduce(add), 1 / n);
      r[k] = mul(add(add(Fm, mul(Em, 2)), mul(v[k], n - 3)), 1 / n);
    }
    out.push(r);
  });
  const fa = fp.map((v) => out.push(v) - 1), ed = new Map();
  for (const [k, E] of edges) { const v = mean([V[E.a], V[E.b]]); if (E.f.length === 2) for (const q of keys) v[q] = mul(add(add(V[E.a][q], V[E.b][q]), add(fp[E.f[0]][q], fp[E.f[1]][q])), 0.25); ed.set(k, out.push(v) - 1); }
  const E = (a, b) => ed.get(a < b ? a * 65536 + b : b * 65536 + a);
  F.forEach((f, n) => f.forEach((a, i) => faces.push([a, E(a, f[(i + 1) % 4]), fa[n], E(f[(i + 3) % 4], a)])));
  return { V: out, F: faces };
}

/** Both hands into the mesh, and their joints into m.joints. */
export function makeHands(mesh, m) {
  const S = 1.04 * Math.pow(m.k, 0.85), { lean } = m.arm;
  for (const [side, g] of [["L", 1], ["R", -1]]) {
    const c = cage(m.f.limb, side), j = m.joints["hand" + side];
    // At rest the fingers follow the arm, the thumb points forward and the back of the hand outward.
    const X = [g * Math.sin(lean), -Math.cos(lean), 0], Z = [g * Math.cos(lean), Math.sin(lean), 0];
    const world = (p) => [j[0] + (X[0] * p[0] + Z[0] * p[2]) * S, j[1] + (X[1] * p[0] + Z[1] * p[2]) * S, j[2] + p[1] * S];
    const turn = (p) => [X[0] * p[0] + Z[0] * p[2], X[1] * p[0] + Z[1] * p[2], p[1]];
    m.hand ??= {}; m.hand[side] = { S, dir: X, back: Z, fingers: {} };
    for (const [f, q] of Object.entries(c.joints)) { q.at.forEach((p, i) => (m.joints[f + (i + 1) + side] = world(p))); m.hand[side].fingers[f] = { dir: turn(q.dir), up: turn(q.up) }; }
    const near = rounded(c), flip = g > 0;
    const send = (cg, lods) => {
      const ids = cg.V.map((v) => mesh.vertex({ p: world(v.p), old: world(v.old), bones: v.bones, tex: [400 + v.p[0] * 100, v.nail, v.tint, v.shade], stuff: STUFF.skin }));
      const quads = cg.F.map((f) => f.map((i) => ids[i])); mesh.quads(flip ? quads.map((q) => q.slice().reverse()) : quads, lods);
    };
    send(near, [0]); send(c, [1, 2]);
    // Rings, there from the start and drawn as they're given (uRings): the ring finger first, then the others.
    const fingers = side === "L" ? ["ring", "middle"] : ["ring", "index", "little"];
    fingers.forEach((f, n) => { const q = c.joints[f], which = side === "L" ? [1, 3][n] : [2, 4, 5][n], R = WIDE[f] * lerp(1, m.f.limb, 0.75) * 1.1 /* any less, and the band was half in the finger */, at = mad(q.at[0], q.dir, LONG[f] * 0.27), s = unit(cross(q.up, q.dir));
      mesh.grid(15, 6, (i, j) => { const a = i / 14 * Math.PI * 2, b = j / 6 * Math.PI * 2, stone = Math.pow(Math.max(0, Math.sin(a)), 12), w = R + 0.0011 + 0.0011 * Math.cos(b) * (1 + 1.6 * stone); return { p: world(add(mad(at, q.dir, Math.sin(b) * 0.0021 * (1 + stone)), add(mul(s, Math.cos(a) * w), mul(q.up, Math.sin(a) * w * 1.02)))), bones: [[B[f + 1 + side], 1]], stuff: stone > 0.5 ? STUFF.jewel : STUFF.gold, tex: [0, 0, 1 + which, 1] }; }, { closed: true, steps: [[1, 1], [2, 2], null] }); });
  }
}
