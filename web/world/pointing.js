// Where somebody means who points at a spot on the screen: the ground there, a floor upstairs, the foot of a wall they tapped, or, at the far hills or the sky, a little way toward it. (Claude Opus 5.6.)
import { floorAt, deckAt, canStand, wallBetween, inRock, ground } from "/place/floor.js";
import { heightAt } from "/place/land.js";
import { floor as within, G } from "/place/grotto/plan.js";

const FAR = 46, AHEAD = 14, MOUTH = 72.5; // west of that, one's out by the pool; beside it there are gaps between the rocks that a look goes through, and feet too
/** A ray from the camera; me: where whoever's pointing stands. {x, z, y, dry}: y the floor there; dry: only that way, so nobody's sent swimming to a mountain. null when it's on them. */
export function meant(ray, me) {
  const o = ray.origin, d = ray.direction, at = s => [o.x + d.x * s, o.y + d.y * s, o.z + d.z * s]; let end = FAR, hit = null;
  for (let s = 0.5; s < FAR && !hit; s += 0.12) {
    const [x, y, z] = at(s), over = deckAt(x, z, y); if (over > me.y + 1.5 && y - over < 1.05 && y > over - 0.4) { hit = { x, z, y: over }; end = s; break; }       // a floor above, or the rail along it
    const f = floorAt(x, z, Math.max(me.y, y)); if (ground.on === "hall" ? y <= f + 0.02 : y <= Math.max(f, -0.05) + 0.02) { hit = { x, z, y: f }; end = s; } else if (ground.on !== "hall" && inRock(x, y, z)) { hit = { x, z, y: heightAt(x, z), rock: true }; end = s; }
  }
  const w = wallBetween([o.x, o.y, o.z], at(end)), t = typeof w === "number" ? w * end : w === true ? end * 0.5 : null; if (t !== null && t < end - 0.3) { const [x, y, z] = at(t), f = floorAt(x, z, y + 0.3); hit = { x: x - d.x * 0.3, z: z - d.z * 0.3, y: f }; }
  // Behind the waterfall every wall is a hand away, and "a little way toward it" would be out by the mouth and round the crag. In there it's
  // the foot of that wall, as near as feet come; and one goes out by pointing at the ground outside, or by the keys, the ring or a button.
  const outside = () => hit && !hit.rock && hit.x < MOUTH && d.x < 0 && !inRock(hit.x, hit.y + 0.6, hit.z) && Math.hypot(hit.x - me.x, hit.z - me.z) < 34;
  if (Math.abs(me.y - G.y) < 1 && me.x > MOUTH && Math.hypot(me.x - G.x, me.z - G.z) < 2.2 && !(hit && !hit.rock && within(hit.x, hit.z) !== null) && !outside()) { const l = Math.hypot(d.x, d.z) || 1; for (let a = 2.6; a > 0.25; a -= 0.1) { const at = r => [me.x + d.x / l * r, me.z + d.z / l * r], [x, z] = at(a), y = within(x, z); if (y !== null && within(...at(a + 0.35)) !== null /* with room for a body between them and it */ && canStand(x, z, y)) return { x, z, y, dry: true }; } return null; }
  const far = hit && Math.hypot(hit.x - me.x, hit.z - me.z); if (hit && !hit.rock && far < (hit.y < -0.25 ? 26 : 34)) return { x: hit.x, z: hit.z, y: hit.y, dry: false };
  const l = Math.hypot(d.x, d.z); if (l < 0.2) return null; let first = null; for (let a = AHEAD; a > 0.8; a -= 0.4) { const x = me.x + d.x / l * a, z = me.z + d.z / l * a, y = floorAt(x, z, me.y + 0.3); first ??= { x, z, y, dry: true }; if (y > -0.25 && Math.abs(y - me.y) < 2 && canStand(x, z, y)) return { x, z, y, dry: true }; } return first;
}

/** Which lantern on the water a press is on, or nearly: one of `lamps`, {p: where it stands, ...}, or null. body: the feet of whoever else is under the press, or your own. seen(p): whether anything's in the way of it. It's a hand high, and is measured from the whole of it: from its foot, a press on one's top was on whichever stood behind it. And whoever's under a press comes before a lantern behind them only if it's on them, and not merely by them: beside a swimmer every lantern was the swimmer, and nothing was read. */
export function lanternUnder(ray, lamps, body, seen = () => true) {
  const up = (p, y) => p.clone().setY(p.y + y), eye = ray.origin, off = (p, a, b) => Math.sqrt(Math.max(0, ray.distanceSqToSegment(up(p, a), up(p, b)))) /* a hair under nothing, dead on it */, before = body ? body.distanceTo(eye) : Infinity, on = !!body && off(body, 0.3, 1.55) < 0.15; let best = null;
  for (const x of lamps) { const far = x.p.distanceTo(eye); if (far > 60 || on && far > before) continue; const d = off(x.p, 0, 0.25) - far * 0.008; if (d < (far > before ? 0.09 : 0.2) && (!best || d < best.d - 0.01 || d < best.d + 0.01 && far < best.far) && seen(x.p)) best = { ...x, d, far }; }
  return best;
}
