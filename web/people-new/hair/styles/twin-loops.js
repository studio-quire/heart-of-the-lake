// Two tall standing loops of smooth hair on the crown, the rest falling long behind.
import { lerp, smooth } from "../../../people/maths.js";
import * as v from "../../../people/vec.js";
import halfUp from "./half-up.js";
import { SHEET } from "../sheet.js";

export default function twinLoops(L) {
  halfUp(L, { knot(c) {
    for (const g of [1, -1]) { const a = v.unit([g * 0.62, 0.10, 0.80]), side = v.unit(v.sub([g, 0, 0], v.mul(a, v.dot(a, [g, 0, 0])))), foot = v.add(c, [g * 9, 0, -4]), at = (s) => { const t = lerp(-0.42, 0.42, s) * 2 * Math.PI, r = Math.cos(t / 2) ** 0.9; return v.add(foot, v.add(v.mul(a, 96 * Math.cos(t / 2) ** 1.0 * (0.5 + 0.5 * Math.cos(t))), v.add(v.mul(side, 40 * Math.sin(t) * r), [0, 8 * Math.sin(t), 0]))); };
      const thick = (s) => 11.5 * lerp(0.62, 1, Math.sin(Math.PI * s) ** 0.6); L.roll(at, thick, { segs: 30, round: 10, flat: 0.75, twist: 0.3, fine: 1, ends: 0, tight: 0.7, steer: () => [0, 1, 0] });
      for (let i = 0; i < 3; i++) { const x = L.near(-0.5, 0.5); L.lock({ segs: 18, piece: L.one(i ? L.of.stray : SHEET.straight.slice(2, 4)), wide: () => (i ? 7 : 13), bulge: 0.05, at: (s) => { const p = at(s), o = v.unit(v.sub(p, v.mad(foot, a, 52))); return { p: v.add(v.mad(p, o, thick(s) + (i ? 2 : 0.4)), [0, x * 14, 0]), out: o }; }, levels: [[1, 1], null, null, null] }); } }
    L.bun(v.add(c, [0, 2, -6]), v.unit([0, 0.5, 0.86]), 25, { high: 0.8, strands: 4, over: 1 });
  } });
}
