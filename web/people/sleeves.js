// Sleeves as they're cut. From just under the shoulder a sleeve is a net of points along the arm and down (silk.js),
// drawn as a flattened tube through it: round where the arm is, two thin sheets below. Above that it follows the bones.
// Inside it is a long white water sleeve, folded away until somebody dances or sings.
import { STUFF } from "./mesh.js";
import { B } from "./shape.js";
import { SLEEVE, WATER } from "./paint.js";
import { lerp, smooth, clamp, bump, through, TAU } from "./maths.js";
import { add, mul, mad, unit, flat } from "./vec.js";

// Shares of the arm from shoulder to wrist: how wide the tube is, and how far the under-side hangs below it, m.
const CUTS = {
  wide:    { end: 0.965, rows: [[-0.15, 0.016, 0], [-0.09, 0.034, 0], [-0.05, 0.047, 0], [0.0, 0.060, 0], [0.12, 0.064, 0], [0.35, 0.064, 0.02], [0.52, 0.062, 0.10], [0.68, 0.060, 0.22], [0.82, 0.060, 0.32], [0.92, 0.062, 0.36], [0.965, 0.064, 0.355]] },
  hanging: { end: 0.955, rows: [[-0.15, 0.016, 0], [-0.09, 0.034, 0], [-0.05, 0.047, 0], [0.0, 0.060, 0], [0.12, 0.065, 0], [0.35, 0.066, 0.04], [0.50, 0.064, 0.17], [0.62, 0.062, 0.33], [0.78, 0.062, 0.45], [0.90, 0.064, 0.50], [0.955, 0.066, 0.49]] },
  bell:    { end: 0.95, rows: [[-0.15, 0.016, 0], [-0.09, 0.034, 0], [-0.05, 0.047, 0], [0.0, 0.060, 0], [0.12, 0.063, 0], [0.35, 0.061, 0.01], [0.6, 0.060, 0.06], [0.85, 0.064, 0.14], [0.95, 0.067, 0.17]] },
  fallen:  { end: 0.84, rows: [[0.17, 0.072, 0], [0.20, 0.070, 0], [0.30, 0.066, 0.01], [0.50, 0.066, 0.09], [0.66, 0.068, 0.24], [0.78, 0.070, 0.34], [0.84, 0.072, 0.345]] },
  narrow:  { end: 0.86, rows: [[-0.15, 0.016, 0], [-0.09, 0.034, 0], [-0.05, 0.047, 0], [0.0, 0.060, 0], [0.12, 0.064, 0], [0.35, 0.060, 0], [0.55, 0.058, 0.004], [0.76, 0.054, 0.006], [0.82, 0.041, 0], [0.86, 0.040, 0]] },
};
const FROM = 0.19; // where the net takes over from the bones

export function sleeves(mesh, m, cut) {
  const k = m.k, { lean, up, fore } = m.arm, L = up + fore, q = m.f.limb, kind = cut.sleeve, { end, rows: table } = CUTS[kind], shape = through(table), begin = kind === "fallen" ? 0.17 : -0.15, N = 26, loose = kind !== "narrow", S = STUFF;
  const fat = lerp(1, q, 0.8) * Math.sqrt(k), rad = (t) => shape(t)[0] * fat, hang = (t) => shape(t)[1] * k, elbow = up / L;
  const cols = loose ? [FROM, 0.34, elbow - 0.06, ...[0.25, 0.5, 0.75, 1].map((x) => lerp(elbow - 0.06, end, x))] : null;
  m.sleeve = { elbow, cols, reach: L, slides: Math.min(0.34, end - 0.635), wide: cols?.map(rad), hang: cols?.map((t) => Math.max(0.05, hang(t))), wrist: 0.031 * lerp(1, q, 0.8), long: 0.86 * k };
  /** A share of the arm as a place across the net. */
  const across = (t) => { let i = 0; while (i < SLEEVE.cols - 2 && t > cols[i + 1]) i++; return i + (t - cols[i]) / (cols[i + 1] - cols[i]); };
  for (const [s, g] of [["L", 1], ["R", -1]]) {
    const j = m.joints["arm" + s], d = [g * Math.sin(lean), -Math.cos(lean), 0], down = unit(flat([0, -1, 0], d)), fwd = [0, 0, 1]; m.sleeve[s] = { d, down };
    const bones = (t) => { const u = smooth(elbow - 0.09, elbow + 0.09, t), root = 1 - smooth(-0.07, 0.10, t); return [[B["arm" + s], (1 - u) * (1 - root) + (1 - u) * root * 0.45], [B["clav" + s], (1 - u) * root * 0.55], [B["fore" + s], u]]; };
    const point = (t, a, out) => { // following the bones; a: 0 the under-side, a quarter round to the front
      const c = Math.cos(a), si = Math.sin(a), w = rad(t) + out, inn = smooth(-0.02, -0.15, t), bag = hang(t) * Math.pow(Math.max(0, c), 0.8), wave = 0.0035 * Math.cos(a * 9 + t * 11) * bump(t - 0.02, 0.09); // the seam is sewn in under the collar
      return add(add(mad(j, d, t * L), [-g * 0.045 * inn, -0.030 * inn, 0]), add(mul(down, c * w + bag), mul(fwd, si * w + wave)));
    };
    const cloth = s === "L" ? 5 : 6;
    /** A ring of the tube on the net: [across, down, out], down in rows: 0 the arm, 1 the tube's under-side, then the bag. */
    const onNet = (t, a, out) => { // its lower corner cut round, and the lining going up into it there
      const c = Math.cos(a), si = Math.sin(a), low = Math.max(0, c); if (t > end) t = lerp(t, end, 0.9 * low ** 3); const w = rad(t), round = 1 - 0.14 * smooth(end - 0.13, end, t) * low ** 5, bag = Math.pow(low, 0.8) * round, h = hang(t), last = SLEEVE.rows - 1, thin = lerp(1, 0.14, smooth(0, 0.6, low) * clamp(h * 9)), v = c <= 0 ? c * (w + out) / w : low * (1 + (last - 1) * bag * clamp(h / 0.05));
      return { p: [across(t), v, g * si * (w + out) * thin], n: unit([0, c * lerp(1, 0.5, clamp(h * 6)), g * si + 1e-3]) };
    };
    const grid = (stuff, t0, t1, out, rows, shade, hem) => {
      const at = (r) => lerp(t0, t1, r / (rows - 1));
      mesh.grid(rows, N, (r, c) => {
        const t = at(r), a = c / N * TAU, tex = [(a + 1) * 0.085, -t * L, hem ? (t1 - t) * L + 0.002 : 1, shade(t, a)];
        if (!loose || t < FROM) return { p: point(t, a, out), bones: bones(t), stuff, tex };
        const { p, n } = onNet(t, a, out), h = hang(t); tex[0] = (a + 1) * 0.085 * lerp(1, 1.9, clamp(h * 2.5)); return { p, n, old: [p[0] + 0.004 + 0.030 * h, p[1] + m.fold + g, p[2]], cloth, stuff, tex };
      }, { closed: true, flip: g > 0, steps: [[1, 1], [2, 2], [5, 5]] });
    };
    grid(S.sleeves, begin, end, 0, 26, (t) => lerp(0.62, 1, smooth(begin + 0.05, begin + 0.18, t)), true);
    grid(S.linen, end - 0.10, end + (loose ? 0.075 : 0), -0.007, 6, (t) => (t < end ? 0.6 : 0.95), false); // the under-robe's sleeve, longer and paler
    const tube = (stuff, t0, t1, w, rows, shade) => mesh.grid(rows, 14, (i, c) => { const t = lerp(t0, t1, i / (rows - 1)), a = c / 14 * TAU, r = w(t); return { p: add(mad(j, d, t * L), add(mul(down, Math.cos(a) * r), mul(fwd, Math.sin(a) * r * 1.1))), bones: t > 0.9 ? [[B["fore" + s], 1]] : bones(t), stuff, tex: [stuff === S.trim ? a * r : a * 0.045, stuff === S.trim ? i / (rows - 1) : -t * L, stuff === S.trim ? 0.06 : 0, shade(t)] }; }, { closed: true, flip: g > 0, steps: [[1, 1], [2, 2], [rows - 1, 7]] });
    const wr = m.sleeve.wrist;
    if (!loose) tube(S.trim, 0.80, 0.97, (t) => wr + 0.010 - 0.004 * smooth(0.8, 0.97, t), 5, () => 1);       // a bound cuff
    else tube(S.linen, 0.60, 0.968, (t) => lerp(wr + 0.010, wr + 0.002, smooth(0.6, 0.95, t)), 7, () => 0.8);  // the under-robe's own sleeve, bared as the silk slides down
    // The water sleeve: a sheet from the wrist over the back of the hand and on past it.
    mesh.grid(19, 17, (r, c) => { const x = c / 8 - 1, u = c / 16 * (WATER.cols - 1), v = r / 18 * (WATER.rows - 1 - 0.55 * x * x * x * x), long = v / (WATER.rows - 1) * m.sleeve.long; return { p: [u, v, 0], n: [0, 0, 1], old: [u + lerp(0.012, 0.004, v / 8), v + m.fold + 0.45 * v + 0.5 * Math.sin(u * 2.1), 0], cloth: s === "L" ? 7 : 8, stuff: S.sheer, tex: [u * 0.09, -long, 2 + m.sleeve.long - long, 1] }; }, { steps: [[1, 1], [2, 2], [3, 4]] });
    if (kind === "fallen") { // the shoulder and upper arm bare, and a fold of silk round the top of the sleeve
      const arm = through([[-0.15, 0.018], [-0.09, 0.034], [-0.03, 0.045], [0.05, 0.0495], [0.16, 0.047], [0.30, 0.041], [0.5, 0.037]]);
      mesh.grid(12, 16, (i, c) => { const t = lerp(-0.15, 0.42, i / 11), a = c / 16 * TAU, w = arm(t) * lerp(1, q, 0.9) * Math.sqrt(k), inn = smooth(0.03, -0.15, t); return { p: add(add(mad(j, d, t * L), [-g * 0.060 * inn, -0.052 * inn, 0]), add(mul(down, Math.cos(a) * w), mul(fwd, Math.sin(a) * w * 1.04))), bones: bones(Math.min(t, 0.4)), stuff: S.skin, tex: [500, 0, 0, 1] }; }, { closed: true, flip: g > 0, steps: [[1, 1], [2, 2], [4, 5]] });
    }
  }
  if (kind === "fallen") { // which runs on round the breast and back
    const y0 = 1.300 * k;
    mesh.grid(5, 72, (r, c) => { const a = c / 72 * TAU, x = Math.abs(Math.sin(a)), side = Math.sin(a) > 0 ? "L" : "R", t = r / 4, arm = smooth(0.78, 0.98, x), w = 0.072 * k, y = y0 - t * w + 0.012 * k * Math.cos(a) - 0.010 * arm * k, b = m.body(y, a, 0.026 + 0.010 * Math.sin(t * 3.14)), out = Math.abs(m.joints.armL[0]) + 0.105 * lerp(1, q, 0.8) - 0.012 * t; const p = [lerp(b[0], Math.sign(b[0]) * out, arm), y, lerp(b[2], b[2] * 1.2 - 0.0, arm)];
      return { p, bones: [[B.chest, 1 - arm * 0.75], [B["arm" + side], arm * 0.55], [B["clav" + side], arm * 0.20]], stuff: S.trim, tex: [a * 0.19, t, w, 0.8 + 0.2 * Math.sin(t * 3.14)] }; }, { closed: true, flip: true, steps: [[1, 1], [2, 2], [4, 6]] });
  }
}
