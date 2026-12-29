// A long pin of pale jade through the knot, its head a carved cloud, with a drop hanging from it. Where there's no knot it's tucked in above the ear.
import * as v from "../../people/vec.js";
import { KIND } from "../kinds.js";

export default function jadePin(S) {
  const { seat, rod, card, hang, bead } = S, k = seat.knot ?? seat.tie; let a, b; // its two ends, the head's first
  if (k) { const up = k.high ? k.high * 0.42 : 4, c = v.mad(k.c, k.N, up), X = v.unit([1, -0.10, 0.16]), l = Math.max(k.r * 1.25, 34); a = v.mad(c, X, l + 12); b = v.mad(c, X, -l - 16); }
  else { const q = seat.on([0.90, 0.16, 0.42], 11), e = seat.on([0.42, 0.72, 0.70], 7); a = v.mad(q.p, v.unit(v.sub(q.p, e.p)), 14); b = v.mad(e.p, v.unit(v.sub(e.p, q.p)), 12); }
  const T = v.unit(v.sub(a, b)); rod(a, b, 2.6, 1.3, KIND.jade); bead(b, 1.7, KIND.jade); bead(v.mad(a, T, 1), 3.4, KIND.gold);
  const up = v.unit(v.add(T, [0, 0, 0.25])), F = v.unit(v.flat([0.45, -0.85, 0.1], up)); card("jade", v.mad(a, up, 13), F, 32, { up, dome: 0.16 }); card("jade", v.mad(a, up, 13), v.cross(up, F), 26, { up, dome: 0.10, levels: [0, 1] });
  hang("drop", v.add(a, [0, -1, -2]), 72, { face: [0.55, -0.83, 0] });
}
