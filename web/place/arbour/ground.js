// Where feet go at the listening arbour, and what stops a body there. (Claude Opus 5.6.)
import { A, RIM, foot, BENCHES, SEAT } from "./plan.js";
const BODY = 0.2, far = (x, z) => Math.hypot(x - A.x, z - A.z), feet = Array.from({ length: A.vines }, (_, i) => [A.x + Math.cos(foot(i)) * RIM, A.z + Math.sin(foot(i)) * RIM]);
/** The height of its floor, or of the step round that, or null. */
export const floor = (x, z) => { const r = far(x, z); return r < A.r + 0.06 ? A.y : r < A.r + 0.98 ? A.y - 0.20 : null; };
export function canStand(x, z) {
  const r = far(x, z); if (r > 7) return true; if (feet.some(([a, b]) => Math.hypot(x - a, z - b) < 0.2 + BODY)) return false;
  const a = Math.atan2(Math.sin(Math.atan2(z - A.z, x - A.x) - A.out), Math.cos(Math.atan2(z - A.z, x - A.x) - A.out)); return !BENCHES.some(([q, from, to]) => Math.abs(r - q) < SEAT.d / 2 + 0.1 && a > from && a < to);
}
