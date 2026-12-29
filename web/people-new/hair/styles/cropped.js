// Cut close to the head: short strokes lying from the crown out to the hairline. Coiled hair is a low nap of small coils.
import { lerp } from "../../../people/maths.js";
import { SHEET } from "../sheet.js";

export default function cropped(L) {
  const N = (a, b) => L.near(a, b), coils = L.of.coils, way = () => ({ end: L.on([5, 104, 104]), lift: coils ? 5 : 4, by: 0.3, soft: 0.4 }), lines = L.crown(way, coils ? { piece: "coils", size: 34, over: 3, swell: 0.4, rows: 14 } : { piece: "crop", size: 46, over: 5, swell: 0.8, rows: 14 });
  if (!coils) L.burns({ long: 26 }); if (coils) return L.tufts(110, (i) => { const line = lines[Math.floor(((i + L.r()) / 110) * (lines.length - 1))], q = line[Math.round(N(0.15, 1) * (line.length - 1))]; return { p: q.p, out: q.o }; }, { long: 8, wide: 9, sink: 0.5 });
  for (let i = 0; i < 90; i++) { // a few tufts standing off it, so its outline isn't a cap's
    const line = lines[Math.floor(((i + L.r()) / 90) * (lines.length - 1))], n = Math.max(1, Math.round(N(0.12, 0.95) * (line.length - 1))), q = line[n], d = line[n - 1].p.map((x, k) => x - q.p[k]), l = Math.hypot(...d) || 1, long = N(13, 24), turn = N(-0.3, 0.3), wide = N(11, 15);
    L.lock({ segs: 2, cross: 1, bulge: 0.06, piece: SHEET.tuft[i % 4], mirror: i % 3 > 0, wide: () => wide, at: (s) => ({ p: q.p.map((x, k) => x + (d[k] / l) * long * s + q.o[k] * (0.5 + 4.5 * s * (1 - 0.4 * s)) + (k ? 0 : turn * long * s)), out: q.o }), levels: [[1, 1], i % 2 ? null : [2, 1], null, null] });
  }
}
