// The great roof (歇山, hipped below and gabled above): its slopes sag as they come down and its corners fly up and out.
// Tiles, rafters, ridges and their beasts all follow one function, `on`. (Claude Opus 5.6.)
import { ROOF as R, HALL } from "./plan.js";
import { C, painted } from "./joinery.js";
import { uv } from "./sheet.js";
import { KIND, unit, sub, cross, add, mix, clamp } from "./kit.js";

const rise = t => 0.5 * t + 0.5 * t * t, G = R.a - R.hip;                         // G: how far along the gables stand
// The tiles' bed at a point of the plan (px across, pz along, from the roof's middle), before the corners are drawn out. raise lifts it.
export function on(px, pz, raise = 0, o = R, gabled = true) {
  const g = o.a - o.hip, dF = o.b - Math.abs(px), dE = o.a - Math.abs(pz), d = gabled && Math.abs(pz) <= g + 1e-6 ? dF : Math.min(dF, dE), L = Math.max(0, 1 - Math.max(dF, dE) / o.reach) ** 2;
  return [o.x + px + Math.sign(px) * o.fling * L, o.y + o.rise * rise(d / o.b) + o.lift * L + raise, (o.z ?? 0) + pz + Math.sign(pz) * o.fling * L];
}
// Its plan to the four slopes: side 0 and 1 the long ones (+x, -x), 2 and 3 the ends (+z, -z). e runs along the eave, d in from it.
const slope = (o, side) => side < 2 ? { half: o.a, at: (e, d, up) => on((side ? -1 : 1) * (o.b - d), e, up, o, o.hip < o.b), deep: e => Math.abs(e) <= o.a - o.hip ? o.b : o.a - Math.abs(e) } : { half: o.b, at: (e, d, up) => on(e, (side === 2 ? 1 : -1) * (o.a - d), up, o, false), deep: e => Math.min(o.hip, o.b - Math.abs(e)) };

function up(k, f, ns, nt, o) { const p = f(0.5, 0.5), n = cross(sub(f(0.51, 0.5), p), sub(f(0.5, 0.51), p)), want = o.down ? -1 : 1; k.sheet(n[1] * want > 0 ? f : (s, t) => f(1 - s, t), ns, nt, o); }

// A row of round tiles up a slope: half pipes, each lapping the next, closed at the eave by a stamped disc.
function row(k, S, e, from, to, r, sides) {
  const n = Math.max(1, Math.ceil((to - from) / (k.detail === 1 ? 1.1 : 0.55))), col = k.shade({ col: C.tile, vary: 0.22 }), seed = k.r() * 255 | 0, base = k.n, pts = Array.from({ length: n + 1 }, (_, i) => S.at(e, from + (to - from) * i / n, 0));
  const side = unit(sub(S.at(e + 0.02, from, 0), S.at(e - 0.02, from, 0)));
  pts.forEach((p, i) => { const d = unit(sub(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)])); let u = cross(d, side); if (u[1] < 0) u = u.map(v => -v); for (let j = 0; j <= sides; j++) { const a = Math.PI * j / sides, c = Math.cos(a), s = Math.sin(a); k.vert([0, 1, 2].map(q => p[q] + side[q] * c * r + u[q] * s * r), [0, 1, 2].map(q => side[q] * c + u[q] * s), j / sides, from + (to - from) * i / n, col, KIND.tile, 255, 0, seed); } });
  const p0 = pts[0], d0 = unit(sub(pts[0], pts[1])), right = cross(side, sub(pts[1], pts[0]))[1] > 0; for (let i = 0; i < n; i++) for (let j = 0; j < sides; j++) { const a = base + i * (sides + 1) + j, b = a + sides + 1; right ? (k.tri(a, a + 1, b), k.tri(a + 1, b + 1, b)) : (k.tri(a, b, a + 1), k.tri(a + 1, b, b + 1)); }
  return { p0, d0, side, right };
}
function plate(k, c, X, Y, outline, name) {                                       // a stamped tile end: a flat outline with the sheet's piece on it, facing X x Y
  const n = unit(cross(X, Y)), [u0, v0, u1, v1] = uv(name), xs = outline.map(p => p[0]), ys = outline.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), e = Math.min(...ys), f = Math.max(...ys), base = k.n, seed = k.r() * 255 | 0, m = [(a + b) / 2, (e + f) / 2];
  for (const p of [m, ...outline]) k.vert([0, 1, 2].map(q => c[q] + X[q] * p[0] + Y[q] * p[1]), n, mix(u0, u1, (p[0] - a) / (b - a)), mix(v0, v1, (p[1] - e) / (f - e)), [.80, 1.0, .85], KIND.sheet, 255, 0, seed); for (let i = 0; i < outline.length; i++) k.tri(base, base + 1 + i, base + 1 + (i + 1) % outline.length);
}
const DISC = Array.from({ length: 10 }, (_, i) => [Math.cos(i / 10 * 6.2832) * 0.074, Math.sin(i / 10 * 6.2832) * 0.074]), DRIP = [[-0.085, 0], [0, -0.135], [0.085, 0], [0.085, 0.045], [-0.085, 0.045]], DRIP2 = [[-0.085, 0.045], [-0.085, 0], [-0.052, -0.068], [0, -0.125], [0.052, -0.068], [0.085, 0], [0.085, 0.045]];

// Tiles over any roof of this family. gap between rows.
export function tiles(k, o = R, { gap = 0.25, sides = 4, ends = true } = {}) {
  if (k.detail === 1) { gap *= 1.35; sides = 2; }
  for (let side = 0; side < 4; side++) {
    const S = slope(o, side), g = o.a - o.hip, bed = { kind: "tile", col: C.tileDark, vary: 0, uv: (s, t, p) => [0, t * 4] };
    if (side < 2) { if (g > 0) up(k, (s, t) => S.at(mix(-g, g, s), o.b * t, -0.028), Math.ceil(g * 1.6), 8, bed); for (const m of [-1, 1]) up(k, (s, t) => { const e = mix(Math.max(0, g), o.a, s); return S.at(m * e, (o.a - e) * t, -0.028); }, 8, 6, bed); }
    else { const w = o.b - o.hip, more = o.hip < o.b ? 0.5 : 0; if (w > 0) up(k, (s, t) => S.at(mix(-w, w, s), (o.hip + more) * t, -0.028), 4, 6, bed); for (const m of [-1, 1]) up(k, (s, t) => { const e = mix(Math.max(0, w), o.b, s); return S.at(m * e, (o.b - e) * t, -0.028); }, 8, 6, bed); }
    if (k.detail === 0) continue;
    const n = Math.round(S.half * 2 / gap), w = S.half * 2 / n; for (let i = 0; i < n; i++) { const e = -S.half + (i + 0.5) * w, to = S.deep(e); if (to < 0.12) continue; const q = row(k, S, e, -0.05, to, 0.066, sides); if (!ends) continue;
      const X = q.right ? q.side.map(v => -v) : q.side, out = cross(q.side, [0, 1, 0]), f = out[0] * q.d0[0] + out[2] * q.d0[2] > 0 ? 1 : -1, O = unit([out[0] * f, 0, out[2] * f]), Xo = cross([0, 1, 0], O); plate(k, add(q.p0, O, 0.004), Xo, [0, 1, 0], k.detail === 1 ? DISC.filter((_, i) => i % 2 === 0) : DISC, "disc");
      if (i < n - 1 && k.detail === 2) { const p = S.at(e + w / 2, -0.03, -0.012); plate(k, add(p, O, 0.006), Xo, [0, 1, 0], DRIP2, "drip"); } }
  }
}
// What you see looking up: the boards, two tiers of rafters fanned at the corners, and the painted edge that carries the first tiles.
export function under(k, o = R, { inner = 2.75, gap = 0.27, s = 1 } = {}) {
  for (let side = 0; side < 4; side++) {
    const S = slope(o, side), fan = o.reach * 0.95, from = S.half - fan, q = e => Math.abs(e) <= from ? e : Math.sign(e) * mix(from, S.half - inner, (Math.abs(e) - from) / fan), at = (e, d, up) => { const t = clamp(d / inner), E = Math.abs(e) <= from ? e : mix(e, q(e), t); return S.at(E, Math.min(d, S.half - Math.abs(E) + 1e-4), up); };
    k.sheetDown = (f, a, b, c) => up(k, f, a, b, { ...c, down: true }); const N = Math.ceil(S.half * 2 / 0.6); k.sheetDown((u, t) => at(mix(-S.half, S.half, u), mix(0.03, inner, t), -0.085), N, 5, { col: C.deep, vary: 0 });
    const strip = (d, y0, y1, col, kind) => { const f = (u, t) => at(mix(-S.half, S.half, u), d, mix(y0, y1, t)), p = f(0.5, 0.5), n = cross(sub(f(0.51, 0.5), p), sub(f(0.5, 0.6), p)), out = sub(at(0, 0, 0), at(0, 1, 0)); k.sheet(n[0] * out[0] + n[2] * out[2] > 0 ? f : (u, t) => f(1 - u, t), N, 1, { col, kind, vary: 0 }); };
    strip(0.0, -0.115, -0.010, C.bright); strip(0.012, -0.165, -0.118, C.green);
    if (k.detail === 0) continue; if (k.detail === 1) gap = 0.36;
    const n = Math.round(S.half * 2 / gap), w = S.half * 2 / n; for (let i = 0; i < n; i++) { const e = -S.half + (i + 0.5) * w, end = 1.15, odd = i % 2, B = { vary: 0.08, cut: 9, ends: 1, endCol: C.gold }; if (S.half - Math.abs(e) < 0.15) continue;
      k.beam(at(e, 0.05, -0.135), at(e, end, -0.128), 0.068 * s, 0.070 * s, { ...B, col: odd ? C.red : C.teal }); k.beam(at(e, 0.74, -0.215), at(e, inner, -0.205), 0.078 * s, 0.078 * s, { ...B, col: odd ? C.green : C.red, ch: 0.022 }); }
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) {                             // the corner beams, and a bell under each
    const P = d => on(a * (o.b - d), b * (o.a - d), -0.23, o, false), A = P(-0.06), B = P(inner * 0.5), D = P(inner); k.beam(A, B, 0.17 * s, 0.20 * s, { col: C.teal, rims: 0.06 }); k.beam(B, D, 0.18 * s, 0.22 * s, { col: C.teal, ends: 0 }); k.put("bell", [A[0] - a * 0.10, A[1] - 0.08, A[2] - b * 0.10], a * b * Math.PI / 4); (k.bells ??= []).push([A[0], A[1] - 0.3, A[2]]);
  }
}

const GL = { col: C.tile, kind: "glaze", vary: 0.08 };
// 正吻: the ridge's end, a fish-dragon with the ridge in its jaws and its tail flung up. out: which way it faces away.
export function finial(k, p, out, s = 1) {
  const at = (z, y) => [p[0], p[1] + y * s, p[2] + out * z * s], T = (pts, w, h, o = {}) => k.tube(pts.map(q => at(...q)), w.map(v => v * s), h.map(v => v * s), 10, { ...GL, wide: [1, 0, 0], ...o });
  T([[-0.50, 0.10], [-0.24, 0.16], [0.02, 0.24], [0.17, 0.46], [0.16, 0.78], [0.04, 1.06], [-0.16, 1.24], [-0.38, 1.24], [-0.47, 1.08], [-0.38, 0.97], [-0.29, 1.02]], [.13, .15, .15, .135, .12, .10, .085, .070, .055, .040, .02], [.20, .27, .30, .27, .21, .17, .14, .11, .08, .05, .02]);
  T([[-0.44, 0.40], [-0.56, 0.50], [-0.70, 0.46]], [.10, .09, .04], [.07, .06, .02]); for (let i = 0; i < 6; i++) { const a = -0.35 + i * 0.42, z = 0.06 + Math.cos(a) * 0.30, y = 0.66 + Math.sin(a) * 0.52; T([[z - Math.cos(a) * 0.10, y - Math.sin(a) * 0.08], [z + Math.cos(a) * 0.15, y + Math.sin(a) * 0.15 + 0.05]], [.055, .012], [.11, .015], { col: i % 2 ? C.gold : C.pale }); }
  for (const e of [-1, 1]) k.turned_([p[0] + e * 0.135 * s, p[1] + 0.40 * s, p[2] - out * 0.10 * s], [[0, -0.035 * s], [0.035 * s, 0], [0, 0.035 * s]], 6, { col: C.gold, kind: "gilt" });
}
function beast(k, p, dir, s) { if (k.detail === 0) return; k.turned_(p, [[0.075 * s, 0], [0.070 * s, 0.04 * s], [0.050 * s, 0.10 * s], [0.040 * s, 0.17 * s], [0.052 * s, 0.22 * s], [0.040 * s, 0.27 * s], [0, 0.30 * s]], 6, { ...GL, col: C.gold }); k.tube([add(p, [0, 0.215 * s, 0]), add(add(p, [0, 0.225 * s, 0]), dir, 0.09 * s)], 0.026 * s, 0.022 * s, 5, { ...GL, col: C.gold, wide: [dir[2], 0, -dir[0]] }); }

export function ridges(k, o = R) {
  const g = o.a - o.hip, top = o.y + o.rise; k.beams = 0;
  const bar = (pts, w, h) => { for (let i = 0; i < pts.length - 1; i++) { const e = (i ? 0 : 1) | (i === pts.length - 2 ? 2 : 0), P = pts[i], Q = pts[i + 1]; k.beam(P, Q, w * 1.3, h * 0.34, { ...GL, col: C.tileDark, ends: e }); k.beam(add(P, [0, h * 0.42, 0]), add(Q, [0, h * 0.42, 0]), w * 0.86, h * 0.52, { ...GL, ends: e }); k.beam(add(P, [0, h * 0.78, 0]), add(Q, [0, h * 0.78, 0]), w * 1.12, h * 0.22, { ...GL, col: C.tile, ch: h * 0.07, ends: e }); } };
  bar(Array.from({ length: 11 }, (_, i) => { const t = i / 5 - 1; return [o.x, top + 0.04 + 0.20 * Math.abs(t) ** 3, t * (g - 0.02)]; }), 0.26, 0.50); for (const e of [-1, 1]) finial(k, [o.x, top + 0.20, e * (g - 0.02)], e, 1.05);
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const down = Array.from({ length: 6 }, (_, i) => { const d = mix(o.b - 0.10, o.hip - 0.1, i / 5); return on(a * (o.b - d), b * (g - 0.06), 0.06, o); }), hip = Array.from({ length: 9 }, (_, i) => { const d = mix(o.hip + 0.02, 0.10, i / 8); return on(a * (o.b - d), b * (o.a - d), 0.07 + 0.10 * Math.max(0, i / 8 - 0.7), o, false); });
    bar(down, 0.19, 0.34); bar(hip, 0.18, 0.30); const tip = hip[8], q = Math.SQRT1_2, D = [a * q, 0, b * q]; k.tube([add(tip, [0, 0.12, 0]), add(add(tip, D, 0.20), [0, 0.17, 0]), add(add(tip, D, 0.36), [0, 0.30, 0]), add(add(tip, D, 0.42), [0, 0.50, 0])], [.10, .085, .05, .01], [.13, .10, .06, .012], 8, { ...GL, wide: [D[2], 0, -D[0]] });
    finialSmall(k, down[5], a); for (let i = 0; i < 4; i++) { const d = 0.38 + i * 0.34, p = on(a * (o.b - d), b * (o.a - d), 0.07 + 0.30 * 0.88, o, false); beast(k, p, D, 1); }
  }
  // the gables: a red wall set back under the slopes, bargeboards along their edges, and a carved fish at the peak
  for (const b of [-1, 1]) {
    const z = b * (g - 0.42), n = 12, P = Array.from({ length: n + 1 }, (_, i) => { const x = mix(-(o.b - o.hip) - 0.35, o.b - o.hip + 0.35, i / n); return on(x, 0, -0.10, o); }), y0 = o.y + o.rise * rise(o.hip / o.b) - 0.15; for (let i = 0; i < n; i++) { const p = [P[i][0], y0, z], q = [P[i + 1][0], y0, z], r = [P[i + 1][0], P[i + 1][1], z], s = [P[i][0], P[i][1], z]; b > 0 ? k.quad(p, q, r, s, { col: C.red, vary: 0.03, cut: 9 }) : k.quad(q, p, s, r, { col: C.red, vary: 0.03, cut: 9 }); }
    for (const a of [-1, 1]) for (let i = 0; i < 5; i++) { const d0 = mix(o.hip - 0.15, o.b, i / 5), d1 = mix(o.hip - 0.15, o.b, (i + 1) / 5), A = on(a * (o.b - d0), b * g, -0.23, o), B = on(a * (o.b - d1), b * g, -0.23, o); A[2] = B[2] = b * (g + 0.03); k.beam(A, B, 0.05, 0.36, { col: C.bright, cut: 9, ends: i ? 0 : 1 }); const m = add(A, [0, -0.15, b * 0.028]), l = add(B, [0, -0.15, b * 0.028]); k.beam(m, l, 0.02, 0.03, { col: C.gold, kind: "gilt", cut: 9, ends: 0 }); }
    const f = [o.x, top - 0.62, b * (g + 0.075)]; plate(k, f, [b, 0, 0], [0, 1, 0], [[0, -0.36], [0.20, -0.20], [0.26, 0.05], [0.16, 0.30], [0, 0.38], [-0.16, 0.30], [-0.26, 0.05], [-0.20, -0.20]], "fish");
  }
}
function finialSmall(k, p, a) { k.tube([add(p, [-a * 0.1, 0.16, 0]), add(p, [a * 0.10, 0.18, 0]), add(p, [a * 0.20, 0.34, 0]), add(p, [a * 0.12, 0.52, 0]), add(p, [-a * 0.02, 0.54, 0])], [.10, .11, .08, .05, .015], [.16, .17, .11, .06, .015], 8, GL); }
// Inside, open to the ridge: rafters on purlins, and over each pair of columns a beam carrying a shorter beam on struts (抬梁).
function attic(k, o = R) {
  const g = o.a - o.hip - 0.45, in0 = 2.75, S = side => slope(o, side), rod = (d, side) => { const p = z => S(side).at(z, d, -0.31); k.tube([-1, -0.6, -0.2, 0.2, 0.6, 1].map(t => p(t * g)), 0.075, 0.075, 8, { col: C.green, wide: [0, 1, 0] }); };
  for (const side of [0, 1]) { const q = S(side); up(k, (s, t) => q.at(mix(-g, g, s), mix(in0 - 0.02, o.b, t), -0.085), 18, 3, { col: C.deep, vary: 0, down: true }); const n = [0, Math.round(g * 2 / 0.44), Math.round(g * 2 / 0.27)][k.detail]; for (let i = 0; i < n; i++) { const e = mix(-g, g, (i + 0.5) / n); k.beam(q.at(e, in0, -0.205), q.at(e, 3.55, -0.18), 0.075, 0.078, { col: i % 2 ? C.green : C.red, ends: 0, cut: 9 }); k.beam(q.at(e, 3.55, -0.18), q.at(e, o.b - 0.13, -0.18), 0.074, 0.076, { col: i % 2 ? C.green : C.red, ends: 0, cut: 9 }); } rod(3.35, side); }
  const top = o.y + o.rise; k.tube([[o.x, top - 0.36, -g], [o.x, top - 0.36, 0], [o.x, top - 0.36, g]], 0.10, 0.10, 8, { col: C.red, wide: [1, 0, 0] });
  for (const z of [-6.1, -1.9, 1.9, 6.1]) { const y1 = 7.66, y2 = 8.62, P = (x0, x1, y, w, h, name) => painted(k, [o.x + x0, y, z], [o.x + x1, y, z], w, h, name, { ends: 3 }); P(-2.55, 2.55, y1, 0.20, 0.32, "beamA"); P(-1.25, 1.25, y2, 0.17, 0.26, "beamB"); for (const x of [-1.05, 1.05]) k.beam([o.x + x, y1 + 0.16, z], [o.x + x, y2 - 0.13, z], 0.20, 0.16, { col: C.teal, ch: 0.03, rims: 0.05 }); k.beam([o.x, y2 + 0.13, z], [o.x, top - 0.45, z], 0.20, 0.15, { col: C.teal, ch: 0.03 }); for (const s of [-1, 1]) k.beam([o.x + s * 0.72, y2 + 0.16, z], [o.x + s * 0.06, top - 0.62, z], 0.08, 0.10, { col: C.red, ends: 0 }); }
}
export function greatRoof(k) { tiles(k); ridges(k); under(k); attic(k); }
export { slope };
