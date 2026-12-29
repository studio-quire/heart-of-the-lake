// Long straight hair, with a full fringe over the brow and longer locks beside the cheeks.
import { lerp, smooth } from "../../../people/maths.js";
import * as v from "../../../people/vec.js";
import { ON } from "../kit.js";
import { SHEET } from "../sheet.js";
import loose from "./loose.js";

export default function fringe(L) {
  const N = (a, b) => L.near(a, b), K = L.of;
  loose(L, { wave: 0.5, front: [[0.12, 0.92, 280, 32, "broad", 82], [0.15, 0.94, 310, 34, "broad", 94], [0.10, 0.90, 110, 20, "mid", 78], [0.12, 0.86, 70, 14, "mid", 80], [0.18, 0.94, 270, 16, "thin", 108]] });
  // from a line over the crown, down the forehead to just above the eyes, a little shorter in the middle
  const line = (x, stand, low = 0) => { const A = L.on([x * 26, 46, 104]), S = L.skinAt([x * 60, -40 + 34 * x * x, 19 - 17 * x * x - low]), B = v.mad(S.p, S.n, 5 + stand * 0.5), a = v.unit(v.sub(A, L.mid)), b = v.unit(v.sub(B, L.mid)), far = v.len(v.sub(B, L.mid)); return (s) => { const d = v.unit(v.mix(a, b, s)), p = v.mad(L.mid, d, lerp(L.reach(d) + 6 + stand, far, smooth(0.45, 1, s))); return { p, out: v.unit(v.mix(L.out(p), S.n, 0.5 * s)) }; }; };
  L.sheet(8, 14, (s, cx) => { const x = cx * 2 - 1, f = line(x, 2, 4 * Math.sin(cx * 23))(s); return { p: L.m.face(f.p), n: L.m.way(f.out), more: L.m.way([0, 0, -1]), open: 0.85, tex: [cx * 1.5, s * 1.1, ON[K.coils ? "coils" : "mass"] + 0.4, smooth(0, 0.14, 1 - Math.abs(x)) * smooth(-0.02, 0.2, s) * smooth(1.05, 0.72, s)], bones: L.onHead }; }, [[1, 1], [2, 2], [4, 4], [4, 4]]);
  for (let i = 0; i < 19; i++) { const x = ((i + N(0.2, 0.8)) / 19) * 2 - 1, stand = N(2, 6), f = line(x + N(-0.05, 0.05), stand, N(-5, 5)), fine = i % 5 === 4; L.lock({ segs: 8, piece: L.one(fine ? SHEET.wisp.slice(0, 5) : SHEET.straight.slice(2, 5)), wide: ((w) => (s) => w * lerp(0.6, 1, smooth(0, 0.5, s)))(fine ? 9 : N(13, 20)), at: f, shown: (s) => smooth(-0.02, 0.25, s), levels: [[1, 1], [4, 2], null, null] }); }
}
