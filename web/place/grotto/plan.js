// The grotto's numbers: a hollow in the crag behind the waterfall, with ledges worn into the back of it, no two at one height, broken off where the
// water has had them. For whatever carves it, draws it, stands in it or puts something down there. No three here. (Claude Opus 5.6.)
import { GROTTO as G } from "../../../shared/shore.js";
export { G };
const s = Math.sin;
// Each: from which angle to which (0 straight in, away from the water; plus is south), how high over the floor, how far in from the middle, how much room over it.
export const LEDGES = [[-1.34, -0.42, 0.70, 2.12, 0.60], [-0.34, 0.50, 0.56, 2.06, 0.66], [0.60, 1.40, 0.84, 2.08, 0.62], [-1.40, -0.66, 1.52, 2.20, 0.66], [-0.58, 0.24, 1.36, 2.30, 0.66], [0.33, 1.26, 1.60, 2.22, 0.60], [-1.02, -0.20, 2.24, 2.34, 0.62], [-0.10, 0.78, 2.16, 2.42, 0.64]];
/** How far out the wall's face is, between and under the ledges. */
export const face = (a, y) => G.r + 0.09 * s(a * 2.3 + 1) + 0.05 * s(a * 5.3 + y * 1.7) + 0.05 * (y - G.y) + 0.05 * s(y * 3.1 + a * 2);
const top = ([, , h], a) => G.y + h + 0.030 * s(a * 5 + h * 9) - 0.02 * s(a * 11 + h * 4);
/** How far inside the hollow a point is, in metres or so; under 0, in the rock. */
export function hollow(x, y, z) {
  const q = Math.hypot(x - G.x, z - G.z), a = Math.atan2(z - G.z, x - G.x), roof = G.roof - 0.13 * q * q + 0.10 * s(x * 2.3) * s(z * 2.9) + 0.07 * s(x * 5.1 + z * 3.7) - y, mouth = (1 - Math.hypot((x - 73.1) / 1.75, (y - 2.7) / 2.55, (z - G.z) / 1.42)) * 1.25;
  let d = Math.max(Math.min(mouth, y - G.y), Math.min(face(a, y) - q, y - G.y, roof)); if (Math.abs(a) > 1.9) return d;
  for (const l of LEDGES) { const [from, to, , r, room] = l, t = top(l, a), k = y - t; d = Math.max(d, Math.min((Math.min(a - from, to - a) - 0.04 * s(y * 7 + a * 3)) * 1.9, r + 0.05 * s(a * 7 + y * 4) - q, k, t + room - 0.30 * Math.max(0, q - G.r) + 0.05 * s(a * 9) - y)); }
  return d;
}
/** Where feet go in there: its floor, or null outside it. */
export const floor = (x, z) => (x > 72.4 && hollow(x, G.y + 0.4, z) > 0.02 && Math.hypot(x - G.x, z - G.z) < G.r + 0.3 ? G.y : null);
// The places for things: which ledge, and how far along it. The first is the middle of the middle one; then outward. lip: how far out the edge in front of it is.
const AT = [[4, 0.30], [1, 0.30], [7, 0.27], [4, 0.76], [1, 0.76], [5, 0.24], [6, 0.74], [0, 0.72], [3, 0.72], [7, 0.76], [2, 0.36], [5, 0.72], [6, 0.26], [0, 0.26], [3, 0.24]];
export const PLACES = AT.map(([i, k]) => { const l = LEDGES[i], a = l[0] + (l[1] - l[0]) * k, y = top(l, a), lip = face(a, y - 0.05), r = lip + (l[3] - lip) * 0.42; return { ledge: i, a, lip, x: G.x + Math.cos(a) * r, z: G.z + s(a) * r, y, facing: Math.atan2(-Math.cos(a), -s(a)), big: 1.6 }; });
