// Ear-length hair, thick, swept back from the face, ending loosely at the nape.
import { lerp, smooth, TAU } from "../../../people/maths.js";
import * as v from "../../../people/vec.js";
import { SHEET } from "../sheet.js";

/** So far does it go in one sweep that with fewer rows from afar the skull came through. */
const levels = [[1, 1], [1, 2], [2, 2], [2, 2]];
export default function swept(L) {
  const N = (a, b) => L.near(a, b), K = L.of, on = L.on, pieces = K.waves > 0.8 ? K : { broad: SHEET.straight.slice(0, 2), mid: SHEET.straight.slice(2, 4), thin: SHEET.straight.slice(4), stray: SHEET.wisp.slice(0, 6) };
  const way = (q, more = 0, down = 0, up = 0) => { const side = smooth(0.0, 0.42, q), low = smooth(0.5, 0.8, q); return { end: on([lerp(lerp(3, 58, side), 40 * (1 - q), low), lerp(lerp(156, 118, side), 148 + up * 0.15, low), lerp(lerp(-20, -44, side), up - 66, low) - down]), lift: lerp(lerp(24, 13, side), 7, low) + more, by: 0.22, keep: 0.75, drop: 16 * smooth(0.05, 0.4, q) * (1 - smooth(0.6, 0.85, q)) }; };
  if (K.coils) { L.crown((q) => way(q, 0, 0, 50), { piece: "coils", size: [58, 100], swell: 3, levels }); const lines = L.crown((q) => way(q, 3, 0, 50), { piece: "coils", size: 60, thin: 1 }); return L.tufts(90, () => { const line = L.one(lines), q = line[Math.round((0.25 + 0.75 * L.r()) * (line.length - 1))]; return { p: q.p, out: q.o }; }, { long: 18, wide: 20, sink: 0.4 }); }
  L.crown((q) => way(q, 0, 0, 50) /* at the nape it goes up under the rest: ending below it, the two stood apart and a collar showed between */, { levels }); L.burns({ long: 30 });
  for (const g of [1, -1]) {
    for (let i = 0; i < 10; i++) { const q = ((i + N(0.1, 0.9)) / 10) * 0.42; // locks combed back over it, tip first at the hairline no longer: these run on past its end, and turn out
      const f = L.path(g, q, { from: N(-3, 5), ph: N(0, TAU), wander: N(1, 3), ...way(q, N(2, 6), N(-4, 6)) }), o = 0.74, out = N(8, 24), wide = N(22, 38); L.lock({ segs: 12, piece: L.one(i % 2 ? pieces.mid : pieces.broad), mirror: g > 0, wide: (s) => wide * lerp(0.45, 1, smooth(0, 0.35, s)), shown: (s) => smooth(-0.02, 0.12, s), at: (s) => { const u = Math.min(1, s / o), p = f(u), T = v.unit(v.sub(f(1), f(0.92))), e = Math.max(0, (s - o) / (1 - o)), n = L.out(p); return { p: v.add(v.mad(p, T, e * 46), v.mul(n, out * e * e)), out: n }; }, levels: [[1, 1], [3, 2], i % 3 ? null : [6, 2], i % 3 ? null : [4, 2]] }); }
    for (let i = 0; i < 9; i++) { const q = N(0.02, 0.42), f = L.path(g, q, { from: N(-3, 5), ph: N(0, TAU), wander: N(2, 5), ...way(q, N(5, 10)) }), wide = N(7, 12); L.lock({ segs: 12, cross: 1, bulge: 0, piece: L.one(pieces.stray), wide: () => wide, at: (s) => { const p = f(s); return { p, out: L.out(p) }; }, levels: [[1, 1], null, null, null] }); }
    for (const [q, long, wide] of [[0.10, 62, 9], [0.24, 60, 8], [0.36, 55, 9]]) L.loose(g, q, { long: long * N(0.85, 1.15), wide, piece: L.one(pieces.stray), curl: 4, bow: 9 });
    for (let i = 0; i < 9; i++) { const q = lerp(0.58, 1, (i + N(0.2, 0.8)) / 9), r = L.hairline(q), a = L.out([g * r[0], r[1], r[2]]), root = v.add([g * r[0], r[1], r[2]], v.add(v.mul(a, 8), [0, 0, 26])), l = N(50, 74) * (1 - 0.42 * smooth(0.70, 0.86, q)) /* short at the nape, or their tips came out through a collar */, flick = N(6, 20), wide = N(20, 32); // the ends of it behind the ears and at the nape, turning out
      L.lock({ segs: 7, piece: L.one(i % 3 ? pieces.mid : pieces.thin), mirror: i % 2 > 0, wide: () => wide, shown: (s) => smooth(-0.02, 0.25, s), at: (s) => ({ p: v.add(root, v.add(v.mul(a, 5 * Math.sin(s * 2.2) + flick * s ** 3), [g * N(-1, 1), 0, -l * s])), out: a }), levels: [[1, 1], [3, 2], i % 2 ? null : [7, 2], i % 2 ? null : [4, 2]] }); }
  }
}
