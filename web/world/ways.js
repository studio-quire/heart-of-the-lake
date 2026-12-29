// Where feet can go from here: out of whatever they're inside, a step, straight there, or a way round. Asks nothing but floor.js, and only when called. (Claude Opus 5.6.)
import { floorAt, deckAt, canStand, NECK } from "/place/floor.js";

const TURN = Math.PI * 2, OUT = 149, WET = -0.25;
/** How many of twelve ways round a point are open, r metres off. */
export const room = (x, z, y, r) => { let n = 0; for (let i = 0; i < 12; i++) { const a = i / 12 * TURN; if (canStand(x + Math.sin(a) * r, z + Math.cos(a) * r, y)) n++; } return n; };
/** Whoever's inside something (a bench they sat on, a stair's rail, whatever the lake walked them through) can always walk out of it: [x, z] of the nearest clear ground on their storey, for choice the way they push, or null where they aren't inside anything. Without it every bench would hold whoever had sat on it, and one walk in fifty end for good in a rail. */
export function wayOut(x, z, y, dx = 0, dz = 0) {
  if (canStand(x, z, y) && room(x, z, y, 0.06)) return null; let best = null, least = Infinity;
  for (let r = 0.06; r < 2.6 && r - 0.45 < least; r += 0.07) for (let i = 0; i < 24; i++) {
    const a = i / 24 * TURN, s = Math.sin(a), c = Math.cos(a), px = x + s * r, pz = z + c * r, f = floorAt(px, pz, y + 0.3), cost = r - 0.45 * (s * dx + c * dz);
    if (cost < least && Math.abs(f - y) < 0.8 && canStand(px, pz, f) && room(px, pz, f, 0.2) > 4) { least = cost; best = [px, pz]; }
  }
  return best;
}
/** The deck over somebody in the water at x, z that they'd climb onto, chest high, or null. */
export function chestAt(x, z, y) { if (y > -0.2 || y < -1.6) return null; const d = deckAt(x, z); return d !== null && d - y > 0.6 && d - y < 2.6 ? d : null; }
/** Feet at height y go to x, z, a hand's breadth off: how high they are then, or null if they can't. Down into water and up out of it as steering.js has it. */
export function stepTo(x, z, y) {
  if (Math.hypot(x, z) > OUT) return null; const swims = y <= -NECK + 0.05, d = chestAt(x, z, y); if (d !== null) { if (canStand(x, z, d)) return d; if (!swims) return null; }
  if (!canStand(x, z, swims ? y + 0.5 : y)) return null; const f = Math.max(-NECK, floorAt(x, z, swims ? y + 0.5 : y)); return y - f > 1.7 ? null : f;
}
/** Whether one can walk straight from a to b ({x, z, y}), keeping dry unless b is in the water, and without a drop or a climb. */
export function straight(a, b, dry = b.y > WET) {
  const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(L / 0.1)); let y = a.y;
  for (let i = 1; i <= n; i++) { const h = stepTo(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n, y); if (h === null || dry && h < WET && y >= WET || y - h > 0.7 || h - y > 0.7) return false; y = h; }
  return Math.abs(y - b.y) < 0.75;
}

// Where feet can stand nearest a spot, the side they're coming from for choice: somebody who means a wall or a rock means the foot of it, and a search for a way into it would look everywhere there is.
function nearTo(to, from) {
  if (to.y < WET || canStand(to.x, to.z, to.y)) return { ...to }; const l = Math.hypot(from.x - to.x, from.z - to.z) || 1, ux = (from.x - to.x) / l, uz = (from.z - to.z) / l; let best = null, least = Infinity;
  for (let r = 0.2; r < 5 && r * 0.5 < least; r += 0.2) for (let i = 0; i < 16; i++) { const a = i / 16 * TURN, s = Math.sin(a), c = Math.cos(a), x = to.x + s * r, z = to.z + c * r, y = floorAt(x, z, to.y + 0.3), cost = r * (1 - 0.5 * (s * ux + c * uz)); if (cost < least && y > WET && Math.abs(y - to.y) < 1.2 && canStand(x, z, y)) { least = cost; best = { x, z, y }; } }
  return best ?? { ...to };
}

const CELL = 0.3, MOST = 9000, AROUND = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
/** The way from one point to another, round whatever's between: over a grid of the ground, storey by storey, a few milliseconds at a time. dry: not into the water at all.
 *  Call look() till it says it's done; way is then the corners to walk to, ending at the goal, or as near it as feet can come. */
export class Way {
  constructor(from, to, { dry = false } = {}) {
    Object.assign(this, { from: { ...from }, to: { ...to }, dry, done: false, way: null, reached: false }); this.to = nearTo(this.to, from); to = this.to; if (straight(from, to)) { this.finish([this.to], true); return; }
    this.nodes = new Map(); this.heap = []; this.stood = new Map(); this.near = null; const s = this.start = { ix: 0, iz: 0, x: from.x, z: from.z, y: from.y, g: 0, by: null }; this.add(s);
  }
  finish(way, reached) { this.way = way; this.reached = reached; this.done = true; this.nodes = this.heap = this.stood = null; }
  key(ix, iz, y) { return ((ix + 2048) * 4096 + iz + 2048) * 32 + Math.max(0, Math.min(31, Math.round(y / 3) + 1)); }
  add(n) {
    const far = Math.hypot(this.to.x - n.x, this.to.z - n.z), off = far + 2.2 * Math.max(0, Math.abs(this.to.y - n.y) - 0.6); if (!this.near || off < this.near.off - 0.01) this.near = Object.assign(n, { off });
    n.f = n.g + far * 1.1; this.nodes.set(this.key(n.ix, n.iz, n.y), n); const H = this.heap; let i = H.push(n) - 1; while (i) { const p = (i - 1) >> 1; if (H[p].f <= n.f) break; H[i] = H[p]; i = p; } H[i] = n;
  }
  take() { const H = this.heap, top = H[0], last = H.pop(); if (H.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1].f < H[c].f) c++; if (H[c].f >= last.f) break; H[i] = H[c]; i = c; } H[i] = last; } return top; }
  // How high feet are after a step to a cell from height y; asked once of each cell and height.
  height(ix, iz, y) { const k = this.key(ix, iz, 0) * 64 + Math.round(Math.max(-2, y) * 4) + 8, h = this.stood.get(k); if (h !== undefined) return h; const v = stepTo(this.from.x + ix * CELL, this.from.z + iz * CELL, y); this.stood.set(k, v); return v; }
  look(ms = 7) {
    if (this.done) return true; const until = performance.now() + ms;
    for (let n = 0; ; n++) {
      if (n % 16 === 15 && performance.now() > until) return false; if (!this.heap.length || this.nodes.size > (this.dry ? MOST / 3 : MOST)) return this.trace(this.near, false), true;
      const c = this.take(); if (c.shut) continue; c.shut = true; if (Math.hypot(this.to.x - c.x, this.to.z - c.z) < 0.9 && Math.abs(this.to.y - c.y) < 0.8 && straight(c, this.to)) return this.trace(c, true), true;
      for (const [dx, dz] of AROUND) {
        const ix = c.ix + dx, iz = c.iz + dz, y = this.height(ix, iz, c.y); if (y === null || y - c.y > 0.75 && c.y > -0.2 || this.dry && y < WET && this.from.y >= WET) continue; const x = this.from.x + ix * CELL, z = this.from.z + iz * CELL;
        if (stepTo((x + c.x) / 2, (z + c.z) / 2, c.y) === null) continue; const drop = c.y - y, g = c.g + Math.hypot(dx, dz) * CELL * (y <= -NECK + 0.05 ? 3.5 : y < WET ? 2.4 : 1) + (drop > 0.7 ? 5 * drop : 0) + (y - c.y > 0.75 ? 2 : 0), was = this.nodes.get(this.key(ix, iz, y));
        if (!was || !was.shut && g < was.g - 1e-6) { if (was) was.shut = true; this.add({ ix, iz, x, z, y, g, by: c }); }
      }
    }
  }
  // Only the corners: from each, the furthest that can be walked to straight.
  trace(end, reached) {
    const all = []; for (let n = end; n; n = n.by) all.unshift({ x: n.x, z: n.z, y: n.y }); if (reached) all.push(this.to); const way = []; let i = 0;
    // Further by doubling, then halved back: a few looks to a corner, since each is as dear as it's long and this is all done in one frame.
    while (i < all.length - 1) { let k = i + 1, by = 1; for (; by && k < all.length - 1; ) { const j = Math.min(all.length - 1, k + by); if (straight(all[i], all[j])) { k = j; by *= 2; } else { let lo = k, hi = j; while (hi - lo > 1) { const q = (lo + hi) >> 1; if (straight(all[i], all[q])) lo = q; else hi = q; } k = lo; by = 0; } } way.push(all[k]); i = k; }
    this.finish(way, reached);
  }
}
