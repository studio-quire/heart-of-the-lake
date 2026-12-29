// A small knot on the crown, the rest falling loose to the waist.
import { gathered, falling, loop } from "../ways.js";
import { lerp, smooth } from "../../../people/maths.js";
import * as v from "../../../people/vec.js";

/** knot(c): what's on the crown, if not a small knot. */
export default function halfUp(L, { knot } = {}) {
  const on = L.on, K = L.of; gathered(L, (q) => { const back = smooth(0.18, 0.56, q); return { end: on([lerp(6, 9, back), lerp(104, 128, back), lerp(108, 98, back)]), lift: lerp(3, 11, smooth(0.06, 0.34, q)), drop: 13 * smooth(0.12, 0.40, q) }; }, { reach: 0.6, locks: 5 });
  let i = 0; L.mane({ arc: 1.75, wide: 80, tiles: 2.5 }); const c = on([0, 114, 120]);
  L.roll(loop(on([0, 110, 108]), [18, 0, 2], [0, 16, -8], 0, 1.0), () => 9.5, { segs: 18, round: 9, twist: 0.6, ends: 0 });
  if (knot) { L.knot = { c, N: v.unit([0, 0.35, 1]), r: 24, high: 26 }; knot(c); } else L.bun(v.add(c, [0, 2, 2]), v.unit([0, 0.35, 1]), 32, { high: 1.0, turn: 0.8, strands: 4 });
  falling(L, { down: 5.7, wave: 0.9 });
  for (const g of [1, -1]) for (const [q, long, x, wide] of [[0.665, 215, 88, 30], [0.70, 235, 98, 36], [0.745, 240, 88, 36], [0.80, 230, 72, 34]]) { const r = L.hairline(q), a = [g * r[0], r[1] + 4, r[2] + 34], b = [g * (r[0] + 3), r[1] + 9, r[2] + 4]; // from behind the ears, over the shoulders to the rest
    L.hung(L.drape(g, [v.mad(a, L.out(a), 7), v.mad(b, L.out(b), 7)], { long, to: () => x, side: "back", bow: 5 }), { wide, piece: L.one(i++ % 2 ? K.broad : K.mid), curl: 5 * K.waves, segs: 12, shown: (s) => Math.min(smooth(0, 0.16, s), smooth(1.02, 0.45, s)), open: () => 0.86 }); }
  for (const g of [1, -1]) for (const [q, long, wide, set] of [[0.40, 260, 26, K.mid], [0.37, 190, 18, K.stray], [0.33, 140, 14, K.stray], [0.22, 95, 10, K.stray]]) L.loose(g, q, { long: long * L.near(0.85, 1.1), wide, piece: L.one(set), bow: 11, into: -6 });
}
