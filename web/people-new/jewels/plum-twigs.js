// A crown of bare plum twigs, just in blossom, lying round the head on the hair.
import * as v from "../../people/vec.js";
import { TAU, lerp } from "../../people/maths.js";
import { KIND } from "../kinds.js";

export default function plumTwigs(S) {
  const { seat, card, rod, r } = S, ring = (a, off) => seat.on([Math.sin(a) * 0.96, 0.10 - Math.cos(a) * 0.80, 0.56 + 0.20 * Math.cos(a)], off), n = 11;
  for (const [ph, wob, off] of [[0, 0.05, 4], [2, 0.07, 6]]) { const pts = Array.from({ length: 27 }, (_, i) => { const a = (i / 26) * TAU, q = ring(a, off + 2 * Math.sin(a * 5 + ph)); return v.add(q.p, [0, 0, 55 * wob * Math.sin(a * 3 + ph)]); }); for (let i = 0; i < 26; i++) rod(pts[i], pts[i + 1], 1.9, 1.7, KIND.twig); } // two of them, wound together
  for (let i = 0; i < n; i++) { const a = ((i + 0.5 * r()) / n) * TAU - 0.15, q = ring(a, 7), next = ring(a + 0.12, 7), T = v.unit(v.sub(next.p, q.p)), out = v.unit(v.add(q.n, [0, 0, 0.1])), up = v.unit(v.cross(out, T)), plum = i % 3 !== 1; card(plum ? "plum" : "wreath", v.mad(q.p, up[2] > 0 ? up : v.mul(up, -1), plum ? 5 : 8), out, plum ? lerp(76, 90, r()) : 54, { up: up[2] > 0 ? up : v.mul(up, -1), turn: (r() - 0.5) * 0.5 + (plum ? 0.1 : -0.4), flip: r() < 0.5, dome: 0.10, cols: 6 }); }
  for (const g of [1, -1]) for (const [a, long, lean] of [[1.15, 74, 0.35], [1.55, 58, 0.75]]) { // and a few that weren't bent in, standing up at either side
    const q = ring(g * a, 6), up = v.unit([g * lean, 0.10, 1]), out = v.unit(v.flat([g * 0.45, -0.9, 0], up)), tip = v.mad(q.p, up, long * 0.8); rod(q.p, v.mad(q.p, up, long * 0.45), 1.7, 1.1, KIND.twig); card("plum", v.mad(q.p, up, long * 0.52), out, long, { up: v.unit(v.cross(up, out)), flip: g < 0, turn: 0, dome: 0.08 }); rod(v.mad(q.p, up, long * 0.45), tip, 1.1, 0.6, KIND.twig); }
}
