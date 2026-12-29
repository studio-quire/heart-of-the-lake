// The court and the gate, joined with the hall's own bench and pieces (web/place/pavilion/kit.js, joinery.js): the paving with its black
// ring to dance on, the balcony on its red columns with a stair at each end, the wall with its painted doors, what's behind them, and the
// round stones that come over the water. No three in here, so its light can be baked in node. (Claude Opus 5.6.)
import { Kit, mix, add, smooth } from "../pavilion/kit.js";
import { C, painted, column, bracketSet, corbel, spandrel, railBay, railPost, railing, leaf } from "../pavilion/joinery.js";
import { HATCH, SUPPER_OPEN } from "../../../shared/supper.js";
import { COURT, RING, WALL, HOLLOW, LAMPS, LANTERNS, STEPS, BESIDE, POSTS, BALCONY, stairAt, Y, Z } from "./plan.js";

const STONE = [.66, .58, .455], PALE = [.58, .52, .415], GREEN = [.21, .30, .25], up = [0, 1, 0];
export const fires = [];
const light = (at, reach, c, size) => fires.push({ at, reach, c, y0: -9, y1: 99, ...(size && { size }) });

function court(k) {
  const n = [3, 8, 14][k.detail], [[r1, y1], [r2, y2]] = COURT.steps, o = { col: PALE, kind: "paving", vary: 0, u0: 0 }, c = [COURT.x, 0, COURT.z];
  k.chunk("court"); k.turned_(c, [[r2, COURT.foot], [r2 - 0.01, y2 - 0.05], [r2 - 0.05, y2], [r1 + 0.02, y2], [r1 + 0.02, y2 + 0.02], [r1, y1 - 0.05], [r1 - 0.05, y1], [COURT.r + 0.02, y1], [COURT.r + 0.02, y1 + 0.02], [COURT.r, Y - 0.05], ...Array.from({ length: n + 1 }, (_, i) => [mix(COURT.r - 0.05, 0.02, i / n), Y])], 96, o);
  k.chunk("ring"); k.turned_([RING.x, Y + 0.012, RING.z], [[RING.r + 0.24, -0.02], [RING.r + 0.24, 0], ...Array.from({ length: n + 1 }, (_, i) => [mix(RING.r + 0.2, 0.02, i / n), 0.002])], 72, { col: [1, 1, 1], kind: "inlay", vary: 0, u0: 0 });
}

// Timber, as plain as the hall's own galleries, and touching nothing of whoever's behind it.
function balcony(k) {
  k.chunk("balcony"); const { z, y, half: X, deep: d, foot } = BALCONY, RED = { col: C.red, ends: 0 };
  for (const [x, pz] of POSTS) column(k, x, Y, y - 0.50, pz, 0.2, { sides: 12, band: 0.4 });
  k.quad([-X, y, z + d], [X, y, z + d], [X, y, z - d], [-X, y, z - d], { kind: "planks", col: C.board, vary: 0, cut: 0.5, uv: [-X, z + d, X, z - d], keep: true }); k.quad([-X, y - 0.05, z - d], [X, y - 0.05, z - d], [X, y - 0.05, z + d], [-X, y - 0.05, z + d], { col: C.deep, vary: 0, cut: 1.2 });
  for (let x = -X + 0.4; x < X; x += 0.62) k.beam([x, y - 0.12, z - d + 0.05], [x, y - 0.12, z + d - 0.05], 0.09, 0.13, { ...RED });
  const cuts = [-X, -3.7, 3.7, X]; for (const e of [-1, 1]) { const f = z + e * d; for (let i = 0; i < 3; i++) { const a = cuts[i], b = cuts[i + 1], p = z + e * 0.95; painted(k, [a, y - 0.125, f], [b, y - 0.125, f], 0.07, 0.24, "fascia", { col: C.red, part: [0, 0, Math.min(1, (b - a) / 8), 1] }); painted(k, [a + (i ? 0.14 : 0.45), y - 0.42, p], [b - (i < 2 ? 0.14 : 0.45), y - 0.42, p], 0.18, 0.34, i === 1 ? "beamA" : "beamB", i === 1 ? {} : { part: [0.2, 0, 0.8, 1] }); }
    k.beam([-X, y + 0.012, f], [X, y + 0.012, f], 0.11, 0.044, { col: C.bright, cut: 1.5 }); k.beam([-X, y - 0.262, f], [X, y - 0.262, f], 0.09, 0.04, { col: C.green, cut: 1.5 }); for (const x of [-3.7, 3.7]) for (const s of [-1, 1]) k.put("spandrel", [x + s * 0.2, y - 0.6, z + e * 0.95], 0, 1, 0.06, [[s, 0, 0], up, [0, 0, s]]); railing(k, [-X + 0.05, z + e * (d - 0.1)], [X - 0.05, z + e * (d - 0.1)], y + 0.03); }
  for (const x of [-8.3, -3.7, 3.7, 8.3]) painted(k, [x, y - 0.42, z - 0.8], [x, y - 0.42, z + 0.8], 0.16, 0.3, "beamB", { part: [0.3, 0, 0.7, 1] });
  // the stairs: closed treads between broad strings, the hall's own balustrade, and masonry under the lower half of them
  const n = 38, w = (foot - X) / n, dy = (y - Y) / n; for (const s of [-1, 1]) {
    for (let i = 1; i <= n; i += k.detail ? 1 : 2) { const x0 = s * (X + w * (i - 1)), x1 = s * (X + w * i), top = y - dy * i, L = [z + d - 0.06, z - d + 0.06], f = (...q) => (s > 0 ? k.quad(...q) : k.quad(q[1], q[0], q[3], q[2], q[4])); if (i < n) k.beam([(x0 + x1) / 2 + s * 0.02, top - 0.03, L[1]], [(x0 + x1) / 2 + s * 0.02, top - 0.03, L[0]], w + 0.05, 0.06, { col: C.board, ch: 0.012, vary: 0.22, cut: 0.8, keep: true }); f([x0, top, L[0]], [x0, top, L[1]], [x0, top + dy, L[1]], [x0, top + dy, L[0]], { col: C.red, vary: 0.08, cut: 2, keep: true }); }
    k.quad(...[[s * X, y - 0.4, z - d], [s * foot, Y - 0.35, z - d], [s * foot, Y - 0.35, z + d], [s * X, y - 0.4, z + d]][s > 0 ? "slice" : "reverse"](), { col: C.deep, vary: 0, cut: 1.5 });
    for (const e of [-1, 1]) { const f = z + e * d, at = (u, h) => [s * u, stairAt(u) + h, f]; k.beam(at(X - 0.02, -0.22), at(foot, -0.22), 0.12, 0.52, { col: C.red, ch: 0.014, cut: 1.2, keep: true }); k.beam(at(X, -0.02), at(foot, -0.02), 0.15, 0.06, { col: C.gold, kind: "gilt", cut: 1.2 });
      const m = 8, g = (foot - X) / m, dir = [s * g, -(y - Y) / m, 0]; for (let i = 0; i < m; i++) { const u = X + g * i; k.put("rail", at(u, 0.04), 0, 1, 0.08, [dir, up, [0, 0, s]]); if (i) k.put("post", at(u, -0.02)); } k.put("post", [s * (foot + 0.1), Y + 0.002, f], 0, 1, 0.06, [[1.35, 0, 0], [0, 1.08, 0], [0, 0, 1.35]]); }
    // masonry, to where it's as high as somebody and a half; and a column each side halfway up from there
    const u0 = 14.6, h0 = stairAt(u0) - 0.5, o = { col: STONE, kind: "stone", vary: 0.1, cut: 1.2, keep: true }; for (const e of [-1, 1]) { const f = z + e * (d - 0.03), q = [[s * u0, Y - 0.05, f], [s * (foot + 0.02), Y - 0.05, f], [s * (foot + 0.02), Y, f], [s * u0, h0, f]]; k.quad(...(e * s > 0 ? q : q.reverse()), o); }
    { const face = (z0, z1, y0, y1) => { const q = [[s * u0, y0, z0], [s * u0, y0, z1], [s * u0, y1, z1], [s * u0, y1, z0]]; k.quad(...(s > 0 ? q : q.reverse()), o); }, H = HATCH.half, a = z - d, b = z + d, foot = Y - 0.05;
      if (s < 0 || !SUPPER_OPEN) face(a, b, foot, h0); else { face(a, b, foot, HATCH.y - H); face(a, b, HATCH.y + H, h0); face(a, HATCH.z - H, HATCH.y - H, HATCH.y + H); face(HATCH.z + H, b, HATCH.y - H, HATCH.y + H); }          // on the east side, a hole for the small door (shared/supper.js)
      k.beam([s * u0, h0 + 0.02, z - d - 0.04], [s * u0, h0 + 0.02, z + d + 0.04], 0.2, 0.16, { col: GREEN, kind: "stone", keep: true }); }
    for (const e of [-1, 1]) column(k, s * 11.5, Y, stairAt(11.5) - 0.46, z + e * 0.95, 0.17, { sides: 10, band: 0.34 });
  }
}

function wall(k) {
  const z = WALL.z, G = { col: C.gold, kind: "gilt", keep: true }, H = WALL.head + Y, D = WALL.door; k.chunk("wall");
  k.beam([-WALL.half - 1.4, Y + 0.10, z], [WALL.half + 1.4, Y + 0.10, z], 0.9, 0.2, { col: STONE, kind: "stone", ch: 0.03 });
  // behind everything: warm dark, and over the beams plain red boards up into the lip's shadow
  for (const [x0, x1, y0, y1] of [[-9.6, 9.6, H + 0.2, Y + 11.6], [-9.6, -WALL.columns[0], Y, H + 0.3], [WALL.columns[0], 9.6, Y, H + 0.3]]) k.quad([x0, y0, z - 0.34], [x1, y0, z - 0.34], [x1, y1, z - 0.34], [x0, y1, z - 0.34], { col: y1 > 9 ? [.16, .125, .09] : [1, .62, .30], kind: y1 > 9 ? "stone" : "glow", vary: 0, cut: 1.2, keep: true });
  for (const x of [-WALL.half - 0.15, ...WALL.columns.map(c => -c).reverse(), ...WALL.columns, WALL.half + 0.15]) column(k, x, Y + 0.2, H, z, WALL.r, { sides: 18, band: 0.5 });
  const xs = [-WALL.half - 0.15, -WALL.columns[0], WALL.columns[0], WALL.half + 0.15];
  xs.slice(1).forEach((b, i) => { const a = xs[i], L = b - a, mid = i === 1; painted(k, [a + 0.2, H - 0.26, z], [b - 0.2, H - 0.26, z], 0.26, 0.50, i % 2 ? "beamA" : "beamB", L < 6 ? { part: [0.2, 0, 0.8, 1] } : {}); for (const [p, e] of [[a, 1], [b, -1]]) k.put("spandrel", [p + e * WALL.r, H - 0.52, z], 0, 1, 0.06, [[e * 1.25, 0, 0], [0, 1.25, 0], [0, 0, e]]);
    if (mid || !k.detail) return; const n = 2, w = (L - WALL.r * 2) / n; for (let j = 0; j < n; j++) k.put("leaf", [a + WALL.r + w * j, Y + 0.2, z - 0.02], 0, 1, 0.06, [[1, 0, 0], up, [0, 0, 1]]); });
  k.beam([-9.6, H + 0.06, z], [9.6, H + 0.06, z], 0.62, 0.13, { col: C.bright, cut: 1.2 }); painted(k, [-9.6, H + 0.33, z + 0.02], [9.6, H + 0.33, z + 0.02], 0.34, 0.42, "fascia", { col: C.green });
  k.beam([-9.6, H + 0.59, z], [9.6, H + 0.59, z], 0.56, 0.11, { col: C.bright, cut: 1.2 }); for (let i = 0; i < 11; i++) { const x = (i - 5) * 1.5; if (Math.abs(x) < 2.6) continue; k.put(i % 2 ? "setA" : "setB", [x, H + 0.64, z + 0.05], -Math.PI / 2); }
  // the eave on them: red, sagging in the middle and turned up at its ends like the lip it stands under
  const E = 7.75, curve = x => H + 1.50 + 1.0 * Math.pow(Math.abs(x) / E, 3.2), n = k.detail ? 28 : 10; k.sheet((s, t) => { const x = mix(-E, E, s); return [x, curve(x) + 0.52 * (1 - t) ** 1.6, mix(z - 0.3, z + 1.25 + 0.4 * (Math.abs(x) / E) ** 3, t)]; }, n, 4, { col: C.tile, kind: "tile", uv: (s, t) => [s * 60, t * 1.7], keep: true, vary: 0 });
  k.sheet((s, t) => { const x = mix(E, -E, s); return [x, curve(x) - 0.09 + 0.40 * (1 - t) ** 1.6, mix(z - 0.3, z + 1.22 + 0.4 * (Math.abs(x) / E) ** 3, t)]; }, n, 2, { col: C.red, vary: 0 }); for (let i = 0; i < n; i++) { const a = mix(-E, E, i / n), b = mix(-E, E, (i + 1) / n), q = x => [x, curve(x) - 0.03, z + 1.25 + 0.4 * (Math.abs(x) / E) ** 3]; k.beam(q(a), q(b), 0.13, 0.20, { col: C.bright, ends: 0, keep: true }); if (k.detail) k.beam(add(q(a), [0, -0.02, 0.07]), add(q(b), [0, -0.02, 0.07]), 0.02, 0.05, { ...G, ends: 0 }); }
  // the signboard: good dreams
  { const w = 1.12, h = 1.86, c = [0, H + 1.02, z + 1.66], t = 0.20, Yb = [0, Math.cos(t), Math.sin(t)], Nb = [0, -Math.sin(t), Math.cos(t)], B = (a, b, o) => [c[0] + a, c[1] + Yb[1] * b + Nb[1] * o, c[2] + Yb[2] * b + Nb[2] * o]; k.beam(B(0, -h / 2 - 0.12, -0.08), B(0, h / 2 + 0.12, -0.08), w + 0.24, 0.14, { col: C.green, up: Nb, keep: true, cut: 0.5 });
    // (it lies on its side in the picture: its foot is toward u 0.237)
    { const q = [B(-w / 2, -h / 2, 0.012), B(w / 2, -h / 2, 0.012), B(w / 2, h / 2, 0.012), B(-w / 2, h / 2, 0.012)], n = k.n; k.quad(...q, { kind: "door", col: [1, 1, 1], uv: [0, 0, 1, 1], cut: 9, vary: 0, keep: true }); for (let i = n; i < k.n; i++) { const u = k.U[i * 2], v = k.U[i * 2 + 1]; k.U[i * 2] = 0.235 - v * 0.233; k.U[i * 2 + 1] = 0.003 + u * 0.119; } }
    for (const e of [-1, 1]) { k.beam(B(e * (w / 2 + 0.04), -h / 2 - 0.1, 0.02), B(e * (w / 2 + 0.04), h / 2 + 0.1, 0.02), 0.12, 0.10, { col: C.bright, up: Nb, ch: 0.02 }); k.beam(B(-w / 2 - 0.1, e * (h / 2 + 0.04), 0.024), B(w / 2 + 0.1, e * (h / 2 + 0.04), 0.024), 0.12, 0.10, { col: C.bright, up: Nb, ch: 0.02 }); } }
  // the doors' frame
  for (const e of [-1, 1]) k.beam([e * (D[0] + 0.12), Y + 0.2, z + 0.02], [e * (D[0] + 0.12), Y + D[1] + 0.3, z + 0.02], 0.26, 0.34, { col: C.green, ch: 0.02, keep: true }); k.beam([-D[0], Y + 0.27, z], [D[0], Y + 0.27, z], 0.34, 0.14, { col: C.deep, keep: true });
}
// One leaf of the doors, shut: e: 1 the west one, whose hinge is its west edge, -1 the east. index.js turns it.
function door(k, e) {
  const [w, h] = WALL.door, ox = -e * w, oz = WALL.z + 0.02, P = ([x, y, z]) => [x + ox, y, z + oz], y0 = Y + WALL.sill + 0.2; /* its painted face stands 2 cm off the wood, or the two would fight, seen from over the water */ k.beam(P([e * w / 2, y0, -0.068]), P([e * w / 2, y0 + h, -0.068]), w - 0.02, 0.104, { col: C.red, up: [0, 0, 1], keep: true }); const u0 = e > 0 ? 0 : 0.5, a = e > 0 ? 0.02 : -w + 0.02, b = e > 0 ? w - 0.02 : -0.02; k.quad(...[[a, y0, 0.004], [b, y0, 0.004], [b, y0 + h, 0.004], [a, y0 + h, 0.004]].map(P), { kind: "door", col: [1, 1, 1], uv: [u0, 0.125, u0 + 0.5, 1], vary: 0, cut: 0.5, keep: true }); k.quad(...[[b, y0, -0.124], [a, y0, -0.124], [a, y0 + h, -0.124], [b, y0 + h, -0.124]].map(P), { col: C.gold, kind: "gilt", vary: 0, cut: 2 });
  // a ring to knock with, in a gilt flower
  const c = [e * (w - 0.42), Y + 2.55, 0.02]; k.at(P([c[0], c[1], 0.01]), [1, 0, 0], [0, 0, 1], [0, -1, 0]); k.turned_([0, 0, 0], [[0.20, 0], [0.19, 0.03], [0.10, 0.06], [0.08, 0.10], [0, 0.12]], 14, { col: C.gold, kind: "gilt" }); k.at0(); k.tube(Array.from({ length: 17 }, (_, i) => { const t = i / 16 * 6.2832; return [c[0] + Math.sin(t) * 0.15, c[1] - 0.13 + Math.cos(t) * 0.15, 0.095]; }).map(P), 0.018, 0.018, 6, { col: C.gold, kind: "gilt", open: true });
}
// Behind the doors: a hollow as round as the inside of a cheek, laid with gold leaf, going up out of sight; and hung with lanterns, breath.js.
function hollow(k) {
  k.chunk("hollow"); const { z0, z1, half: R, h } = HOLLOW; k.sheet((s, t) => { const a = mix(0, Math.PI, s), q = Math.sin(t * Math.PI / 2), d = Math.cos(t * Math.PI / 2); return [-Math.cos(a) * R * (0.35 + 0.65 * d) , Y + 0.1 + h * 1.25 * q, z0 - Math.sin(a) * (z0 - z1) * (0.3 + 0.7 * d)]; }, 22, 10, { col: [.9, .6, .2], kind: "leafgold", vary: 0, uv: (s, t) => [s * 14, t * 8] });
  k.quad([-R, Y + 0.12, z0], [R, Y + 0.12, z0], [R, Y + 0.12, z1], [-R, Y + 0.12, z1], { col: [.35, .12, .06], kind: "leafgold", vary: 0, cut: 1 });
}
// A small stone lamp, h tall: a foot, a stem, a lit house with a hat.
function stoneLamp(k, h = 1.5) {
  const o = { col: STONE, kind: "stone", vary: 0.06, keep: true }, s = h / 1.5; k.turned_([0, 0, 0], [[0.26 * s, 0], [0.27 * s, 0.08 * s], [0.15 * s, 0.16 * s], [0.085 * s, 0.30 * s], [0.08 * s, 0.70 * s], [0.13 * s, 0.80 * s], [0.24 * s, 0.86 * s], [0.24 * s, 0.92 * s]], 8, o); k.turned_([0, 0.92 * s, 0], [[0.13 * s, 0], [0.135 * s, 0.24 * s]], 6, { col: [1, .50, .16], kind: "silk", vary: 0, around: true, keep: true });
  for (let i = 0; i < (k.detail === 2 ? 6 : 0); i++) { const a = i / 6 * 6.2832; k.beam([Math.cos(a) * 0.15 * s, 0.92 * s, Math.sin(a) * 0.15 * s], [Math.cos(a) * 0.15 * s, 1.17 * s, Math.sin(a) * 0.15 * s], 0.035 * s, 0.035 * s, { ...o, ends: 0 }); } k.turned_([0, 1.16 * s, 0], [[0.20 * s, 0], [0.36 * s, 0.015 * s], [0.33 * s, 0.07 * s], [0.15 * s, 0.17 * s], [0.06 * s, 0.22 * s], [0.075 * s, 0.27 * s], [0.03 * s, 0.34 * s], [0, 0.36 * s]], 8, o);
}
function lamps(k) {
  k.chunk("lamps"); for (const [x, z] of LAMPS) { k.put("lamp", [x, Y, z], x); light([x, Y + 1.05, z], 7, 0.9); }
  // two great lanterns hung under the balcony
  for (const [x, z] of LANTERNS) { const y = Y + 5.75, r = 0.66, globe = Array.from({ length: 13 }, (_, i) => { const a = mix(-1.22, 1.22, i / 12); return [Math.cos(a) ** 0.92 * r, Math.sin(a) * r * 0.92]; }), G = { col: C.gold, kind: "gilt", vary: 0.04 }; k.turned_([x, y, z], globe, 28, { col: [1, .30, .07], kind: "silk", vary: 0, around: true, crease: -1, seed: 9, keep: true }); for (const e of [-1, 1]) k.turned_([x, y + e * r * 0.88 - 0.05, z], [[0.22, 0], [0.30, 0.03], [0.30, 0.09], [0.22, 0.12]], 16, G); k.beam([x, y + r, z], [x, BALCONY.y - 0.2, z], 0.035, 0.035, { col: C.dark, ends: 0 }); k.beam([x, y - r - 0.75, z], [x, y - r - 0.02, z], 0.09, 0.09, { col: C.bright, kind: "cloth", ends: 0 }); light([x, y, z], 11, 2.4, r); }
  k.chunk("stones"); const o = { col: PALE, kind: "stone", vary: 0.22 }; for (const [x, z, r, a] of STEPS) { const y = 0.42, h = [0.04, -0.03, 0.02][Math.floor(a) % 3] * 0.2; k.turned_([x, 0, z], [[r * 0.82, -0.5], [r * 0.98, 0.10], [r * 1.02, y - 0.07 + h], [r * 0.95, y + h], [0.02, y + 0.012 + h]], 11, { ...o, keep: true }); } for (const [x, z] of BESIDE) { k.put("small", [x, -0.25, z], z); light([x, 0.62, z], 5, 0.5); }
  k.turned_([0, 0, -76.35], [[1.3, -1], [1.32, 0.30], [1.25, 0.40], [0.02, 0.405]], 20, { ...o, vary: 0.05 });
}

export function build(detail = 2) {
  fires.length = 0; const k = new Kit(23, detail), bay = (WALL.half + 0.15 - WALL.columns[0] - WALL.r * 2) / 2; k.part("setA", q => bracketSet(q, C.blue, C.green)); k.part("setB", q => bracketSet(q, C.green, C.blue)); k.part("spandrel", spandrel); k.part("rail", railBay); k.part("post", railPost); k.part("leaf", q => leaf(q, bay, WALL.head - 0.73)); k.part("lamp", q => stoneLamp(q)); k.part("small", q => stoneLamp(q, 1.05));
  court(k); balcony(k); wall(k); lamps(k); hollow(k); k.chunk("doorW"); door(k, 1); k.chunk("doorE"); door(k, -1); return { ...k.done(), fires };
}
