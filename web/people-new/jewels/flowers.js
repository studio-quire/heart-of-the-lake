// Fresh flowers above one ear, red and pink and white, and a few white ones on the other side.
import * as v from "../../people/vec.js";

export default function flowers(S) {
  const { seat, card, peony } = S, place = (way, off) => { const q = seat.on(way, off); return { p: q.p, out: v.unit(v.add(q.n, [0.12 * Math.sign(way[0]), -0.45, 0.05])) }; };
  const a = place([0.88, 0.02, 0.56], 1), b = place([0.88, 0.42, 0.34], 2), c = place([0.66, 0.10, 0.86], 2), d = place([0.92, 0.02, 0.24], 3), e = place([0.62, 0.52, 0.74], 2), f = place([-0.82, 0.20, 0.60], 3);
  card("jasmine", e.p, e.out, 42, { turn: 0.9, dome: 0.15 }); card("jasmine", v.mad(d.p, d.out, 1), d.out, 34, { turn: 3.0, dome: 0.15 }); card("camellia", v.mad(b.p, b.out, 3), b.out, 50, { dome: 0.22, turn: -0.3 });
  peony(a.p, a.out, 28, 0); peony(c.p, c.out, 21, 2); card("jasmine", f.p, f.out, 40, { turn: -0.6, flip: true, dome: 0.15 });
}
