// The pieces a hall like this is joined from: columns, painted beams, bracket sets (斗栱), railings, lattice, candles.
// Each is made once as a part and put down where it's wanted. (Claude Opus 5.6.)
import { uv } from "./sheet.js";
import { mix } from "./kit.js";

export const C = {                                                               // paint, linear
  red: [.42, .062, .034], deep: [.22, .030, .021], bright: [.60, .110, .042], orange: [.70, .22, .060], green: [.050, .215, .150], teal: [.040, .175, .170], pale: [.24, .47, .34], blue: [.028, .090, .235], gold: [.80, .46, .11], old: [.40, .19, .050],
  cream: [.84, .68, .44], wax: [.86, .66, .42], tile: [.150, .315, .190], tileDark: [.075, .185, .120], clay: [.560, .262, .165], clayDark: [.31, .115, .050], board: [.34, .082, .036], hull: [.55, .30, .095], wood: [.27, .125, .055], pale_wood: [.46, .30, .16], stone: [.36, .34, .31], jar: [.115, .040, .026], jarRed: [.36, .085, .038], rope: [.52, .38, .20], paper: [.86, .74, .52], white: [1, 1, 1], dark: [.05, .030, .022],
};
const Z = [0, 0, 1], Y = [0, 1, 0], X = [1, 0, 0];
const flip = ([a, b, c, d]) => [a, d, c, b];

// A squared beam with its two long sides painted from the sheet; under it a plain green or red edge.
export function painted(k, A, B, w, h, name, o = {}) { const u = o.part ? uv(name, ...o.part) : uv(name), f = { kind: "sheet", col: C.white }; k.beam(A, B, w, h, { col: o.col ?? C.green, vary: 0.04, ends: o.ends ?? 0, cut: 0.9, face: { 1: { ...f, uv: u }, 3: { ...f, uv: flip(u) } } }); }

export function column(k, x, y0, y1, z, r, { band = 0.34, base = true, sides = 14 } = {}) {
  if (base) k.turned_([x, y0, z], [[r * 1.62, 0], [r * 1.70, 0.05], [r * 1.62, 0.11], [r * 1.30, 0.16], [r * 1.22, 0.20]], sides, { col: C.old, kind: "gilt", vary: 0.05 });
  const top = y1 - band, y = y0 + (base ? 0.19 : 0), n = Math.max(2, Math.ceil((top - y) / 0.8)); k.turned_([x, 0, z], Array.from({ length: n + 1 }, (_, i) => [mix(r * 1.04, r, i / n), mix(y, top, i / n)]), sides, { col: C.red, vary: 0.10 });
  if (k.detail) k.turned_([x, top, z], [[r + 0.004, 0], [r + 0.018, 0.012], [r + 0.018, 0.034], [r + 0.004, 0.046]], sides, { col: C.gold, kind: "gilt" }); k.turned_([x, top + 0.04, z], [[r + 0.005, 0], [r + 0.005, band - 0.04]], sides, { col: C.white, kind: "sheet", uvSheet: uv("band"), vary: 0.03 });
}

// ---- bracket sets ----
// A block: straight above, drawn in below. s: how wide; it stands on y.
function block(k, x, y, z, s, h, col, d = s) {
  const a = s / 2, b = d / 2, q = a * 0.74, p = b * 0.74, m = h * 0.45, o = { col, vary: 0.08, cut: 9 };
  for (const [e, f, g, i] of [[1, 0, a, b], [-1, 0, a, b], [0, 1, b, a], [0, -1, b, a]]) { const T = (w, y2, out, side) => [x + e * out - f * side * w, y + y2, z + f * out + e * side * w], G = e ? [q, p] : [p, q]; k.quad(T(1, 0, G[0], G[1]), T(-1, 0, G[0], G[1]), T(-1, m, g, i), T(1, m, g, i), o); k.quad(T(1, m, g, i), T(-1, m, g, i), T(-1, h, g, i), T(1, h, g, i), o); }
}
// An arm: flat on top, its under side rounded up at the ends. From a to b along dir (a unit vector in x, z), its foot at y.
function arm(k, x, y, z, dir, a, b, col, { h = 0.14, w = 0.094 } = {}) {
  const s = [dir[0], 0, dir[1]], n = [-dir[1], 0, dir[0]], O = [x, y, z], out = [[a + 0.10, 0], [b - 0.10, 0], [b - 0.035, h * 0.18], [b, h * 0.5], [b, h], [a, h], [a, h * 0.5], [a + 0.035, h * 0.18]];     // s x up = n
  k.prism([O[0] - n[0] * w / 2, O[1], O[2] - n[2] * w / 2], [O[0] + n[0] * w / 2, O[1], O[2] + n[2] * w / 2], s, Y, out, { col, rims: 0.055, vary: 0.05 });
}
// The slanting lever, with its beak.
function lever(k, x, y, z, dir, reach, col, w = 0.090) { const s = [dir[0], 0, dir[1]], n = [-dir[1], 0, dir[0]], r = reach; k.prism([x - n[0] * w / 2, y, z - n[2] * w / 2], [x + n[0] * w / 2, y, z + n[2] * w / 2], s, Y, [[-0.12, 0.09], [r - 0.12, -0.015], [r + 0.13, -0.125], [r + 0.165, -0.095], [r + 0.03, 0.085], [r - 0.10, 0.15], [-0.12, 0.17]], { col, rims: 0.055, vary: 0.05 }); }

const T1 = 0.12, T2 = 0.295, T3 = 0.47, S1 = 0.27, S2 = 0.53;
export function bracketSet(k, A, B, corner) {                                      // out along +x (and +z at a corner); foot on the plate, 0.8 m tall, carrying the eave purlin at S2
  if (k.detail === 0) return;
  if (k.detail === 1) { const o = { cut: 9 }, q = [[1, 0], ...(corner ? [[0, 1]] : [])]; k.box([0, 0.10, 0], 0.27, 0.20, 0.27, { col: B, ...o }); if (!corner) for (const [y, l] of [[T1, 0.62], [T2, 0.94], [T3, 1.24]]) k.beam([0, y + 0.07, -l / 2], [0, y + 0.07, l / 2], 0.094, 0.14, { col: A, rims: 0.05, ...o }); for (const d of q) { const at = (r, y, t = 0) => [d[0] * r - d[1] * t, y, d[1] * r + d[0] * t]; k.beam(at(-0.36, T1 + 0.075), at(0.34, T1 + 0.075), 0.09, 0.14, { col: A, rims: 0.05, ...o }); k.beam(at(-0.1, T2 + 0.09), at(S2 + 0.10, T2 - 0.03), 0.09, 0.12, { col: B, rims: 0.05, ...o }); k.beam(at(-0.36, T3 + 0.085), at(S2 + 0.24, T3 + 0.085), 0.086, 0.13, { col: B, rims: 0.05, ...o }); for (const [r, y, l] of [[S1, T3, 0.42], [S2, T3 + 0.004, 0.36]]) k.beam(at(r, y + 0.08, -l), at(r, y + 0.08, l), 0.094, 0.14, { col: A, rims: 0.05, ...o }); } return; }
  const b = 0.125, H = 0.075; block(k, 0, 0, 0, 0.29, 0.20, B);
  const dirs = corner ? [[1, 0], [0, 1]] : [[1, 0]];
  if (!corner) { arm(k, 0, T1, 0, [0, 1], -0.31, 0.31, A); arm(k, 0, T2, 0, [0, 1], -0.47, 0.47, A); arm(k, 0, T3, 0, [0, 1], -0.62, 0.62, A); for (const e of [-0.25, 0.25]) block(k, 0, T1 + 0.14, e, b, H * 0.6, B); for (const e of [-0.41, 0.41]) block(k, 0, T2 + 0.14, e, b, H * 0.6, B); for (const e of [-0.55, 0, 0.55]) block(k, 0, T3 + 0.14, e, b, 0.11, B); }
  for (const d of dirs) {
    const p = [-d[1], d[0]], at = (r, t = 0) => [d[0] * r + p[0] * t, d[1] * r + p[1] * t], w = corner && d[1] ? 0.088 : 0.094; const in_ = corner ? -0.45 : -0.36;
    arm(k, 0, T1 + (corner && d[1] ? 0.006 : 0.003), 0, d, in_, 0.34, A, { w }); block(k, at(S1)[0], T1 + 0.14, at(S1)[1], b, H * 0.6, B);
    arm(k, at(S1)[0], T2 + (d[1] ? 0.003 : 0), at(S1)[1], p, corner ? -0.36 : -0.29, 0.29, A); for (const t of [-0.235, 0.235]) block(k, at(S1, t)[0], T2 + 0.14, at(S1, t)[1], b, H * 0.6, B); arm(k, at(S1)[0], T3 + (d[1] ? 0.015 : 0.018), at(S1)[1], p, -0.42, 0.42, A); for (const t of [-0.36, 0.36]) block(k, at(S1, t)[0], T3 + 0.14, at(S1, t)[1], b, 0.10, B);
    lever(k, 0, T2 - 0.02, 0, d, S2, B, w); block(k, at(S2)[0], T2 + 0.115, at(S2)[1], b, H, A); arm(k, at(S2)[0], T3 + (d[1] ? 0.002 : 0.005), at(S2)[1], p, corner ? -0.62 : -0.36, 0.36, A); for (const t of [-0.30, 0, 0.30]) block(k, at(S2, t)[0], T3 + 0.145, at(S2, t)[1], b, 0.10, B);
    arm(k, 0, T3 + (corner && d[1] ? 0.026 : 0.021), 0, d, in_, S2 + 0.24, B, { h: 0.13, w: 0.086 });
  }
  if (corner) { const q = Math.SQRT1_2, d = [q, q]; arm(k, 0, T1 + 0.010, 0, d, -0.4, S1 * 1.41 + 0.09, B, { w: 0.11 }); block(k, S1, T1 + 0.146, S1, 0.15, 0.05, A); lever(k, 0, T2 - 0.012, 0, d, S2 * 1.41, A, 0.11); arm(k, 0, T3 + 0.032, 0, d, -0.4, S2 * 1.41 + 0.34, B, { w: 0.11 }); block(k, S2, T3 + 0.155, S2, 0.17, 0.09, A); }
}
// Under the gallery: a shorter set that reaches out to carry the edge of the floor. reach: how far out.
export function corbel(k, A, B, reach) {
  if (k.detail === 0) return; if (k.detail === 1) { const o = { cut: 9, rims: 0.05 }; k.box([0, 0.05, 0], 0.22, 0.10, 0.22, { col: B, cut: 9 }); k.beam([0, 0.15, -0.38], [0, 0.15, 0.38], 0.094, 0.13, { col: A, ...o }); k.beam([-0.3, 0.13, 0], [reach * 0.56, 0.13, 0], 0.088, 0.12, { col: A, ...o }); k.beam([-0.4, 0.255, 0], [reach, 0.255, 0], 0.086, 0.10, { col: B, ...o }); return; }
  block(k, 0, 0, 0, 0.24, 0.10, B); arm(k, 0, 0.055, 0, [0, 1], -0.38, 0.38, A, { h: 0.125 }); for (const e of [-0.32, 0, 0.32]) block(k, 0, 0.18, e, 0.11, 0.09, B); arm(k, 0, 0.058, 0, [1, 0], -0.3, reach * 0.56, A, { h: 0.12, w: 0.088 }); block(k, reach * 0.5, 0.178, 0, 0.11, 0.032, A); arm(k, 0, 0.205, 0, [1, 0], -0.4, reach, B, { h: 0.10, w: 0.086 });
}
// 雀替: the carved bracket under a beam where it meets a column. Runs out along +x from the column's face, top at y 0.
export function spandrel(k) { k.prism([0, 0, -0.03], [0, 0, 0.03], X, Y, [[0, -0.40], [0.055, -0.40], [0.13, -0.26], [0.34, -0.15], [0.60, -0.075], [0.66, 0], [0, 0]], { col: C.teal, rims: 0.09, vary: 0.05, hub: [0.075, -0.075] }); }

// ---- railings ----
// A bay a metre long, to be stretched: along x, middle of its thickness at z 0, on the floor.
export function railBay(k, tall = 0.98) {
  if (k.detail < 2) { const P = { col: C.red, cut: 9, ends: 0, keep: true }; for (const [y, h] of [[tall - 0.04, 0.075], [0.665, 0.055], [0.395, 0.045], [0.105, 0.07]]) if (k.detail || h > 0.05) k.beam([0, y, 0], [1, y, 0], 0.06, h, P); painted(k, [0, 0.257, 0], [1, 0.257, 0], 0.030, 0.232, "rail", { col: C.deep }); for (const x of k.detail ? [0.14, 0.38, 0.62, 0.86] : [0.33, 0.67]) k.beam([x, 0.417, 0], [x, 0.638, 0], 0.030, 0.026, { ...P, up: Z }); if (k.detail) for (const x of [0.25, 0.75]) k.beam([x, 0.69, 0], [x, 0.90, 0], 0.05, 0.05, { ...P, col: C.gold, kind: "gilt" }); return; }
  const P = { col: C.red, vary: 0.08, cut: 9, ends: 0 }; k.beam([0, tall - 0.04, 0], [1, tall - 0.04, 0], 0.085, 0.075, { ...P, ch: 0.022, cut: 0.5 }); k.beam([0, 0.665, 0], [1, 0.665, 0], 0.055, 0.055, P); k.beam([0, 0.395, 0], [1, 0.395, 0], 0.050, 0.045, P); k.beam([0, 0.105, 0], [1, 0.105, 0], 0.062, 0.070, P);
  painted(k, [0, 0.257, 0], [1, 0.257, 0], 0.030, 0.232, "rail", { col: C.deep });
  for (const x of [0.25, 0.75]) k.turned_([x, 0.69, 0], [[0.020, 0], [0.036, 0.05], [0.020, 0.11], [0.018, 0.14], [0.040, 0.20], [0.030, 0.22]], 6, { col: C.gold, kind: "gilt", vary: 0.04 });
  for (const x of [0.14, 0.38, 0.62, 0.86]) k.beam([x, 0.417, 0], [x, 0.638, 0], 0.030, 0.026, { ...P, up: Z }); for (const [a, b, y] of [[0, 0.14, 0.53], [0.38, 0.62, 0.53], [0.86, 1, 0.53], [0.14, 0.38, 0.47], [0.14, 0.38, 0.585], [0.62, 0.86, 0.47], [0.62, 0.86, 0.585]]) k.beam([a, y, 0], [b, y, 0], 0.017, 0.024, P);
}
export function railPost(k, h = 1.10) { k.beam([0, 0, 0], [0, h, 0], 0.115, 0.115, { col: C.red, ch: 0.018, ends: 0, cut: 0.6 }); for (const y of [0.075, h - 0.10]) k.beam([0, y, 0], [0, y + 0.045, 0], 0.128, 0.128, { col: C.gold, kind: "gilt", ch: 0.018, ends: 3 }); k.turned_([0, h, 0], [[0.062, 0], [0.030, 0.012], [0.028, 0.030], [0.060, 0.060], [0.066, 0.092], [0.045, 0.125], [0.012, 0.150], [0, 0.155]], 8, { col: C.gold, kind: "gilt", vary: 0.03 }); }
// A run of railing between two points on the floor, posts about every `gap`, and none where `ends` says there's a column already.
export function railing(k, a, b, y, { gap = 1.35, ends = [true, true], part = "rail" } = {}) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / gap)), d = [dx / L, 0, dz / L], w = L / n, side = [-d[2], 0, d[0]];
  for (let i = 0; i <= n; i++) if ((i > 0 || ends[0]) && (i < n || ends[1])) k.put("post", [a[0] + d[0] * w * i, y, a[1] + d[2] * w * i]);
  for (let i = 0; i < n; i++) k.put(part, [a[0] + d[0] * w * i, y, a[1] + d[2] * w * i], 0, 1, 0.08, [d.map(v => v * w), Y, side]);
}

// ---- lattice ----
// One leaf of a screen: w wide, h tall, standing at the origin along x; carved panel below, linked octagons above.
export function leaf(k, w, h) {
  const P = { col: C.red, vary: 0.08, ends: 0, cut: 0.8 }, f = 0.075, waist = 0.80, t = 0.07;
  for (const x of [f / 2, w - f / 2]) k.beam([x, 0, 0], [x, h, 0], f, t, { ...P, ch: 0.010, up: Z }); for (const y of [0.05, waist - 0.12, waist, h - f / 2]) k.beam([f, y, 0], [w - f, y, 0], t - 0.008, y === 0.05 ? 0.10 : 0.060, P);
  painted(k, [f, (0.10 + waist - 0.15) / 2, 0], [w - f, (0.10 + waist - 0.15) / 2, 0], 0.026, waist - 0.25, "skirt"); painted(k, [f, waist - 0.06, 0], [w - f, waist - 0.06, 0], 0.024, 0.060, "edge", { part: [0, 0, 0.5, 1] });
  const x0 = f, x1 = w - f, y0 = waist + 0.03, y1 = h - f, nx = 3, ny = Math.round((y1 - y0) / ((x1 - x0) / nx) / 1.5), cw = (x1 - x0) / nx, ch = (y1 - y0) / ny, a = cw * 0.41, b = ch * 0.41, c = 0.52, B = { ...P, cut: 9, vary: 0.05, keep: true }; const strip = (p, r, w) => { const l = Math.hypot(r[0] - p[0], r[1] - p[1]), n = [-(r[1] - p[1]) / l * w / 2, (r[0] - p[0]) / l * w / 2], q = [[p[0] - n[0], p[1] - n[1], 0], [r[0] - n[0], r[1] - n[1], 0], [r[0] + n[0], r[1] + n[1], 0], [p[0] + n[0], p[1] + n[1], 0]]; k.quad(...q, { col: C.red, cut: 9 }); k.quad(q[1], q[0], q[3], q[2], { col: C.red, cut: 9 }); };
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const X0 = x0 + (i + 0.5) * cw, Y0 = y0 + (j + 0.5) * ch, q = [[a, -b * c], [a, b * c], [a * c, b], [-a * c, b], [-a, b * c], [-a, -b * c], [-a * c, -b], [a * c, -b]];
    if (k.detail < 2) { q.forEach((p, m) => { const r = q[(m + 1) % 8]; strip([X0 + p[0], Y0 + p[1]], [X0 + r[0], Y0 + r[1]], 0.032); }); for (const s of [-1, 1]) { strip([X0 + s * a, Y0], [X0 + s * cw / 2, Y0], 0.03); strip([X0, Y0 + s * b], [X0, Y0 + s * ch / 2], 0.03); } continue; }
    q.forEach((p, m) => { const r = q[(m + 1) % 8], s = m % 2; k.beam([X0 + p[0], Y0 + p[1], 0], [X0 + r[0], Y0 + r[1], 0], s ? 0.026 : 0.032, 0.022, { ...B, up: [-(r[1] - p[1]), r[0] - p[0], 0] }); });
    for (const s of [-1, 1]) { k.beam([X0 + s * a, Y0, 0], [X0 + s * cw / 2, Y0, 0], 0.014, 0.029, B); k.beam([X0, Y0 + s * b, 0], [X0, Y0 + s * ch / 2, 0], 0.014, 0.029, { ...B, up: X }); }
  }
}

// ---- fire ----
export function flame(k, x, y, z, s = 1) { k.turned_([x, y, z], [[0.004 * s, 0], [0.016 * s, 0.016 * s], [0.018 * s, 0.032 * s], [0.010 * s, 0.062 * s], [0.001, 0.095 * s]], 6, { col: [1, .52, .12], kind: "flame", vary: 0, around: true, crease: -1, keep: true }); }
export function candle(k, x, y, z, h = 0.17, r = 0.019, f = 1) { k.turned_([x, y, z], [[r, 0], [r, h * 0.92], [r * 0.7, h], [0, h]], 7, { col: C.bright, vary: 0.05, cols: null }); flame(k, x, y + h + 0.008, z, f); }
// Three candles on a gilded bracket. Its back at x 0, reaching out along +x.
export function sconce(k) { if (k.detail === 0) return; k.beam([0.005, -0.13, 0], [0.005, 0.10, 0], 0.075, 0.018, { col: C.gold, kind: "gilt", up: X }); k.rail([[0.01, -0.07, 0], [0.09, -0.12, 0], [0.17, -0.07, 0], [0.18, 0.0, 0]], 0.022, 0.022, { col: C.gold, kind: "gilt" }); k.beam([0.18, 0.0, -0.15], [0.18, 0.0, 0.15], 0.026, 0.024, { col: C.gold, kind: "gilt" }); for (const [z, y] of [[-0.15, 0], [0, 0.06], [0.15, 0]]) { k.turned_([0.18, y - 0.012, z], [[0.010, 0], [0.042, 0.022], [0.046, 0.030], [0.02, 0.026]], 8, { col: C.gold, kind: "gilt" }); candle(k, 0.18, y + 0.012, z, 0.27, 0.026, 1.45); } }
// The same three on a stem, to stand on a rail.
export function candelabrum(k) { if (k.detail === 0) return; const G = { col: C.gold, kind: "gilt" }; k.turned_([0, 0, 0], [[0.058, 0], [0.062, 0.012], [0.024, 0.035], [0.016, 0.10], [0.028, 0.13], [0.014, 0.16], [0.016, 0.22]], 9, G); for (const s of [-1, 1]) k.tube([[0, 0.13, 0], [0, 0.10, s * 0.07], [0, 0.13, s * 0.13], [0, 0.19, s * 0.14]], 0.011, 0.011, 6, { ...G, wide: [1, 0, 0] }); for (const [z, y] of [[-0.14, 0.19], [0, 0.225], [0.14, 0.19]]) { k.turned_([0, y - 0.012, z], [[0.010, 0], [0.040, 0.020], [0.044, 0.028], [0.02, 0.024]], 8, G); candle(k, 0, y + 0.010, z, 0.25, 0.024, 1.4); } }
// A small hanging lantern, s its height; hung from the origin.
export function hanging(k, s = 0.42) { const keep = k.detail > 0; const r = s * 0.36, m = -s * 0.34 - s / 2; k.beam([0, -s * 0.30, 0], [0, 0, 0], 0.010, 0.010, { col: C.dark }); k.turned_([0, m, 0], [[r * 0.45, -s * 0.5], [r * 0.86, -s * 0.34], [r, 0], [r * 0.86, s * 0.34], [r * 0.45, s * 0.5]], 12, { keep: true, col: [1, .30, .07], kind: "silk", vary: 0, around: true, crease: -1 }); if (keep) for (const e of [-1, 1]) k.turned_([0, m + e * s * 0.5 - 0.02, 0], [[0, 0], [r * 0.52, 0], [r * 0.52, 0.04], [0, 0.04]], 10, { col: C.gold, kind: "gilt" }); k.beam([0, m - s * 0.5 - s * 0.42, 0], [0, m - s * 0.5, 0], 0.030, 0.030, { col: C.bright, kind: "cloth", ends: 0 }); }
export function bell(k) { if (k.detail === 0) return; k.beam([0, -0.10, 0], [0, 0, 0], 0.012, 0.012, { col: C.old }); k.turned_([0, -0.27, 0], [[0.075, 0], [0.060, 0.06], [0.050, 0.13], [0.022, 0.17], [0, 0.175]], 9, { col: C.gold, kind: "gilt" }); k.beam([0, -0.36, 0], [0, -0.20, 0], 0.010, 0.010, { col: C.old }); k.quad([-0.045, -0.46, 0], [0.045, -0.46, 0], [0.045, -0.35, 0], [-0.045, -0.35, 0], { col: C.gold, kind: "gilt" }); k.quad([0.045, -0.46, -0.003], [-0.045, -0.46, -0.003], [-0.045, -0.35, -0.003], [0.045, -0.35, -0.003], { col: C.gold, kind: "gilt" }); }
