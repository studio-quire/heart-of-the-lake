// The round terrace, the red board floor with the stage's gold ring, the columns with the great lanterns, and what's set
// about the floor: benches, the writing table, the embroidery frame, the drum and the gong, the plaque.
import { TERRACE as T, FLOOR as F, COLUMNS, LANTERN_R, LANTERN_Y, BENCHES, BENCH, TABLE, FRAME, HALL, DRUM, GONG, STONE, SLATE } from "./plan.js";
import { C, painted, candle } from "./joinery.js";
import { uv } from "./sheet.js";
import { mix, add } from "./kit.js";
import { light, fires } from "./hall.js";

// The dish the terrace is the top of: under water, and seen only if it's ever raised.
export function dish(k) { k.chunk("dish"); if (k.detail === 0) return; const r = T.steps[1][0] + 0.10; k.turned_([0, 0, 0], [[0, -5.2], [3, -5.15], [7.5, -4.6], [11.5, -3.6], [14.6, -2.2], [r - 0.9, -0.9], [r - 0.15, -0.35], [r, 0.0], [r - 0.02, 0.16]], 96, { col: [.20, .085, .055], kind: "clay", vary: 0 }); if (k.detail === 2) for (const [q, y, w, h] of [[r - 0.42, -0.62, 0.42, 0.24], [15.05, -1.9, 0.5, 0.30]]) for (let i = 0; i < 72; i++) { const a = i / 72 * 6.2832; k.tube(Array.from({ length: 13 }, (_, j) => { const t = j / 12 * 6.2832, b = a + Math.cos(t) * w / q, s = Math.sin(t) * h; return [Math.cos(b) * (q + s * 0.55 + 0.05), y + s, Math.sin(b) * (q + s * 0.55 + 0.05)]; }), 0.03, 0.03, 5, { col: C.old, kind: "gilt", wide: [0, 1, 0], open: true }); } }
export function terrace(k) {
  k.chunk("terrace"); const clay = { col: C.clay, kind: "clay", vary: 0, u0: 0 }, [[r1, y1], [r2, y2]] = T.steps, n = [2, 9, 12][k.detail], inside = Array.from({ length: n + 1 }, (_, i) => [mix(T.r - 0.06, 8.6, i / n), T.y]);
  k.turned_([0, 0, 0], [[r2 - 0.01, -0.02], [r2, y2 - 0.05], [r2 - 0.04, y2], [r1 + 0.02, y2], [r1 + 0.02, y2 + 0.03], [r1, y1 - 0.05], [r1 - 0.04, y1], [T.r + 0.02, y1], [T.r + 0.02, y1 + 0.03], [T.r, T.y - 0.06], ...inside], 160, clay);
  k.chunk("skirt"); k.turned_([0, 0, 0], [[r2 + 0.02, T.foot], [r2 - 0.01, 0.02]], 96, clay);                       // down into the water; taken off when it's lifted
  // the board floor: one fine sheet, so that shadows and lamplight worked out beforehand have somewhere to lie; the boards are drawn
  k.chunk("floor"); const m = 0.17, y = F.y; k.quad([F.x0 + m, y, F.z - m], [F.x1 - m, y, F.z - m], [F.x1 - m, y, -F.z + m], [F.x0 + m, y, -F.z + m], { kind: "planks", col: C.board, vary: 0, cut: 0.30, uv: [F.x0 + m, F.z - m, F.x1 - m, -F.z + m] });
  const W = 0.20, h = 0.21, e = { col: C.bright, ch: 0.020, cut: 0.7 }, yy = y + 0.018 - h / 2; for (const s of [-1, 1]) { k.beam([F.x0, yy, s * (F.z - W / 2)], [F.x1, yy, s * (F.z - W / 2)], W, h, e); } for (const x of [F.x0 + W / 2, F.x1 - W / 2]) k.beam([x, yy - 0.003, -F.z + W], [x, yy - 0.003, F.z - W], W, h, { ...e, ends: 0 });
}

export function columns(k) {
  k.chunk("columns"); const s = LANTERN_R, y0 = T.y; k.lanterns = [];
  const base = C.clayDark, neck = C.orange, line = [[0.66, -0.04], [0.68, 0.06], [0.66, 0.14], [0.56, 0.22], [0.53, 0.40], [0.47, 0.52], [0.40, 0.60], [0.385, 1.3], [0.365, 2.0], [0.35, 2.7], [0.335, 3.28], [0.35, 3.44], [0.42, 3.62], [0.53, 3.76], [0.56, 3.80], [0.56, 3.92], [0.51, 3.96], [0.30, 4.02], [0.26, 4.10], [0.34, 4.18]], cols = line.map(([, y]) => y < 0.3 ? base : y < 0.65 ? [.42, .175, .085] : y < 3.3 ? C.clay : y < 3.7 ? [.46, .16, .075] : y < 3.94 ? neck : [.74, .36, .085]);
  for (const [x, z] of COLUMNS) {
    k.turned_([x, y0, z], line, 28, { col: C.clay, cols, kind: "clay", vary: 0 });
    // the lantern: a squashed globe of silk on sixteen ribs, gilt caps, a flame-shaped finial
    const n = 14, globe = Array.from({ length: n + 1 }, (_, i) => { const a = mix(-1.22, 1.22, i / n); return [Math.cos(a) ** 0.92 * s, Math.sin(a) * s * 0.88]; }); k.turned_([x, LANTERN_Y, z], globe, 32, { col: [1, .30, .07], kind: "silk", vary: 0, around: true, crease: -1, seed: 9 });
    const r = globe[0][0], q = -globe[0][1], gilt = { col: C.gold, kind: "gilt", vary: 0.04 }; k.turned_([x, LANTERN_Y - q - 0.10, z], [[r * 0.80, 0], [r * 1.10, 0.05], [r * 1.12, 0.11], [r * 0.9, 0.13]], 20, gilt); k.turned_([x, LANTERN_Y + q - 0.02, z], [[r * 1.02, -0.02], [r * 1.12, 0.03], [r * 1.04, 0.08], [r * 0.62, 0.12], [r * 0.30, 0.15], [0.055, 0.19], [0.085, 0.26], [0.075, 0.33], [0.030, 0.42], [0.004, 0.52]], 16, gilt);
    fires.push({ at: [x, LANTERN_Y, z], reach: 11, c: 2.6, y0: -9, y1: 99, size: s, own: true }); k.lanterns.push([x, LANTERN_Y, z]);
  }
}

function bench(k) {
  const { l, d, h } = BENCH, g = { ends: 3 }; k.beam([-l / 2, h - 0.035, 0], [l / 2, h - 0.035, 0], d, 0.070, { col: C.teal, ch: 0.014, cut: 0.7, vary: 0.05, ...g }); painted(k, [-l / 2 + 0.06, h - 0.115, 0], [l / 2 - 0.06, h - 0.115, 0], d - 0.10, 0.088, "edge", { col: C.red, ends: 3 });
  for (const s of [-1, 1]) { const x = s * (l / 2 - 0.34); for (const [y0, y1, w, D, col] of [[0, 0.09, 0.36, 0.44, C.teal], [0.09, 0.24, 0.27, 0.34, C.green], [0.24, h - 0.16, 0.34, 0.41, C.teal]]) k.beam([x, y0, 0], [x, y1, 0], D, w, { col, ch: 0.016, up: [1, 0, 0], ...g }); k.beam([x, 0.145, 0], [x, 0.185, 0], 0.352, 0.282, { col: C.gold, kind: "gilt", up: [1, 0, 0] }); }
  k.beam([-l / 2 + 0.6, 0.15, 0], [l / 2 - 0.6, 0.15, 0], 0.07, 0.10, { col: C.red, ends: 0 });
  const b = -d / 2 + 0.035; painted(k, [-l / 2 + 0.05, h + 0.165, b], [l / 2 - 0.05, h + 0.165, b], 0.034, 0.21, "rail", { col: C.red, part: [0, 0, 1, 1] }); k.beam([-l / 2, h + 0.292, b], [l / 2, h + 0.292, b], 0.060, 0.045, { col: C.red, ch: 0.012 }); for (const x of [-l / 2 + 0.03, 0, l / 2 - 0.03]) k.beam([x, h, b], [x, h + 0.33, b], 0.055, 0.052, { col: C.red, ch: 0.008 });
}
function stool(k) { k.turned_([0, 0, 0], [[0.145, 0], [0.165, 0.03], [0.200, 0.14], [0.212, 0.22], [0.200, 0.30], [0.165, 0.41], [0.150, 0.44], [0, 0.445]], 16, { col: C.jarRed, kind: "glaze" }); for (const y of [0.05, 0.375]) k.turned_([0, y, 0], [[0.172, 0], [0.184, 0.012], [0.172, 0.024]], 16, { col: C.gold, kind: "gilt" }); }

// 書案: a long table whose ends turn up, with what's needed to write. Long way along x, writer on the +z side.
function desk(k) {
  const { l, w, h } = TABLE, o = { col: C.deep, ch: 0.010, cut: 0.6 }; k.beam([-l / 2, h - 0.026, 0], [l / 2, h - 0.026, 0], w, 0.052, { ...o, col: [.30, .055, .026] }); for (const s of [-1, 1]) { k.tube([[s * (l / 2 - 0.02), h - 0.024, 0], [s * (l / 2 + 0.05), h + 0.004, 0], [s * (l / 2 + 0.085), h + 0.045, 0]], w / 2, [0.028, 0.024, 0.014], 8, { col: [.30, .055, .026] }); for (const z of [-1, 1]) { const X = s * (l / 2 - 0.20), Z = z * (w / 2 - 0.07); k.beam([X, 0, Z], [X, h - 0.052, Z], 0.058, 0.058, o); } k.beam([s * (l / 2 - 0.20), 0.13, -w / 2 + 0.07], [s * (l / 2 - 0.20), 0.13, w / 2 - 0.07], 0.04, 0.045, o); }
  painted(k, [-l / 2 + 0.24, h - 0.098, w / 2 - 0.07], [l / 2 - 0.24, h - 0.098, w / 2 - 0.07], 0.026, 0.086, "edge", { col: C.deep }); painted(k, [-l / 2 + 0.24, h - 0.098, -w / 2 + 0.07], [l / 2 - 0.24, h - 0.098, -w / 2 + 0.07], 0.026, 0.086, "edge", { col: C.deep });
  // brushes hung on their stand, an ink stone and stick, a water pot, a weight; and a lamp to write by. The papers are the guests'.
  const y = h, B = [0.66, y, -0.20]; for (const s of [-1, 1]) k.beam([B[0] + s * 0.13, y, B[2]], [B[0] + s * 0.13, y + 0.27, B[2]], 0.014, 0.014, { col: C.deep }); k.beam([B[0] - 0.17, y + 0.272, B[2]], [B[0] + 0.17, y + 0.272, B[2]], 0.018, 0.018, { col: C.gold, kind: "gilt" }); k.beam([B[0] - 0.15, y + 0.008, B[2]], [B[0] + 0.15, y + 0.008, B[2]], 0.07, 0.016, { col: C.deep });
  for (let i = 0; i < 4; i++) { const x = B[0] - 0.09 + i * 0.06; k.beam([x, y + 0.085 + i * 0.008, B[2]], [x, y + 0.262, B[2]], 0.009, 0.009, { col: [C.pale_wood, C.dark, C.red, C.pale_wood][i], ends: 3 }); k.turned_([x, y + 0.035 + i * 0.008, B[2]], [[0.001, 0], [0.008, 0.024], [0.0075, 0.05]], 6, { col: i % 2 ? C.dark : C.cream }); }
  k.beam([0.52, y + 0.012, 0.13], [0.68, y + 0.012, 0.13], 0.11, 0.024, { col: C.dark, kind: "glaze", ch: 0.006 }); k.beam([0.60, y + 0.030, 0.13], [0.69, y + 0.034, 0.10], 0.018, 0.012, { col: C.dark }); k.turned_([0.79, y, 0.10], [[0.030, 0], [0.045, 0.02], [0.040, 0.045], [0.022, 0.055], [0.026, 0.065]], 10, { col: [.16, .34, .42], kind: "glaze" });
  k.turned_([-0.78, y, -0.16], [[0.055, 0], [0.060, 0.012], [0.018, 0.03], [0.013, 0.16], [0.045, 0.18], [0.048, 0.195], [0, 0.19]], 10, { col: C.gold, kind: "gilt" }); candle(k, -0.78, y + 0.19, -0.16, 0.10, 0.017);
}
// 繡架: a long low frame with the cloth laced between its two rollers. The cloth itself is the guests' squares. Long way along z.
function sewingFrame(k) {
  const { w, d, h } = FRAME, o = { col: C.deep, ch: 0.012, cut: 0.7 }; for (const s of [-1, 1]) { k.tube([[s * (w / 2 - 0.07), h, -d / 2], [s * (w / 2 - 0.07), h, d / 2]], 0.045, 0.045, 10, { col: [.33, .07, .03], wide: [1, 0, 0] }); for (const e of [-1, 1]) { k.beam([s * (w / 2 - 0.07), 0, e * (d / 2 - 0.12)], [s * (w / 2 - 0.07), h - 0.04, e * (d / 2 - 0.12)], 0.075, 0.075, o); k.turned_([s * (w / 2 - 0.07), h + 0.0, e * (d / 2 + 0.0)], [[0.0, -0.055], [0.055, -0.03], [0.055, 0.03], [0, 0.055]], 8, { col: C.gold, kind: "gilt" }); } }
  for (const e of [-1, 1]) { k.beam([-w / 2 + 0.07, h - 0.02, e * (d / 2 - 0.12)], [w / 2 - 0.07, h - 0.02, e * (d / 2 - 0.12)], 0.05, 0.07, o); k.beam([-w / 2 + 0.07, 0.16, e * (d / 2 - 0.12)], [w / 2 - 0.07, 0.16, e * (d / 2 - 0.12)], 0.045, 0.06, o); for (let i = 0; i < 20; i++) { const x = mix(-w / 2 + 0.24, w / 2 - 0.24, i / 19); k.beam([x, h - 0.002, e * (d / 2 - 0.165)], [x + (i % 2 ? 0.05 : -0.05), h + 0.018, e * (d / 2 - 0.11)], 0.006, 0.006, { col: C.cream, ends: 0 }); } }
  k.beam([-w / 2 + 0.07, 0.16, 0], [w / 2 - 0.07, 0.16, 0], 0.05, 0.05, o);
}
function drum(k) { const y = 0.98; for (const s of [-1, 1]) { k.beam([0, 0, s * 0.42], [0, 1.42, s * 0.42], 0.07, 0.07, { col: C.red, ch: 0.012 }); k.beam([-0.30, 0.035, s * 0.42], [0.30, 0.035, s * 0.42], 0.09, 0.07, { col: C.red, ch: 0.012 }); k.tube([[0, 1.40, s * 0.42], [0, 1.52, s * 0.47], [0, 1.60, s * 0.43], [0, 1.56, s * 0.38]], [.03, .035, .03, .012], [.03, .035, .03, .012], 6, { col: C.gold, kind: "gilt", wide: [1, 0, 0] }); } k.beam([0, 1.36, -0.40], [0, 1.36, 0.40], 0.05, 0.08, { col: C.red, ends: 0 }); k.beam([0, 0.22, -0.40], [0, 0.22, 0.40], 0.05, 0.07, { col: C.red, ends: 0 });
  const R = 0.34, line = [[0, -0.21], [R * 0.94, -0.21], [R * 1.02, -0.17], [R * 1.13, 0], [R * 1.02, 0.17], [R * 0.94, 0.21], [0, 0.21]]; k.at([0, y, 0], [0, 1, 0], [1, 0, 0], [0, 0, -1]); k.turned_([0, 0, 0], line, 20, { col: C.red, cols: [C.cream, C.cream, C.bright, C.red, C.bright, C.cream, C.cream] }); for (const e of [-1, 1]) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832; k.box([Math.cos(a) * R * 1.03, e * 0.168, Math.sin(a) * R * 1.03], 0.026, 0.026, 0.026, { col: C.gold, kind: "gilt" }); } k.at0(); }
function gong(k) { for (const s of [-1, 1]) { k.beam([0, 0, s * 0.52], [0, 1.72, s * 0.52], 0.07, 0.07, { col: C.red, ch: 0.012 }); k.beam([-0.30, 0.035, s * 0.52], [0.30, 0.035, s * 0.52], 0.09, 0.07, { col: C.red, ch: 0.012 }); k.tube([[0, 1.70, s * 0.50], [0, 1.78, s * 0.66], [0, 1.92, s * 0.70], [0, 1.94, s * 0.61]], [.035, .04, .03, .01], [.035, .04, .03, .01], 6, { col: C.gold, kind: "gilt", wide: [1, 0, 0] }); } k.beam([0, 1.69, -0.54], [0, 1.69, 0.54], 0.06, 0.09, { col: C.red, ends: 0 }); k.beam([0, 0.20, -0.5], [0, 0.20, 0.5], 0.05, 0.07, { col: C.red, ends: 0 });
  k.at([0, 1.06, 0], [0, 1, 0], [1, 0, 0], [0, 0, -1]); k.turned_([0, 0, 0], [[0, -0.02], [0.36, -0.02], [0.385, 0], [0.385, 0.045], [0.33, 0.055], [0.12, 0.055], [0.10, 0.085], [0, 0.095]], 28, { col: [.62, .34, .09], kind: "gilt" }); k.at0(); for (const s of [-1, 1]) k.beam([0.02, 1.40, s * 0.17], [0, 1.66, s * 0.15], 0.012, 0.012, { col: C.bright }); }

export const homes = {};                                                         // where the guests' own things go
export function furnish(k) {
  k.chunk("things"); k.part("bench", bench); k.part("stool", stool); k.part("desk", desk); const y = F.y;
  for (const [x, z, a] of BENCHES) k.put("bench", [x, y, z], a);
  k.put("desk", [TABLE.x, y, TABLE.z], Math.PI / 2); k.put("stool", [TABLE.x + 0.75, y, TABLE.z], 0.3); light([TABLE.x - 0.16, y + TABLE.h + 0.34, TABLE.z + 0.78], 3, 0.35); homes.table = { x: TABLE.x, z: TABLE.z, top: y + TABLE.h };
  k.part("sewing", sewingFrame); k.put("sewing", [FRAME.x, y, FRAME.z]); homes.cloth = { x: FRAME.x, z: FRAME.z, y: y + FRAME.h + 0.012, w: FRAME.w - 0.20, d: FRAME.d - 0.36 };
  k.part("drum", drum); k.put("drum", [DRUM.x, y, DRUM.z], 0.35); k.part("gong", gong); k.put("gong", [GONG.x, y, GONG.z], -0.35);
  // 湖心, hung under the eaves over the gate, leaning out to be read from the floor
  const w = 0.74, h = 1.24, c = [HALL.front + 0.40, 6.62, 0], t = 0.30, X = [0, 0, -1], Y = [Math.sin(t), Math.cos(t), 0], N = [Math.cos(t), -Math.sin(t), 0], u = uv("plaque"), P = (a, b, n) => [0, 1, 2].map(i => c[i] + X[i] * a + Y[i] * b + N[i] * n);
  k.beam(P(0, -h / 2, -0.04), P(0, h / 2, -0.04), w + 0.04, 0.05, { col: C.red, up: N }); k.quad(P(-w / 2, -h / 2, 0.0), P(w / 2, -h / 2, 0.0), P(w / 2, h / 2, 0.0), P(-w / 2, h / 2, 0.0), { kind: "sheet", col: C.white, uv: u, vary: 0, cut: 0.4 }); for (const s of [-1, 1]) { k.beam(P(s * w / 2, -h / 2 - 0.04, 0.01), P(s * w / 2, h / 2 + 0.04, 0.01), 0.055, 0.055, { col: C.gold, kind: "gilt", up: N, ch: 0.014 }); k.beam(P(-w / 2, s * h / 2, 0.013), P(w / 2, s * h / 2, 0.013), 0.050, 0.050, { col: C.gold, kind: "gilt", up: N, ch: 0.014 }); }
}
