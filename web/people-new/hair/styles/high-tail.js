// Drawn up smooth to a point high on the back of the crown, bound, and falling from there in one long thick tail.
import { lerp, smooth } from "../../../people/maths.js";
import * as v from "../../../people/vec.js";
import { gathered, wisps, loop, bank } from "../ways.js";
import { SHEET } from "../sheet.js";

export default function highTail(L) {
  const on = L.on, K = L.of, N = (a, b) => L.near(a, b), tie = on([0, 146, 92]), out = v.unit([0, 0.75, 0.66]);
  L.tie = { c: tie, N: out, r: 21 };
  gathered(L, (q) => { const back = smooth(0.2, 0.8, q); return { end: on([10 * (1 - smooth(0.85, 1, q)), lerp(134, 148, back), lerp(100, 80, back)]), lift: lerp(4, 9, smooth(0.05, 0.4, q)) * (1 - 0.4 * smooth(0.7, 1, q)), drop: 8 * smooth(0.1, 0.45, q) * (1 - smooth(0.6, 0.9, q)) }; });
  const X = [1, 0, 0], Y = v.unit(v.cross(out, X)); L.roll(loop(v.mad(tie, out, 6), v.mul(X, 15), v.mul(Y, 15), 0, 1), () => 7, { segs: 14, round: 7, twist: 0.6, ends: 0, shade: 0.85 }); // hair wound over the cord
  // It springs from the tie, turns over and falls; from behind the head on it hangs on the net
  const arch = (x, more) => { const a = v.mad(tie, X, x * 9), b = v.add(v.mad(tie, out, 44 + more), [x * 24, 0, 8]), c = v.add(on([0, 192 + more, 46]), [x * 40, 0, 0]), d = v.add(on([0, 184 + more * 0.6, -26]), [x * 44, -8 * x * x, 0]); return (s) => { const t = 1 - s; return v.add(v.add(v.mul(a, t * t * t), v.mul(b, 3 * t * t * s)), v.add(v.mul(c, 3 * t * s * s), v.mul(d, s * s * s))); }; };
  const away = (f, s) => { const T = v.sub(f(Math.min(1, s + 0.05)), f(Math.max(0, s - 0.05))); return v.unit(v.cross(X, T)).map((q) => q); }, spring = (x, more, o) => { const f = arch(x, more); L.lock({ segs: 12, ...o, at: (s) => { const n = away(f, s), q = f(s); return { p: q, out: v.unit(v.add(n[1] + n[2] < 0 ? v.mul(n, -1) : n, [x * 0.7, 0, 0])) }; } }); };
  L.roll((s) => arch(0, -8)(s * 0.96), (s) => lerp(13, 32, smooth(0, 0.6, s)), { piece: K.coils ? "coils" : "mass", segs: 12, round: 12, flat: 0.62, out: [0, 1, 0], twist: 0.2, ends: 0, fine: 1.5, shade: 0.9, tight: 0.8 });
  if (K.coils) for (const [s, r] of [[0.32, 34], [0.62, 40], [0.92, 42]]) L.puff(arch(0, -4)(s), [r, r * 0.9, r], { size: 60, tufts: 34 }); else for (let i = 0; i < 12; i++) spring(N(-1, 1), N(4, 12), { piece: L.one(i < 8 ? SHEET.straight.slice(0, 4) : K.stray), wide: i < 8 ? ((w) => (s) => w * lerp(0.4, 1, smooth(0, 0.5, s)))(N(22, 40)) : () => 9, shown: (s) => smooth(-0.02, 0.1, s) * (i < 8 ? smooth(1.03, 0.8, s) : 1), levels: i < 6 ? [[1, 1], [3, 2], null, null] : [[1, 1], null, null, null] });
  tail(L); wisps(L, { temple: [[0.395, 125, 11], [0.365, 80, 9]] });
}
/** One thick tail on its net: narrow where it leaves the head, fullest a third of the way, to a point. */
export function tail(L, { down = 6.8, half = 3.4 } = {}) {
  const K = L.of, N = (a, b) => L.near(a, b), w = K.waves; if (K.coils) return bank(L, down * 0.86, 0.075);
  L.curtain({ piece: K.waves > 1.2 ? "waves" : "mass", half, to: down * 0.86 });
  for (let i = 0; i < 16; i++) { const x = ((i + N(0.2, 0.8)) / 16) * 2 - 1; L.fall(5 + x * half, { piece: L.one(i % 3 ? K.mid : K.broad), wide: lerp(0.03, 0.08, L.r()), end: down - 1.1 * Math.abs(x) ** 2 + N(-1.4, 0.3), top: N(-0.6, -0.2), out: N(0.010, 0.030), amp: N(0.010, 0.024), wave: w, drift: -x * N(0.4, 1.4), shade: N(0.86, 1), levels: [[1, 1], [2, 2], i % 2 ? [10, 2] : null, [5, 2]] }); }
  for (let i = 0; i < 8; i++) L.fall(5 + N(-1, 1) * (half + 0.5), { piece: L.one(i < 3 ? K.thin : K.stray), wide: N(0.014, 0.028), end: N(down - 2.5, down + 0.5), top: N(-0.4, 0.4), out: N(0.02, 0.036), amp: N(0.012, 0.026), wave: w, drift: N(-0.8, 0.8), levels: [[1, 1], i < 3 ? [2, 2] : null, null, null] });
}
