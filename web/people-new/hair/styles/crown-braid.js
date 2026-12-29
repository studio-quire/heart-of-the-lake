// A thick braid wound all the way round the head like a wreath, over hair drawn smoothly to it.
import { lerp, smooth, TAU } from "../../../people/maths.js";
import * as v from "../../../people/vec.js";
import { parted, wisps } from "../ways.js";

export default function crownBraid(L) {
  parted(L, { end: (t) => [lerp(40, 0, t), lerp(142, 160, t), lerp(-26, -24, t)], via: (t) => [lerp(80, 0, t), lerp(66, 168, t), lerp(26, 34, t)], lift: 9, under: [0, 156, 6], part: [0, 130, 92] });
  const ring = (a) => { const d = v.unit([Math.sin(a) * 1.0, 0.18 - Math.cos(a) * 0.86, 0.52 + 0.42 * Math.cos(a) + 0.02]); return v.mad(L.mid, d, L.reach(d) + 7); }, n = 96, pts = Array.from({ length: n }, (_, i) => ring((i / n) * TAU)), long = pts.reduce((a, p, i) => a + v.dist(p, pts[(i + 1) % n]), 0);
  const place = (s) => { const a = (s + 0.5) * TAU, p = ring(a), T = v.unit(v.sub(ring(a + 0.03), ring(a - 0.03))), O = v.unit(v.flat(L.out(p), T)); return { p, T, O, X: v.cross(T, O) }; };
  L.plait(place, () => 36, long); wisps(L);
}
