// The way the lake would take somebody to a place, and how long that is, before it's asked to: for the map in Find (web/ui/chart.js). The lake's own rules are in src/doings.js (go) and src/rising.js (carried), and the two have to agree. (Claude Opus 5.6.)
import { place, walkLine, lengthOf, timed, FLY } from "./shore.js"; import { flight } from "./air.js"; import { paceAt, stride } from "./pace.js"; import { ABOARD, leastBetween, out } from "./rising.js";

/** who: {at: [x, y, z] in the numbers of what they stand on, from: the place they're nearest (or "ferry"), aboard: whether that's the hall while it's up, flying, age}. to: {x, z, place}. hall: where the hall is (hallAt).
 *  {line: [[x, z, y]] over the lake, air, s: seconds; boat, with no time, if it's to the awning boat}. */
export function wayTo({ at: [x, y, z], from, aboard, flying, age }, to, hall) {
  const goal = place(to.place), over = (p, on) => (on && hall.up ? (([a, b, c]) => [a, c, b])(out(hall, [p[0], p[2], p[1]])) : p), here = over([x, z, y], aboard), down = [to.x, goal?.y ?? 0.6, to.z];
  if (to.place === "ferry") return { line: [here, [to.x, to.z, 0.5]], boat: true };
  const air = !!(goal?.aloft || place(from)?.aloft || flying || to.place === "teahouse" && from !== "ferry" && Math.hypot(to.x - x, to.z - z) > 75 || to.place === "songs" && !["songs", "arbour", "ferry"].includes(from)), B = ABOARD.has(to.place), across = hall.up && !!aboard !== B;
  const line = air ? flight([x, z], y, [to.x, to.z], down[1]) : walkLine([x, z], from, to.place, [to.x, to.z]), long = lengthOf(line), s = timed(line, 0, air ? FLY : paceAt(age, stride(long))).at(-1)[2] / 1000; if (!across) return { line: line.map(v => over([v[0], v[1], v[2] ?? 0.7], aboard)), air, s };
  // Between the hall and the shore while it flies it's through the air whichever it is, straight there, and takes as long as it would have or longer.
  const end = over([to.x, to.z, down[1]], B), far = Math.hypot(end[0] - here[0], end[1] - here[1]), top = Math.max(here[2], end[2]) + Math.min(14, 3 + far * 0.12);
  return { line: Array.from({ length: 25 }, (_, i) => { const k = i / 24, h = here[2] + (end[2] - here[2]) * k; return [here[0] + (end[0] - here[0]) * k, here[1] + (end[1] - here[1]) * k, h + (top - h) * Math.sin(k * Math.PI)]; }), air: true, s: Math.max(s, leastBetween(hall, [x, y, z], down, !!aboard) / 1000) };
}
