// From where somebody on the flying hall is shown the turn of the century (camera.js, "turn"): from behind them, with a great lantern in the picture, since it's by that one sees the lamps go
// down with each stroke, and their own paper lantern if they've lit one, on its thread in front of them. In the hall's own numbers. (Claude Opus 5.6)
import { COLUMNS, LANTERN_Y } from "../place/pavilion/plan.js";

const DEG = Math.PI / 180, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** m: where they stand {x, y, z}. own: [x, z] of their lantern at the rim, or null. aspect: the picture's. clear(a, b): whether there's nothing between two points [x, y, z].
 *  {eye, at: a point 20 m off, fov, has: how much of it is in the picture} */
export function turnView(m, own, aspect, clear) {
  const tall = aspect < 0.8, fov = tall ? 84 : 66, up = tall ? 1.2 : 3 /* m, at 20: room over a great lantern, on a wide screen, for the whole of it */, most = tall ? fov / 2 - 3.5 : fov / 2 - 0.5, half = Math.atan(Math.tan(fov / 2 * DEG) * aspect), l = Math.hypot(m.x, m.z), [ox, oz] = own ?? (l > 4 ? [m.x / l * 15.5, m.z / l * 15.5] : [15.5, 0]), head = [m.x, m.y + 1.4, m.z];
  const near = COLUMNS.map(c => [c, Math.hypot(c[0] - ox, c[1] - oz)]).sort((a, b) => a[1] - b[1]).slice(0, 3); let best = null;
  for (const [[cx, cz]] of near) for (const back of [4.8, 3.6, 6.5, 9]) for (const turn of [0, 14, -14, 30, -30, 55, -55]) {
    // Behind them, on the line that comes in from between the two lights.
    const a = Math.atan2(m.z - (oz + cz) / 2, m.x - (ox + cx) / 2) + turn * DEG, eye = [m.x + Math.cos(a) * back, m.y + 1.7, m.z + Math.sin(a) * back]; if (Math.hypot(eye[0], eye[2]) > 14.6) continue;
    const to = (x, z) => Math.atan2(z - eye[2], x - eye[0]), L = to(ox, oz), first = wrap(to(cx, cz) - L), them = wrap(to(m.x, m.z) - L), far = Math.hypot(cx - eye[0], cz - eye[2]), room = half * 0.9 - (Math.max(0, first, them) - Math.min(0, first, them)) / 2;
    // Their own light not behind their own head, nor the great one filling the picture; and rather near than far. What's in the way is looked for only where it could be the best: that's the slow part.
    const fits = room > 0 && Math.atan2(LANTERN_Y - eye[1], far) / DEG < most, worth = Math.min(1, Math.abs(them) / (6 * DEG)) + Math.min(1, far / 7) - back * 0.12 - Math.abs(turn) * 0.004; if (best && worth + 4 + (fits ? 4 : 0) <= best.s || !clear(head, eye)) continue;
    const seen = fits && clear(eye, [eye[0] + (cx - eye[0]) * 0.9, eye[1] + (LANTERN_Y - eye[1]) * 0.9, eye[2] + (cz - eye[2]) * 0.9]), lit = clear(eye, [ox, 2.8, oz]), s = worth + (seen ? 4 : 0) + (lit ? 4 : 0); if (best && s <= best.s) continue;
    // With no room for the great one, it's their own that's looked at.
    const all = seen ? [0, first, them] : Math.abs(them) < half * 1.7 ? [0, them] : [0], mid = L + (Math.min(...all) + Math.max(...all)) / 2; best = { s, eye, at: [eye[0] + Math.cos(mid) * 20, eye[1] + up, eye[2] + Math.sin(mid) * 20], fov, has: +seen + +lit };
  }
  return best;
}
