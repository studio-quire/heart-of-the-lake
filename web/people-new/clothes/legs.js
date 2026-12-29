// Legs, and what's on them: trousers and boots; or under a long skirt a stocking or a bare shin, and drawers to under the knee, which only flying or wading shows.
import { B } from "../shape.js";
import { clamp, lerp, smooth, bump, through, TAU } from "../../people/maths.js";
import { KIND } from "../kinds.js";

// By slices from the top down: how far it reaches in front and behind, half its width, and how far down that is. For 1.70 m.
const BOOT = through([[0, 0.066, -0.070, 0.062, 0.285], [0.06, 0.063, -0.067, 0.059, 0.270], [0.25, 0.057, -0.062, 0.051, 0.205], [0.5, 0.047, -0.055, 0.043, 0.125], [0.62, 0.052, -0.055, 0.041, 0.090], [0.70, 0.078, -0.057, 0.041, 0.070], [0.77, 0.115, -0.060, 0.042, 0.055], [0.84, 0.158, -0.063, 0.044, 0.040], [0.90, 0.190, -0.066, 0.046, 0.026], [0.96, 0.186, -0.068, 0.047, 0.010], [0.985, 0.176, -0.066, 0.046, 0], [1, 0.047, 0.043, 0.001, 0.001]]);
const FOOT = through([[0, 0.040, -0.044, 0.036, 0.115], [0.35, 0.034, -0.040, 0.030, 0.088], [0.55, 0.040, -0.043, 0.030, 0.066], [0.66, 0.066, -0.050, 0.033, 0.050], [0.76, 0.102, -0.055, 0.037, 0.037], [0.86, 0.134, -0.058, 0.042, 0.023], [0.94, 0.140, -0.057, 0.043, 0.010], [0.985, 0.132, -0.052, 0.038, 0], [1, 0.047, 0.043, 0.001, 0.001]]);
const NEAR = [[1, 1], [2, 2], null], SHIN = [[1, 1], [2, 2], [4, 5]]; // a shin's there from afar too: whoever flies is mostly seen from behind, and feet with no legs are odder than coarse ones

/** trousers: full ones, gathered into boots; or to a bare ankle. bare: no shoes. */
export function legs({ mesh, m }, { trousers = false, bare = false } = {}) {
  const k = m.k, kw = Math.pow(k, 0.75), limb = lerp(1, m.f.limb, 0.75);
  { // The seat of them, closed below, or one sees up through the skirt of whoever flies ahead, out at the waist.
    const hip = m.joints.thighL[1], top = 0.985 * k, low = hip - 0.075 * k; mesh.grid(9, 17, (r, c) => {
      const t = r / 8, y = lerp(top, low, t), a = (c / 16) * TAU, [x, , z] = m.body(Math.max(y, 0.92 * k), a, -0.030 * k), u = clamp((hip + 0.03 * k - y) / (hip + 0.03 * k - low)), in1 = Math.sqrt(Math.max(0, 1 - u * u)), side = 0.4 * u * Math.abs(Math.sin(a)); return { p: [x * in1, y, z * in1], bones: [[B.pelvis, 1 - side], [B[Math.sin(a) > 0 ? "thighL" : "thighR"], side]], kind: KIND.trousers, tex: [a * 0.16, y, 0, 0.7] };
    }, { flip: true, steps: [[1, 1], [2, 2], [4, 4]] }); }
  for (const [s, g] of [["L", 1], ["R", -1]]) {
    const f = m.joints["foot" + s], sh = m.joints["shin" + s], th = m.joints["thigh" + s], x0 = f[0], z0 = f[2] + 0.018 * kw;
    const slices = (kind, at, rows, cols, steps, tex) => mesh.grid(rows, cols + 1, (r, c) => {
      const t = r / (rows - 1), a = (c / cols) * TAU, [F, K, W, Y] = at(t), y = Y * (kind === KIND.boot ? k : kw), ca = Math.cos(a), sa = Math.sin(a), toe = smooth(0.6, 0.85, t), e = 2 / lerp(2, 2.5, toe), mid = lerp(-0.004, 0.045, toe), z = ca > 0 ? mid + (F - mid) * Math.pow(ca, e) : mid + (K - mid) * Math.pow(-ca, e), crease = kind === KIND.boot ? 0.0025 * Math.sin(y * 210 + ca * 1.5) * bump(y - 0.11 * k, 0.05) : 0;
      const x = Math.sign(sa) * Math.pow(Math.abs(sa), e) * W * (z > 0.06 ? 1 - 0.16 * smooth(0.06, 0.17, z) : z < -0.02 ? 0.85 : 0.95), up = y > 0.1 ? limb : 1, shin = smooth(0.06 * k, 0.14 * k, y), toes = smooth(0.085, 0.135, z) * (1 - shin);
      const turned = kind === KIND.boot ? 0.020 * smooth(0.14, 0.19, z) * smooth(0.6, 0.9, t) : 0; return { p: [x0 + (x * up + sa * crease + g * 0.006 * smooth(0.02, 0.12, z)) * kw, y + turned, z0 + (z * up + ca * crease) * kw], bones: [[B["shin" + s], shin], [B["foot" + s], (1 - shin) * (1 - toes)], [B["toe" + s], toes]], kind, tex: tex(a, y, t) };
    }, { flip: true, steps });
    if (trousers && !bare) {
      slices(KIND.boot, BOOT, 20, 22, [[1, 1], [2, 2], [19, 6]], (a, y, t) => [a * 0.06, y, 1, t > 0.93 ? 0.6 : 1]);
      mesh.grid(3, 23, (r, c) => { const a = (c / 22) * TAU, [F, K, W] = BOOT(0.03), ca = Math.cos(a), t = r / 2; return { p: [x0 + Math.sin(a) * (W * limb + 0.004) * kw, (0.283 - t * 0.030) * k, z0 + ca * ((ca > 0 ? F : -K) * limb + 0.004) * kw], bones: [[B["shin" + s], 1]], kind: KIND.lining, tex: [a * 0.06, t, 1, 1] }; }, { flip: true, steps: [[1, 1], [2, 2], null] });
    } else if (bare) {
      slices(KIND.bare, FOOT, 16, 20, [[1, 1], [2, 2], [5, 5]], (a, y, t) => [0, t > 0.75 ? 0.35 : 0, 0.15, t > 0.97 ? 0.5 : 0]);
      // five toes, each with its nail (x of tex: paintHand's own)
      [[0.022, 0.150, 0.0125], [0.004, 0.153, 0.0097], [-0.0115, 0.148, 0.0090], [-0.0245, 0.139, 0.0084], [-0.0355, 0.127, 0.0079]].forEach(([x, z, R]) => mesh.grid(8, 11, (r, c) => { const u = r / 7, b = (c / 10) * TAU, w = R * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, u - 0.40) / 0.60, 2))) * (r === 7 ? 0.05 : 1), up = Math.sin(b); return { p: [x0 - g * (x * -1) * kw + Math.cos(b) * w * kw, (R + up * w * 0.88 - 0.10 * R * u) * kw, z0 + (z - 0.034 + 0.040 * u) * kw], bones: [[B["toe" + s], 1]], kind: KIND.bare, tex: [u > 0.62 && u < 0.95 && up > 0.55 ? 1 : 0, 0.5, 0.35, 0.25 * (1 - up) * 0.5] }; }, { flip: false, steps: [[1, 1], [2, 2], null] }));
      const shin = [[0.430, 0.048], [0.36, 0.053], [0.29, 0.052], [0.21, 0.042], [0.14, 0.033], [0.10, 0.032]]; mesh.grid(9, 15, (r, c) => { const [y, w] = through(shin.map(([y, w], i) => [i, y, w]))((r / 8) * 5), a = (c / 14) * TAU, R = w * limb * kw, calf = 0.010 * bump(y - 0.31, 0.10); return { p: [x0 + Math.sin(a) * R, y * k, f[2] + 0.006 + (Math.cos(a) * R * 1.08 - calf * (1 - Math.cos(a)) * 0.6)], bones: [[B["shin" + s], 1]], kind: KIND.bare, tex: [0, 0, 0, 0] }; }, { flip: true, steps: SHIN });
    }
    if (!trousers && !bare) mesh.grid(7, 15, (r, c) => { const [y, w] = [[0.43, 0.040], [0.40, 0.050], [0.34, 0.052], [0.26, 0.050], [0.18, 0.042], [0.11, 0.037], [0.05, 0.036]][r], a = (c / 14) * TAU, R = w * limb * kw; return { p: [x0 + Math.sin(a) * R, y * k, f[2] + 0.004 + Math.cos(a) * R * 1.05], bones: [[B["shin" + s], 1]], kind: KIND.linen, tex: [a * 0.05, y, 1, 0.8] }; }, { flip: true, steps: SHIN });
    // From the hip: trousers full at the knee and gathered at the shin; or drawers.
    const from = th[1] + (trousers ? 0.02 * k : 0), low = trousers ? (bare ? 0.20 : 0.272) * k : 0.39 * k, rows = trousers ? 25 : 13, knee = sh[1], cols = trousers ? 28 : 16;
    mesh.grid(rows, cols + 1, (r, c) => {
      const t = r / (rows - 1), a = (c / cols) * TAU, y = lerp(from, low, t), u = smooth(th[1], knee, y), x = lerp(th[0], sh[0], u), z = lerp(th[2], sh[2], clamp((th[1] - y) / (th[1] - knee))) + (y < knee ? lerp(0, f[2] - sh[2], (knee - y) / (knee - f[1])) : 0), gather = trousers ? smooth(low + 0.16 * k, low, y) : 0;
      const R = (trousers ? (y > knee ? lerp(0.062, 0.060, smooth(knee, from, y)) : 0.062) : lerp(0.050, 0.064, smooth(knee, from, y))) * limb * kw + (trousers ? 0.013 + 0.015 * bump(y - low - 0.085 * k, 0.095) - 0.012 * smooth(low + 0.03 * k, low, y) : 0.004), pleat = 0.003 * Math.cos(a * 3 + y * 16), w = smooth(knee + 0.05, knee - 0.05, y);
      return { p: [x + Math.sin(a) * (R + pleat), y, z + Math.cos(a) * (R + pleat) * 1.05], bones: [[B["thigh" + s], 1 - w], [B["shin" + s], w]], kind: KIND.trousers, tex: [a * 0.08 + (g > 0 ? 0 : 1), y, gather, (trousers ? lerp(0.45, 1, smooth(0.62 * k, 0.42 * k, y)) : 0.7)] };
    }, { flip: true, steps: [[1, 1], [2, 2], trousers ? [6, 4] : [4, 4]] });
  }
}
