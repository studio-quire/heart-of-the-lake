// Lines to move along that aren't the paths: over the lake, out on it, and two abreast. Points are [x, z] or [x, z, y].
import { TERRACE, GROTTO, PILLARS, FERRY } from "../shared/shore.js"; import { heightAt } from "../shared/land.js"; import { canWalk } from "./ground.js";

// The grotto has a roof: whoever sets off by air from in there, or swims, goes out round the pool first, and comes in the same way.
const under = ([x, z]) => Math.hypot(x - GROTTO.x, z - GROTTO.z) < 2.7, way = y => GROTTO.way.slice(1).map(p => [...p, y]), DOOR = GROTTO.way[1], LOW = GROTTO.y + 0.25;
// Between the pool and the rock there's room for one: there they go one before the other, or whoever has the outside of the turn goes through the crag.
const narrow = ([x, z]) => GROTTO.way.slice(2).some(q => q[0] === x && q[1] === z);
// A walk's line moved sideways, so two people go abreast.
export function beside(line, by) {
  const [p, q] = line.slice(-2); if (q && p[0] === q[0] && p[1] === q[1]) { const all = beside(line.slice(0, -1), by); return [...all, [...all.at(-1).slice(0, 2), ...q.slice(2)]]; } // coming down (alight): both of its points, or they'd hop at the end
  return line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / d * by, z = (b[1] - a[1]) / d * by; return [...(narrow(p) ? [p[0] + x, p[1] + z] : [p[0] - z, p[1] + x]), ...p.slice(2)]; });
}
// Over the lake and round it, by air, over what stands in the way: the map in Find draws them too.
export { flight, overLake } from "../shared/air.js";
/** The same way, and at its end down onto whatever floor is there, or into the water: the last point has no height, as nobody's has who walked, and the page finds it (floorAt). Not up a stair or on the ledge, where the lowest floor isn't theirs. */
export const alight = (line, p) => (p.up || p.aloft ? line : [...line, line.at(-1).slice(0, 2)]);
// Whether somebody can swim there: water enough, and nothing in it (the boats with the tree, the two pillars) nor where the awning boat goes.
const APART = [[28.2, -22.8, 3.6], [31.2, -16.6, 4], ...PILLARS.map(p => [p.x, p.z, p.r + 9 /* the rock is wider at the water */])];
const swims = (x, z) => heightAt(x, z) < -0.3 && ![[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => canWalk("ground", x + a * 0.9, z + b * 0.9)) && !APART.some(([a, b, r]) => Math.hypot(x - a, z - b) < r) && !onFerry(x, z);
const onFerry = (x, z) => { const [ax, az] = FERRY.from, [bx, bz] = FERRY.to, l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, k = (x - ax) * ux + (z - az) * uz; return k > -4.5 && k < l + 4.5 && Math.abs((z - az) * ux - (x - ax) * uz) < 2.4; };
/** Out into open water for a swim, from wherever they are, and back, as far as `far` metres: outward if they're about the hall, toward the middle if they're on the shore, or whichever way is nearest to that with nothing in it, and less far if it must be. y: how deep their feet are. */
export function outAndBack([x, z], far, y, n = 18) {
  if (under([x, z])) return [[x, z], ...way(LOW).reverse().slice(0, -1), ...outAndBack(DOOR, far, y, n), ...way(LOW).slice(1), [x, z]];
  const r = Math.hypot(x, z), off = r < 32, a = (off ? (x < -3 && r < TERRACE.r ? Math.atan2(z, 9) /* round by the open front, and not through the back of the hall */ : r > 1 ? Math.atan2(z, x) : 0.5) : Math.atan2(-z, -x));
  const loop = (turn, size) => {
    const u = [Math.cos(a + turn), Math.sin(a + turn)]; let d = 0; while (d < 30 && !swims(x + u[0] * d, z + u[1] * d)) d += 0.5; const from = [x + u[0] * d, z + u[1] * d], m = far * size;
    return Array.from({ length: n + 1 }, (_, i) => { const b = (i / n) * Math.PI * 2, out = (m / 2) * (1 - Math.cos(b)), side = m * 0.2 * Math.sin(b), p = [from[0] + u[0] * out - u[1] * side, from[1] + u[1] * out + u[0] * side]; return [...p, Math.max(y, heightAt(...p))]; });
  }, wet = L => L.every(([p, q], i) => !i || [0, 0.34, 0.67].every(k => swims(p + (L[i - 1][0] - p) * k, q + (L[i - 1][1] - q) * k)));
  const tries = [1, 0.8, 0.6, 0.45, 0.3].flatMap(size => Array.from({ length: 25 }, (_, i) => ({ size, turn: Math.ceil(i / 2) * (i % 2 ? 0.25 : -0.25) }))).sort((p, q) => Math.abs(p.turn) - p.size * 2 - Math.abs(q.turn) + q.size * 2);
  for (const { turn, size } of tries) { const L = loop(turn, size); if (wet(L)) return [[x, z], ...L, [x, z]]; }
  return [[x, z], ...loop(0, 0.3), [x, z]];
}
