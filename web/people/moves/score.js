// The lake's dance, written out: sixty-four counts of the tune 水袖 (0.65 s each), then the same in a mirror. Everybody
// dances it by the lake's own clock, so whoever joins is in step, alone, in twos or in a ring.
//
//    0  Stepping song. Round the ring, knees soft, both sleeves swung to one side and the other, higher each time.
//   16  Turn in, sink and gather; come together, rise, and throw both sleeves up. They float down on the way back out.
//   28  A turn on the spot, sleeves winding round, stopped on the small gong at 31.
//   32  The fiddle alone. One sleeve's arc goes round from neighbour to neighbour, and everybody watches where it is.
//   48  Back the other way, arms circling, one up as the other falls. In at a run, trailing; at 60 the last throw.
//
// Nothing's a pose. A hand goes along a path through these places without stopping at them; the wrist follows the hand
// and the fingers the wrist (carry), and the silk follows all of it. Hips begin, ribs come after, the head last.
import { clamp, lerp, smooth, TAU } from "../maths.js";
import { COUNT, LOOP, path, counted, floor } from "/shared/dance.js";                 // the beat, and where on the floor everybody is
import { there } from "./time.js";
import * as v from "../vec.js";
export { COUNT, LOOP, counted, floor };

const over = ([x, y, z]) => [-x, y, z];

// ---- hands: [count, to the left, up, ahead] from the breastbone, as shares of the body's height over 1.70 m
const L = [], R = [], both = (c, x, y, z, late = 0) => { L.push([c, x, y, z]); R.push([c + late, -x, y, z]); };
[[1, -1, -0.14], [3, 1, -0.05], [5, -1, 0.02], [7, 1, 0.14], [9, -1, 0.18], [11, 1, 0.28], [13, -1, 0.34], [15, 1, 0.44]].forEach(([c, s, y], i) => { // swung from the low middle to a side: that side's hand leads
  const lead = [c, s * (0.50 - 0.02 * i), y, 0.12], late = [c + 0.12, s * 0.12, y - 0.10 + 0.015 * i, 0.38]; L.push([c - 1, 0.17, -0.36, 0.26]); R.push([c - 1, -0.17, -0.36, 0.26]); (s > 0 ? L : R).push(lead); (s > 0 ? R : L).push(late);
  if (i % 4 === 3) { L.pop(); R.pop(); (s > 0 ? L : R).push([c - 0.1, ...lead.slice(1)], [c + 0.65, s * 0.56, y + 0.09, 0.02]); (s > 0 ? R : L).push(late, [c + 0.7, s * 0.05, y - 0.02, 0.42]); } // the fourth is let hang in the air
});
both(17, 0.34, -0.20, 0.24); L.push([18.5, -0.07, -0.31, 0.33]); R.push([18.5, 0.07, -0.26, 0.39]);
both(20.2, 0.05, 0.04, 0.42, 0.1); both(21.6, 0.13, 0.36, 0.30, 0.08); both(22.45, 0.23, 0.33, 0.06, 0.05); both(23.1, 0.22, 0.67, 0.30, 0.05); both(24.4, 0.42, 0.60, 0.16, 0.1); both(26, 0.62, 0.20, 0.04, 0.1); both(27.2, 0.46, -0.16, 0.14, 0.05);
L.push([28.4, 0.58, 0.02, -0.02], [30, 0.60, 0.10, -0.08], [31, 0.10, -0.12, 0.40], [32.6, 0.20, -0.28, 0.30]); R.push([28.4, -0.44, 0.36, 0.12], [30, -0.34, 0.54, 0.14], [30.95, -0.10, 0.64, 0.14], [32.8, -0.44, 0.10, 0.18]);
for (const [c, s] of [[34, 1], [36, -1], [38, 1], [40, -1], [42, 1], [44, -1], [46, 1]]) { L.push([c, 0.26 + 0.10 * s, -0.31 + 0.05 * s, 0.24 - 0.05 * s]); R.push([c + 0.15, -0.26 + 0.10 * s, -0.31 - 0.05 * s, 0.24 + 0.05 * s]); } // the others, while one dances
const ROUND = [[0, 0.24, -0.33, 0.28], [1, -0.06, 0.08, 0.42], [2, 0.08, 0.60, 0.25], [3, 0.56, 0.26, 0.06]]; // an arm's circle: up across the body, over, and out and down
for (const c of [48, 52]) for (const [d, ...p] of ROUND) L.push([c + d, ...p]); for (const c of [50, 54]) for (const [d, ...p] of ROUND) R.push([c + d, ...over(p)]); R.push([48, -0.40, 0.02, 0.2]); L.push([56, 0.24, -0.33, 0.26]);
L.push([57.3, 0.44, -0.30, -0.26]); R.push([57.9, -0.44, -0.30, -0.26]); both(59, 0.05, -0.24, 0.36, 0.05); both(59.55, 0.22, 0.20, 0.06, 0.05); both(60.15, 0.22, 0.69, 0.28, 0.05); both(61.5, 0.45, 0.57, 0.12, 0.1); both(62.8, 0.60, 0.10, 0.04, 0.1);
for (const a of [L, R]) a.sort((p, q) => p[0] - q[0]);
const HANDS = { L: path(L, over, R), R: path(R, over, L) };

// The arc that goes round: gathered at the right hip, up and over, thrown to whoever's on the left. Counted from its own beginning.
const ARC = { L: [[0, 0.26, -0.31, 0.24], [1.5, -0.12, -0.30, 0.36], [2.7, -0.26, 0.24, 0.38], [3.5, 0.06, 0.62, 0.24], [4.1, 0.64, 0.36, 0.16], [5.4, 0.60, 0.12, 0.22], [7, 0.26, -0.31, 0.24]], R: [[0, -0.26, -0.31, 0.24], [1.5, -0.38, -0.33, 0.10], [2.6, -0.54, 0.26, 0.08], [3.6, -0.16, 0.66, 0.14], [4.25, 0.22, 0.48, 0.34], [5.6, 0.12, 0.12, 0.42], [7, -0.26, -0.31, 0.24]] };
const same = (x) => x, ARCS = { L: path(ARC.L, same), R: path(ARC.R, same) };

// ---- the trunk: [count, sink (m), hips to the left, lean to the left, bend ahead, twist to the left, nod, tilt to the left, smile]
const BODY = [];
for (let c = 1; c < 16; c += 2) { const s = c % 4 === 1 ? -1 : 1, big = 0.7 + 0.03 * c; BODY.push([c - 1, 0.125, 0, 0, 0.15, 0, 0.10, 0, 0.45], [c, 0.035, -1.0 * s, -0.10 * s * big, -0.02 * big, 0.42 * s * big, -0.06, 0.13 * s, 0.6]); }
BODY.push([16.5, 0.05, 0, 0, 0.02, 0, 0, 0, 0.5], [18.4, 0.25, 0, 0, 0.30, 0, 0.24, 0, 0.35], [20.5, 0.07, 0, 0, 0.06, 0, 0.02, 0, 0.5], [22.3, 0.095, 0, 0, -0.10, 0, -0.06, 0, 0.7], [23.1, -0.012, 0, 0, 0.0, 0, -0.20, 0, 0.95], [24.6, 0.0, 0, 0, -0.10, 0, -0.16, 0, 0.9], [27.3, 0.17, 0, 0, 0.12, -0.42, 0.10, 0, 0.6],
  [28.6, 0.03, 0.2, 0.06, -0.04, 0.10, -0.02, 0.08, 0.7], [30.2, 0.015, 0.2, 0.08, -0.05, 0.10, -0.02, 0.08, 0.7], [31.05, 0.13, -1, 0.10, 0.0, 0.26, -0.02, -0.12, 0.85], [32.4, 0.03, -0.6, 0.05, -0.02, 0.18, -0.02, -0.08, 0.6]);
for (const [c, s] of [[34, 1], [36, -1], [38, 1], [40, -1], [42, 1], [44, -1], [46, 1]]) BODY.push([c - 1, 0.095, 0, 0, 0.05, 0, 0.04, 0, 0.5], [c, 0.030, 1.3 * s, -0.05 * s, 0.01, -0.12 * s, 0, 0.07 * s, 0.5]);
for (const [c, s] of [[48, 1], [50, -1], [52, 1], [54, -1]]) BODY.push([c, 0.125, 0.4 * s, 0, 0.10, -0.25 * s, 0.03, 0, 0.55], [c + 1.1, 0.025, -0.7 * s, 0.09 * s, -0.05, 0.15 * s, -0.07, -0.10 * s, 0.7]);
BODY.push([56.4, 0.07, 0, 0, 0.12, 0, -0.04, 0, 0.7], [58, 0.075, 0, 0, 0.17, 0, -0.12, 0, 0.8], [59.1, 0.20, 0, 0, 0.18, 0, 0.04, 0, 0.8], [59.6, 0.05, 0, 0, -0.10, 0, -0.10, 0, 0.9], [60.15, -0.015, 0, 0, -0.04, 0, -0.26, 0, 1], [61.5, 0.0, 0, 0, -0.12, 0, -0.18, 0, 0.9], [62.9, 0.06, 0, 0, 0.02, 0, 0.02, 0, 0.7]);
const TRUNK = path(BODY, ([a, hip, lean, bend, twist, nod, tilt, smile]) => [a, -hip, -lean, bend, -twist, nod, -tilt, smile]);
const ARCBODY = path([[0, 0.05, 0, 0, 0.05, 0, 0.04, 0, 0.5], [1.5, 0.21, -1.2, 0.05, 0.16, -0.48, 0.12, 0.06, 0.55], [2.7, 0.05, -0.5, -0.14, 0.0, -0.30, -0.06, -0.08, 0.7], [3.6, -0.005, 0.2, -0.05, -0.12, 0.05, -0.16, 0, 0.8], [4.2, 0.05, 1.2, 0.10, 0.03, 0.44, -0.05, 0.08, 0.95], [5.6, 0.05, 0.8, 0.07, 0.06, 0.36, 0.0, 0.10, 0.8], [7, 0.05, 0, 0, 0.05, 0, 0.04, 0, 0.5]], same);

/** A foot down on each count; while the fiddle's alone, on every other; two to a count in the turn. The left comes down on even ones. */
export function treads({ c }) { return c > 31.1 && c < 32 || c > 16.6 && c < 19 ? null : c >= 32 && c < 48 ? { at: c / 2, often: 0.5 / COUNT, high: 1.4 } : c >= 28 && c < 32 ? { at: c * 2, often: 2 / COUNT } : { at: c, often: 1 / COUNT, high: 2.4 }; }
/** Knees giving as each foot takes the weight, m down: with the treads, and dying away wherever they change or stop. */
export const bounce = ({ c }) => (c < 28 ? 0.024 * Math.cos(TAU * (c - 0.14)) * (1 - smooth(14.8, 16.4, c) + smooth(19, 20.4, c)) * smooth(28, 26.8, c) : c < 48 ? 0.016 * Math.cos(TAU * (c / 2 - 0.14)) * there(c, 32, 1.4, 46.6, 1.4) : 0.024 * Math.cos(TAU * (c - 0.14)) * smooth(48, 49.2, c));
/** The arc's place in somebody's own time, or null. Alone, it goes one way and then comes back. */
export function arcs({ c }, i, n) { if (c < 32.5 || c > 48.5) return null; const u = c - 33 - (n === 1 ? 0 : (8.4 * i) / n); return n === 1 && u > 7.4 ? { u: u - 7.4, back: true } : { u, back: false }; }
/** Whose the arc is at a moment: a number round the ring that goes from one to the next. */
export const holder = ({ c }, n) => clamp(((c - 36.2) * n) / 8.4, 0, n - 1);

export function trunk(q, arc) {
  const turned = (p, g) => (g > 0 ? p : [p[0], -p[1], -p[2], p[3], -p[4], p[5], -p[6], p[7]]), at = (late) => { const p = turned(TRUNK(q.c - late), q.g); if (!arc) return p; const w = there(arc.u, 0, 1.3, 5.6, 1.4); return w > 0 ? p.map((x, i) => lerp(x, turned(ARCBODY(clamp(arc.u - late, 0, 7)), arc.back ? -q.g : q.g)[i], w)) : p; };
  const hips = at(-0.12), ribs = at(0.03), head = at(0.22); return { sink: hips[0], hip: hips[1], lean: ribs[2], bend: ribs[3], twist: ribs[4], nod: head[5], tilt: head[6], smile: Math.min(1, head[7] * 1.18) };
}
/** A hand's place and how fast it's going (a second), in the chest's frame. */
export function hand(q, side, arc) {
  const get = (set, c, g) => { const p = set[g > 0 ? side : side === "L" ? "R" : "L"](c); return g > 0 ? p : over(p); }, w = arc ? there(arc.u, 0, 1.3, 5.6, 1.4) : 0;
  const at = (d) => { const p = get(HANDS, q.c + d, q.g); return w > 0 ? v.mix(p, get(ARCS, clamp(arc.u + d, 0, 7), arc.back ? -q.g : q.g), w) : p; }, p = at(0); return { at: p, going: v.mul(v.sub(at(0.05), at(-0.05)), 10 / COUNT) };
}
/** The arm that goes with a hand: which way the elbow points, and a wrist that lets the fingers trail behind it. */
export function carry(c, side, { at, going }, w, big = 1) {
  const g = side === "L" ? 1 : -1, k = c.k, low = c.old * 0.3, p = [at[0], at[1] - Math.max(0, at[1]) * low, at[2]], high = smooth(0.18, 0.52, p[1]), across = smooth(0.12, -0.12, p[0] * g);
  const S = [g * 0.16, 0.165, 0], reach = v.unit(v.sub(p, S)), elbow = [g * lerp(0.8, 1, high), lerp(-0.62, 0.05, high) + 0.2 * across, lerp(-0.42, -0.30, high) + 0.35 * across], lag = v.mul(going, -0.30 * big), much = Math.min(1, 1.5 / (v.len(lag) + 1e-6));
  const dir = v.unit(v.add(v.add(reach, v.mul(lag, much)), [0, 0.10 * (1 - high) - 0.15, 0.12])), palm = v.mix([-g * 0.45, -0.75, -0.35], [g * 0.25, 0.45, 0.8], high);
  c.hand(side, v.mul(p, k), { elbow, dir, palm, hold: "orchid", w });
}
