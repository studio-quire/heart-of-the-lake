// The two-storey hall: columns, painted beams, brackets, the gate and its screens, the gallery and the two stairs.
import { HALL as H, GATE, DECK, ARM, STAIR, GALLERY as Y1, FLOOR, ROOF, COLUMNS } from "./plan.js";
import { C, painted, column, spandrel, railing, leaf, hanging } from "./joinery.js";
import { uv } from "./sheet.js";
import { mix, add } from "./kit.js";
import { on } from "./roof.js";

const Y0 = FLOOR.y, up = [0, 1, 0];
export const fires = [];                                                          // every flame's light: {at, reach, c, y0, y1}; y0..y1 is the storey it lights
const storey = y => (y < Y1 - 0.3 ? [Y0 - 0.8, Y1 - 0.25] : [Y1 - 0.1, 99]);
export function light(at, reach, c = 1) { const [y0, y1] = storey(at[1]); fires.push({ at, reach, c, y0, y1 }); }
// Three candles on a column's face. out: which way they reach.
function sconce(k, x, y, z, out, r = H.r) { const d = [Math.cos(out), Math.sin(out)], p = [x + d[0] * r, y, z + d[1] * r]; k.put("sconce", p, -out); light([p[0] + d[0] * 0.18, y + 0.33, p[2] + d[1] * 0.18], 4.2, 0.5); }

// Bracket sets along a line of a wall between two corners, turned to face `out` (an angle, 0 toward +x, turning to +z).
function sets(k, name, line, y, out) { line.forEach(([x, z], i) => k.put(name + (i % 2 ? "B" : "A"), [x, y, z], -out)); }

export function hall(k) {
  const xs = [H.front, H.back], ends = [-10.3, 10.3];
  // ---- below ----
  k.chunk("hall");
  for (const x of xs) for (const z of H.z) column(k, x, Y0, H.beam, z, H.r);
  for (const e of [-1, 1]) for (const x of ARM.x) for (const z of ARM.z) column(k, x, Y0, H.beam, e * z, H.r * 0.92);
  const lines = []; for (const x of xs) for (let i = 0; i < H.z.length - 1; i++) lines.push([[x, H.z[i]], [x, H.z[i + 1]]]); for (const z of ends) lines.push([[H.back, z], [H.front, z]]);
  for (const e of [-1, 1]) { for (const z of ARM.z) { lines.push([[H.front, e * z], [ARM.x[0], e * z]], [[ARM.x[0], e * z], [ARM.x[1], e * z]]); } for (const x of ARM.x) lines.push([[x, e * ARM.z[0]], [x, e * ARM.z[1]]]); }
  let n = 0; for (const [a, b] of lines) { const d = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])], L = Math.hypot(b[0] - a[0], b[1] - a[1]), r = H.r * 0.7, w = d[0] ? 0.150 : 0.158; painted(k, [a[0] + d[0] * r, H.beam - 0.16, a[1] + d[1] * r], [b[0] - d[0] * r, H.beam - 0.16, b[1] - d[1] * r], w, 0.30, n++ % 2 ? "beamA" : "beamB", L < 2.5 ? { part: [0.27, 0, 0.73, 1] } : {}); }
  const plates = [[[H.front, -10.45], [H.front, 10.45]], [[H.back, -10.45], [H.back, 10.45]], ...ends.map(z => [[H.back + 0.16, z], [H.front - 0.16, z]]), ...[-1, 1].flatMap(e => [...ARM.z.map(z => [[H.front + 0.16, e * z], [ARM.x[1] + 0.15, e * z]]), ...ARM.x.map(x => [[x, e * (ARM.z[0] + 0.15)], [x, e * (ARM.z[1] - 0.15)]])])];
  plates.forEach(([a, b], i) => k.beam([a[0], H.beam + 0.035, a[1]], [b[0], H.beam + 0.035, b[1]], a[0] === b[0] ? 0.31 : 0.30, a[0] === b[0] ? 0.074 : 0.070, { col: C.bright, cut: 1 }));
  for (const [a, b] of lines) { const d = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])], L = Math.hypot(b[0] - a[0], b[1] - a[1]), gate = a[0] === H.front && b[0] === H.front && Math.abs(a[1] + b[1]) < 9 && L > 3; if (gate) continue; const s = Math.min(1, (L / 2 - 0.25) / 0.72); for (const [p, q] of [[a, 1], [b, -1]]) { const o = [p[0] + d[0] * q * 0.17, H.beam - 0.312, p[1] + d[1] * q * 0.17], v = [d[0] * q, 0, d[1] * q]; k.put("spandrel", o, 0, 1, 0.06, [v.map(c => c * s), up, [-v[2], 0, v[0]]]); } }
  // corbels under the gallery's edge
  const yc = H.beam + 0.07;
  const spots = [-8.3, -7.2, -6.1, -4.7, -3.3, -1.9, -0.633, 0.633, 1.9, 3.3, 4.7, 6.1, 7.2, 8.3]; spots.forEach((z, i) => { if (Math.abs(z) < 8) k.put(i % 2 ? "corbelBL" : "corbelAL", [H.front, yc, z], 0); k.put(i % 2 ? "corbelBM" : "corbelAM", [H.back, yc, z], Math.PI); });
  for (const e of [-1, 1]) { [-8.25, -7.0, -5.75, -3.4, -2.25, -1.1, 0, 1.1].forEach((x, i) => { k.put(i % 2 ? "corbelBS" : "corbelAS", [x, yc, e * 10.3], -e * Math.PI / 2); if (x > -4) k.put(i % 2 ? "corbelBS" : "corbelAS", [x, yc, e * 8.3], e * Math.PI / 2); }); k.put("corbelBS", [ARM.x[1], yc, e * 9.3], 0); for (const [x, z, a] of [[H.back, 10.3, Math.PI * 0.75], [H.front, 10.3, Math.PI / 2], [ARM.x[1], 10.3, Math.PI / 4], [ARM.x[1], 8.3, -Math.PI / 4]]) k.put(x === H.back ? "corbelAM" : "corbelAS", [x, yc, e * z], -a * e); }
  // rails along the water, below: open behind the gate, where the walk goes out
  k.chunk("rails"); const yr = Y0 + 0.002, g = H.r + 0.02, run = (a, b) => railing(k, a, b, yr, { ends: [false, false] }); for (const e of [-1, 1]) { run([H.back, e * (10.3 - g)], [H.back, e * (8.3 + g)]); run([H.back, e * (8.3 - g)], [H.back, e * (6.1 + g)]); run([H.back, e * (6.1 - g)], [H.back, e * (1.9 + g)]); railing(k, [H.back, e * (1.9 - g)], [H.back, e * 0.86], yr, { ends: [false, true], gap: 1 }); run([H.back + g, e * 10.3], [H.front - g, e * 10.3]); run([H.front + g, e * 10.3], [ARM.x[0] - g, e * 10.3]); run([ARM.x[0] + g, e * 10.3], [ARM.x[1] - g, e * 10.3]); }
  // ---- the gate's wall and the screens ----
  k.chunk("screens"); gateWall(k);
  const wide = 6.1 - 1.9 - H.r * 2, y1 = H.beam - 0.32, lw = wide / 4; for (const e of [-1, 1]) { const z0 = e < 0 ? -6.1 + H.r : 1.9 + H.r; for (let i = 0; i < 4; i++) k.put("leaf", [H.front, Y0 + 0.055, z0 + lw * i], 0, 1, 0.06, [[0, 0, 1], up, [-1, 0, 0]]); k.beam([H.front, Y0 + 0.022, z0], [H.front, Y0 + 0.022, z0 + wide], 0.16, 0.064, { col: C.deep, ends: 0 }); k.beam([H.front, y1 - 0.030, z0], [H.front, y1 - 0.030, z0 + wide], 0.12, 0.066, { col: C.green, ends: 0 }); }
  // ---- the gallery ----
  k.chunk("gallery"); gallery(k);
  // ---- above ----
  k.chunk("upper");
  for (const x of xs) for (const z of H.z) if (Math.abs(z) !== 8.3) column(k, x, Y1 + 0.004, H.head, z, H.r * 0.94);
  const Z = H.z.filter(z => Math.abs(z) !== 8.3), L2 = []; for (const x of xs) for (let i = 0; i < Z.length - 1; i++) L2.push([[x, Z[i]], [x, Z[i + 1]]]); for (const z of ends) L2.push([[H.back, z], [H.front, z]]);
  L2.forEach(([a, b], i) => { const d = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])], r = H.r * 0.7; painted(k, [a[0] + d[0] * r, H.head - 0.15, a[1] + d[1] * r], [b[0] - d[0] * r, H.head - 0.15, b[1] - d[1] * r], d[0] ? 0.17 : 0.178, 0.30, i % 2 ? "beamB" : "beamA"); painted(k, [a[0] + d[0] * r, H.head - 0.50, a[1] + d[1] * r], [b[0] - d[0] * r, H.head - 0.50, b[1] - d[1] * r], d[0] ? 0.11 : 0.116, 0.17, "brocade", { col: C.red }); k.beam([a[0] + d[0] * r, H.head - 0.357, a[1] + d[1] * r], [b[0] - d[0] * r, H.head - 0.357, b[1] - d[1] * r], 0.05, 0.12, { col: C.red, ends: 0 });
    for (const [p, q] of [[a, 1], [b, -1]]) { const o = [p[0] + d[0] * q * 0.16, H.head - 0.588, p[1] + d[1] * q * 0.16], v = [d[0] * q, 0, d[1] * q]; k.put("spandrel", o, 0, 1, 0.06, [v, up, [-v[2], 0, v[0]]]); } });
  k.beam([H.front, H.head + 0.04, -10.5], [H.front, H.head + 0.04, 10.5], 0.34, 0.080, { col: C.bright, cut: 1 }); k.beam([H.back, H.head + 0.04, -10.5], [H.back, H.head + 0.04, 10.5], 0.34, 0.080, { col: C.bright, cut: 1 }); for (const z of ends) k.beam([H.back + 0.17, H.head + 0.038, z], [H.front - 0.17, H.head + 0.038, z], 0.33, 0.076, { col: C.bright, cut: 1 });
  k.chunk("brackets"); const yb = H.head + 0.08, F = [-8.9, -7.5, -6.1, -4.7, -3.3, -1.9, -0.633, 0.633, 1.9, 3.3, 4.7, 6.1, 7.5, 8.9]; sets(k, "set", F.map(z => [H.front, z]), yb, 0); sets(k, "set", F.map(z => [H.back, z]), yb, Math.PI); for (const e of [-1, 1]) sets(k, "set", [-8.25, -7, -5.75].map(x => [x, e * 10.3]), yb, e * Math.PI / 2);
  for (const [x, z, X, Zz] of [[H.front, 10.3, 1, 1], [H.front, -10.3, 1, -1], [H.back, 10.3, -1, 1], [H.back, -10.3, -1, -1]]) k.put("corner", [x, yb, z], 0, 1, 0.05, [[X, 0, 0], up, [0, 0, Zz]]);
  // boards behind the sets, the eave purlins they carry, and what fills up to the rafters where the corners lift
  for (const [x, e] of [[H.front, 1], [H.back, -1]]) { const m = 20.2 / 40; if (k.detail === 0) { k.beam([x - e * 0.075, yb + 0.35, -10.1], [x - e * 0.075, yb + 0.35, 10.1], 0.022, 0.70, { col: C.green }); continue; } for (let i = 0; i < 40; i++) { const z0 = -10.1 + i * m; painted(k, [x - e * 0.075, yb + 0.35, z0], [x - e * 0.075, yb + 0.35, z0 + m], 0.022, 0.70, "cloud", { col: C.green }); } }
  for (const e of [-1, 1]) for (let i = 0; i < 10; i++) painted(k, [H.back + 0.1 + i * 0.48, yb + 0.35, e * 10.225], [H.back + 0.1 + (i + 1) * 0.48, yb + 0.35, e * 10.225], 0.022, 0.70, "cloud", { col: C.green });
  const P = 0.53, py = yb + 0.80, rod = (a, b) => k.tube([a, ...[1, 2, 3, 4, 5, 6, 7].map(i => add(a, [b[0] - a[0], b[1] - a[1], b[2] - a[2]], i / 8)), b], 0.085, 0.085, 10, { col: C.green, wide: up }); for (const [x, e] of [[H.front, 1], [H.back, -1]]) rod([x + e * P, py, -11.15], [x + e * P, py, 11.15]); for (const e of [-1, 1]) rod([H.back - 0.85, py - 0.004, e * (10.3 + P)], [H.front + 0.85, py - 0.004, e * (10.3 + P)]);
  for (const [x, e] of [[H.front + P, 1], [H.back - P, -1]]) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z0 = s * mix(7.6, 11.1, i / 6), z1 = s * mix(7.6, 11.1, (i + 1) / 6), t = z => Math.max(py + 0.02, on(x - ROOF.x, z, -0.25, ROOF, false)[1]); for (const o of [1, -1]) { const q = [[x + o * e * 0.03, py, z0], [x + o * e * 0.03, py, z1], [x + o * e * 0.03, t(z1), z1], [x + o * e * 0.03, t(z0), z0]]; k.quad(...(o * e * s < 0 ? q : [q[1], q[0], q[3], q[2]]), { col: C.red, vary: 0, cut: 9 }); } }
  // ceilings, painted
  k.chunk("ceilings"); coffers(k, H.back + 0.09, H.front - 0.09, -10.2, 10.2, H.beam + 0.30, 0.68);
  // ---- lights ----
  k.chunk("candles");
  for (const z of [-6.1, -1.9, 1.9, 6.1]) { sconce(k, H.front, Y0 + 1.55, z, 0); sconce(k, H.front, Y0 + 1.55, z, Math.PI); sconce(k, H.front, Y1 + 1.35, z, 0, H.r * 0.94); }
  for (const z of [-7.35, -4.0, 0, 4.0, 7.35]) { const x = DECK.front - 0.10, y = Y1 + 0.03 + 0.98; k.put("candelabrum", [x, y, z]); light([x, y + 0.52, z], 4.0, 0.42); }
  for (const e of [-1, 1]) { sconce(k, ARM.x[1], Y0 + 1.55, e * 8.3, -e * Math.PI / 2, H.r * 0.92); sconce(k, ARM.x[0], Y0 + 1.55, e * 8.3, -e * Math.PI / 2, H.r * 0.92); sconce(k, H.back, Y1 + 1.35, e * 6.1, 0, H.r * 0.94); }
  for (const [x, z] of [[-7, 4], [-7, -4], [-7, 0], [-7, 8.6]]) { k.put("hanging", [x, H.beam + 0.26, z]); light([x, H.beam - 0.13, z], 6.5, 1.0); } for (const z of [-4, 0, 4, -8.2, 8.2]) { k.put("hanging", [-7, H.head - 0.05, z]); k.beam([-7, H.head - 0.06, z], [-7, 7.52 + (Math.abs(z) > 7 || z === 0 || true ? 1.4 : 0), z], 0.012, 0.012, { col: C.dark, ends: 0 }); light([-7, H.head - 0.43, z], 6, 0.9); }
}

function coffers(k, x0, x1, z0, z1, y, s) {
  if (k.detail === 0) return k.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], { col: C.green });
  const nx = Math.round((x1 - x0) / s), nz = Math.round((z1 - z0) / s), w = (x1 - x0) / nx, d = (z1 - z0) / nz, u = uv("coffer"), o = { kind: "sheet", col: C.white, vary: 0.06, uv: u, cut: 9 };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const X = x0 + i * w, Z = z0 + j * d; k.quad([X, y, Z], [X + w, y, Z], [X + w, y, Z + d], [X, y, Z + d], o); }
  for (let i = 0; i <= nx; i++) k.beam([x0 + i * w, y - 0.02, z0], [x0 + i * w, y - 0.02, z1], 0.060, 0.075, { col: C.green, cut: 1.4, ends: 0 }); for (let j = 0; j <= nz; j++) k.beam([x0, y - 0.018, z0 + j * d], [x1, y - 0.018, z0 + j * d], 0.056, 0.068, { col: C.green, cut: 1.4, ends: 0 });
}

function gateWall(k) {
  const half = 1.9 - H.r * 0.9, y0 = Y0, y1 = H.beam - 0.31, t = 0.055, N = 40, [u0, v0, u1, v1] = uv("gate"), { r: R, y: cy } = GATE;
  // from the ring's edge out to the rectangle, a fan of thin faces; the sheet holds half the picture, mirrored about the middle
  const a0 = -Math.asin((cy - y0) / R), A = i => mix(a0, Math.PI - a0, i / (2 * N)), rim = a => [Math.cos(a) * R, cy + Math.sin(a) * R], edge = a => { const c = Math.cos(a), s = Math.sin(a), q = Math.min(c ? half / Math.abs(c) : 99, s > 0 ? (y1 - cy) / s : s < 0 ? (cy - y0) / -s : 99); return [c * q, cy + s * q]; };
  const cuts = [...Array.from({ length: 2 * N + 1 }, (_, i) => A(i)), Math.atan2(y1 - cy, half), Math.PI - Math.atan2(y1 - cy, half), Math.atan2(y0 - cy, half) , Math.PI - Math.atan2(y0 - cy, half)].filter(a => a >= a0 - 1e-6 && a <= Math.PI - a0 + 1e-6).sort((a, b) => a - b);
  const U = p => [mix(u0, u1, Math.abs(p[0]) / 1.715), mix(v0, v1, (p[1] - y0) / 2.46)];
  for (const f of [1, -1]) for (let i = 0; i < cuts.length - 1; i++) { if (cuts[i + 1] - cuts[i] < 1e-6) continue; const P = [rim(cuts[i]), rim(cuts[i + 1]), edge(cuts[i + 1]), edge(cuts[i])], b = k.n; for (const p of P) k.vert([H.front + f * t, p[1], p[0]], [f, 0, 0], ...U(p), C.white, 1, 255, 0, 40); f < 0 ? (k.tri(b, b + 2, b + 1), k.tri(b, b + 3, b + 2)) : (k.tri(b, b + 1, b + 2), k.tri(b, b + 2, b + 3)); }
  // the ring: a gilt moulding either side and a red band through the wall's thickness
  const ring = (r, x) => Array.from({ length: 2 * N + 1 }, (_, i) => { const a = A(i); return [H.front + x, cy + Math.sin(a) * r, Math.cos(a) * r]; });
  for (const f of [1, -1]) { k.tube(ring(R + 0.035, f * 0.075), 0.050, 0.030, 8, { col: C.gold, kind: "gilt", wide: [0, 0.001, 0.001], open: true }); k.tube(ring(R + 0.105, f * 0.062), 0.018, 0.018, 6, { col: C.bright, open: true, wide: [1, 0, 0] }); }
  k.sheet((s, q) => { const a = mix(a0, Math.PI - a0, s), w = mix(-0.085, 0.085, q); return [H.front + w, cy + Math.sin(a) * (R - 0.012), Math.cos(a) * (R - 0.012)]; }, 2 * N, 1, { col: C.bright, kind: "wood", vary: 0, both: true });
  k.beam([H.front, y1 - 0.028, -half], [H.front, y1 - 0.028, half], 0.15, 0.064, { col: C.green, ends: 0 }); for (const e of [-1, 1]) k.beam([H.front, y0 + 0.030, e * 0.70], [H.front, y0 + 0.030, e * half], 0.17, 0.066, { col: C.deep, ends: 3 });
  for (const e of [-1, 1]) { k.box([H.front, y0 + 0.055, e * 0.735], 0.235, 0.114, 0.17, { col: C.gold, kind: "gilt", ch: 0.022, keep: true }); k.box([H.front, y0 + 0.125, e * 0.745], 0.20, 0.034, 0.13, { col: C.teal, ch: 0.012 }); }      // the feet the ring stands on
}

function gallery(k) {
  const D = DECK, y = Y1, P = { kind: "planks", col: C.board, vary: 0, cut: 0.5 }, flat = (x0, x1, z0, z1) => k.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], { ...P, uv: [x0, z1, x1, z0] });
  flat(D.back, D.front, -D.z, D.z); for (const e of [-1, 1]) flat(D.front, D.armEnd, e < 0 ? -D.z : D.armIn, e < 0 ? -D.armIn : D.z);
  // its edge: a red board with gilt medallions, following round
  const E = [[D.back, -D.z], [D.back, D.z], [D.armEnd, D.z], [D.armEnd, D.armIn], [D.front, D.armIn], [D.front, -D.armIn], [D.armEnd, -D.armIn], [D.armEnd, -D.z], [D.back, -D.z]];
  for (let i = 0; i < E.length - 1; i++) { const [a, b] = [E[i], E[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = Math.max(1, Math.round(L / 2.6)); const o3 = d[0] ? 0 : 0.003; for (let j = 0; j < n; j++) { const p = [a[0] + d[0] * L * j / n, y - 0.125 - o3, a[1] + d[1] * L * j / n], q = [a[0] + d[0] * L * (j + 1) / n, y - 0.125 - o3, a[1] + d[1] * L * (j + 1) / n]; painted(k, p, q, d[0] ? 0.070 : 0.074, 0.24, "fascia", { col: C.red, part: [0, 0, Math.min(1, Math.round(L / n / 0.33) / 8), 1], ends: 0 }); } const O = i === 0 || i === E.length - 2; k.beam([a[0], y + 0.012 - o3, a[1]], [b[0], y + 0.012 - o3, b[1]], d[0] ? 0.110 : 0.114, 0.044, { col: C.bright, cut: 1 }); k.beam([a[0], y - 0.262 - o3, a[1]], [b[0], y - 0.262 - o3, b[1]], d[0] ? 0.090 : 0.094, 0.040, { col: C.green, cut: 1 }); }
  // joists and boards under the parts that stand out
  const under = (x0, x1, z0, z1) => k.quad([x0, y - 0.05, z0], [x1, y - 0.05, z0], [x1, y - 0.05, z1], [x0, y - 0.05, z1], { col: C.deep, vary: 0, cut: 0.8 }); under(D.back, D.front, -D.z, D.z); for (const e of [-1, 1]) { const a = e < 0 ? -D.z : D.armIn, b = e < 0 ? -D.armIn : D.z; under(D.front, D.armEnd, a, b); for (let x = H.front + 0.5; x < D.armEnd - 0.1; x += 0.52) k.beam([x, y - 0.12, a + 0.05], [x, y - 0.12, b - 0.05], 0.085, 0.130, { col: C.red, ends: 0 }); }
  for (let z = -7.7; z < 7.8; z += 0.5133) k.beam([H.front + 0.1, y - 0.12, z], [D.front - 0.04, y - 0.12, z], 0.08, 0.13, { col: C.red, ends: 0 });
  // railings, open where the stairs come up
  const i = 0.10, R = (a, b, o) => railing(k, a, b, y + 0.03, o), z = D.z - i; R([D.back + i, -z], [D.back + i, z]); for (const e of [-1, 1]) { R([D.back + i, e * z], [D.armEnd - i, e * z], { ends: [false, true] }); R([D.front - i, e * (D.armIn + i)], [D.armEnd - i, e * (D.armIn + i)], { ends: [true, true] }); } R([D.front - i, -D.armIn - i], [D.front - i, D.armIn + i], { ends: [false, false] });
  for (const e of [-1, 1]) stair(k, e);
}

function stair(k, e) {
  const S = STAIR, n = S.n, dy = (Y1 - Y0) / n, dx = (S.x1 - S.x0) / (n - 1), z0 = e * S.z0, z1 = e * S.z1, slope = dy / dx, at = x => Y1 - (x - S.x0) * slope;              // the line of the nosings
  for (let i = 1; i < n; i++) { const y = Y1 - dy * i, x = S.x0 + dx * (i - 0.5); k.beam([x + 0.012, y - 0.037, Math.min(z0, z1) + 0.05], [x + 0.012, y - 0.037, Math.max(z0, z1) - 0.05], dx + 0.045, 0.052, { col: C.board, ch: 0.010, vary: 0.25, cut: 0.6 }); }
  const len = S.x1 + 0.10 - S.x0, foot = at(S.x1 + 0.10) - 0.10; for (const z of [z0, z1]) { k.beam([S.x0 - 0.02, at(S.x0 - 0.02) - 0.20, z], [S.x1 + 0.02, at(S.x1 + 0.02) - 0.20, z], 0.095, 0.36, { col: C.red, ch: 0.012, cut: 0.7 });
    const rail = (h, w, t, o) => k.beam([S.x0 - 0.05, at(S.x0) + h + 0.03, z], [S.x1 + 0.02, at(S.x1) + h, z], w, t, { col: C.red, ends: 0, ...o }); rail(0.92, 0.085, 0.080, { ch: 0.02 }); rail(0.60, 0.050, 0.050);
    for (let i = 1; i < 14; i++) { const x = mix(S.x0, S.x1, i / 14); if (i % 7 === 0) k.beam([x, at(x) - 0.06, z], [x, at(x) + 0.98, z], 0.105, 0.105, { col: C.red, ch: 0.014 }); else k.beam([x, at(x) - 0.05, z], [x, at(x) + 0.90, z], 0.042, 0.042, { col: C.red, ends: 0 }); }
    k.put("post", [S.x1 + 0.10, Y0 + 0.002, z], 0, 1, 0.06, [[1.25, 0, 0], [0, 1.04, 0], [0, 0, 1.25]]);
  }
}
