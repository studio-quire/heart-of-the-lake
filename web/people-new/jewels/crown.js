// A small gold crown of open lotus petals round the knot, and the pin that holds it. With no knot to go round it stands on the head.
import * as v from "../../people/vec.js";
import { KIND } from "../kinds.js";

export default function crown(S) {
  const { seat, wrap, rod, bead, card, hang } = S, k = seat.knot?.N[2] > 0.3 ? seat.knot : seat.tie, front = [0, -1, 0];
  if (k) { const r = k.r * (k.high ? 0.80 : 1.1) + 3, foot = v.mad(k.c, k.N, k.high ? -11 : -3), tall = wrap("lotus", foot, k.N, front, r, 2.4, { lean: 0.30 }); for (const g of [1, -1]) wrap("lotus", foot, k.N, [g * 0.83, 0.56, 0], r - 1, 2.2, { lean: 0.30 });
    const c = v.mad(foot, k.N, tall * 0.5), l = r + 26, X = v.unit([1, 0.10, 0.05]), a = v.mad(c, X, l), b = v.mad(c, X, -l); rod(a, b, 1.7, 1.4); bead(a, 4.4, KIND.gem); bead(v.mad(a, X, 5), 2.2, KIND.gold); bead(b, 3.4, KIND.gold); hang("tassel", v.mad(a, X, -3), 46); return; }
  const q = seat.on([0, -0.20, 1], -12), N = v.unit([0, -0.22, 1]); wrap("lotus", q.p, N, front, 38, 2.4, { lean: 0.26 }); for (const g of [1, -1]) wrap("lotus", q.p, N, [g * 0.83, 0.56, 0], 37, 2.2, { lean: 0.26 });
}
