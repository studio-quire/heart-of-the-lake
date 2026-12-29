// Hair, carved and combed: a smooth surface drawn over the skull from the hairline to wherever it's tied, every
// strand a line on it; rolls, loops, coils and plaits on that; and long hair that hangs, laid in broad locks on a
// net of its own (cloth.js), so it swings, lies on the shoulders and streams when they fly. Heads are measured in
// the face's millimetres (head.js); points on the scalp are [t, angle, height above it].
import { STUFF } from "./mesh.js";
import { headPoint } from "./head.js";
import { B } from "./shape.js";
import { HAIR } from "./paint.js";
import { clamp, lerp, smooth, bump, through, rng, TAU } from "./maths.js";
import * as v from "./vec.js";

const D = Math.PI / 180;
// Where hair begins, by angle round from the face: down the forehead, the temple, before the ear, over it, to the nape.
const LINE = through([[0, 0.190], [7, 0.178], [22, 0.178], [36, 0.200], [47, 0.255], [55, 0.335], [62, 0.425], [69, 0.465], [76, 0.475], [84, 0.445], [94, 0.42], [101, 0.50], [111, 0.62], [128, 0.70], [155, 0.75], [180, 0.76]]);
export const hairline = (a) => { let d = Math.abs(a) / D % 360; if (d > 180) d = 360 - d; return LINE(d); };
export const scalpMask = (build) => (build.hair === "bald" ? null : (t, a) => smooth(0.017, -0.004, t - hairline(a)));
const last = HAIR.cols - 1, rowsOf = HAIR.rows - 1;

/** The hair into the mesh. Returns what hangs, for cloth.js: {shape: rows of points at rest, drops}, or null. */
export function makeHair(mesh, m, p, head, build, clothes) {
  const r = rng(m.seed + "/hair"), { world, S } = head, k = m.k, jit = (x) => (r() * 2 - 1) * x, onHead = [[B.head, 1]];
  const skin = (t, a) => headPoint(clamp(t, 0.003, 0.985), a, p, 0);
  const normal = (t, a) => { const e = 0.012, c = skin(t, a), x = v.sub(skin(t + e, a), c), y = v.sub(skin(t, a + 0.06), c), n = v.unit(v.cross(x, y)); return t < 0.03 ? v.unit(v.add(n, [0, 3, 0])) : n; };
  const on = (t, a, h = 0) => { if (t < 0) { t = -t; a += Math.PI; } return v.mad(skin(t, a), normal(t, a), h); };
  const MID = [0, 4, -14], facing = (q) => v.unit([q[0], (q[1] - 10) * 0.8, q[2] + 14]);
  /** Where a ray from the head's middle leaves the scalp, h mm out. */
  const onRay = (d, h) => { const a = Math.atan2(d[0], d[2]); let lo = 0.002, hi = 0.86; const el = Math.atan2(d[1], Math.hypot(d[0], d[2])); for (let i = 0; i < 14; i++) { const t = (lo + hi) / 2, q = skin(t, a), e = Math.atan2(q[1] - MID[1], Math.hypot(q[0], q[2] - MID[2])); if (e > el) lo = t; else hi = t; } const s = skin(lo, a); return v.mad(MID, v.unit(v.sub(s, MID)), v.dist(s, MID) + h); };
  const spline = (pts) => { const n = pts.length; return (u) => { const x = clamp(u) * (n - 1), i = Math.min(n - 2, Math.floor(x)), t = x - i, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n - 1, i + 2)]; return [0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)); }; };
  const FINE = 2.1; // mm from strand to strand
  /** From one direction to another over the head; to one nearly opposite, by way of the crown. */
  const over = (a, b, ang, f) => { const m = v.unit(v.add(v.add(a, b), [0, 1.5 * smooth(1.7, 2.9, ang), 0])), q = 2 * f * (1 - f); return v.unit(v.add(v.add(v.mul(a, (1 - f) ** 2), v.mul(m, q)), v.mul(b, f * f))); };

  /** A lock on the head through points (mm). wide, thick: mm. */
  const lock = (pts, wide, thick, { rows = 12, tip = 0.12, root = 0.75, chance = r(), dark = 1, round = false, swell = 0.4, stuff = STUFF.hair, bones = onHead, N = 10, aged = null, floor = 0.42, fade = 1 } = {}) => {
    const at = spline(pts), line = []; let long = 0; for (let i = 0; i < rows; i++) { const q = at(i / (rows - 1)); if (i) long += v.dist(q, line[i - 1].q) * S; line.push({ q, long }); }
    const lines = Math.max(6, Math.round((wide + thick) * 3.3 / FINE)); let side0 = null;
    mesh.grid(rows, N, (i, c) => {
      const u = i / (rows - 1), { q, long: l } = line[i], dir = v.unit(v.sub(line[Math.min(rows - 1, i + 1)].q, line[Math.max(0, i - 1)].q));
      if (c === 0) { const out = round && side0 ? v.cross(side0, dir) : facing(q); const n = v.unit(v.flat(out, dir)); side0 = v.cross(dir, n); line[i].n = n; line[i].side = side0; }
      const { n, side } = line[i], w = lerp(root, 1, smooth(0, swell, u)) * lerp(1, tip, Math.pow(smooth(0.5, 1.0, u), 1.3)), a = (c / N) * TAU, ca = Math.cos(a), sa = Math.sin(a);
      const x = ca * wide * w, y = (sa > 0 || round ? sa : sa * 0.45) * thick * lerp(w, 1, round ? 0 : 0.3) * (u > 0.97 ? 0.4 : 1), o = v.add(q, v.add(v.mul(side, x), v.mul(n, y)));
      return { p: world(o), old: aged ? world(v.add(o, aged)) : undefined, bones, stuff, tex: [(1 - Math.abs(2 * c / N - 1)) * lines, l, chance, (round ? 1 : floor + (1 - floor) * smooth(-0.35, 0.65, sa)) * dark * lerp(0.75, 1, smooth(0, 0.2, u)) * lerp(1, fade, u)] };
    }, { closed: true, flip: true, steps: [[1, 1], [2, 2], [Math.ceil(rows / 3), 5]] });
  };

  /** All of it combed over the skull from the hairline to a tie at `to` (mm). puff: how full it stands. wings: fuller at the temples. */
  const drawn = (to, { puff = 10, wings = 0, small = 11 } = {}) => {
    const cols = 72, rows = 17, T = v.sub(to, MID), far = v.len(T), dT = v.unit(T), lines = 256, turn = r() * TAU;
    const lobes = (a, u) => 2.4 * (Math.pow(0.5 + 0.5 * Math.sin(a * 8 + 1.6 * Math.sin(a * 3 + turn) + u * 1.5), 0.6) - 0.6);
    mesh.grid(rows, cols, (i, c) => {
      const a = (c / cols) * TAU, u = i / (rows - 1), root = on(hairline(a) + 0.008, a, 0), d0 = v.unit(v.sub(root, MID)), ang = Math.acos(clamp(v.dot(d0, dT), -1, 1)), f = Math.pow(u, 0.86);
      const d = over(d0, dT, ang, f), wing = wings * bump(Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) - 1.05, 0.55) * Math.sin(Math.PI * Math.pow(u, 0.6));
      let q = onRay(d, 0.4 + (puff * lerp(0.35, 1, smooth(-0.6, 0.30, d[1])) + wing) * Math.pow(smooth(0, 0.24, u), 0.8) + lobes(a, u) * smooth(0.02, 0.3, u)); if (i === 0) q = v.mad(q, normal(hairline(a), a), -0.5);
      // the last of it gathers into the tie
      const near = smooth(0.74, 1, u), ring = v.add(to, v.mul(v.unit(v.flat(v.sub(q, to), dT)), small)); q = v.mix(q, ring, near * smooth(0.6, 1, u)); void far;
      return { p: world(q), bones: onHead, stuff: STUFF.hair, tex: [c / cols * lines, u * 0.16, 0.5, lerp(0.8, 1, smooth(0, 0.12, u)) * lerp(1, 0.6, near)] };
    }, { closed: true, flip: true, steps: [[1, 1], [2, 2], [4, 6]] });
  };

  /** Parted on top and falling to either side, over the ears. fall(g, w, u) is that surface: g the side, w from the face round to the back, u from
   *  the parting down. What hangs goes on from it as one sheet. tie: gathered there instead (mm, on their left). */
  let fall = null; const ANG = [70, 290], wOf = (a) => Math.pow(clamp((Math.abs(a) / D - ANG[0]) / (180 - ANG[0])), 1 / 0.85);
  const parted = ({ puff = 9, side = 0, down = -52, curve = 0, tie = null } = {}) => {
    const turn = r() * TAU, lobes = (g, w, u) => 1.9 * Math.sin(w * 26 + g * 2 + turn + 1.5 * Math.sin(w * 9 + u * 2)) * smooth(0.03, 0.35, u) * smooth(0, 0.10, w);
    fall = (g, w, u) => {
      const s = lerp(0.203, -0.40, Math.pow(w, 0.9)), P0 = on(s, side * D, 0.2), a1 = lerp(ANG[0], 180, Math.pow(w, 0.85)) * D * g;
      const end = onRay(v.unit(v.sub(on(0.70, a1, 0), MID)), 12), E = tie ? [tie[0] * g, tie[1], tie[2]] : [end[0], down, end[2]], d0 = v.unit(v.sub(P0, MID)), d1 = v.unit(v.sub(E, MID)), ang = Math.acos(clamp(v.dot(d0, d1), -1, 1)), sn = Math.sin(ang) || 1, f = u;
      let d = v.unit(v.add(v.mul(d0, Math.sin((1 - f) * ang) / sn), v.mul(d1, Math.sin(f * ang) / sn)));
      const near = (1 - smooth(0.04, 0.42, w)) * (tie ? 1 - smooth(0.6, 1, u) : 1);
      if (near > 0) { // toward the face it keeps to the hairline: along the brow, round the temple, and down before the ear
        const a = lerp(side * D, a1, Math.pow(smooth(0, 0.62, u), 0.9)), t = lerp(Math.min(hairline(a) - 0.004, lerp(0.335, 0.27, smooth(0, 0.4, w))), 0.72, Math.pow(smooth(0.36, 1.08, u), 1.15) * 1.03); d = v.unit(v.mix(d, v.unit(v.sub(on(t, a, 0), MID)), near));
      }
      let q = onRay(d, 0.6 + puff * Math.pow(smooth(0, 0.2, u), 0.8) * lerp(0.62, 1, smooth(0, 0.12, w)) * lerp(1, 0.72, smooth(0.55, 1, u)) + lobes(g, w, u) + curve * Math.sin(u * 8 + w * 5) * u);
      q = v.mad(q, [g, 0, 0], 13 * bump(q[1] + 26, 30) * bump(q[2] + 27, 26)); // over the ear
      if (tie) { const gather = smooth(0.62, 1, u), dT = v.unit(v.sub(E, MID)), ring = v.add(E, v.mul(v.unit(v.flat(v.sub(q, E), dT)), 11)); q = v.mix(q, ring, gather); }
      return q;
    };
    for (const g of [1, -1]) mesh.grid(17, 31, (i, c) => {
      const w = c / 30, u = i / 16; let q = fall(g, w, u);
      if (w === 0) q = v.mad(q, facing(q), -4); if (!tie) q = v.mad(q, facing(q), -9 * smooth(0.52, 0.78, u)); // its lower edge goes in under the hair that hangs
      return { p: world(q), bones: onHead, stuff: STUFF.hair, tex: [w * 116 + (g > 0 ? 128 : 0), u * 0.24, 0.5 + 0.1 * g, lerp(0.6, 1, smooth(0, 0.08, u)) * lerp(0.8, 1, smooth(0, 0.06, w))] };
    }, { flip: g > 0, steps: [[1, 1], [2, 2], [4, 6]] });
  };

  // What hangs. Columns run from the front of one shoulder round the back to the front of the other.
  let hang = null; const combed = 6, FALL = 0.90; // how far down the fall the net takes over
  const cut = clothes.cut, thickly = cut.cape ? 0.066 : cut.collar === "cloud" ? 0.050 : cut.open ? 0.050 : 0.036;
  /** kind: "loose" (a curtain from the ears back), "tail" (from a tie), "pair" (a strip down either breast, about columns 2 and 8, from a tie each side), long: metres from there, for 1.70 m. */
  const falls = (kind, long, tie = null, wide = 1) => {
    long *= k; const pins = [], shape = [], drops = [0.10, 0.12, 0.14, 0.155, 0.16, 0.16, 0.165].map((x) => x * long);
    for (let i = 0; i <= last; i++) {
      const u = i / last, x = 1 - 2 * u; let p0, way; // x: 1 on their left, -1 on their right
      if (kind === "loose") {
        const a = lerp(...ANG, u) * D, g = u <= 0.5 ? 1 : -1, q = fall ? fall(g, wOf(g > 0 ? a : TAU - a), FALL) : onRay(v.unit(v.sub(on(0.70, a, 0), MID)), 5), front = Math.max(0, Math.abs(x) - 0.62) / 0.38; p0 = world(fall ? q : [q[0], -46, q[2]]);
        const f = m.girth(1.30 * k), sx = x * 0.255 * (1 - 0.25 * Math.abs(x));
        way = front > 0.3 ? [p0, world([q[0] * 1.03, -84, q[2] + 5]), [Math.sign(x) * 0.090 * k, 1.405 * k, 0.050], ...[1.30, 1.18, 1.06, 0.92, 0.76, 0.5].map((h) => [Math.sign(x) * (0.098 + 0.012 * (1.3 - h)) * k, h * k, m.girth(Math.max(h, 0.86) * k).f + thickly + 0.012 * m.f.bust * bump(h - 1.22, 0.08) + 0.02])]
          : [p0, world([q[0] * 0.95, -84, q[2] - 4]), [sx * 0.66, 1.43 * k, -(f.b * 0.88 + thickly + 0.012)], ...[1.34, 1.22, 1.08, 0.94, 0.80, 0.5].map((h) => [sx * lerp(0.85, 1.0, clamp((1.34 - h) * 2)), h * k, -(m.girth(Math.max(h, 0.88) * k).b + thickly + 0.02 + (h < 0.95 ? 0.02 : 0))])];
      } else if (kind === "pair") {
        const g = i < last / 2 ? 1 : i > last / 2 ? -1 : 0, c = g > 0 ? i - 2 : i - (last - 2), s = world([tie[0] * g, tie[1], tie[2]]); p0 = v.add(s, [c * 0.010, 0, 0.004]);
        way = g ? [p0, v.add(s, [g * 0.012 + c * 0.016, -0.055, 0.012]), [g * 0.100 * k + c * 0.022, 1.405 * k, 0.062], ...[1.30, 1.18, 1.06, 0.92, 0.76, 0.5].map((h) => [g * (0.104 + 0.010 * (1.3 - h)) * k + c * 0.024, h * k, m.girth(Math.max(h, 0.86) * k).f + thickly + 0.012 * m.f.bust * bump(h - 1.22, 0.08) + 0.024])]
          : [world([0, tie[1], -98]), ...[1.38, 1.2, 1.0, 0.8, 0.5].map((h) => [0, h * k, -(m.girth(Math.max(h, 0.88) * k).b + thickly + 0.03)])]; // the one between hangs unseen down the back
      } else {
        const T = tie, s = world(T); p0 = v.add(s, [x * 0.020, -0.004 * Math.abs(x), -0.004 + 0.010 * Math.cos(x * 1.5)]); const top = T[1] > 0;
        way = [p0, ...(top ? [v.add(s, [x * 0.034, 0.020, -0.052]), v.add(s, [x * 0.045, -0.07, -0.082])] : [v.add(s, [x * 0.028, -0.05, -0.020])]), ...[1.38, 1.24, 1.08, 0.92, 0.78, 0.5].map((h) => [x * 0.085 * wide * k, h * k, -(m.girth(Math.max(h, 0.88) * k).b + thickly + 0.02 + (h < 0.95 ? 0.02 : 0))])];
      }
      pins.push(p0); const at = spline(way), fine = []; let l = 0; for (let q = 0; q <= 160; q++) { const z = at(q / 160); if (q) l += v.dist(z, fine.at(-1).z); fine.push({ z, l }); }
      let need = 0; for (let j = 0; j <= rowsOf; j++) { const f = fine.find((q) => q.l >= need) ?? fine.at(-1); (shape[j] ??= []).push(need > l ? v.add(f.z, [0, -(need - l), 0]) : f.z); need += drops[j] ?? 0; }
    }
    hang = { kind, shape, drops, long };
  };
  const spread = (u, vv) => { const j = Math.min(rowsOf - 1, Math.max(0, Math.floor(vv))), i = Math.min(last - 1, Math.max(0, Math.floor(u))), t = clamp(vv - j); return Math.max(0.008, lerp(v.dist(hang.shape[j][i], hang.shape[j][i + 1]), v.dist(hang.shape[j + 1][i], hang.shape[j + 1][i + 1]), t)); };
  const alongOf = (vv) => { let l = 0; for (let j = 0; j < Math.min(rowsOf, Math.floor(vv)); j++) l += hang.drops[j]; return l + (vv - Math.floor(vv)) * (hang.drops[Math.min(rowsOf - 1, Math.floor(vv))] ?? 0); };
  /** A lock on what hangs: down column u (which may wander: u(t)), from v0 to v1. wide, thick: metres. */
  const strandOn = (u, v0, v1, wide, thick, { rows = 18, off = 0, tip = 0.06, root = 0.8, chance = r(), dark = 1, wave = 0, N = 8, stuff = STUFF.hair, round = false } = {}) => {
    const lines = Math.max(6, Math.round((wide + thick) * 3300 / FINE)), seed = r() * 9, on1 = hang.kind === "loose" && stuff === STUFF.hair && v0 === 0 ? 5 : 0, u0 = clamp(typeof u === "function" ? u(0) : u, 0.05, last - 0.05);
    mesh.grid(rows + on1, N, (i0, c) => {
      if (i0 < on1) { const s = i0 / on1, q = lead(u0, s), dir = v.unit(v.sub(lead(u0, s + 0.12), q)), out = v.unit(v.flat([q[0], 0.02, q[2] + 0.03], dir)), side = v.cross(out, dir), a = (c / N) * TAU, ca = Math.cos(a), sa = Math.sin(a), w = wide * root * lerp(1.12, 1, s), y = (sa > 0 || round ? sa : sa * 0.4) * thick * lerp(0.0, 1, smooth(0, 1, s)); return { p: v.add(q, v.add(v.mul(side, ca * w), v.mul(out, off + y))), n: v.unit(v.add(v.mul(side, ca * thick), v.mul(out, sa * wide))), bones: onHead, stuff, tex: [(1 - Math.abs(2 * c / N - 1)) * lines, -0.08 * (1 - s), chance, (0.40 + 0.60 * smooth(-0.4, 0.6, sa)) * dark * lerp(1, 1, s)] }; }
      const i = i0 - on1, t = i / (rows - 1), vv = lerp(v0, v1, t), a = (c / N) * TAU, ca = Math.cos(a), sa = Math.sin(a), w = lerp(root, 1, smooth(0, 0.25, t)) * lerp(1, tip, Math.pow(smooth(0.60, 1, t), 1.5));
      const uu = clamp(typeof u === "function" ? u(t) : u, 0.05, last - 0.05), swim = wave * Math.sin(vv * 2.5 + 0.9 * Math.sin(u0 * 0.9 + seed)) * smooth(0, 0.3, t), g = spread(uu, vv), x = ca * wide * w + swim, y = (sa > 0 || round ? sa : sa * 0.4) * thick * lerp(w, 1, 0.25);
      return { p: [uu + x / g, vv, off + y + 0.5 * swim], n: v.unit([ca * thick, 0, sa * wide]), cloth: 3, stuff, tex: stuff === STUFF.hair ? [(1 - Math.abs(2 * c / N - 1)) * lines, alongOf(vv), chance, (0.40 + 0.60 * smooth(-0.4, 0.6, round ? sa * 0.5 + 0.4 : sa)) * dark] : [ca * wide, -alongOf(vv), 1, 0.9] };
    }, { closed: true, flip: false, steps: [[1, 1], [2, 2], [5, 3]] });
  };
  /** Where a loose lock lies on the head before it hangs, down to the net's own edge (s 0 to 1). */
  const lead = (u, s) => { const a = lerp(70, 290, u / last) * D, q = onRay(v.unit(v.sub(on(lerp(0.54, 0.70, s), a, 0), MID)), lerp(combed, 11, s)); if (s > 0.99) { const e = hang.shape[0], i = Math.min(last - 1, Math.floor(u)), P = v.mix(e[i], e[i + 1], u - i); return v.add(P, [0, (1 - s) * 40 * S, 0]); } return world([q[0], lerp(q[1], -46, s * s), q[2]]); };
  /** The net's top edge as the shader draws it: a smooth curve near its points, not through them. */
  const along0 = (e, u) => { const i = Math.floor(u), s = u - i, at = (k) => (k < 0 ? v.sub(v.mul(e[0], 2), e[1]) : k > last ? v.sub(v.mul(e[last], 2), e[last - 1]) : e[k]), b = [(1 - s) ** 3, 3 * s ** 3 - 6 * s * s + 4, -3 * s ** 3 + 3 * s * s + 3 * s + 1, s ** 3]; return b.reduce((q, w, k) => v.mad(q, at(i + k - 1), w / 6), [0, 0, 0]); };
  /** Long hair as one sheet from u0 to u1 of the net: it leaves the head where the comb brought it, so there's no step, and hangs in soft folds. */
  const drape = (u0, u1, cols, { long = 5.4, wave = 0, rows = 24 } = {}) => {
    const on1 = 8, seed = r() * 9, w0 = (u) => { const a = lerp(...ANG, u / last), g = u <= last / 2 ? 1 : -1; return [g, wOf((g > 0 ? a : 360 - a) * D)]; };
    const folds = (u, vv) => Math.sin(u * 5.1 + seed + 0.5 * Math.sin(vv * 0.9 + u)) + 0.6 * Math.sin(u * 11.7 + seed * 2 - vv * 0.25), swing = (u, vv) => vv * 2.5 + 0.9 * Math.sin(u * 0.9 + seed);
    const lay = (u, s) => { // on the head
      const [g, w] = w0(u), e = hang.shape[0], P = along0(e, u), a = lerp(...ANG, u / last) * D;
      const q = fall ? fall(g, w, lerp(0.47, FALL, s)) : onRay(v.unit(v.sub(on(lerp(0.50, 0.70, s), a, 0), MID)), lerp(1, 5, s)), h = world(fall ? v.mad(q, facing(q), lerp(-1.4, 0.7, smooth(0, 0.3, s)) * smooth(1.05, 0.8, s)) : [q[0], lerp(q[1], -46, s * s), q[2]]);
      return v.mix(h, P, smooth(0.35, 1, s));
    };
    mesh.grid(on1 + rows, cols + 1, (i, c) => {
      const t = Math.max(0, i - on1) / (rows - 1), open = smooth(0.04, 0.32, t), at = (c / cols), u = clamp(lerp(u0 + (u0 > 0 ? (u0 < last / 2 ? 0.42 : 0.5) * open : 0), u1 - (u1 < last ? (u1 > last / 2 ? 0.42 : 0.5) * open : 0), at), 0.02, last - 0.02);
      const [g, w] = w0(u), across = fall ? w * 116 + (g > 0 ? 128 : 0) : u * 25.6, edge = smooth(0, 0.5, Math.min(u - u0, u1 - u));
      if (i < on1) {
        const s = i / on1, E = 0.06, b = clamp(u, E + 0.03, last - E - 0.03), n = v.unit(v.cross(v.sub(lay(b - E, s), lay(b + E, s)), v.sub(lay(b, Math.min(1, s + E)), lay(b, Math.max(0, s - E)))));
        return { p: lay(u, s), n, bones: onHead, stuff: STUFF.hair, tex: [across, lerp(0.47, FALL, s) * 0.24, fall ? 0.5 + 0.1 * g : 0.5, 1] };
      }
      const end = long * (1 - 0.10 * (0.5 + 0.5 * Math.sin(u * 6.3 + seed)) - 0.14 * bump(Math.min(u, last - u), 1.2)), vv = t * end, in1 = smooth(0, 1.2, vv), e = 0.05, amp = 0.0042 * in1;
      const wv = wave * smooth(0.1, 1.3, vv), S0 = swing(u, vv), z = amp * folds(u, vv) + 0.45 * wv * Math.cos(S0) - 0.006 * (1 - edge) * in1, gap = spread(u, vv), dz = amp * (folds(u + e, vv) - folds(u - e, vv)) / (2 * e * gap);
      return { p: [u + wv * Math.sin(S0) / gap, vv, z], n: v.unit([-dz, 0.45 * wv * 2.5 * Math.sin(S0) / 0.11, 1]), cloth: 3, stuff: STUFF.hair, tex: [across, FALL * 0.24 + alongOf(vv), fall ? 0.5 + 0.1 * g : 0.5, clamp(1 - 0.14 * in1 + 0.16 * folds(u, vv) * in1, 0.4, 1)] };
    }, { flip: true, steps: [[1, 1], [2, 2], [5, 4]] });
  };
  /** Everything loose that hangs: the sheet, and locks that come away from it toward the ends. */
  const loosely = ({ wave = 0, front = true } = {}) => {
    const R = wave ? 34 : 24; drape(1.85, last - 1.85, 26, { wave, rows: R }); if (front) { drape(0, 1.9, 9, { wave, rows: R, long: 5.0 }); drape(last - 1.9, last, 9, { wave, rows: R, long: 5.0 }); }
    const list = front ? [0.35, 1.05, 2.4, 3.3, 4.2, 5.0, 5.8, 6.7, 7.6, last - 1.05, last - 0.35] : [2.4, 3.3, 4.2, 5.0, 5.8, 6.7, 7.6];
    list.forEach((u, i) => strandOn((t) => u + 0.22 * Math.sin(t * 4 + i * 1.7) * t, 1.2 + 0.5 * r(), Math.min(rowsOf - 0.02, rowsOf * lerp(0.80, 0.98, r())), clamp(spread(u, 4) * 0.42, 0.010, 0.022), 0.006, { off: 0.0035, root: 0.12, tip: 0.05, dark: 1, wave, rows: wave ? 26 : 18 }));
  };
  /** Broad locks side by side, for hair that hangs from a tie. */
  const curtain = ({ n = 13, thin = 1 } = {}) => {
    for (const layer of [0, 1]) for (let i = 0; i < n - layer; i++) {
      const u0 = (i + 0.5 + layer * 0.5) * last / n, edge = Math.min(u0, last - u0), w = clamp(spread(u0, 3) * last / n * (layer ? 0.50 : 0.72), 0.011, 0.034) * thin * (1 + jit(0.15)), len = rowsOf * lerp(0.84, 1, smooth(0, 3, edge)) * (1 + jit(0.045)) - 0.12;
      strandOn((t) => u0 + 0.18 * Math.sin(t * 5 + i * 1.7) * t, 0, Math.min(len, rowsOf - 0.02), w, 0.0075 + 0.004 * layer, { off: layer ? 0.010 : 0, dark: layer ? 1 : 0.72 });
    }
  };
  /** A plait. at(t) gives its middle, its way and which way is out, in metres on the head or [u, v] on what hangs. */
  const plait = (long, wide, put, { taper = 0.6 } = {}) => {
    const count = Math.max(5, Math.round(long / (wide * 1.15)));
    for (let i = 0; i < count; i++) for (const g of [1, -1]) {
      const u0 = (i + (g > 0 ? 0 : 0.5)) / count, du = 1.5 / count, sz = lerp(1, taper, u0), chance = r(), fine = wide < 0.02, rows = fine ? 5 : 7, N = fine ? 5 : 8, lines = Math.max(8, Math.round(wide * sz * 3.1e3 / FINE)), path = spline([[0.92, 0, -0.15], [1.0, 0.33, 0.50], [0.42, 0.72, 0.86], [-0.42, 1, 0.30]]);
      mesh.grid(rows, N, (j, c) => {
        const t = j / (rows - 1), q = path(t), q2 = path(Math.min(1, t + 0.05)), a = c / N * TAU, fat = Math.sin(Math.PI * lerp(0.16, 0.86, t)), along = u0 + du * q[1], dx = q2[0] - q[0], dy = (q2[1] - q[1]) * du * long / (wide * 0.5 * sz), dl = Math.hypot(dx, dy) || 1, ca = Math.cos(a), sa = Math.sin(a), h = wide * 0.27 * sz * fat;
        const X = g * (q[0] * wide * 0.5 * sz + ca * h * dy / dl), Y = -ca * h * dx / dl, Z = q[2] * wide * 0.30 * sz + sa * h * 0.92;
        return { ...put(clamp(along + Y / long, 0, 1), X, Z, [g * ca * dy / dl, -ca * dx / dl, sa]), stuff: STUFF.hair, tex: [(1 - Math.abs(2 * c / N - 1)) * lines, t * wide * 1.6 + i * 0.1, chance, 0.42 + 0.58 * smooth(-0.5, 0.6, sa) * smooth(0, 0.25, t)] };
      }, { closed: true, flip: g < 0, steps: [[1, 1], [2, 2], [3, 4]] });
    }
  };
  const plaitOn = (u, v0, v1, wide) => { const long = alongOf(v1) - alongOf(v0); plait(long, wide, (t, x, z, n) => { const vv = lerp(v0, v1, t), g = spread(clamp(u, 0, last), vv); return { p: [u + x / g, vv, 0.006 + z], n: v.unit([n[0], 0, n[2]]), cloth: 3 }; }); bandOn(u, v1 - 0.02, wide * 0.36); strandOn(u, v1, Math.min(rowsOf - 0.02, v1 + 0.6), wide * 0.22, wide * 0.15, { rows: 7, off: 0.008, tip: 0.1 }); strandOn(u, v0, v1, wide * 0.34, wide * 0.2, { rows: 12, dark: 0.5, tip: 0.6 }); };
  const plaitHead = (pts, wide, taper = 0.95) => { const at = spline(pts); let long = 0; for (let i = 1; i <= 40; i++) long += v.dist(at(i / 40), at((i - 1) / 40)); plait(long * S, wide * S, (t, x, z) => { const q = at(t), d = v.unit(v.sub(at(Math.min(1, t + 0.02)), at(Math.max(0, t - 0.02)))), o = v.unit(v.flat(facing(q), d)), s = v.cross(d, o); return { p: world(v.add(q, v.add(v.mul(s, x / S), v.mul(o, z / S)))), bones: onHead }; }, { taper }); };
  const bandOn = (u, vv, size) => mesh.grid(4, 10, (i, c) => { const a = c / 10 * TAU, w = size * [0.9, 1.2, 1.2, 0.9][i], g = spread(clamp(u, 0, last), vv); return { p: [u + Math.cos(a) * w / g, vv + (i / 3 - 0.5) * 0.16, 0.008 + Math.sin(a) * w * 0.8], n: [Math.cos(a), 0, Math.sin(a)], cloth: 3, stuff: STUFF.ribbon, tex: [a * 0.01, i * 0.01, 1, 0.9] }; }, { closed: true, steps: [[1, 1], [3, 2], [3, 5]] });
  const bandAt = (at, dir, size, wide = 0.9, stuff = STUFF.ribbon) => { const s = v.unit(v.cross(dir, Math.abs(dir[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0])), o = v.cross(dir, s); mesh.grid(5, 16, (i, c) => { const a = c / 16 * TAU, w = size * [0.9, 1.1, 1.14, 1.1, 0.9][i]; return { p: world(v.add(v.mad(at, dir, (i / 4 - 0.5) * size * wide), v.add(v.mul(s, Math.cos(a) * w), v.mul(o, Math.sin(a) * w)))), bones: onHead, stuff, tex: [a * 0.02, i * 0.005, 0.005 + 0.002 * i, 0.9] }; }, { closed: true, steps: [[1, 1], [2, 2], [4, 8]] }); };

  /** A coil of hair wound on itself: a few smooth rolls, each inside the last. */
  const coil = (at, size, axis, { turns = 2, squash = 0.8 } = {}) => {
    const ax = v.unit(axis), s = v.unit(v.cross(ax, [0.15, 1, 0.3])), o = v.cross(ax, s);
    lock([v.mad(at, ax, -size * 0.35), v.mad(at, ax, size * 0.12), v.mad(at, ax, size * 0.5)], size * 0.62, size * 0.62, { rows: 7, round: true, dark: 0.55, tip: 0.5 });
    for (let i = 0; i < turns; i++) for (let q = 0; q < 2; q++) { const R = size * lerp(0.62, 0.26, i / Math.max(1, turns - 1 + 0.3)), h = size * (0.02 + 0.52 * i / turns) * squash, P = []; for (let z = 0; z <= 9; z++) { const a = q * Math.PI + z / 9 * 3.9 + i * 1.1; P.push(v.add(v.mad(at, ax, h + size * 0.07 * Math.sin(z * 0.7)), v.add(v.mul(s, Math.cos(a) * R), v.mul(o, Math.sin(a) * R)))); } lock(P, size * 0.36, size * 0.34, { rows: 16, tip: 0.45, root: 0.45, round: true, N: 12 }); }
  };
  /** A standing loop of hair, from one foot over to the other. */
  const loop = (a, top, b, w) => { const mid1 = v.add(v.mix(a, top, 0.55), v.mul(v.unit(v.sub(a, b)), v.dist(a, b) * 0.35)), mid2 = v.add(v.mix(b, top, 0.55), v.mul(v.unit(v.sub(b, a)), v.dist(a, b) * 0.35)); lock([a, mid1, top, mid2, b], w, w * 0.8, { rows: 24, tip: 0.8, root: 0.7, round: true, N: 12 }); };
  /** A single hair, or a few together. Its chance is 2 and more, which says it casts no shadow. */
  const thread = (pts, w, rows = 12) => lock(pts, w, w * 0.5, { rows, tip: 0.15, root: 0.45, N: 4, chance: 2 + r() * 0.9 });
  const wisps = (long = 0.5) => { // a few fine locks let fall by the face, and hairs that won't lie down
    for (const g of [1, -1]) {
      const by = skin(0.70, 62 * D)[0];
      for (const [w, L, u, s] of build.bones === "strong" ? [] /* on a firm jaw they look like earrings */ : [[1.5, 1, 0.35, 1], [0.8, 0.82, 0.0, -1], [0.6, 0.62, 0.75, 1], [0.42, 1.06, 0.55, -1.6]]) {
        const a = lerp(48, 62, u) * D * g, z0 = skin(0.44, a)[2], sway = s * (4 + jit(1.5)), len = long * L;
        thread([on(hairline(a) - 0.03, a, 4), on(hairline(a) + 0.05, a, 8), [g * (by + 9), -20, z0 - 3 + sway * 0.4], [g * (by + 8 - sway * 0.5), -48 - 14 * len, z0 - 6 - sway * 0.5], [g * (by + 1 + sway * 0.3), -66 - 46 * len, z0 - 4 + sway * 0.7], [g * (by - 3 - sway * 0.8), -72 - 78 * len, z0 + 1 + sway], [g * (by + 2 - sway * 1.5), -78 - 104 * len, z0 + 2 - sway * 0.4]], w, 20);
      }
      for (let i = 0; i < 4; i++) { const a = lerp(16, 48, (i + 0.5) / 4) * D * g, b = a + (0.42 + 0.1 * i) * g, t = hairline(a); thread([on(t + 0.006, a, 0.5), on(t + 0.022 + 0.01 * i, lerp(a, b, 0.35), 3.0), on(t + 0.05 + 0.02 * i, lerp(a, b, 0.7), 5), on(t + 0.11 + 0.03 * i, b, 8)], 0.45, 9); }
    }
  };
  const curl = (q, size, seed, dark = 1) => { const n = v.unit(facing(q)), s = v.unit(v.cross(n, [Math.sin(seed), Math.cos(seed), 0.3])), o = v.cross(n, s), P = []; for (let i = 0; i <= 7; i++) { const u = i / 7, a = u * 5.6 + seed, R = size * lerp(0.95, 0.24, u); P.push(v.add(v.mad(q, n, size * (0.05 + 0.40 * u)), v.add(v.mul(s, Math.cos(a) * R), v.mul(o, Math.sin(a) * R)))); } lock(P, size * 0.60, size * 0.58, { rows: 10, tip: 0.45, root: 0.8, round: true, N: 7, dark, fade: 0.45 }); };
  const scatter = (n, inset = 0.03) => { const out = []; for (let i = 0; out.length < n && i < n * 3; i++) { const y = 1 - (i + 0.5) / (n * 1.62) * 1.62, a = i * 2.39996, t = Math.acos(clamp(y, -1, 1)) / Math.PI * 1.05; if (t < hairline(a) - inset) out.push([t, a > Math.PI ? a - TAU * Math.round(a / TAU) : a]); } return out; };
  const cap = (thick, dark = 1) => mesh.grid(20, 56, (i, c) => { const a = c / 56 * TAU, u = i / 19, end = hairline(a) + 0.006, t = 0.003 + (end - 0.003) * Math.pow(u, 0.9), edge = smooth(1, 0.72, u), q = on(t, a, thick(t, a) * Math.pow(edge, 0.8) + 0.35 - (i === 19 ? 0.8 : 0)); return { p: world(q), bones: onHead, stuff: STUFF.hair, tex: [c / 56 * 256, t * 0.19, 0.5, dark * lerp(0.7, 1, edge)] }; }, { closed: true, flip: true, steps: [[1, 1], [3, 2], [6, 7]] });

  // Where things can be pinned: the knot or tie, and above the left ear. In mm.
  const place = { top: [0, 104, -30], tie: null, ear: on(0.22, 74 * D, 12), size: 18 };
  const crownKnot = (size = 32, at = [0, 100, -42]) => { coil(v.add(at, [0, size * 0.10, 0]), size, [0, 1, -0.22]); bandAt(v.add(at, [0, -size * 0.10, 0]), v.unit([0, 1, -0.22]), size * 0.50, 0.4); place.tie = v.add(at, [0, size * 0.32, 0]); place.size = size; place.top = v.add(at, [0, size, -4]); };
  const styles = {
    bald() {},
    cropped() { cap(() => 3.2); },
    loose() { parted({ puff: 9 }); falls("loose", 0.86); loosely(); },
    waves() { parted({ puff: 12, side: -10, curve: 1.8 }); falls("loose", 0.76); loosely({ wave: 0.011 }); },
    fringe() {
      parted({ puff: 9 }); falls("loose", 0.80); loosely();
      const turn = r() * TAU, C = 56, rag = Array.from({ length: C + 1 }, (_, c) => 0.010 * Math.abs(Math.sin(c * 0.55 + turn)) ** 0.5 + jit(0.004)); // the brow's own fringe, its ends a little uneven
      mesh.grid(11, C + 1, (i, c) => {
        const x = c / C * 2 - 1, u = i / 10, a = x * lerp(0.62, 0.92, smooth(0, 0.7, u)), end = 0.262 + rag[c] + 0.050 * smooth(0.72, 1, Math.abs(x)), t = lerp(0.045, end, u);
        const h = 12.5 * Math.pow(smooth(-0.15, 0.45, u), 0.7) - 5.5 * smooth(0.6, 1, u) + 1.1 * Math.sin(c * 0.95 + turn + Math.sin(c * 0.3) * 1.5) * u - 4 * smooth(0.92, 1, Math.abs(x)) ;
        return { p: world(on(t, a, h)), bones: onHead, stuff: STUFF.hair, tex: [c / C * 62 + 40, u * 0.09, 0.5, lerp(1, 0.86, u)] };
      }, { flip: true, steps: [[1, 1], [2, 2], [5, 8]] });
    },
    "half up"() { drawn([0, 100, -42], { puff: 11, wings: 5 }); crownKnot(28); falls("loose", 0.84); loosely({ front: false }); wisps(0.8); },
    topknot() { drawn([0, 100, -42], { puff: 10, wings: 3 }); crownKnot(36); wisps(0.25); },
    "high tail"() { const T = [0, 74, -88]; drawn(T, { puff: 9, wings: 3, small: 13 }); bandAt(v.add(T, [0, 4, -7]), v.unit([0, 0.45, -1]), 14, 1.3); place.tie = v.add(T, [0, 14, -4]); place.size = 15; place.top = v.add(T, [0, 26, 20]); falls("tail", 1.02, v.add(T, [0, 6, -14]), 1.2); curtain({ n: 9, thin: 1.35 }); wisps(0.5); },
    "twin loops"() { const T = [0, 98, -40]; drawn(T, { puff: 11, wings: 8, small: 16 }); for (const g of [1, -1]) { loop([g * 9, 98, -30], [g * 34, 188 + jit(5), -48], [g * 20, 92, -62], 11.5); loop([g * 14, 92, -52], [g * 66, 128, -70], [g * 26, 74, -84], 9.5); } bandAt(v.add(T, [0, 4, 0]), [0, 1, 0], 19, 0.5); place.tie = [0, 112, -26]; place.size = 17; place.top = [0, 116, -14]; falls("loose", 0.80); loosely({ front: false }); wisps(0.7); },
    "low knot"() { const T = [0, -26, -106]; drawn(T, { puff: 12, wings: 4, small: 20 }); coil([0, -36, -112], 42, [0, -0.2, -1], { turns: 3, squash: 0.7 }); place.tie = [0, -8, -132]; place.size = 34; place.ear = on(0.30, 100 * D, 13); wisps(0.35); },
    "crown braid"() { drawn([0, -20, -98], { puff: 10, wings: 3 }); coil([0, -28, -98], 26, [0, -0.2, -1]); const P = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU + 2.9, f = 0.5 + 0.5 * Math.cos(a); P.push(on(lerp(0.30, 0.125, f), a, 14)); } plaitHead(P, 30); place.top = [0, 116, 4]; place.tie = [0, 112, 8]; place.size = 12; place.ear = on(0.20, 66 * D, 26); wisps(0.25); },
    "long braid"() { const T = [0, -48, -90]; drawn(T, { puff: 11, wings: 5, small: 17 }); falls("tail", 0.96, v.add(T, [0, 4, 0]), 0.4); plaitOn(last / 2, 0, 5.9, 0.052); wisps(0.5); },
    "two braids"() { const T = onRay(v.unit(v.sub(on(0.70, lerp(...ANG, 0.055) * D, 0), MID)), 9); parted({ puff: 8, tie: T }); const veiled = build.ornament === "veil"; falls(veiled ? "loose" : "pair", 0.80, T); for (const g of [1, -1]) bandAt([T[0] * g, T[1], T[2]], v.unit([g * 0.3, -1, 0]), 12, 1); for (const u of veiled ? [0.55, last - 0.55] : [2, last - 2]) plaitOn(u, 0, 5.8, 0.042); },
    swept() { drawn([0, -40, -96], { puff: 12, wings: 3, small: 30 }); for (const l of [0, 1]) for (let i = 0; i < 9; i++) { const x = (i - 4) / 4; lock([[x * 34, -24 + 8 * l, -100 + 16 * x * x], [x * 46, -56, -98 + 20 * x * x], [x * 50 + jit(3), -84 - 6 * (1 - x * x) + l * 9, -90 + 26 * x * x + l * 5]], 11, 5, { rows: 9, tip: 0.2 }); } wisps(0.05); },
    curls() { cap(() => 13); let i = 0; for (const [t, a] of scatter(118, -0.004)) curl(on(t, a, 10 + jit(3) + 7 * smooth(0.3, 0.05, t)), 18 + jit(3), i++ * 1.7); place.ear = on(0.22, 70 * D, 32); },
    cloud() {
      const lump = (t, a) => 7 * Math.pow(0.5 + 0.5 * Math.sin(a * 11 + Math.sin(t * 40) * 1.5) * Math.sin(t * 46 + Math.cos(a * 5)), 0.7), size = 50 + jit(6), full = (u) => Math.pow(smooth(1.02, 0.62, u), 0.55);
      mesh.grid(34, 56, (i, c) => { const a = c / 56 * TAU, u = i / 33, end = hairline(a) + 0.012, t = 0.004 + (end - 0.004) * Math.pow(u, 0.92), s = on(t, a, 0), o = v.unit([s[0], s[1] - 5, s[2] + 14]), back = 0.5 - 0.5 * Math.cos(a), L = lump(t, a) / 7; return { p: world(v.mad(s, o, full(u) * size * lerp(0.86, 1.05, back) + lump(t, a) * full(u) + 1 - (u > 0.99 ? 3 : 0))), bones: onHead, stuff: STUFF.hair, tex: [c / 56 * 128 + t * 90, t * 0.9 + 0.1 * Math.sin(a * 7), 0.3 + 0.4 * L, 0.35 + 0.65 * L] }; }, { closed: true, flip: true, steps: [[1, 1], [3, 2], [11, 7]] });
      let i = 0; for (const [t, a] of scatter(140, 0.02)) { const s = on(t, a, 0), o = v.unit([s[0], s[1] - 5, s[2] + 14]); curl(v.mad(s, o, full(t / hairline(a)) * size - 4), 18.5 + jit(3), i++ * 2.1); } place.ear = v.mad(on(0.2, 66 * D, 0), v.unit([1, 0.4, 0.5]), size); place.top = [0, 100 + size, -8];
    },
    locs() { drawn([0, 96, -44], { puff: 8 }); falls("loose", 0.78); for (const l of [0, 1]) for (let i = 0; i < 18; i++) { const u0 = lerp(1.9, last - 1.9, (i + 0.5 + l * 0.5) / 18.5); strandOn((t) => u0 + 0.12 * Math.sin(t * 4 + i), 0, rowsOf * (0.84 + jit(0.08)), 0.0078, 0.0072, { round: true, tip: 0.6, root: 0.9, off: l * 0.012, dark: l ? 1 : 0.8 }); } crownKnot(24); },
    cornrows() { const T = [0, -30, -98]; mesh.grid(20, 112, (i, c) => { const a = c / 112 * TAU, u = i / 19, root = on(hairline(a) + 0.004, a, 0), d0 = v.unit(v.sub(root, MID)), dT = v.unit(v.sub(T, MID)), ang = Math.acos(clamp(v.dot(d0, dT), -1, 1)), f = u, sn = Math.sin(ang) || 1, d = v.unit(v.add(v.mul(d0, Math.sin((1 - f) * ang) / sn), v.mul(dT, Math.sin(f * ang) / sn))), rid = Math.abs(Math.sin(a * 9)); const q = onRay(d, 0.5 + 6.5 * Math.pow(rid, 0.6) * smooth(0, 0.06, u) * (0.8 + 0.2 * Math.sin(u * 120))); return { p: world(q), bones: onHead, stuff: STUFF.hair, tex: [c / 112 * 256, u * 0.2, 0.5, 0.18 + 0.82 * Math.pow(rid, 0.7)] }; }, { closed: true, flip: true, steps: [[1, 1], [3, 2], [6, 8]] }); falls("tail", 0.80, v.add(T, [0, 0, 0]), 1.1); for (let i = 0; i < 11; i++) plaitOn((i + 0.5) * last / 11, 0, 5.6 + jit(0.4), 0.0135); },
  };
  (styles[build.hair] ?? styles.loose)();
  beard(mesh, m, p, head, build, { lock, on, skin, r, jit });
  if (build.ornament === "veil" && !hang) falls("loose", 0.8);
  ornaments(mesh, m, p, head, build, { along0, on, skin, onRay, r, jit, place, hang, spread, strandOn, alongOf, parted: ["loose", "waves", "fringe", "two braids"].includes(build.hair) });
  jewels(mesh, m, head, build, clothes);
  return hang;
}

/** A beard is one soft surface from the cheek down over the chin and on as far as it hangs, with a few locks coming away from it. The skin is
 *  painted darker beneath (uStubble), so its edge is never a cut. */
function beard(mesh, m, p, { world }, build, { lock, on, skin, r, jit }) {
  const kind = build.beard; if (kind === "none" || kind === "shadow") return;
  const flat = { ...p, long: 1, chin: 1, eyeGap: 0 }, face = (t, a) => headPoint(t, a, flat, 0), years = (t, a) => v.sub(headPoint(Math.min(t, 0.865), a, p, 1), headPoint(Math.min(t, 0.865), a, p, 0));
  const hangs = { full: 46, long: 150 }[kind] ?? 0, turn = r() * TAU;
  if (kind !== "moustache") {
    const thick = { trimmed: 5, full: 10, long: 11 }[kind], most = 92, half = 24, onFace = 15, below = hangs ? (kind === "long" ? 20 : 10) : 0, TOP = through([[0, 0.752], [0.12, 0.745], [0.22, 0.665], [0.34, 0.615], [0.6, 0.56], [1, 0.47]]), JAW = (s) => lerp(hangs ? 0.836 : 0.93, 0.80, Math.pow(s, 1.5));
    const rag = Array.from({ length: half * 2 + 1 }, () => r());
    const lobes = (x, u) => Math.sin(x * 15 + turn + 1.3 * Math.sin(x * 4 + u * 3)) + 0.5 * Math.sin(x * 31 + turn * 2 + u * 2);
    const lie = (x, u) => { // on the face
      const s = Math.abs(x), a = x * most * D, t = lerp(TOP(s), JAW(s), u), [fx, fy] = face(t, a), rim = Math.hypot(fx / (21.5 * p.mouthW), (fy + 49) / 7), lips = 1 - smooth(0.88, 1.04, rim);
      const edge = smooth(0, 0.30, u) * (hangs ? 1 : smooth(1, 0.80, u)) * smooth(1, 0.82, s), h = thick * Math.pow(edge, 0.7) * smooth(0.9, 2.1, rim) * lerp(1, 0.55, smooth(0.35, 0.9, s)) + 0.6 * lobes(x, u) * edge - 0.7 - 6 * lips - 2.2 * rag[Math.round((x + 1) * half)] * (1 - smooth(0, 0.22, u));
      const q = on(t, a, h); if (!hangs) q[1] -= thick * 0.5 * edge * smooth(-58, -78, fy); return { q, fx, fy, t, a, h };
    };
    const rows = onFace + below;
    mesh.grid(rows, half * 2 + 1, (i, c) => {
      const x = c / half - 1, s = Math.abs(x), k = lie(x, Math.min(1, i / (onFace - 1))); let q = k.q, y = k.fy, bones = [[B.head, 1]];
      if (i >= onFace) {
        const u = (i - onFace + 1) / below, mid = Math.pow(Math.max(0, 1 - s * s * 1.15), 0.75), long = hangs * mid * (1 + 0.09 * Math.sin(x * 21 + turn) + 0.07 * Math.sin(x * 47 + turn * 2)) + 1.5, d = long * u, sway = 2.2 * Math.sin(u * hangs * 0.055 + x * 3 + turn) * u;
        const inward = kind === "long" ? 0.70 : 0.5; // it draws in to a soft point
        q = [q[0] * (1 - inward * Math.pow(u, 1.3) * mid) + sway, q[1] - d, q[2] + (kind === "long" ? 5 : 3) * Math.sin(Math.PI * Math.min(1, u * 1.2)) * mid - (kind === "long" ? 16 : 5) * u * u * mid + 0.9 * lobes(x, 1 + u) * (1 - 0.5 * u)];
        y -= d; if (kind === "long") { const w = 0.6 * smooth(0, 0.5, u) * mid; bones = [[B.head, 1 - w], [B.beard, w]]; }
      }
      const dy = years(k.t, k.a);
      return { p: world(q), old: world(v.add(q, dy)), bones, stuff: STUFF.beard, tex: [k.fx + 5 * x, y, 1, clamp(0.90 + 0.10 * lobes(x, i / onFace), 0.5, 1)] };
    }, { flip: true, steps: [[1, 1], [2, 2], [7, 8]] });
    if (kind === "long") for (let i = 0; i < 11; i++) { // locks that part from it toward the ends
      const x = (i - 5) / 5.6 + jit(0.05), a = x * 58 * D, mid = 1 - x * x, J = on(0.834, a, thick * 0.75), drop = hangs * mid * (0.75 + 0.35 * r()) + 6, inn = kind === "long" ? 0.62 : 0.36, bow = jit(3);
      const at = (u) => [J[0] * (1 - inn * Math.pow(u, 1.3) * mid) + bow * Math.sin(u * 5 + i), J[1] - drop * u, J[2] + 3.2 + 4 * Math.sin(Math.PI * Math.min(1, u * 1.2)) * mid - (kind === "long" ? 15 : 4) * u * u * mid];
      lock([on(0.79, a, thick * 0.8), at(0.05), at(0.35), at(0.7), at(1.05)], 7.5, 1.8, { rows: 14, tip: 0.06, root: 0.2, N: 6, floor: 0.85, chance: r(), aged: years(0.834, a), bones: kind === "long" ? [[B.head, 0.55], [B.beard, 0.45]] : onHeadOnly });
    }
  }
  // The moustache, brushed out from the middle in fine locks.
  const big = kind === "moustache", at = (x, y, h) => { const [t, a] = spot(flat, x, y); return v.mad(skin(t, a), v.unit([x * 0.02, 0, 1]), h); };
  for (const g of [1, -1]) for (const [drop, wide, len, chance] of [[1.1, 4.3, 1, 0.31], [0, 3.1, 0.82, 0.67]]) {
    const e = (big ? 29 : 26) * p.mouthW * len, y0 = -39.4 - drop, dip = big ? 5.5 : 7;
    lock([at(-g * 0.6, y0 + 0.6, 1.0), at(g * 7, y0, 2.6), at(g * e * 0.66, y0 - dip * 0.42, 2.4), at(g * e, y0 - dip, 1.4), at(g * (e + 5), y0 - (big ? 2.5 : dip + 5), 0.8)], wide, big ? 2.8 : 2.4, { rows: 14, tip: 0.04, root: 0.55, N: 8, floor: 0.82, chance, aged: years(...spot(flat, g * 14, -42)) });
  }
}
const onHeadOnly = [[B.head, 1]];
/** The [t, a] of a point x, y of the face as it's drawn, seen from in front. */
function spot(p, x, y) { let t = 0.65, a = Math.asin(clamp(x / 60, -0.9, 0.9)); for (let i = 0; i < 18; i++) { const q = headPoint(t, a, p, 0); t += clamp((q[1] - y) / 180, -0.05, 0.05); a += clamp((x - q[0]) / 75, -0.2, 0.2); } return [t, a]; }

/** What's worn in the hair. */
function ornaments(mesh, m, p, { world }, build, { along0, on, onRay, r, jit, place, hang, spread, strandOn, alongOf, parted }) {
  const bones = [[B.head, 1]], at = place.tie ?? place.top, G = STUFF.gold;
  const ball = (q, R, stuff, z = 1, N = 8) => mesh.grid(6, N, (i, c) => { const f = i / 5 * Math.PI, a = c / N * TAU; return { p: world(v.add(q, [Math.sin(f) * Math.cos(a) * R, Math.cos(f) * R, Math.sin(f) * Math.sin(a) * R])), bones, stuff, tex: [0, 0.9, z, 1] }; }, { closed: true, flip: true, steps: [[1, 1], [2, 2], null] });
  const rod = (a, b, r0, r1, stuff, N = 6, bend = null) => { const d = v.unit(v.sub(b, a)), s = v.unit(v.cross(d, Math.abs(d[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0])), o = v.cross(d, s), rows = bend ? 6 : 2; mesh.grid(rows, N, (i, c) => { const u = i / (rows - 1), w = lerp(r0, r1, u), z = c / N * TAU; let q = v.mix(a, b, u); if (bend) q = v.mad(q, bend, Math.sin(u * Math.PI)); return { p: world(v.add(q, v.add(v.mul(s, Math.cos(z) * w), v.mul(o, Math.sin(z) * w)))), bones, stuff, tex: [z * 0.01, u * 0.1, 0.5, 1] }; }, { closed: true, flip: true, steps: [[1, 1], [rows - 1, 2], [rows - 1, 3]] }); };
  const string = (q, n, step, R, mix) => { rod(q, v.add(q, [0, -n * step, 0]), 0.5, 0.5, G, 4); for (let i = 1; i <= n; i++) ball(v.add(q, [0, -i * step, 0]), R * (i === n ? 1.7 : 1), mix(i, n) < 0 ? G : STUFF.jewel, mix(i, n), 7); };
  const flower = (q, n, R, tone, petals = 5, rings = 1) => { const N = v.unit(n), s = v.unit(v.cross(N, [0.1, 1, 0.1])), o = v.cross(N, s); for (let l = 0; l < rings; l++) for (let k = 0; k < petals; k++) { const a0 = k * TAU / petals + l * 0.6, size = R * (1 - 0.28 * l); mesh.grid(5, 6, (i, c) => { const u = i / 4, x = c / 5 * 2 - 1, w = Math.sin(Math.PI * Math.pow(u, 0.75) * 0.86 + 0.18) * 0.62 / (petals / 5), a = a0 + x * w, rad = size * (0.10 + 0.92 * u) * (1 - 0.12 * x * x), h = size * (0.10 + 0.34 * l + (0.40 + 0.35 * l) * u * u - 0.10 * x * x * u); return { p: world(v.add(v.mad(q, N, h), v.add(v.mul(s, Math.cos(a) * rad), v.mul(o, Math.sin(a) * rad)))), bones, stuff: STUFF.petals, tex: [0, u * 0.9 + 0.1 * (1 - Math.abs(x)), tone, 0.65 + 0.35 * u] }; }, { steps: [[1, 1], [2, 5], l ? null : [4, 5]] }); } ball(v.mad(q, N, R * (0.2 + 0.3 * rings)), R * 0.17, STUFF.petals, 0.95, 6); };
  const leaf = (q, d, n, L) => { const s = v.unit(v.cross(d, n)); mesh.grid(5, 4, (i, c) => { const u = i / 4, x = c / 3 * 2 - 1; return { p: world(v.add(v.mad(q, d, u * L), v.add(v.mul(s, x * L * 0.30 * Math.sin(Math.PI * Math.min(0.98, u + 0.06))), v.mul(n, 3 + L * 0.22 * Math.sin(u * 2.4) - Math.abs(x) * 1)))), bones, stuff: STUFF.petals, tex: [0, 0.3 + 0.5 * u, 0.1, 1 - 0.3 * (1 - Math.abs(x))] }; }, { steps: [[1, 1], [2, 3], null] }); };
  const T = place.size, side = place.ear, outward = v.unit([side[0], (side[1] - 10) * 0.6, side[2] + 14]);
  /** Ribbons for hair that doesn't hang: a bow at the knot, at the back of a band round short hair, or over the ear in curls, its ends falling free. */
  const tied = () => {
    const strip = (pts, w) => { const n = pts.length - 1, at = (u) => { const x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i, g = (k) => pts[Math.max(0, Math.min(n, k))]; return [0, 1, 2].map((q) => 0.5 * (2 * g(i)[q] + (g(i + 1)[q] - g(i - 1)[q]) * t + (2 * g(i - 1)[q] - 5 * g(i)[q] + 4 * g(i + 1)[q] - g(i + 2)[q]) * t * t + (3 * g(i)[q] - g(i - 1)[q] - 3 * g(i + 1)[q] + g(i + 2)[q]) * t * t * t)); };
      mesh.grid(18, 4, (i, c) => { const u = i / 17, q = at(u), d = v.unit(v.sub(at(u + 0.04), at(u - 0.04))), o = v.unit(v.flat([q[0], (q[1] - 10) * 0.4, q[2] + 14], d)), s = v.cross(d, o), x = c / 3 * 2 - 1, low = smooth(0.35, 1, u); return { p: world(v.add(q, v.add(v.mul(s, x * w), v.mul(o, 1.6 * Math.cos(x * 2 + u * 9))))), bones: [[B.head, 1 - low], [B.hairA2, low]], stuff: STUFF.ribbon, tex: [x * 0.01, -u * 0.35, 1, 0.92] }; }, { steps: [[1, 1], [2, 3], [6, 3]] }); };
    const bow = (q, out, size) => { const o = v.unit(out), s = v.unit(v.cross([0, 1, 0], o)), up = v.cross(o, s); for (const g of [1, -1]) mesh.grid(11, 5, (i, c) => { const a = i / 10 * TAU, X = (1 - Math.cos(a)) / 2, w = size * lerp(0.12, 0.34, Math.pow(X, 0.7)), z = c / 4 * 2 - 1; return { p: world(v.add(v.mad(q, o, size * (0.10 + 0.20 * Math.sin(a))), v.add(v.mul(s, g * X * size), v.mul(up, z * w - 0.22 * size * X * X)))), bones, stuff: STUFF.ribbon, tex: [X * 0.03, z * 0.01, 1, Math.sin(a) < 0 ? 0.6 : 0.95] }; }, { steps: [[1, 1], [2, 2], [5, 4]] }); ball(v.mad(q, o, size * 0.14), size * 0.17, STUFF.ribbon, 1, 8); };
    if (["curls", "cloud"].includes(build.hair)) { const q = v.mad(side, outward, 4); bow(q, outward, 26); for (const [x, l] of [[-6, 120], [8, 96]]) strip([q, v.add(q, [5, -26, x * 0.6]), v.add(q, [4, -l * 0.6, x]), v.add(q, [-4, -l, x * 1.6])], 5.5); return; }
    const short = { bald: 1.5, cropped: 5, swept: 15 }[build.hair], ray = (a, y, h) => onRay(v.unit([Math.sin(a), y, Math.cos(a)]), h);
    if (short !== undefined) mesh.grid(4, 49, (i, c) => { const a = c / 48 * TAU, back = 0.5 - 0.5 * Math.cos(a), w = i / 3 * 2 - 1; return { p: world(ray(a, lerp(0.66, -0.02, back) + w * 0.055, short + 1.4 * (1 - w * w))), bones, stuff: STUFF.ribbon, tex: [a * 0.09, w * 0.008, 1, 0.95] }; }, { flip: true, steps: [[1, 1], [3, 3], [3, 6]] });
    const q = short !== undefined ? ray(Math.PI, -0.02, short + 2) : build.hair === "low knot" || build.hair === "crown braid" ? v.add(place.tie[1] > 50 ? [0, -6, -118] : place.tie, [0, 14, 2]) : v.add(place.tie, [0, -place.size * 0.55, -place.size * 0.75]);
    bow(q, [0, 0.35, -1], 27); const start = Math.acos(clamp((q[1] - 4) / Math.max(1, v.dist(q, [0, 4, -14])), -1, 1));
    for (const g of [1, -1]) { const x = g * 9, down = []; for (let i = 1; i <= 3; i++) { const el = lerp(start, 1.95, i / 3); if (el > start + 0.1) down.push(onRay(v.unit([g * 0.13, Math.cos(el), -Math.sin(el)]), 13)); } const z = Math.min(q[2], -98) - 6; strip([q, ...down, [x * 1.4, -92, z], [x * 1.9 + jit(3), -140 - 12 * g, z - 10], [x * 2.2 + jit(4), -196 - 20 * g, z - 18]], 6.5); }
  };
  const kinds = {
    none() {},
    "jade pin"() { const a = v.add(at, [-T * 1.5 - 24, 7, 6]), b = v.add(at, [T * 1.5 + 22, -7, 6]), J = STUFF.jewel; rod(a, b, 2.0, 3.4, J); ball(b, 8.5, J, 0.5, 10); ball(v.add(b, [0, 0, 8]), 3, G); string(v.add(b, [5, -8, 0]), 5, 8.5, 2.5, (i, n) => (i === n ? 0.5 : i % 2 ? -1 : 0.5)); },
    "gold pins"() { for (const [g, h] of [[1, 0], [-1, 10]]) { const q = v.add(at, [g * (T + 10), 4 + h * 0.4, 14]), d = v.unit([g, 0.35, 0.5]); rod(v.mad(q, d, -30), q, 1.4, 2, G); for (let k = 0; k < 6; k++) { const a = k * TAU / 6, s = v.unit(v.cross(d, [0, 1, 0])), o = v.cross(d, s); ball(v.add(v.mad(q, d, 3), v.add(v.mul(s, Math.cos(a) * 7), v.mul(o, Math.sin(a) * 7))), 4.6, G, 1, 7); } ball(v.mad(q, d, 6), 4.6, STUFF.jewel, 0.9); for (const x of [-6, 0, 6]) string(v.add(q, [g * 5, -6, x]), 6 - Math.abs(x) / 6, 8, 1.7, (i, n) => (i === n ? 0.1 : -1)); } const c = on(0.13, 0, 11); flower(c, v.unit([0, 0.8, 0.6]), 0.1, 0.9); ball(c, 4.5, STUFF.jewel, 0.9); for (const [x, y] of [[8, 0], [-8, 0], [0, 8], [0, -8]]) ball(v.add(c, [x, y * 0.6, -y * 0.5]), 3.4, G, 1, 7); },
    flowers() { const list = [[side, 23, 0.55, 3], [v.add(side, [-10, 27, -8]), 18, 0.75, 2], [v.add(side, [2, -20, -20]), 15, 0.75, 2], [v.add(side, [-28, 40, 6]), 11, 0.35, 1], [v.add(side, [0, 14, -34]), 12, 0.35, 1]]; for (const [q, R, tone, rings] of list) flower(q, v.add(outward, [jit(0.15), 0.15, jit(0.2)]), R, tone, rings > 2 ? 7 : 5, rings); for (const [a, l] of [[0.4, 26], [2.0, 24], [3.4, 24], [5.2, 26]]) { const s = v.unit(v.cross(outward, [0, 1, 0])), o = v.cross(outward, s); leaf(side, v.unit(v.add(v.mul(s, Math.cos(a)), v.mul(o, Math.sin(a)))), outward, l * 1.15); } },
    "plum twigs"() { // branches standing up from either side of the crown, forking, a blossom here and there
      const grow = (q, d, L, w, depth) => { const e = v.mad(q, d, L), bend = v.mul(v.unit([jit(1), 0.3, jit(1)]), L * 0.10); rod(q, e, w, w * 0.62, STUFF.wood, 6, bend); if (depth === 0) { r() < 0.55 ? ball(e, 3.2, STUFF.petals, 0.55, 7) : 0; return; } const n = depth > 1 ? 2 : 2; for (let i = 0; i < n; i++) grow(e, v.unit(v.add(d, [jit(0.75), 0.12 + jit(0.3), jit(0.55)])), L * (0.62 + jit(0.12)), w * 0.62, depth - 1); if (r() < 0.7) { const z = v.mad(q, d, L * (0.5 + 0.4 * r())); flower(v.add(z, [0, 0, 3]), v.unit([jit(0.6), 0.4, 1]), 8.5, 0.55, 5, 1); } };
      for (const g of [1, -1]) { grow(on(0.10, 62 * D * g, 6), v.unit([g * 0.62, 1, 0.05]), 42, 3.4, 3); grow(on(0.09, 96 * D * g, 6), v.unit([g * 0.35, 1, -0.35]), 38, 3.0, 2); grow(on(0.14, 50 * D * g, 5), v.unit([g * 1, 0.55, 0.35]), 30, 2.6, 2); }
    },
    crown() { const c = place.tie ? v.add(at, [0, -T * 0.6, 0]) : v.add(place.top, [0, -6, 8]), R = place.tie ? Math.max(20, T * 0.92) : 30, n = 9; mesh.grid(4, 54, (i, c2) => { const a = c2 / 54 * TAU, peak = Math.pow(Math.abs(Math.cos(a * n / 2)), 1.6), front = 0.65 + 0.35 * Math.cos(a), h = [0, 6, 13, 13 + 17 * peak * front][i] , w = R * (1 + 0.10 * i); return { p: world(v.add(c, [Math.sin(a) * w, h, Math.cos(a) * w])), bones, stuff: G, tex: [0, 0, 1, 1] }; }, { closed: true, flip: true, steps: [[1, 1], [1, 3], [3, 6]] }); ball(v.add(c, [0, 12, R * 1.22]), 5, STUFF.jewel, 0.9); for (const g of [1, -1]) ball(v.add(c, [g * R * 0.62, 11, R * 1.02]), 3.2, STUFF.jewel, 0.5); },
    ribbons() { if (!hang) return tied(); const n = hang.shape[0].length - 1; for (const u of parted ? [0.75, 3.1, n - 3.1, n - 0.75] : [n / 2 - 1.6, n / 2 - 0.4, n / 2 + 1.1]) strandOn((t) => u + 0.25 * Math.sin(t * 6 + u), 0, HAIR.rows - 1.2, 0.0055, 0.0012, { off: 0.019, stuff: STUFF.ribbon, tip: 0.9, root: 1, N: 6 }); if (parted) for (const g of [1, -1]) { const q = on(0.16, 60 * D * g, 13), d = v.unit([g, 0.5, 0.6]); ball(q, 6, STUFF.jewel, 0.9); void d; } },
    veil() { // gauze from the crown over all that hangs
      const n = hang.shape[0].length - 1, W = 0.045; mesh.grid(12, 57, (i, c) => { const u = c / 56 * n, s = i / 11, a = lerp(70, 290, u / n) * D, d1 = v.unit(v.sub(on(0.70, a, 0), [0, 4, -14])), d0 = v.unit([Math.sin(a) * 0.25, 1, -0.1 + 0.25 * Math.cos(a)]), d = v.unit(v.mix(d0, d1, s)), q = onRay(d, 13 + 13 * s + 2.5 * Math.sin(u * 5) * s); const e = along0(hang.shape[0], clamp(u, 0, n - 1e-6)), end = v.mad(e, v.unit([e[0], 0, e[2] + 0.02]), W * 0.56); return { p: v.mix(world(q), end, smooth(0.45, 1, s)), bones, stuff: STUFF.sheer, tex: [u / n * 1.4, -s * 0.22, 1, 1] }; }, { flip: true, steps: [[1, 1], [2, 2], [11, 8]] });
      mesh.grid(20, 57, (i, c) => { const u = c / 56 * n, vv = i / 19 * (HAIR.rows - 1); return { p: [u, vv, W * (0.55 + 0.45 * smooth(0, 1, vv)) + 0.010 * Math.sin(u * 5)], n: [0, 0, 1], cloth: 3, stuff: STUFF.sheer, tex: [u / n * 1.4, -0.22 - alongOf(vv), Math.min((19 - i) * 0.05, Math.min(c, 56 - c) * 0.02) + 0.001, 1] }; }, { flip: true, steps: [[1, 1], [2, 2], [19, 8]] }); void spread; kinds.crown();
    },
  };
  (kinds[build.ornament] ?? kinds.none)();
}

function jewels(mesh, m, { world }, build, clothes) {
  const k = m.k, bead = (put, stuff, R, z, N = 7) => mesh.grid(5, N, (i, c) => { const f = i / 4 * Math.PI, a = c / N * TAU, q = [Math.sin(f) * Math.cos(a) * R, Math.cos(f) * R, Math.sin(f) * Math.sin(a) * R]; return { ...put(q), stuff, tex: [0, 0, z, 1] }; }, { closed: true, flip: true, steps: [[1, 1], [2, 2], null] });
  if (["earrings", "both"].includes(build.jewels)) for (const g of [1, -1]) {
    const o = [g * 63, -50, -17], put = (q) => ({ p: world(v.add(o, q)), bones: [[B.head, 1]] });
    bead(put, STUFF.gold, 3.6, 1); const at = (y) => (q) => put(v.add(q, [0, y, 0]));
    mesh.grid(15, 5, (i, c) => { const a = i / 14 * TAU, b = c / 5 * TAU, w = 8 + 1.7 * Math.cos(b); return { ...put([1.7 * Math.sin(b), -12 + Math.cos(a) * w, Math.sin(a) * w]), stuff: STUFF.jewel, tex: [0, 0, 0.5, 1] }; }, { closed: true, steps: [[1, 1], [2, 1], null] });
    bead(at(-23), STUFF.gold, 2.6, 1); bead(at(-30), STUFF.jewel, 4, 0.1); mesh.grid(3, 6, (i, c) => { const a = c / 6 * TAU, w = [1.6, 2.6, 3.4][i]; return { ...put([Math.cos(a) * w, -34 - i * 11, Math.sin(a) * w]), stuff: STUFF.gold, tex: [0, 0, 1, 1] }; }, { closed: true, steps: [[1, 1], [2, 2], null] });
  }
  if (["necklace", "both"].includes(build.jewels)) { // beads round the base of the neck, dipping to a drop
    const bare = clothes.cut.collar === "bare" || clothes.cut.collar === "jacket", low = bare ? 1.372 : 1.352, n = 34;
    for (let i = 0; i <= n; i++) { const a = lerp(-2.5, 2.5, i / n), f = Math.pow(Math.max(0, Math.cos(a * 0.6)), 2), y = lerp(1.438, low, f) * k, o = m.body(y, a, bare ? 0.007 : lerp(0.012, 0.026, f)), mid = i === n / 2; bead((q) => ({ p: v.add(o, v.mul(q, 1e-3)), bones: [[B.chest, 0.4 + 0.6 * f], [B.neck, 0.6 - 0.6 * f]] }), i % 4 === 2 ? STUFF.gold : STUFF.jewel, mid ? 7 : 4.1, i % 4 === 0 ? 0.9 : 0.1); if (mid) { bead((q) => ({ p: v.add(o, v.mul(v.add(q, [0, -13, 3]), 1e-3)), bones: [[B.chest, 1]] }), STUFF.gold, 4.5, 1); bead((q) => ({ p: v.add(o, v.mul(v.add([q[0], q[1] * 1.5, q[2]], [0, -26, 4]), 1e-3)), bones: [[B.chest, 1]] }), STUFF.jewel, 7.5, 0.5, 9); } }
  }
}
