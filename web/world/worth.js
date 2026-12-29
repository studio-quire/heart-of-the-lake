// What a place has that's worth having behind somebody in a photograph of them there: what they came for, and will want to show. It counts beside their face (vantage.js), and by how much is said here:
// a face full on is worth about 3, in profile 2, and the back of a head -3.4, all told. So under 4 it never turns anybody away from us who'd have been seen; and nor does anything here but the sleeper awake.
// Of two or more, turning one of them away costs about 1.5 to 3, so for them it's never worth more than that (few).
// To add one: where one has to be, and a few points of it, in the lake's numbers. (Claude Opus 5.6.)
import * as THREE from "three";
import { facing } from "/world/portrait.js";
import { PLACES as LEDGES } from "/place/grotto/plan.js";
import { ARBOUR, FACE, GROTTO, MOON_GATE } from "/shared/shore.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z), round = (c, list) => list.map(([x, y, z = 0]) => V(c.x + x, c.y + y, c.z + z)), HIS = [[0, 1], [0, 4], [5, 4], [-5, 4], [0, 8], [4, 8], [-4, 8]];
const every = (mine, x, z, r) => mine.every(b => Math.hypot(b.pos.x - x, b.pos.z - z) < r);
const few = (mine, wide, much) => (mine.length > 1 && !wide ? Math.min(much, 1.4) : much);
/** {at: its middle, points: a few of its own, enough: how much of those is as good as all, much: what it's worth, near: whether there's hardly room between}, as whoever's looking counts it; or null. how: the frame. A close one is of their face, and nothing else. */
export function worth(place, mine, how) {
  if (how === "close") return null; const wide = how === "wide", one = mine.length === 1, him = facing(place);
  // The hall before the sleeper, for the minute or two that they're awake and looking: the one thing that's worth more than a face, for somebody alone. Two or more are turned to each other, mostly, and have both; if not, it's them.
  if (him) return { at: him, points: round(him, HIS), enough: 0.8, much: one ? 8 : wide ? 4 : few(mine, wide, 4) };
  if (place.apart && place.side === "hall") return null;
  // The ledges, and what's on them.
  if (every(mine, GROTTO.x, GROTTO.z, 1.9) && mine.every(b => Math.abs(b.pos.y - GROTTO.y) < 1.5)) { const all = LEDGES.map(l => V(l.x, l.y + 0.12, l.z)); return { at: V(76.1, GROTTO.y + 1.3, GROTTO.z), points: all, enough: 0.45, much: few(mine, wide, wide ? 5 : 3), near: true }; }
  // On the sleeper's floor, their doors, under the moustache. Their face can't be had from there: the balcony's before it.
  if (every(mine, FACE.ring.x, FACE.ring.z, FACE.ring.r + 1.5) && mine.every(b => b.pos.y < 3)) { const c = V(FACE.x, 4.5, FACE.z - 1.2); return { at: c, points: round(c, [[0, 0], [2.6, 0], [-2.6, 0], [0, 2.4], [2.6, 2.4], [-2.6, 2.4]]), enough: 0.8, much: few(mine, wide, wide ? 3 : 1.4) }; }
  // The flowers in the moon gate, for their one minute. Only for whoever's by them, on either side.
  if (place.bloom && mine.every(b => Math.hypot(b.pos.x - MOON_GATE.x, b.pos.z - MOON_GATE.z) < 5.5 && b.pos.y < 3)) { const c = V(MOON_GATE.x, MOON_GATE.y, MOON_GATE.z); return { at: c, points: round(c, [[0, 0.95], [0, 0.5, 0.8], [0, 0.5, -0.8], [0, 0, 0.95], [0, 0, -0.95], [0, -0.5, 0.8], [0, -0.5, -0.8]]), enough: 0.7, much: few(mine, wide, 3) }; }
  // The lamp that hangs in the arbour, and the flowers round it.
  if (every(mine, ARBOUR.x, ARBOUR.z, ARBOUR.r)) { const c = V(ARBOUR.x, 3.62, ARBOUR.z); return { at: c, points: round(c, [[0, 0], [0, -0.25]]), enough: 1, much: 1.4, near: true }; }
  return null;
}
/** Whether the flowers in the moon gate hang between two points. They're drawn see-through and leave no depth, so the small drawings don't know of them. */
export function curtain(place) {
  if (!place.bloom) return () => false;
  return (p, q) => { if ((p.x - MOON_GATE.x) * (q.x - MOON_GATE.x) >= 0) return false; const t = (MOON_GATE.x - p.x) / (q.x - p.x); return Math.hypot(p.z + (q.z - p.z) * t - MOON_GATE.z, p.y + (q.y - p.y) * t - MOON_GATE.y) < MOON_GATE.r; };
}
