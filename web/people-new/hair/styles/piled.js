// Piled high in soft loops, the rest let fall in waves.
import { gathered, falling, loop, full } from "../ways.js";
import { lerp, smooth } from "../../../people/maths.js";
import { HERS } from "../kit.js";
import * as v from "../../../people/vec.js";

export default function piled(L, { fall = true, puff = 1, big = 1 } = {}) {
  const on = L.on, k = (L.skull[1] / HERS[1][1]) * big, K = L.of;
  gathered(L, (q) => { const side = smooth(0.12, 0.55, q), under = smooth(0.62, 0.95, q); return { end: on([lerp(lerp(8 + 30 * q, 44, side), 26 * (1 - smooth(0.85, 1, q)), under), lerp(lerp(112, 128, side), 146, under), lerp(lerp(104, 44, side), 2, under)]), lift: lerp(lerp(5, 11, side), 7, under), drop: 12 * smooth(0.1, 0.45, q) * (1 - smooth(0.62, 0.95, q)) }; }, { puff });
  if (K.coils) { for (const [c, r] of [[[4, 128, 112], [48, 46, 40]], [[0, 160, 68], [50, 36, 44]], [[0, 150, 22], [44, 32, 34]]]) L.puff(on(c), r.map((x) => x * k), { tufts: 34, size: 62 }); } else {
  // Broad straps of hair turned over the crown and tucked in again, overlapping like petals: each a loop in an upright plane, turned `yaw` from straight back
  const strap = ([x, y, z], yaw, [deep, high], half, { from = -0.10, to = 0.58, thin = 0.42, twist = 0.7, tilt = 0, over = 2 } = {}) => {
    const c = on([x, y, z]), a = v.mul([Math.sin(yaw), -Math.cos(yaw), 0], deep * k), b = v.mul(v.unit([tilt, 0.15, 1]), high * k), f = loop(c, a, b, from, to); L.roll(f, full(half * k, 0.6), { flat: thin, twist, segs: 18 });
    for (let i = 0; i < 2; i++) { const off = L.near(2.5, 7), side = L.near(-0.5, 0.5) * half * k, S = [Math.cos(yaw), Math.sin(yaw), 0], a0 = L.near(0.05, 0.3), a1 = a0 + L.near(0.35, 0.6), w = L.near(8, 13); L.lock({ segs: 12, piece: L.one(K.stray), wide: () => w, bulge: 0, at: (s) => { const t = lerp(a0, a1, s), p = f(t), o = v.unit(v.sub(p, c)); return { p: v.add(v.mad(p, o, full(half * k, 0.6)(t) * thin + off * Math.sin(Math.PI * (0.15 + 0.85 * s))), v.mul(S, side)), out: v.add(o, v.mul(S, 0.5)) }; }, levels: [[1, 1], null, null, null] }); } // hairs that have come loose
    for (let i = 0; i < over; i++) { const side = L.near(-0.7, 0.7) * half * k, S = [Math.cos(yaw), Math.sin(yaw), 0], w = L.near(16, 26) * k; L.lock({ segs: 16, piece: L.one(K.mid), mirror: i > 0, wide: () => w, bulge: 0.08, at: (s) => { const t = lerp(0.03, 0.97, s), p = f(t), o = v.unit(v.sub(p, c)); return { p: v.add(v.mad(p, o, full(half * k, 0.6)(t) * thin * Math.sqrt(1 - (side / half / k) ** 2) + 0.4), v.mul(S, side * full(1, 0.6)(t))), out: v.add(o, v.mul(S, side / half / k * 0.5)) }; }, shown: (s) => smooth(0, 0.18, Math.min(s, 1 - s)), levels: [[1, 1], [4, 2], null, null] }); }
  };
  L.roll(loop(on([0, 122, 80]), [0, 10 * k, 0], [0, 0, 10 * k], 0, 1), () => 34 * k, { segs: 8, shade: 0.8, ends: 0 }); // the dark within
  strap([4, 134, 104], 0.12, [38, 36], 40, { over: 3 }); strap([-20, 146, 84], -0.75, [34, 40], 32); strap([24, 148, 74], 0.95, [32, 38], 30, { twist: -0.7 }); strap([0, 150, 38], 0.05, [32, 30], 42, { from: -0.02, to: 0.70, twist: -0.6, over: 3 });
  }
  L.knot = { c: on([0, 128, 88]), N: v.unit([0, 0.35, 1]), r: 46 * k, high: 78 * k };
  if (fall) falling(L);
  for (const g of [1, -1]) for (const [q, long, wide, set] of fall ? [[0.38, 190, 25, K.stray], [0.35, 150, 18, K.stray], [0.31, 105, 13, K.stray], [0.20, 70, 9, K.stray], [0.72, 130, 22, K.stray], [0.80, 90, 14, K.stray], [0.90, 75, 16, K.stray]] : [[0.37, 90, 12, K.stray], [0.70, 60, 10, K.stray]]) L.loose(g, q + L.near(-0.015, 0.015), { long: long * L.near(0.85, 1.1), wide, piece: L.one(set), curl: 6 });
}
