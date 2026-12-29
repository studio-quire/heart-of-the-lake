// Where feet go before the sleeper, what stops a body, and what's overhead, as web/place/pavilion/ground.js has it for the hall. (Claude Opus 5.6.)
import { SLEEPER, WITHIN, within, roomWithin } from "../../../shared/shore.js";
import { SUPPER_OPEN, TABLE } from "../../../shared/supper.js";
import { FACE, STONES, COURT, WALL, LAMPS, POSTS, PIERS, BALCONY as B, Y, Z, stairAt } from "./plan.js";
const near = (x, z, a, b, half) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1, t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / l)); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) < half; };
export const about = (x, z) => SLEEPER && z < -15 && z > -115 && Math.abs(x) < 24;
const upon = (x, z, more = 0) => Math.abs(z - B.z) < B.deep + more && Math.abs(x) < B.foot + 0.05;

/** Whether the doors stand open, so that there's a way in. web/world/sleeper.js says. */
let open = false; export const ajar = on => { open = on; };
/** In there while there's a way in: open air, whatever the hills and crags have in the same place. */
export const hollow = (x, y, z) => open && within(x, z) && y > Y && y < Y + 8;

// Every floor at a point: [height, what it's made of], lowest first.
export function floors(x, z) {
  const out = []; if (!about(x, z)) return out; const r = Math.hypot(x - COURT.x, z - COURT.z);
  if (within(x, z)) out.push([WITHIN.y, "terrace"]); else if (r < COURT.r && z > WALL.z - 0.4) out.push([Y, "terrace"]); else if (z > COURT.z - 6) for (const [q, y] of COURT.steps) if (r < q) { out.push([y, "terrace"]); break; }
  if (!out.length && z > -75.6) { const L = STONES.line; for (let i = 1; i < L.length; i++) if (near(x, z, L[i - 1], L[i], STONES.half)) { out.push([STONES.y, "terrace"]); break; } }
  if (upon(x, z)) out.push([stairAt(Math.abs(x)), Math.abs(x) < B.half ? "boards" : "stairs"]); return out;
}
const STANDING = [...POSTS.map(p => [...p, 0.2]), ...PIERS.map(p => [...p, 0.17]), ...LAMPS.map(p => [...p, 0.24]), ...(SUPPER_OPEN ? [[TABLE.x, TABLE.z, TABLE.r]] : [])], BODY = 0.2;
// Whether someone may stand here with their feet at y.
export function canStand(x, z, y) {
  if (!about(x, z)) return true; const f = y ?? Y, u = Math.abs(x), off = Math.abs(z - B.z);
  if (upon(x, z, BODY)) { const s = stairAt(u); if (Math.abs(f - s) < 1 && f > Y + 0.12 && off > B.deep - 0.1 - BODY) return false; if (u > B.half && s - f > 0.6 && (s - f < 2.3 || u > 14.4)) return false; }       // its rails, and too low beneath the stairs
  if (f < Y + 3) {
    if (z < WALL.z + 0.32 + BODY && z > WALL.z - 9) return open && roomWithin(x, z);                                                                        // the gate, and what's behind it while it's open
    if (u > WALL.half - 0.2 - BODY && z < faceFront(x, 3) + 0.25 && z > Z - 12) return false;                                                               // the rock either side of it
    for (const [a, b, r] of STANDING) if (Math.hypot(x - a, z - b) < r + BODY) return false;
  }
  return true;
}
// Whether a point is inside something solid, for eyes and cameras.
export function solid(x, y, z) {
  if (!about(x, z)) return false; const u = Math.abs(x); if (y < Y + 0.02 && Math.hypot(x - COURT.x, z - COURT.z) < COURT.r) return true;
  if (open && y < Y + 8 && (hollow(x, y, z) || u < WALL.door[0] && Math.abs(z - WALL.z) < 0.6 && y < Y + WALL.door[1])) return false;
  if (y < 35 && u < 17.3 && z < (y < Y + 11 && u < WALL.half ? WALL.z + 0.2 : faceFront(x, y))) return true;
  if (y > Y + 8 && y < Y + 14.6 && u < 9.5 && z < Z + 9.7 - 0.07 * u * u) return true;                                                                       // the moustache
  return upon(x, z) && (Math.abs(y - stairAt(u) + 0.14) < 0.16 || u > 14.6 && y < stairAt(u));
}
// About how far out the face stands over a point of it, measured from its mesh.
const OUT = [[0, 7.2], [3, 6.6], [5, 5.2], [7, 3.3], [8, 2.4], [9, 1.6], [10, 0.9], [12, -1.4], [14, -4.2], [16, -7.4], [17.3, -11]];
export function faceFront(x, y) {
  const u = Math.min(17.3, Math.abs(x)), h = y - Y; let i = 1; while (i < OUT.length - 1 && OUT[i][0] < u) i++; const [a, b] = [OUT[i - 1], OUT[i]]; let v = a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]);
  if (h > 11 && h < 12.6 && u < 8) v += 1.2; else if (h > 14.2 && h < 23) v += Math.max(0, 1 - (u / 3) ** 2) * 2.2 * Math.max(0, 1 - (h - 14.2) / 9) - (h > 19 ? 1 : 0); else if (h > 26) v -= (h - 26) * 0.75; return Z + v;
}
