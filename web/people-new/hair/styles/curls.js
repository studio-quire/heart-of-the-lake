// A short head of loose round curls.
import { lerp, smooth } from "../../../people/maths.js";
import * as v from "../../../people/vec.js";
import { SHEET } from "../sheet.js";

export default function curls(L) {
  const N = (a, b) => L.near(a, b), tight = L.of.coils, lines = L.crown((q) => ({ end: L.on([0, 84, 122]), lift: 20 - 7 * smooth(0.55, 1, q), by: 0.22, soft: 0.25, keep: 1 }), { piece: tight ? "coils" : "waves", size: tight ? 60 : 84, over: 4, rows: 14, swell: 5 }), top = lines[0].length - 1;
  // round ones all over, each leaning its own way out from the head, the last ones over the brow and nape hanging
  const spots = [], far = (q) => spots.every((p) => v.dist(p, q) > 17); for (let i = 0; i < 1400 && spots.length < 120; i++) { const line = lines[Math.floor(L.r() * lines.length)], q = line[Math.round(top * lerp(0.10, 1, Math.sqrt(L.r())))]; if (!far(q.p)) continue; spots.push(q.p);
    const out = v.unit(v.add(q.o, [N(-0.35, 0.35), N(-0.35, 0.35), N(-0.25, 0.35)])), side = v.unit(v.flat([N(-1, 1), N(-1, 1), N(-0.4, 0.4)], out)), size = N(25, 37) * (tight ? 0.8 : 1), c = v.mad(q.p, q.o, N(1, 9)), n = spots.length;
    L.lock({ segs: 3, cross: 3, bulge: 0.22, round: 0.7, piece: L.one(tight ? SHEET.puff : SHEET.ring), mirror: n % 2 > 0, wide: () => size, at: (s) => ({ p: v.add(v.mad(c, side, (s - 0.5) * size), v.mul(out, 5 * Math.sin(Math.PI * s))), out }), open: (s) => 0.9, levels: [[1, 1], n % 3 ? null : [3, 3], n % 5 ? null : [3, 3], n % 4 ? null : [3, 3]] }); }
  for (const g of [1, -1]) for (const [q, long, wide] of [[0.03, 52, 24], [0.13, 58, 27], [0.22, 60, 25], [0.31, 66, 28], [0.39, 78, 30], [0.44, 80, 28], [0.70, 74, 30], [0.79, 70, 28], [0.88, 66, 30], [0.97, 62, 30]]) {
    const r = L.hairline(q), a = v.unit(L.out([g * r[0], r[1], r[2]])), root = v.add([g * r[0], r[1], r[2]], v.add(v.mul(a, 11), [0, q < 0.35 ? 8 : 0, 15])), l = long * N(0.85, 1.1); L.lock({ segs: 7, cross: 2, piece: L.one(tight ? SHEET.puff : SHEET.ringlet), mirror: L.r() < 0.5, wide: () => wide, bulge: 0.2, round: 0.6, swing: (s) => 0.12 * s * s, at: (s) => ({ p: v.add(root, v.add(v.mul(a, 9 * Math.sin(s * 2.6)), [g * 4 * s, 0, -l * s])), out: a }), levels: [[1, 1], [2, 2], [7, 2], [4, 2]] }); }
}
