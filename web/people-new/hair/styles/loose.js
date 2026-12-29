// Very long loose hair, parted in the middle: behind the shoulders, with a lock or two let over the front of each.
import { lerp, smooth } from "../../../people/maths.js";
import { falling, parted } from "../ways.js";

/** front: the locks before the shoulders, [t along the part, how far down the side they let go, mm long, wide, broad/mid/thin/stray, how far out]. They let go below the jaw: from the temple they'd go straight to the breast, across a whole face seen from beside it, as whoever marries them does; wave: how much it all waves. */
export const FRONT = [[0.08, 0.92, 310, 36, "broad", 84], [0.05, 0.88, 280, 26, "mid", 72], [0.12, 0.94, 330, 34, "broad", 100], [0.03, 0.80, 240, 11, "stray", 66], [0.15, 0.94, 270, 15, "thin", 112]];
export default function loose(L, { front = FRONT, wave = 0.8, much = 1.2, ...more } = {}) {
  const K = L.of, N = (a, b) => L.near(a, b), side = parted(L, { end: (t) => [lerp(80, 0, t ** 1.6), lerp(44, 140, t ** 0.7), -66], via: (t) => [lerp(80, 0, t), lerp(24, 167, t ** 0.85), lerp(8, 32, t)] /* back over the temple first, so that an eye is seen from beside it */, under: [0, 150, 40], low: 1, ...more });
  falling(L, { down: 6.9, much, wave, high: -0.05 });
  for (const g of [1, -1]) {
    const over = (t, s0, n = 6) => Array.from({ length: n + 1 }, (_, i) => side(g, t, lerp(0.05, s0, i / n), 4 + i * 0.6));
    for (const [t, s0, long, wide, set, x] of front) L.hung(L.drape(g, over(t, s0), { long: long * N(0.92, 1.08) * (K.coils ? 0.62 : 1), to: () => x * N(0.95, 1.05) }), { wide, piece: L.one(K[set]), curl: 6 * K.waves * wave, shown: (s) => smooth(0, 0.20, s) /* from the parting it comes in stroke by stroke: with square roots they lay across it like a strap */ });
    for (const [t, long, x] of [[0.16, 200, 92], [0.24, 230, 104], [0.33, 240, 96], [0.42, 250, 84]]) L.hung(L.drape(g, over(t, 0.86), { long: long * (K.coils ? 0.7 : 1), to: () => x, side: "back", bow: 4 }), { wide: N(34, 46), piece: L.one(K.broad), curl: 4 * K.waves * wave, segs: 12, shown: (s) => Math.min(smooth(0, 0.24, s), smooth(1.02, 0.45, s)), open: () => 0.8 }); // behind the ears and down over the shoulders to the rest
  }
}
