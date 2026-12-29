// What hangs from the waist, layer on layer: a hem of the skirt's own dye, the skirt, over it an open one of the robe's own silk or an apron, two ribbons, and a pendant on its cord.
import { clamp, lerp, smooth, bump, TAU, FRILLS } from "../../people/maths.js";
import { KIND, NET } from "../kinds.js";

/** open: how wide the one on top stands open in front, or 0 for none. apron: how far down one goes in front, of the skirt's length. seam: a robe wrapped over, its
 *  edge running on down from the collar. ribbons: how far down each goes, in the net's six rows; none if null. */
export function skirts(T, { open = 0, apron = 0, seam = false, ribbons = [4.7, 4.35], pendant = true, linen = 1.6 } = {}) {
  const { sheet, last, row, wide, box, k, hip } = T, gap = (v) => open * lerp(1.15, 2.5, Math.pow(clamp(v / last), 0.8)), near = (u) => { const w = ((u % 16) + 16) % 16; return Math.min(w, 16 - w); }, under = (v, x) => (apron ? 1 - 0.40 * smooth(0.25, -0.35, near(x) - 1.75) * smooth(last * apron + 0.25, last * apron - 0.1, v) : 1);
  T.skirt.out = open || apron ? 0.066 : 0.050; // how far off the net a sleeve keeps, to lie over all of it
  sheet(KIND.hem, null, last - linen, last + 0.06, -0.004, { rows: 6, deep: 0.040, shade: (u, v) => 0.75 + 0.25 * smooth(last - 0.6, last, v) });
  sheet(KIND.skirt, null, -0.05, last - 0.16, 0.004, { shade: (u, v) => (open ? 1 - 0.42 * smooth(-0.5, 0.35, near(u) - gap(v)) : under(v, u)) });
  within(T);
  if (seam) sheet(KIND.lining, (v) => { const at = lerp(-0.55, 0.62, smooth(-0.2, 1.6, v)); return [at, at + 0.052 / (wide * T.widths / 16) / lerp(0.62, 1, v / last)]; }, 0, last - 0.18, 0.010, { cols: 4, rows: 22, tex: (u, v, t, x) => [v * row, x, 0, 1], steps: [[1, 1], [2, 2], [7, 4]] });
  if (open) sheet(KIND.robe, (v) => [gap(v), 16 - gap(v)], -0.05, last - 0.30, (u, v) => 0.016 + 0.018 * bump(near(u) - gap(v), 0.8) * smooth(0, 1, v), { cols: 100, hem: 0.08 });
  if (apron) sheet(KIND.apron, () => [-1.75, 1.75], -0.05, last * apron, 0.016, { cols: 28, rows: 18, hem: 0, tex: (u, v, t, x) => [(u / 16) * T.widths + 0.25, ((last * apron - v) * row) / wide, Math.min((1 - t) * last * apron * row, Math.min(x, 1 - x) * (3.5 / 16) * wide * T.widths * 0.75), 1] });
  if (ribbons) for (const [i, g] of [[0, 1], [1, -1]]) { const end = ribbons[i]; sheet(KIND.ribbon, (v) => { const w = lerp(0.10, 0.24, smooth(0, 1.4, v)), at = g * lerp(0.16, 0.60, smooth(0, 3, v)); return [at - w, at + w]; }, 0, end, (u, v) => 0.042 + 0.006 * Math.cos(u * 9), { cols: 4, rows: 16, deep: 0.026, tex: (u, v, t, x) => [(x - 0.5) * 0.07, (1 - t) * end * row, Math.min((1 - t) * end * row, Math.min(x, 1 - x) * 0.085), 1], steps: [[1, 1], [3, 2], [14, 2]] /* its middle always, and the row before its end, or it's all edge from afar, and an edge is gold */ }); }
  if (pendant) { // on its cord
    const [x0, y0, x1, y1] = box.pendant, w = 0.062 * k, tall = (w * (y1 - y0) * 0.667) / (x1 - x0), v0 = 0.27 * k / row, v1 = v0 + tall / row, half = (w / 2 / ((hip.w * TAU) / 16)) * 0.72;
    sheet(KIND.card, () => [-half, half], v0, v1, () => 0.060, { cols: 4, rows: 8, deep: 0.024, tex: (u, v, t, x) => [lerp(x1, x0, x), lerp(y0, y1, t) * 0.667, 0, 0], steps: [[1, 1], [2, 2], [7, 4]] });
    sheet(KIND.gold, () => [-0.016, 0.016], 0, v0 + 0.06, () => 0.057, { cols: 1, rows: 8, deep: 0.024, steps: [[1, 1], [7, 1], null] });
  }
}

/** Petticoats, seen by whoever's under the water with somebody swimming over them: three frills one inside another, closing the skirt from its hem to the middle of it a little way up. Only a swimmer has them (cloth.js, lining): for everybody else they're folded away into the hem. */
function within({ mesh, last }) {
  const cols = 64; mesh.grid(FRILLS.length, cols + 1, (r, c) => { const u = (c / cols) * 16, [t, light] = FRILLS[r]; return { net: NET.skirt, kind: KIND.linen, p: [u, last + 0.05, -0.006], n: [0, 0, 1], more: [0.040, r && t < 1 ? t + 0.03 * Math.cos(u * TAU) : t, 1], tex: [u / 16, t, 1, light * 2 * (0.82 + 0.18 * Math.cos(u * TAU))] }; }, { flip: true, steps: [[1, 1], [1, 2], [4, 8]] });
}
