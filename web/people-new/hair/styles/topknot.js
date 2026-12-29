// All drawn up into one full, slightly loose knot standing on the crown.
import { lerp, smooth } from "../../../people/maths.js";
import * as v from "../../../people/vec.js";
import { gathered, wisps, loop } from "../ways.js";

export default function topknot(L) {
  const on = L.on, c = on([0, 112, 110]);
  gathered(L, (q) => { const back = smooth(0.2, 0.8, q); return { end: on([14 * (1 - smooth(0.9, 1, q)), lerp(100, 126, back), lerp(107, 96, back)]), lift: lerp(4, 11, smooth(0.05, 0.4, q)) * (1 - 0.4 * smooth(0.7, 1, q)), drop: 8 * smooth(0.1, 0.45, q) * (1 - smooth(0.6, 0.9, q)) }; });
  L.roll(loop(c, [19, 0, 2], [0, 18, -7], 0, 1), () => 9, { segs: 14, round: 7, twist: 0.6, ends: 0 });
  L.bun(v.add(c, [0, 2, 8]), v.unit([0, 0.35, 1]), 45, { high: 0.9, turn: 2.2 }); wisps(L);
}
