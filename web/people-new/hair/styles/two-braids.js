// Parted in the middle, two long thick braids from behind the ears, brought forward over the shoulders and down the breast.
import { lerp, smooth } from "../../../people/maths.js";
import * as v from "../../../people/vec.js";
import { parted, wisps } from "../ways.js";

export default function twoBraids(L) {
  parted(L, { end: (t) => [lerp(62, 44, t), lerp(112, 124, t), lerp(-50, -58, t)], via: (t) => [lerp(82, 30, t), lerp(70, 158, t), lerp(20, -50, t ** 1.6)], lift: 11, under: [0, 156, 6], part: [0, 150, -46], halved: true });
  for (const g of [1, -1]) { // from behind the ear, round the side of the neck, over the collarbone
    const from = [[g * 52, 118, -40], [g * 62, 112, -58], [g * 70, 98, -80], [g * 74, 76, -100]].map((p) => L.on(p)), line = L.drape(g, from, { long: 520, to: () => 84, off: 6, bow: 26 }), long = line.long;
    const place = (s) => { const q = line(s), T = v.unit(v.sub(line(Math.min(1, s + 0.02)).p, line(Math.max(0, s - 0.02)).p)), O = v.unit(v.flat(q.out, T)); return { p: q.p, T, O, X: v.cross(T, O) }; };
    const end = 0.86, lay = L.before(line), held = (q, n, T) => lay(q, n, T, end);
    L.plait((s) => place(s * end), (s) => lerp(46, 30, s) * lerp(0.75, 1, smooth(0, 0.1, s)) * lerp(0.6, 1, smooth(1, 0.93, s)), long * end, { lay: L.before(line, end) });
    (L.ends ??= []).push({ ...place(end), g, r: 12, bones: L.rides(line(end).y) }); L.band((s) => v.mad(place(end + 0.018 * s).p, place(end).O, 6), () => 10, { lay: held, out: place(end).X });
    for (let i = 0; i < 6; i++) { const x = L.near(-7, 7), far = L.near(0.93, 1.0); L.lock({ segs: 5, piece: L.one(i < 3 ? L.of.mid : L.of.stray), wide: () => (i < 3 ? 24 : 14), at: (s) => { const f = place(lerp(end + 0.01, far, s)); return { p: v.add(f.p, v.add(v.mul(f.X, x * (1 + s * 0.6)), v.mul(f.O, 5 + i))), out: f.O }; }, bones: (s) => L.rides(line(lerp(end, far, s)).y), swing: () => 0.32, levels: [[1, 1], [2, 2], i ? null : [5, 2], i ? null : [3, 2]] }); }
  }
  wisps(L);
}
