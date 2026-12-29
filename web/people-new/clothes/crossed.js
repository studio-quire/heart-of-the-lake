// Robes crossed at the neck.
import { clamp, lerp, smooth, through, TAU } from "../../people/maths.js";
import { KIND } from "../kinds.js";

/** The under-robe: each side laid over the other, its edge a band of white and one of brocade, from behind the neck across to the waist. Gives the line of its edge. */
export function crossed(T, { beneath = false } = {}) { // beneath: worn under a robe that hides all but the breast of it
  const { k, waist, lineOf, flatCut, strip } = T;
  const end = waist / k - 0.01, line = lineOf([[Math.PI, 1.470, 0.010], [2.45, 1.466, 0.010], [1.95, 1.454, 0.010], [1.50, 1.436, 0.010], [1.14, 1.408, 0.010], [0.82, 1.372, 0.011], [0.50, 1.334, 0.013], [0.20, 1.300, 0.015], [-0.10, 1.266, 0.016], [-0.45, 1.218, 0.016], [-0.80, end, 0.016]]);
  const top = through(line.pts.filter((q) => q.a >= 0).reverse().filter((q, i, l) => !i || q.a > l[i - 1].a + 1e-6).map((q) => [q.a, q.y])), edge = (a) => top(Math.acos(clamp(Math.cos(a), -1, 1)));
  flatCut(16, 65, (r, c) => { const a = (c / 64) * TAU; return { a, y: lerp(edge(a) - 0.014 * k, waist - 0.02 * k, r / 15), out: beneath ? 0.008 : 0.011 }; }, beneath ? KIND.crossed : KIND.over, (t) => lerp(0.8, 1, smooth(0, 0.3, t)) /* and by this its inside is known to be at the neck (lining, paint.js) */, [[1, 1], [2, 2], [5, 4]]);
  // a white shift beneath, crossed higher
  const shift = lineOf([[Math.PI, 1.474, 0.006], [2.45, 1.470, 0.006], [1.95, 1.459, 0.006], [1.50, 1.442, 0.006], [1.14, 1.417, 0.006], [0.82, 1.386, 0.006], [0.50, 1.352, 0.007], [0.20, 1.322, 0.008], [-0.10, 1.292, 0.009], [-0.45, 1.25, 0.009]]);
  for (const g of [-1, 1]) strip(KIND.linen, shift, (t) => -0.004 - 0.012 * smooth(0.42, 0.22, t) /* as high as the robe's own edge behind the neck, or the two crossed there in teeth */, 0.055, g > 0 ? 0.0015 : 0, { g, rows: 30, steps: [[1, 1], [3, 2], null], tex: (d) => [d, 0.5, 0, 0.90] });
  for (const g of [-1, 1]) { // the one over is theirs from the left
    const lay = g > 0 ? 0.004 : 0;
    strip(KIND.linen, line, -0.017, 0.010, 0.001 + lay, { g, tex: (d) => [d, 0.5, 0, 0.97] });
    strip(KIND.collar, line, 0.002, 0.054, 0.0035 + lay, { g, tex: (d, x) => [d, x, 0, 1] });
  }
  return line;
}
