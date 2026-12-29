// A travelling cloak, on the net `cape`: worn back off the shoulders, clasped at the collarbones, a roll of it round the neck.
import { B } from "../shape.js";
import { CAPE } from "../nets.js";
import { lerp, smooth, TAU } from "../../people/maths.js";
import { add, mul, unit } from "../../people/vec.js";
import { KIND, NET } from "../kinds.js";

export function cloak({ mesh, m, form, wide, card, k }) {
  const c = { long: 1.44, from: 1.15, wide: 1.1, neckY: 1.432 * k, kind: "cape" }, end = CAPE.cols - 1, across = 1.62 * c.wide * k; // metres round its hem
  c.drops = [0.12, 0.15, 0.22, 0.31, 0.32].map((d) => (d * c.long * k) / 1.12); const sums = [0]; for (const d of c.drops) sums.push(sums.at(-1) + d); const reach = sums[5], metres = (v) => { const i = Math.min(4, Math.floor(v)); return sums[i] + (v - i) * c.drops[i]; }, W = 1.0 * k;
  mesh.grid(24, 73, (r, q) => { const u = (q / 72) * end, v = (r / 23) * 5, d = metres(v), side = (Math.min(u, end - u) / end) * across * lerp(0.35, 1, v / 5); return { net: NET.cape, kind: KIND.cloak, p: [u, v, 0], n: [0, 0, 1], more: [0.052, 0, 0], tex: [((u / end) - 0.5) * 2, (reach - d) / W, Math.min(reach - d, side) + 0.001, lerp(0.7, 1, smooth(0, 0.8, v))] }; }, { flip: true, steps: [[1, 1], [2, 2], [5, 5]] });
  // the roll, lying where the neck meets the shoulders, lower in front
  mesh.grid(73, 17, (r, q) => {
    const a = lerp(0.10, TAU - 0.10, r / 72), back = 0.5 - 0.5 * Math.cos(a), b = (q / 16) * TAU, slack = 0.16 * Math.sin(a * 5 + b * 2 + 0.6) + 0.11 * Math.sin(a * 11 - b * 3) + 0.06 * Math.sin(a * 19 + b), w = 0.023 * k * (0.52 + 0.62 * back) * smooth(-0.02, 0.10, Math.min(r, 72 - r) / 72) * (1 + slack), y = (1.436 - (1 - back) ** 1.5 * 0.058) * k, o = form.at(y, a, 0.014 + w * 0.7), out = unit([Math.sin(a), 0, Math.cos(a)]);
    return { p: add(o, add(mul(out, Math.cos(b) * w * 1.25), [0, Math.sin(b) * w * 0.95 + back * 0.010, 0])), bones: [[B.chest, 0.88], [B.neck, 0.12]], kind: KIND.hood, tex: [a * 0.14, b * w, 1, (0.62 + 0.38 * smooth(-0.6, 0.6, Math.sin(b + 0.4))) * (0.80 + 1.0 * Math.max(-0.2, Math.min(0.2, slack)))] };
  }, { flip: false, steps: [[1, 1], [2, 2], [9, 4]] });
  const at = form.at(1.372 * k, 0, 0.040); card("clasp", at, 0.056 * k, 4, 0.10); return c;
}
