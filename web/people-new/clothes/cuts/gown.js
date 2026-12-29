// A pleated skirt tied high under the arms, a little open jacket, a cape cut like clouds, and wide sleeves of gauze: the one the look was found with.
import { skirts } from "../skirts.js";
import { jacket, cape } from "../cape.js";
import { sleeves } from "../sleeves.js";
import { lerp, smooth, bump, TAU } from "../../../people/maths.js";
import { KIND } from "../../kinds.js";

/** What shows above a skirt tied high: pale pleats, and a jewelled band along the top. */
export function bodiceHigh({ shell, k }) {
  shell(KIND.pleat, null, 1.322 * k, 1.165 * k, (y) => 0.010 + 0.010 * bump(y - 1.265 * k, 0.045 * k), { rows: 12, cols: 60, tex: (a, y, t) => [a / TAU, t, 1, lerp(0.72, 1, smooth(0, 0.25, t)) * lerp(0.7, 1, smooth(1, 0.8, t))] });
  shell(KIND.band, null, 1.336 * k, 1.298 * k, (y) => 0.017 + 0.003 * bump(y - 1.317 * k, 0.012), { rows: 4, cols: 60, tex: (a, y, t) => [(a * 0.155) / 0.44, t, 2, 1] });
}

export default {
  waist: 1.185, flare: 1.1, high: true, gauze: true, back: 0.056, thick: 0.020, under: 0.002,
  make(T) {
    const { k, m } = T; skirts(T, { open: 1 }); T.breast();
    bodiceHigh(T);
    cape(T, jacket(T)); T.sash(0.036); T.card("clasp", m.body(1.314 * k, 0, 0.022), 0.044 * k, 4, 0.10); sleeves(T, { gauze: true });
  },
};
