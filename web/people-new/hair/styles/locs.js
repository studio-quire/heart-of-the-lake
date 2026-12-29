// Long locs, each as thick as a finger, from the brow back over the head and falling free, some before the shoulders.
import { lerp, smooth } from "../../../people/maths.js";
import * as v from "../../../people/vec.js";

export default function locs(L) {
  const N = (a, b) => L.near(a, b), lay = L.onNet(), loc = { piece: "loc", round: 6, twist: 0, fine: 0.5, ends: 0.03, tight: 0.75, levels: [[1, 1], [2, 2], [7, 3], [4, 3]] }, ends = [];
  L.crown((q) => ({ end: L.on([6, 142, 60]), lift: 2, by: 0.3 }), { piece: "coils", size: 40, over: 3, swell: 0.4 }); // the hair they grow from
  for (const g of [1, -1]) for (const [row, n] of [[0, 7], [1, 6]]) for (let i = 0; i < n; i++) { // over the head: from the hairline, and a second row from the crown lying on the first
    const t = (i + N(0.3, 0.7)) / n, h = row ? L.on([g * lerp(4, 74, t), lerp(40, 66, t), lerp(100, 40, t)]) : L.hairline(0.40 * t ** 0.9), a = v.unit(v.sub(row ? h : [g * h[0], h[1] + 2, h[2] + 1], L.mid)), over = t * 1.30, m = v.unit([g * Math.sin(over), 0.25, Math.cos(over)]), b = v.unit(v.sub(L.on([g * lerp(4, 72, t), lerp(158, 104, t ** 1.6), -40]), L.mid)), bend = v.sub(v.mul(m, 2), v.mul(v.add(a, b), 0.5)), lift = 7 + row * 8 + N(0, 4), ph = N(0, 6), thick = N(6.5, 8.5);
    L.roll((s) => { const d = v.unit(v.add(v.add(v.mul(a, (1 - s) ** 2), v.mul(bend, 2 * s * (1 - s))), v.mul(b, s * s))); return v.add(v.mad(L.mid, d, L.reach(d) + lift * smooth(0, 0.2, s) + 1), [Math.sin(s * 6 + ph) * 2.5, 0, Math.cos(s * 5 + ph) * 2.5]); }, (s) => thick * lerp(0.6, 1, smooth(0, 0.15, s)), { ...loc, segs: 14, along: 1.3 });
  }
  const k = 1.07; for (let i = 0; i < 27; i++) { const layer = i % 3, n = 9, x = ((Math.floor(i / 3) + 0.5 + (layer - 1) * 0.33) / n) * 2 - 1, far = N(560, 690) - 90 * x * x, drift = N(-14, 14), ph = N(0, 6), thick = N(6.2, 8.2), z0 = 4 + layer * 9; // down the back, on the net
    L.roll((s) => [x * lerp(76, 104, smooth(0, 0.5, s)) * k + drift * s + Math.sin(s * 5 + ph) * 5, lerp(-30, far, s), z0 + 3 * Math.sin(s * 4 + ph)], (s) => thick * lerp(1, 0.75, smooth(0.8, 1, s)), { ...loc, segs: 20, along: far / 150, lay, out: [1, 0, 0], levels: [[1, 1], [2, 2], layer === 2 ? null : [10, 3], layer === 0 ? null : [5, 3]] }); }
  for (const g of [1, -1]) for (const [y, x, long] of [[56, 74, 400], [70, 92, 350], [48, 58, 330], [64, 108, 440]]) { // before the shoulders
    const from = [[g * 60, y - 22, 66], [g * 78, y - 6, 34], [g * 84, y, -4], [g * 82, y + 2, -40]].map((p) => v.mad(L.on(p), L.out(L.on(p)), 8)), line = L.drape(g, from, { long: long * N(0.9, 1.1), to: () => x, off: 8, bow: 8 }), thick = N(6.2, 8);
    L.roll((s) => line(s).p, (s) => thick * lerp(1, 0.75, smooth(0.85, 1, s)), { ...loc, segs: 24, along: line.long / 150, steer: (s) => line(s).out, lay: L.before(line), levels: [[1, 1], [2, 2], [12, 3], [6, 3]] });
  }
}
