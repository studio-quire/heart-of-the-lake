// The court before the great face, and the gate in its mouth, in numbers: no three in here. Heights are from the water, as everywhere;
// z runs south, so what's nearer the lake has the larger z. What others need too is in shared/shore.js. (Claude Opus 5.6.)
import { FACE, STONES, BALCONY } from "../../../shared/shore.js";
export { FACE, STONES, BALCONY };
export const Y = FACE.y, Z = FACE.z;                                                // the court's floor; the front edge of the jaw
export const COURT = { ...FACE.court, y: Y, steps: [[FACE.court.r + 0.62, 0.72], [FACE.court.r + 1.24, 0.40]], foot: -3.2 };
export const RING = FACE.ring;
export const POSTS = [3.7, 8.3].flatMap(x => [-1, 1].flatMap(e => [-0.95, 0.95].map(z => [x * e, BALCONY.z + z])));     // the columns the balcony stands on
export const PIERS = [-1, 1].flatMap(s => [-0.95, 0.95].map(z => [s * 11.5, BALCONY.z + z]));
export const stairAt = u => BALCONY.y - Math.max(0, u - BALCONY.half) / (BALCONY.foot - BALCONY.half) * (BALCONY.y - Y);      // how high its stair is, so far from the middle
// The gate's wall stands back under the lip. half: the opening's; door: each leaf's width and height.
export const WALL = { z: Z - 2, half: 8.0, columns: [3.85], r: 0.32, head: 7.25, door: [3.3, 6.6], sill: 0.14 };
export const HOLLOW = { z0: Z - 2.4, z1: Z - 10.8, half: 5.2, h: 7.4 };                 // what's behind the doors
// Great lanterns either side of the doors, and lamps on posts about the court's edge: [x, z].
export const LAMPS = [34, 54, 74, 106, 126, 146].map(d => { const a = d * Math.PI / 180; return [COURT.x + Math.cos(a) * (COURT.r - 0.7), COURT.z + Math.sin(a) * (COURT.r - 0.7)]; });
export const LANTERNS = [-5.9, 5.9].map(x => [x, BALCONY.z]);
// The stepping stones: [x, z, how wide, how far turned], close enough to walk without looking.
export const STEPS = (() => { const out = [], L = STONES.line; let r = 7, left = 0; const chance = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); let s = left; for (; s < d; s += 1.36) out.push([a[0] + (b[0] - a[0]) * s / d + (chance() - 0.5) * 0.12, a[1] + (b[1] - a[1]) * s / d, 0.52 + chance() * 0.13, chance() * 6.28]); left = s - d; } return out; })();
export const BESIDE = [6, 14, 22, 30, 38].map((i, n) => { const [x, z] = STEPS[Math.min(i, STEPS.length - 1)]; return [x + (n % 2 ? -1.25 : 1.25), z]; });      // little stone lamps standing in the water by them
