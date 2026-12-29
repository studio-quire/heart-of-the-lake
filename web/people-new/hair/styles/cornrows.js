// Braided close to the head from brow to nape, in rows with the scalp between them, falling long behind in thin plaits.
import { lerp, smooth } from "../../../people/maths.js";
import * as v from "../../../people/vec.js";

export default function cornrows(L) {
  const N = (a, b) => L.near(a, b), rows = 6;
  for (const g of [1, -1]) for (let i = 0; i < rows; i++) {
    const t = (i + 0.36) / rows, over = t * 1.36, h = L.hairline(0.41 * t ** 0.85), a = v.unit(v.sub([g * h[0], h[1] + 2, h[2] + 1], L.mid)), m = v.unit([g * Math.sin(over), 0.1, Math.cos(over)]), b = v.unit(v.sub(L.on([g * lerp(5, 50, t), lerp(150, 118, t ** 2), -34]), L.mid)), bend = v.sub(v.mul(m, 2), v.mul(v.add(a, b), 0.5)), wide = lerp(16, 13, t); // from the brow, through m over the head, to the nape
    const line = (s) => { const d = v.unit(v.add(v.add(v.mul(a, (1 - s) ** 2), v.mul(bend, 2 * s * (1 - s))), v.mul(b, s * s))); return v.mad(L.mid, d, L.reach(d)); };
    L.lock({ segs: 16, cross: 2, piece: "row", size: [1, 1.15], wide: (s) => wide * (0.45 + 0.55 * smooth(0, 0.12, s)), bulge: 0.26, round: 0.8, at: (s) => { const on = L.skinAt(line(s)); return { p: v.mad(on.p, on.n, 2.4), out: on.n }; }, levels: [[1, 1], [1, 2], [2, 2], [2, 2]] /* they lie so close that a longer step goes under the scalp, and from eight metres she had none */ });
  }
  for (let i = 0; i < 17; i++) { const x = ((i + 0.5) / 17) * 2 - 1, end = 5.9 - 0.9 * Math.abs(x) + N(-0.7, 0.3), wide = N(0.013, 0.016); L.fall(5 + x * 4.2, { slim: 0.8, piece: "plait", size: [1, 3], wide, end, top: lerp(-0.12, 0.05, x * x), out: N(0, 0.020), amp: N(0.004, 0.010), drift: N(-0.7, 0.7), bulge: 0.3, segs: 18, shown: () => 1, levels: [[1, 1], [3, 2], i % 2 ? [9, 2] : null, [6, 2]] }); }
  for (const g of [1, -1]) L.loose(g, 0.39, { long: 250, wide: 13, piece: "plait", size: [1, 2], curl: 2, bow: 7, into: -8, up: 2 });
}
