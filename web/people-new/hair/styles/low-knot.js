// Parted in the middle, soft wings over the tops of the ears, gathered in one heavy coil at the nape.
import { lerp } from "../../../people/maths.js";
import * as v from "../../../people/vec.js";
import { parted, wisps } from "../ways.js";

export default function lowKnot(L) {
  parted(L, { end: (t) => [6 * (1 - t), 152, -34], via: (t) => [lerp(80, 0, t), lerp(66, 168, t), lerp(22, 30, t)], lift: 12, under: [0, 156, 6], part: [0, 130, 92] });
  L.bun(L.on([0, 156, -46]), v.unit([0, 1, -0.32]), 44, { high: 0.62, turn: 0.6 }); wisps(L);
}
