// Gathered softly at the nape into one very thick braid, down past the waist.
import { lerp, smooth } from "../../../people/maths.js";
import { parted, wisps, tied } from "../ways.js";

export default function longBraid(L) {
  parted(L, { end: (t) => [lerp(16, 0, t), 146, -52], via: (t) => [lerp(80, 0, t), lerp(68, 170, t), lerp(16, 24, t)], lift: 13, under: [0, 156, 6], part: [0, 130, 92] });
  const long = 800, wide = (s) => lerp(74, 44, s) * lerp(0.7, 1, smooth(0, 0.08, s)) * lerp(0.62, 1, smooth(1, 0.94, s));
  L.plait((s) => ({ p: [0, -34 + s * long, 3], T: [0, 1, 0], X: [1, 0, 0], O: [0, 0, 1] }), wide, long, { lay: L.onNet() }); tied(L, long - 40, 13, 140);
  L.ends = [{ net: [0, long - 40], r: 15 }]; wisps(L);
}
