// Gold flower-pins and a silk peony at the side of the hair, a small tiara before the crown, and swinging chains.
import * as v from "../../people/vec.js";
import { KIND } from "../kinds.js";

export default function pins(S) {
  const { seat, card, rod, bead, peony, hang } = S, side = seat.on([0.84, 0.30, 0.50], 2), out = v.unit(v.add(side.n, [0.25, -0.55, 0])); peony(v.mad(side.p, side.n, 1), out, 31, 0);
  const U = v.unit(v.flat([0, 0, 1], out)), W = v.cross(out, U); for (const [a, w] of [[0.6, 44], [2.5, 42], [4.3, 40]]) card("spray", v.add(v.mad(side.p, side.n, 3), v.add(v.mul(W, Math.cos(a) * 25), v.mul(U, Math.sin(a) * 27))), out, w, { turn: a - 1.4, dome: 0.18 });
  const top = seat.on([0, -0.52, 0.86], 5); card("tiara", v.mad(top.p, [0, 0, 1], 3), v.unit(v.add(top.n, [0, -0.7, 0])), 60, { dome: 0.20 }); const other = seat.on([-0.74, 0.25, 0.66], 3); card("spray", other.p, v.unit(v.add(other.n, [0, -0.4, 0])), 44, { turn: 0.4, flip: true, dome: 0.18 });
  const k = seat.knot ?? seat.tie; if (k) for (const [g, bit] of [[1, KIND.pearl], [-1, KIND.gem]]) { const c = v.mad(k.c, k.N, (k.high ?? 8) * 0.55), X = v.unit([g, 0.15, 0.30]), a = v.mad(c, X, 4), b = v.mad(c, X, k.r + 30); rod(a, b, 1.2, 1.5); bead(v.mad(b, X, 3), 4, bit); }
  const low = v.mad(side.p, U, -20); for (const [x, l] of [[-9, 62], [1, 74], [11, 58]]) hang("tassel", v.add(v.mad(low, W, x), v.mul(side.n, 5)), l, { face: out });
}
