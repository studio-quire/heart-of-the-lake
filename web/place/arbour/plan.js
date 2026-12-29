// The listening arbour's numbers, for whatever draws it, stands on it or looks for it. No three here. (Claude Opus 5.6.)
import { ARBOUR as A } from "../../../shared/shore.js";
export { A };
export const TAU = Math.PI * 2, RIM = A.r + 0.62, EYE = 0.62, TOP = 5.7, GAP = 2.15;       // where the vines are rooted, the ring they're gathered into and how high; how wide the open side is, in radians
export const foot = i => A.out + GAP / 2 + (TAU - GAP) * i / (A.vines - 1);
/** A point on a vine: which, which of its two stems (1 leans one way, -1 the other, so that every one crosses its neighbours), and how far up, 0 to 1. [x, y, z] */
export function stem(i, s, k) {
  // the two at the open side keep out of it till they're overhead
  const e = k * k * (3 - 2 * k), front = i === 0 && s < 0 || i === A.vines - 1 && s > 0, a = foot(i) + s * (s > 0 ? 1.18 : 0.92) * (front ? 0.75 * k ** 3.2 - 0.06 * Math.sin(k * 3.14) : 0.55 * k + 0.45 * e) + 0.085 * Math.sin(k * 8 + i * 2.1 + s) * k * (1.6 - k), c = Math.max(0, Math.cos(k * Math.PI / 2)), q = EYE + (RIM - EYE) * c ** 0.62 + 0.42 * Math.sin(k * Math.PI) * (1 - 0.8 * k);
  return [A.x + Math.cos(a) * q, A.y - 0.32 + (TOP - A.y + 0.32) * Math.sin(k * Math.PI / 2) ** 0.94, A.z + Math.sin(a) * q];
}
export const BENCHES = A.rows.flatMap(([q, a]) => { const n = a.length / 2, d = (a.at(-1) - a[n]) / (n - 1) / 2; return [[q, a[0] - d, a[n - 1] + d], [q, a[n] - d, a.at(-1) + d]]; }), SEAT = { h: 0.44, d: 0.44 };       // [how far off, from, to], the angles from `out`
