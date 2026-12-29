// Where feet go, and what stops a body: the built place's own floors (web/place/pavilion/ground.js) with the land, the
// rocks one can stand on, and the water under them all. y is where the feet are now; left out, the ground storey.
import { heightAt } from "./land.js";
import { topAt, inRock as inCrag } from "./mountains.js";
import { TERRACE, BOARDS, BRIDGE, GOODBYE, JETTY, FAR_PAVILION, WINE_BOAT, EDGE } from "/shared/shore.js";

import * as gate from "./gate/ground.js";
import * as arbour from "./arbour/ground.js";
import * as song from "/shared/songstage.js";
import { floor as hollow } from "./grotto/plan.js";
import * as tea from "/shared/teahouse.js";
import { houses, pagoda } from "./town.js";
import { floor as boat } from "/shared/round.js";

const built = await import("/place/pavilion/ground.js").catch(() => null);
const along = (x, z, line, half) => { for (let i = 1; i < line.length; i++) { const [ax, az] = line[i - 1], [bx, bz] = line[i], dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / l)); if (Math.hypot(ax + dx * t - x, az + dz * t - z) < half) return true; } return false; };
function plain(x, z) {                                                       // until the pavilion's own ground is there
  const r = Math.hypot(x, z); if (x > BOARDS.x0 && x < BOARDS.x1 && z > BOARDS.z0 && z < BOARDS.z1) return BOARDS.y; if (r < TERRACE.r) return TERRACE.y; if (r < TERRACE.r + 0.7) return 0.41; if (r < TERRACE.r + 1.4) return 0.22;
  if (along(x, z, BRIDGE.line, BRIDGE.half)) return BRIDGE.y; if (along(x, z, [GOODBYE.from, [GOODBYE.x, GOODBYE.z]], 0.8) || Math.hypot(x - GOODBYE.x, z - GOODBYE.z) < GOODBYE.r) return GOODBYE.y;
  if (along(x, z, [JETTY.from, JETTY.to], JETTY.half)) return JETTY.y; if (Math.hypot(x - WINE_BOAT.x, z - WINE_BOAT.z) < WINE_BOAT.r || along(x, z, [[10.5, 11.6], [14.6, 16.4]], 0.7)) return WINE_BOAT.y; if (Math.hypot(x - FAR_PAVILION.x, z - FAR_PAVILION.z) < 2.6) return FAR_PAVILION.y;
  return null;
}
// While the hall's up there are two grounds and not one: the hall's own, in the hall's numbers, with nothing at all round it; and the lake's, open water
// where it stood. ground.on is the one these functions answer for: that of whoever's looking (Place.within). ground.as(which, f) asks for the other a moment.
const TEA = tea.TEAHOUSE_OPEN;
let now = "both", apart = null; const NOTHING = -60;
export const ground = { get on() { return now; }, turn(which) { now = which; built?.only?.(which); }, as(which, f) { if (now === "both" || now === which) return f(); const was = now; ground.turn(which); try { return f(); } finally { ground.turn(was); } } };
// The boards or stone under a point, or null where there's only land and water.
const over = (x, z, y) => { const f = gate.floors(x, z); if (!f.length || y === undefined || y === null) return f[0] ?? null; let best = null; for (const q of f) if (q[0] <= y + 0.6) best = q; return best ?? (f[0][0] - y < 1.2 ? f[0] : null); };
export const deckAt = (x, z, y) => (now === "hall" ? null : (gate.about(x, z) ? over(x, z, y)?.[0] : null) ?? arbour.floor(x, z) ?? song.floor(x, z) ?? (TEA ? tea.floor(x, z) : null) ?? (x > 72 && x < 77 && z > 11 && z < 17 && !(y > 5) ? hollow(x, z) : null) ?? boat(x, z)) ?? (built?.deckAt ? built.deckAt(x, z, y) : plain(x, z));
export function floorAt(x, z, y) { if (now === "hall") return deckAt(x, z, y) ?? NOTHING; const t = topAt(x, z); if (t !== null && y !== undefined && y > t - 0.7) return t; const d = deckAt(x, z, y); if (d === null || d === undefined) return heightAt(x, z); return surfaceAt(x, z, y) === "jetty" ? Math.max(d, heightAt(x, z)) : d; }          // the jetty's and the bridge's first boards run in under the bank, and there one stands on the bank
/** Whether a point's inside a crag: but not in the hollow behind the sleeper's doors while they're open, which is hung inside one. */
export const inRock = (x, y, z, room) => !gate.hollow(x, y, z) && inCrag(x, y, z, room);
export const solids = [];                                                    // [x, z, radius]: trunks and boulders
export const columns = { n: 0 };                                               // how many of them, from the first, are the hall's
export const standing = () => (now === "both" ? solids : now === "hall" ? solids.slice(0, columns.n) : (apart?.of === solids.length ? apart : (apart = Object.assign(solids.slice(columns.n), { of: solids.length })))); // the trunks come after the rest
export const HANG = 2.5, DEEP = 5.4;                                        // where somebody who goes under stops first, between the light and the bed; and at the deepest, where the bed is but in the trough the rope goes down into. The lake takes steps no lower than 5.6 (src/lake.js, steer)
export const AFLOAT = 1.2;                                                  // with more water than this over their feet a swimmer's under it, by so much as there is more
export const NECK = 1.12;                                                    // how deep the feet are when someone starts to swim
// In the little town: not through its houses, nor the tea house's walls.
const inTown = (x, z, y) => Math.hypot(x - pagoda[0], z - pagoda[1]) < pagoda[2] + 0.2 || houses.some(([a, b, turn, w, d, top]) => { const p = x - a, q = z - b; if (y > top || p * p + q * q > 20) return false; const c = Math.cos(turn), s = Math.sin(turn); return Math.abs(p * c - q * s) < w + 0.2 && Math.abs(p * s + q * c) < d + 0.2; });
const between = (x, z) => !(TEA && !tea.canStand(x, z) || inTown(x, z));
const walled = (x, y, z) => gate.solid(x, y, z) || TEA && tea.solid(x, y, z);
export function canStand(x, z, y) {
  if (now === "hall") return built.canStand(x, z, y) && (y === undefined || floorAt(x, z, y) <= y + 0.75);
  if (Math.hypot(x / EDGE.rx, z / EDGE.rz) > 1) return false; if (built?.canStand && !built.canStand(x, z, y) || !gate.canStand(x, z, y) || (y ?? 0) < 4 && (!arbour.canStand(x, z) || !song.canStand(x, z)) || (y ?? 0) < 6 && x < -20 && z < -30 && !between(x, z)) return false; const f = floorAt(x, z, y); if (y !== undefined && f > y + 0.75) return false;
  if (inRock(x, (y ?? f) + 0.6, z)) return false; for (const [sx, sz, r] of standing()) if (Math.abs(sx - x) < r && Math.hypot(sx - x, sz - z) < r && (y ?? f) < heightAt(sx, sz) + 3) return false; return true;
}
// Nothing solid here, for someone in the air.
export function canFly(x, y, z) { if (now === "hall") { const r = built.roofAt(x, z); return y < 60 && !(y < floorAt(x, z, y) || r && y > r - 0.9 && y < r + 0.2 || y < 0 && Math.hypot(x, z) < 18); } if (walled(x, y + 0.9, z) || walled(x, y + 0.1, z)) return false; if (Math.hypot(x / EDGE.rx, z / EDGE.rz) > 1 || y > 90) return false; if (y < floorAt(x, z, y) || inRock(x, y + 0.6, z)) return false; const r = built?.roofAt?.(x, z); return !(r && y > r - 0.9 && y < r + 0.2); }
export const surfaceAt = (x, z, y) => (now !== "hall" && gate.about(x, z) ? over(x, z, y)?.[1] : null) ?? built?.surfaceAt?.(x, z, y) ?? null;
export function wallBetween(a, b) {
  const t = built?.wallBetween?.(a, b) ?? null; if (now === "hall") return t; if (Math.min(a[2], b[2]) > -66 || t !== null) return t;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.ceil(L / 0.15)), town = Math.min(a[0], b[0]) < -20 && Math.max(a[1], b[1]) < 20; for (let i = 1; i < n; i++) { const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k; if (walled(x, y, z) || town && inTown(x, z, y)) return k; } return null;
}
