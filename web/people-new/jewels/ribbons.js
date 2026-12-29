// Ribbons the colour of the sash, tied where the hair is: round a knot or a tail, at a braid's end, or behind the head; their ends hang and swing.
import { lerp, smooth, TAU } from "../../people/maths.js";
import * as v from "../../people/vec.js";
import { B } from "../shape.js";

export default function ribbons(S) {
  const { seat, strip, L, r } = S;
  /** A bow at p facing O, its loops along X: two loops, the knot between, mm. */
  const bow = (p, O, X, size, own, lay) => {
    const Y = v.cross(O, X), o = own ? { own } : {}; for (const g of [1, -1]) for (const [k, tilt, big] of [[0, 0.22, 1], [1, -0.18, 0.8]]) { const D = v.unit(v.add(v.mul(X, g), v.mul(Y, tilt))), W = v.unit(v.cross(O, D)); strip((s) => { const a = s * TAU, u = (1 - Math.cos(a)) / 2; return { p: v.add(p, v.add(v.mul(D, size * big * u), v.mul(O, size * (0.20 * Math.sin(a) + 0.10 + 0.05 * k) * (0.4 + 0.6 * u)))), X: W, O: v.mul(O, s < 0.5 ? 1 : 0.6) }; }, (s) => size * 0.42 * lerp(0.35, 1, Math.sin(Math.PI * s) ** 0.6), { ...o, lay, segs: 14, dome: 0.12, shade: (s) => lerp(0.55, 1, Math.sin(Math.PI * s)) * (s > 0.5 ? 0.72 : 1), levels: [[1, 1], [2, 2], [7, 2], [7, 2]] }); }
    strip((s) => ({ p: v.add(p, v.add(v.mul(Y, (s - 0.5) * size * 0.34), v.mul(O, size * (0.16 + 0.12 * Math.sin(Math.PI * s))))), X, O }), () => size * 0.26, { ...o, lay, segs: 4, dome: 0.4, levels: [[1, 1], [2, 2], [4, 2], [4, 2]] });
  };
  const round = (c, N, rad, wide) => { const A = v.unit(v.cross(N, [1, 0, 0])), C = v.cross(N, A); strip((s) => { const a = s * TAU, O = v.add(v.mul(A, Math.cos(a)), v.mul(C, Math.sin(a))); return { p: v.mad(c, O, rad), X: N, O }; }, () => wide, { segs: 20, dome: 0.15 }); };
  /** Long ends down the back, on the hair's net or, where there's none, from the head. at: from where, mm. */
  const ends = (at, long) => { for (const [g, l, t] of [[1, 1, 0], [-1, 0.86, 1.3]]) {
    if (L.falls) { const u0 = 5 + g * 0.9, k = 1.07e-3, lay = (q, n) => ({ p: [u0 + (q[0] * k) / L.across, (q[1] * k) / L.row, q[2] * k], n, more: [0, 1, 0], net: 3 }); const net = v.sub(at, L.on([0, 128, -58])), y0 = -Math.max(0, net[2]); // from the bow over the head to where the net begins, then with the hair
      if (y0 < -8) { const to = L.on([-g * 14, 158, -48]); strip((s) => { const d = v.unit(v.sub(v.mix(at, to, s), L.mid)), q = seat.on(d, 9), p = v.mix(at, s < 0.08 ? at : q.p, smooth(0, 0.25, s)); return { p: v.add(p, [-g * 3, 0, 0]), X: [1, 0, 0], O: v.unit([0, 1, 0.4]) }; }, () => 15, { segs: 12 }); }
      strip((s) => ({ p: [Math.sin(s * 7 + t) * 7 + g * s * 10, lerp(-18, long * l, s), 66 + 5 * Math.sin(s * 9 + t)], X: v.unit([1, 0, 0.35 * Math.sin(s * 6 + t)]), O: v.unit([-0.35 * Math.sin(s * 6 + t), 0, 1]) }), (s) => 15 * (s > 0.97 ? 0.8 : 1), { lay, segs: 26, levels: [[1, 1], [2, 2], [13, 2], [7, 2]] }); return; }
    const line = L.drape(g, [at, v.add(at, [g * 12, 18, 6]), v.add(at, [g * 20, 34, -14])], { long: long * 0.62 * l, to: () => 26 + 8 * g, side: "back", off: 12, bow: 12 }); strip((s) => { const q = line(s); return { p: v.add(q.p, [Math.sin(s * 7 + t) * 5, 0, 0]), X: v.unit([1, 0.3 * Math.sin(s * 6 + t), 0]), O: q.out }; }, () => 15, { segs: 24, swing: (s) => 0.55 * s * (1 - 0.6 * line(s).on), own: [[B.head, 0.45], [B.chest, 0.55]], levels: [[1, 1], [2, 2], [12, 2], [6, 2]] });
  } };
  if (seat.ends.length) { for (const e of seat.ends) { const lay = e.net && L.onNet(), p = e.net ? [0, e.net[1] + 4, 24] : v.mad(e.p, e.O, 12), O = e.net ? [0, 0, 1] : e.O, X = e.net ? [1, 0, 0] : e.X, T = e.net ? [0, 1, 0] : e.T; bow(p, O, X, 34, e.bones, lay); for (const g of [1, -1]) strip((s) => ({ p: v.add(p, v.add(v.mul(T, 4 + 105 * s * (g > 0 ? 1 : 0.85)), v.add(v.mul(X, g * (4 + 16 * s) + 3 * Math.sin(s * 6)), v.mul(O, 2 - 6 * s)))), X, O }), () => 12, { lay, own: e.bones, segs: 10 }); } return; }
  const k = seat.knot ?? seat.tie; if (k) { const back = v.unit(v.flat([0, 1, 0.1], k.N)), low = !(k.N[2] > 0.3), rad = k.r * (k.high ? 0.74 : 1); round(v.mad(k.c, k.N, k.high ? -2 : 2), k.N, rad, 9); const O = low ? v.unit([0, 0.7, 0.7]) : back, p = low ? v.add(k.c, [0, k.r * 0.1, k.r * 0.98]) : v.mad(k.c, back, rad + 1); bow(p, O, [1, 0, 0], 40); ends(v.mad(p, O, 3), 520); return; }
  // nothing to tie: a band over the head, and the bow behind
  strip((s) => { const a = lerp(-1.75, 1.75, s), q = seat.on([Math.sin(a), 0.02 + 0.16 * Math.abs(Math.sin(a)), Math.cos(a)], 2); return { p: q.p, X: [0, 1, 0], O: q.n }; }, () => 11, { segs: 30, levels: [[1, 1], [2, 2], [5, 2], [3, 2]] });
  const q = seat.on([0, 1, 0.42], 3); bow(q.p, v.unit(v.add(q.n, [0, 0.3, 0])), [1, 0, 0], 46); ends(v.mad(q.p, q.n, 4), 520);
}
