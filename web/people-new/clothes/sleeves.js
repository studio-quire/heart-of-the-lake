// Sleeves: along the arm, a tube that hangs far below it (see people/sleeves.js, whose nets these are).
import { B } from "../shape.js";
import { SLEEVE, WATER } from "../nets.js";
import { clamp, lerp, smooth, through, TAU } from "../../people/maths.js";
import { add, mul, mad, unit, flat } from "../../people/vec.js";
import { KIND, NET } from "../kinds.js";

// Shares of the arm from shoulder to wrist: how wide the tube is there, and how far it hangs below the arm, m. pic: how the figure's picture lies on it: metres
// wide, whose great figure comes at which share of the arm, and where its foot is, metres under the arm; and which way of the shader's, for one more on the upper
// arm (`arms` in paint.js: 0 wide, 8 bell, 16 none). root: it's sewn in under the collar, or for gauze begins on the shoulder.
const CUTS = {
  wide: { end: 0.955, fan: 1.5, pic: [0.62, 0.73, 0.585, 0], rows: [[-0.02, 0.039, 0], [0.04, 0.045, 0], [0.16, 0.052, 0.004], [0.35, 0.057, 0.05], [0.45, 0.058, 0.18], [0.52, 0.058, 0.34], [0.62, 0.062, 0.47], [0.78, 0.057, 0.56], [0.90, 0.055, 0.60], [0.955, 0.055, 0.60]] },
  bell: { end: 0.95, fan: 0.7, pic: [0.42, 0.68, 0.22, 8], rows: [[-0.02, 0.039, 0], [0.04, 0.045, 0], [0.16, 0.052, 0], [0.35, 0.056, 0.012], [0.60, 0.056, 0.10], [0.85, 0.058, 0.20], [0.95, 0.060, 0.24]] },
  narrow: { end: 0.86, pic: [0.36, 0.27, 0.01, 16], rows: [[-0.02, 0.039, 0], [0.04, 0.045, 0], [0.16, 0.052, 0], [0.35, 0.054, 0.004], [0.48, 0.052, 0.006], [0.70, 0.050, 0.010], [0.80, 0.042, 0.004], [0.86, 0.036, 0]] },
  fallen: { from: 0.11, end: 0.92, fan: 1.3, pic: [0.58, 0.68, 0.50, 16], rows: [[0.10, 0.058, 0.004], [0.19, 0.062, 0.012], [0.32, 0.060, 0.05], [0.45, 0.060, 0.18], [0.60, 0.060, 0.36], [0.76, 0.057, 0.46], [0.92, 0.056, 0.50]] },
};

/** gauze: they're gauze, else silk. over: the short wide sleeve of an open robe goes over them. */
export function sleeves({ mesh, m }, { cut = "wide", gauze = false, over = false, begins = CUTS[cut].from ?? (gauze ? -0.02 : -0.12) } = {}) {
  const S = CUTS[cut], net = cut !== "narrow", { end } = S, k = m.k, { lean, up, fore } = m.arm, L = up + fore, FROM = net ? 0.19 : 9, elbow = up / L, N = 34, fat = lerp(1, m.f.limb, 0.8) * Math.sqrt(k);
  const shape = through(S.rows), rad = (t) => shape(t)[0] * fat, hang = (t) => shape(t)[1] * k;
  const corner = (t) => 1 - 0.36 * (1 - Math.sqrt(1 - clamp((t - end + 0.30) / 0.31) ** 2)) * smooth(0.1, 0.4, hang(end)); // cut round below the wrist, as great sleeves are: square, they hang like a sheet of paper
  const cols = net ? [FROM, 0.34, elbow - 0.06, ...[0.25, 0.5, 0.75, 1].map((x) => lerp(elbow - 0.06, end, x))] : null, across = (t) => { let i = 0; while (i < SLEEVE.cols - 2 && t > cols[i + 1]) i++; return i + (t - cols[i]) / (cols[i + 1] - cols[i]); };
  m.sleeve = { elbow, cols, reach: L, slides: Math.min(0.34, end - 0.635), wide: cols?.map(rad), hang: cols?.map((t) => Math.max(0.05, hang(t))), fan: S.fan, back: [0, 0, 2.3, 1.9, 1.4, 0.7, -0.2].map((v) => (v * (S.fan ?? 0)) / 1.5), wrist: 0.031, long: 0.86 * k };
  const [wide, mid, foot, way] = S.pic, on = (t, y) => [((t - mid) * L) / k / wide + way, (foot - y) / wide];
  for (const [s, g] of [["L", 1], ["R", -1]]) {
    const j = m.joints["arm" + s], d = [g * Math.sin(lean), -Math.cos(lean), 0], down = unit(flat([0, -1, 0], d)), fwd = [0, 0, 1]; m.sleeve[s] = { d, down };
    const bones = (t) => { const u = smooth(elbow - 0.09, elbow + 0.09, t), root = 1 - smooth(-0.07, 0.10, t); return [[B["arm" + s], (1 - u) * (1 - root) + (1 - u) * root * 0.45], [B["clav" + s], (1 - u) * root * 0.55], [B["fore" + s], u]]; };
    const grid = (kind, t0, t1, out, rows, shade, steps) => mesh.grid(rows, N + 1, (r, c) => {
      const t = lerp(t0, t1, r / (rows - 1)), a = c / N * TAU, C = Math.cos(a), si = Math.sin(a), w = rad(t) + out;
      if (t < FROM) { const inn = smooth(-0.02, -0.15, t), bag = hang(t) * Math.pow(Math.max(0, C), 0.8), pl = 0.004 * Math.cos(a * 11 + t * 9) * smooth(-0.1, 0.1, t); return { p: add(add(mad(j, d, t * L), [-g * 0.045 * inn, -0.030 * inn, 0]), add(mul(down, C * (w + pl) + bag + 0.014 * smooth(0.16, 0.02, t)), mul(fwd, si * (w + pl)))), bones: bones(t), kind, more: d, tex: [...on(t, -w * Math.min(a, TAU - a) / k - 0.02), 1, shade(t, a)] }; }
      const low = Math.max(0, C), h = hang(t), round = corner(t), bag = Math.pow(low, 0.62) * round, lastRow = SLEEVE.rows - 1, thin = lerp(1, 0.26, smooth(0, 0.6, low) * clamp(h * 9)) /* room between its two sides, or edge on it's a blade */, v = C <= 0 ? C * (w + out) / w : low * (1 + (lastRow - 1) * bag * clamp(h / 0.05));
      const drop = Math.max(0, v - 1) / (lastRow - 1) * h; return { net: s === "L" ? NET.sleeveL : NET.sleeveR, kind, p: [across(t), v, g * si * (rad(t) + out) * thin], n: unit([0, C * lerp(1, 0.35, clamp(h * 6)), g * si + 1e-3]), more: [0.052 * smooth(0.30, 0.5, t) * Math.min(1, S.rows.at(-1)[1] / 0.45), t, c / N], tex: [...on(t, v > 1 ? drop / k : (-w * Math.acos(clamp(v, -1, 1))) / k), Math.min((t1 - t) * L + 0.001, (h * round - drop) * (1 - 0.5 * (1 - round) / 0.36) + 0.012 - Math.min(0, C) * 0.08 + smooth(0.30, 0.12, h)), shade(t, a)] };
    }, { flip: g > 0, steps, sheer: gauze && kind === KIND.sleeve });
    const tube = (kind, t0, t1, w, rows, tex) => mesh.grid(rows, 15, (i, c) => { const x = i / (rows - 1), t = lerp(t0, t1, x), a = c / 14 * TAU, r = w(t); return { p: add(mad(j, d, t * L), add(mul(down, Math.cos(a) * r), mul(fwd, Math.sin(a) * r * 1.1))), bones: t > 0.9 ? [[B["fore" + s], 1]] : bones(t), kind, tex: tex(a, x, t) }; }, { flip: g > 0, steps: [[1, 1], [2, 2], [rows - 1, 7]] });
    grid(KIND.sleeve, begins, end, 0, 30, (t) => lerp(0.45, 1, smooth(begins + 0.02, begins + 0.28, t)), [[1, 1], [2, 2], [7, 5]]);
    if (net) grid(KIND.linen, end - 0.004, end + 0.022, -0.004, 3, () => 0.80, [[1, 1], [2, 2], [2, 5]]); // only the rim of the inner sleeve: a whole one shows through
    else tube(KIND.cuff, 0.80, 0.97, (t) => lerp(0.044, 0.036, smooth(0.8, 0.95, t)) * fat, 6, (a, x) => [a * 0.04, x, Math.min(x, 1 - x) * 0.09, 1]); // bound close, for work
    if (over) mesh.grid(9, 29, (r, c) => { // the open robe's own sleeve: short, wide, over the other
      const t = lerp(-0.10, 0.27, r / 8), a = (c / 28) * TAU, C = Math.cos(a), u = smooth(-0.05, 0.27, t), inn = smooth(0.02, -0.10, t), w = (rad(Math.max(t, 0)) + 0.010) * (1 - 0.45 * inn) + 0.030 * u + 0.004 * Math.cos(a * 5 + 1) * u, low = Math.max(0, C) ** 0.8 * 0.055 * u;
      return { p: add(add(mad(j, d, t * L), [-g * 0.050 * inn, -0.012 * inn, 0]), add(mul(down, C * w * lerp(1, 0.8, inn) + low), mul(fwd, Math.sin(a) * w * 1.08))), bones: bones(t - 0.02), kind: KIND.over, tex: [0.36 + (a - Math.PI) * w * 1.1, 0.165 - (t - 0.12) * L * 0.9, (0.27 - t) * L, lerp(0.7, 1, smooth(0, 0.12, t))] };
    }, { flip: g > 0, steps: [[1, 1], [2, 2], [8, 4]] });
    if (net) tube(KIND.linen, 0.575, 0.972, (t) => lerp(0.044, 0.031, smooth(0.5, 0.95, t)) * fat, 8, (a, x, t) => [a * 0.03, t * L, 0.1, 0.8]); // the shift's own sleeve, bared as the silk slides down; from under the elbow, or its end comes out at a bent one
    if (cut === "fallen") { // the shoulder and the arm above it bare
      const arm = through([[-0.15, 0.018], [-0.09, 0.034], [-0.03, 0.045], [0.05, 0.0495], [0.16, 0.047], [0.30, 0.041], [0.5, 0.037]]);
      mesh.grid(12, 17, (i, c) => { const t = lerp(-0.15, 0.42, i / 11), a = c / 16 * TAU, w = arm(t) * fat, inn = smooth(0.03, -0.15, t); return { p: add(add(mad(j, d, t * L), [-g * 0.060 * inn, -0.052 * inn, 0]), add(mul(down, Math.cos(a) * w), mul(fwd, Math.sin(a) * w * 1.04))), bones: bones(t), kind: KIND.skin, tex: [0.5 + g * 0.1, 0.765, 0, 1] }; }, { flip: g > 0, steps: [[1, 1], [2, 2], [4, 4]] });
    }
    { // the water sleeve: a long white sheet from the wrist over the back of the hand and on past it, out only while an act asks for it
      const { cols: C, rows: R } = WATER, long = m.sleeve.long;
      mesh.grid(23, 17, (r, c) => { const x = c / 8 - 1, v = r / 22 * (R - 1 - 0.55 * x ** 4), y = v / (R - 1) * long; return { net: s === "L" ? NET.waterL : NET.waterR, kind: KIND.water, p: [c / 16 * (C - 1), v, 0], n: [0, 0, 1], more: [0.03, r / 22, c / 16], tex: [c / 16 * 0.30, y, Math.min(long * (1 - 0.07 * x ** 4) - y, (1 - Math.abs(x)) * 0.13), 1] }; }, { steps: [[1, 1], [2, 2], [4, 4]], sheer: true });
    }
  }
}
