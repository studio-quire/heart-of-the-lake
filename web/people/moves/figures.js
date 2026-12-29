// The figures of Chinese classical dance and opera, as poses that can follow one another: each is where the weight is,
// the line of the body, and the two arms. What makes them that dance and not another is in between: the breath sinks
// before it rises, a movement to the left begins to the right, it starts in the waist and the hand arrives last, the
// eyes go with the hand, and every path is round.
//
// Arms are given by their bones, [out from the body, up, ahead], so a figure mirrors: a is the arm that leads, b the
// other. up: the upper arm, fore: the forearm, dir: the way the fingers go, palm: the way it faces.
import { lerp } from "../maths.js";
import { move, nudge } from "./time.js";
import * as v from "../vec.js";

const arm = (up, fore, dir, palm, hold = "orchid") => ({ up: v.unit(up), fore: v.unit(fore), dir: v.unit(dir), palm: v.unit(palm), hold });
const LOW = arm([0.32, -0.92, 0.20], [0.10, -0.80, 0.55], [-0.15, -0.55, 0.8], [-0.5, -0.4, -0.7], "easy"), HIP = arm([0.62, -0.72, -0.10], [-0.42, -0.42, 0.62], [-0.8, -0.35, 0.3], [0, -0.3, -1], "sleeve");
const WING = arm([0.93, -0.06, 0.30], [0.88, 0.02, 0.45], [0.60, 0.62, 0.40], [0.72, -0.25, 0.65]), OVER = arm([0.62, 0.76, 0.10], [-0.10, 0.98, 0.14], [-0.82, 0.50, 0.10], [0.05, 1, 0.25]);
const F = (o) => ({ rest: 0, sink: 0, side: 0, pitch: 0, roll: 0, yaw: 0, nod: 0, tilt: 0, turn: 0, back: 0, tip: 0, cross: 0, eyes: 0, lids: 1, smile: 0.3, inner: 0, open: 0, ...o });

// rest: weight, 1 on the leading side. sink: how far the knees give (m). side: hips out over the weight. back, cross, tip:
// the free foot, how far behind and across, and its heel's lift. eyes: -1 the other hand, 1 the leading hand, 0 ahead.
export const FIGURES = {
  gather: F({ a: LOW, b: LOW, sink: 0.012, nod: 0.10, lids: 0.75 }),
  // One arm overhead, the other a wing: the wind catching a banner.
  banner: F({ a: OVER, b: WING, rest: 0.8, sink: 0.03, roll: 0.15, yaw: -0.22, tilt: -0.10, turn: -0.75, nod: -0.06, back: 0.20, cross: 0.10, tip: -0.75, eyes: -1, smile: 0.5 }),
  // Pointing something out a long way off, the other hand under the sleeve.
  point: F({ a: arm([0.42, -0.10, 0.90], [0.34, 0.16, 0.93], [0.30, 0.42, 0.86], [-0.6, -0.55, 0.1], "finger"), b: arm([0.40, -0.80, 0.42], [-0.62, 0.42, 0.66], [-0.70, 0.55, 0.40], [-0.2, 0.3, -0.9]), rest: -0.7, sink: 0.03, roll: 0.06, yaw: 0.16, turn: 0.30, tilt: -0.10, back: -0.22, tip: -0.35, eyes: 1 }),
  // Arms round as if they held the moon.
  moon: F({ a: arm([0.62, -0.30, 0.72], [-0.45, 0.22, 0.86], [-0.88, 0.15, 0.35], [-0.1, -0.1, -1]), b: arm([0.62, -0.48, 0.62], [-0.50, -0.06, 0.86], [-0.88, -0.10, 0.35], [-0.1, 0.35, -1]), rest: 0.5, sink: 0.05, roll: -0.06, yaw: 0.20, nod: 0.12, tilt: 0.12, turn: 0.15, back: 0.14, cross: 0.06, tip: -0.6, lids: 0.7 }),
  // Both arms out and the wrists let fall: a crane.
  crane: F({ a: arm([0.90, 0.32, -0.05], [0.93, 0.28, 0.10], [0.72, -0.62, 0.10], [-0.3, -0.8, 0.2], "easy"), b: arm([0.90, 0.02, -0.05], [0.93, -0.06, 0.10], [0.70, -0.66, 0.10], [-0.3, -0.8, 0.2], "easy"), rest: 0.7, sink: 0.005, roll: 0.10, pitch: -0.06, nod: -0.12, turn: 0.30, tilt: 0.05, back: 0.28, tip: -0.85, eyes: 1, smile: 0.5 }),
  // A sleeve lifted to the face, its elbow in the other hand.
  tears: F({ a: arm([0.38, -0.30, 0.86], [-0.42, 0.84, 0.22], [-0.45, 0.80, -0.20], [0.1, -0.1, -1], "sleeve"), b: arm([0.34, -0.82, 0.42], [-0.86, 0.10, 0.48], [-0.95, 0.1, 0.1], [0, 1, 0], "cup"), rest: -0.6, sink: 0.035, roll: -0.05, yaw: 0.10, pitch: 0.07, nod: 0.22, turn: 0.22, tilt: 0.14, back: 0.10, tip: -0.4, lids: 0.35, smile: 0, inner: 1 }),
  // Both sleeves thrown up and out: the sky.
  sky: F({ a: arm([0.62, 0.70, 0.25], [0.48, 0.86, 0.16], [0.55, 0.80, 0.0], [0.2, 0.3, 0.9], "open"), b: arm([0.72, 0.52, 0.25], [0.60, 0.76, 0.16], [0.65, 0.72, 0.0], [0.2, 0.3, 0.9], "open"), pitch: -0.16, nod: -0.26, sink: -0.012, rest: 0.35, back: 0.16, tip: -0.7, smile: 0.7 }),
  // Sleeves let trail behind, the breast open.
  trail: F({ a: arm([0.52, -0.72, -0.42], [0.42, -0.72, -0.52], [0.35, -0.6, -0.7], [0.1, 0.4, -0.9], "easy"), b: arm([0.52, -0.72, -0.42], [0.42, -0.72, -0.52], [0.35, -0.6, -0.7], [0.1, 0.4, -0.9], "easy"), pitch: -0.08, nod: -0.10, sink: 0.01, rest: -0.6, back: -0.24, tip: -0.3, tilt: 0.10, turn: 0.35 }),
  // One low across the body, one high behind: the long diagonal.
  bough: F({ a: arm([0.10, -0.68, 0.72], [-0.25, -0.62, 0.72], [-0.30, -0.45, 0.85], [0.2, -0.8, -0.3]), b: arm([0.88, 0.40, -0.35], [0.86, 0.50, -0.25], [0.80, 0.60, -0.1], [0.2, -0.5, 0.8]), rest: 0.8, sink: 0.085, roll: 0.20, pitch: 0.16, yaw: 0.28, turn: -0.95, tilt: -0.14, nod: -0.12, back: 0.32, cross: 0.12, tip: -0.9, eyes: -1 }),
  // A hand laid on the heart, the other giving it away.
  heart: F({ a: arm([0.40, -0.80, 0.45], [-0.72, 0.42, 0.42], [-0.92, 0.35, 0.0], [0, 0, -1], "easy"), b: arm([0.60, -0.58, 0.55], [0.45, -0.05, 0.90], [0.40, 0.05, 0.90], [-0.2, 1, 0.1]), rest: -0.5, sink: 0.02, roll: -0.05, pitch: 0.03, nod: 0.02, tilt: 0.14, turn: -0.12, inner: 0.6, smile: 0.35 }),
  // Down on bent legs, twisted against them, both sleeves flung to one side.
  crouch: F({ a: arm([0.72, 0.02, 0.66], [0.58, 0.18, 0.80], [0.30, 0.70, 0.60], [0.3, -0.5, 0.8]), b: arm([0.05, -0.18, 0.95], [-0.52, 0.10, 0.84], [-0.62, 0.55, 0.50], [-0.1, -0.7, 0.5]), rest: 0.55, sink: 0.30, roll: 0.13, yaw: 0.62, pitch: 0.13, nod: -0.14, turn: 0.35, tilt: -0.12, back: 0.26, cross: 0.05, tip: -0.95, eyes: 1, smile: 0.45 }),
  // Thrown back, arms and face to the sky.
  thrown: F({ a: arm([0.30, 0.86, -0.12], [0.16, 0.90, -0.34], [0.10, 0.75, -0.65], [0.1, 0.6, 0.75], "easy"), b: arm([0.42, 0.78, -0.02], [0.30, 0.86, -0.22], [0.25, 0.75, -0.55], [0.1, 0.6, 0.75], "easy"), pitch: -0.36, nod: -0.34, sink: 0.05, rest: -0.35, roll: 0.05, back: -0.26, tip: -0.2, lids: 0.35, smile: 0.7 }),
  // An arm across the brow, and looking out from under it.
  shade: F({ a: arm([0.72, 0.42, 0.42], [-0.62, 0.42, 0.62], [-0.92, 0.10, 0.15], [0.1, -0.2, 1]), b: arm([0.62, -0.60, -0.40], [0.55, -0.62, -0.45], [0.6, -0.35, -0.6], [0.1, 0.5, -0.8]), rest: -0.6, sink: 0.06, roll: -0.12, yaw: -0.24, pitch: 0.08, nod: 0.10, turn: 0.42, tilt: 0.12, back: 0.18, tip: -0.7, smile: 0.4 }),
  // The hand raised for somebody going: fingers set, held high, and let sway.
  farewell: F({ a: arm([0.36, 0.80, 0.44], [0.10, 0.96, 0.22], [0.02, 1, 0.08], [-0.1, 0, 1]), b: arm([0.40, -0.80, 0.40], [-0.75, 0.30, 0.50], [-0.9, 0.35, 0.1], [0, 0, -1]), rest: -0.5, pitch: -0.05, nod: -0.16, roll: -0.05, back: 0.06, tip: -0.2, smile: 0.4, inner: 0.4 }),
  // Drawn up with the head turned to be looked at: where a phrase ends.
  stand: F({ a: arm([0.80, -0.32, 0.50], [-0.10, 0.76, 0.60], [-0.35, 0.90, 0.15], [0.55, 0.1, 0.8]), b: HIP, rest: -0.75, sink: 0.0, roll: -0.05, yaw: -0.18, pitch: -0.05, turn: 0.50, nod: -0.05, tilt: -0.05, back: -0.14, tip: -0.5, smile: 0.4 }),
  // One sleeve straight up and nothing else: a sign that can be read from anywhere.
  raise: F({ a: arm([0.30, 0.95, 0.06], [0.12, 0.99, 0.05], [0.10, 1, -0.05], [0.1, 0, 1], "flat"), b: arm([0.30, -0.93, -0.12], [0.22, -0.96, -0.06], [0.15, -1, 0], [-0.6, -0.1, -0.7], "easy"), rest: 0.85, side: 0.01, roll: -0.10, tilt: 0.06, back: 0.10, tip: -0.5, eyes: 0, smile: 0.4 }),
};

/** Part of the way from one direction to another by the shortest turn; between opposites, by way of ahead. */
export const over = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const d = v.dot(a, b); if (d > -0.2) return v.unit(v.mix(a, b, t)); const mid = v.unit(v.add(v.add(a, b), v.mul(v.flat(Math.abs(a[2]) < 0.8 ? [0, 0, 1] : [0, 1, 0], a), 0.9 * -d))); return t < 0.5 ? v.unit(v.mix(a, mid, t * 2)) : v.unit(v.mix(mid, b, t * 2 - 1)); };
const mixArm = (p, q, t, round) => { const dir = (k, by) => v.unit(v.add(v.mix(p[k], q[k], t), v.mul(round, by))); return { up: dir("up", 0.5), fore: dir("fore", 1), dir: over(p.dir, q.dir, t), palm: over(p.palm, q.palm, t) }; };
const NUMS = ["rest", "sink", "side", "pitch", "roll", "yaw", "nod", "tilt", "turn", "back", "tip", "cross", "eyes", "lids", "smile", "inner", "open"];
/** A figure as it stands on a side: its leading arm the left ("L") or the right. Everything that has a side turned over. */
export function sided(name, side) {
  const f = FIGURES[name], g = side === "L" ? 1 : -1, o = {}; for (const n of NUMS) o[n] = f[n]; for (const n of ["rest", "yaw", "turn"]) o[n] *= g; for (const n of ["roll", "tilt"]) o[n] *= -g;
  o.lead = side; o.L = side === "L" ? f.a : f.b; o.R = side === "L" ? f.b : f.a; o.free = o.rest > 0 ? "R" : "L"; o.eye = f.eyes === 0 ? null : (f.eyes > 0) === (side === "L") ? "L" : "R"; return o;
}
/** On the way from one figure to the next, u from 0 to 1. big: how much is made of the turning over. */
export function between(p, q, u, big = 1) {
  const o = {}, waist = move(u, 0.0, 0.72), ribs = move(u, 0.05, 0.75), back = nudge(u, 0.0, 0.34, 0.5), dip = nudge(u, 0, 0.75, 0.42);
  for (const n of ["rest", "side", "back", "cross", "tip"]) o[n] = lerp(p[n], q[n], waist); for (const n of ["roll", "yaw", "pitch", "inner", "smile", "open"]) o[n] = lerp(p[n], q[n], ribs); for (const n of ["nod", "tilt", "lids"]) o[n] = lerp(p[n], q[n], move(u, 0.16, 0.78));
  o.turn = lerp(p.turn, q.turn, move(u, 0.38, 0.5)); // the head goes with the hands until it finds where it's going
  o.yaw -= (q.yaw - p.yaw || 0.1) * 0.22 * back * big; o.roll -= (q.roll - p.roll) * 0.25 * back * big; o.sink = lerp(p.sink, q.sink, move(u, 0.35, 0.65)) + 0.040 * dip * big; o.pitch += 0.05 * dip * big; o.nod += 0.12 * dip * big; o.lids -= 0.35 * dip * big;
  for (const [s, late] of [["L", q.lead === "L" ? 0.10 : 0.02], ["R", q.lead === "R" ? 0.10 : 0.02]]) {
    const t = move(u, late, 0.86 - late * 0.4), hand = move(u, late + 0.10, 0.90 - late), a = p[s], b = q[s], r = Math.sin(Math.PI * t) * big, up = b.fore[1] - a.fore[1];
    const w = mixArm(a, b, t, [0.55 * r, (up > 0 ? -0.35 : 0.30) * r, 0.42 * r]), h = mixArm(a, b, hand, [0, 0, 0]); o[s] = { up: w.up, fore: w.fore, palm: h.palm, dir: v.unit(v.add(h.dir, v.mul(v.sub(w.fore, h.dir), 0.35 * r))), hold: hand < 0.5 ? a.hold : b.hold, hold2: a.hold === b.hold ? null : [a.hold, b.hold, hand] };
  }
  o.free = u < 0.4 ? p.free : q.free; o.eye = u < 0.12 ? p.eye : q.eye; o.lead = q.lead; return o;
}
const SIDEWAYS = (s) => (d) => [d[0] * (s === "L" ? 1 : -1), d[1], d[2]];
/** Take a figure up with the whole of a body: in an act, bodyOf in body(c), handsOf in hands(c), feetOf in feet(c). */
export function feetOf(c, o, w = 1) {
  const g = o.free === "L" ? 1 : -1, x = c.m.joints.footL[0]; return { [o.free]: { x: g * (x - (o.cross + x * 0.5) * w * Math.sign(Math.max(0, o.back))), z: -o.back * c.k * w, yaw: g * (0.12 + 0.25 * w * (o.back > 0 ? 1 : 0.3)), tip: o.tip * w * lerp(1, 0.6, c.old) }, wide: 0.85 };
}
export function bodyOf(c, o, w = 1) {
  const stiff = lerp(1, 0.62, c.old), k = w * stiff; c.rest = lerp(c.rest ?? 0, o.rest, w); c.want ??= o;
  c.add({ px: o.side * Math.sign(o.rest) * k, py: -o.sink * k * c.k, pitch: o.pitch * k, roll: o.roll * k, yaw: o.yaw * 0.6 * k, pyaw: o.yaw * 0.4 * k, nod: o.nod * k, tilt: o.tilt * k, turn: o.turn * k * 0.85 });
  c.set({ lids: lerp(c.get("lids"), o.lids, w), smile: lerp(c.get("smile"), o.smile, w), inner: o.inner * w });
}
export function handsOf(c, o, w = 1) {
  for (const s of ["L", "R"]) { const a = o[s], m = SIDEWAYS(s), low = c.old * 0.25, sag = (d) => [d[0], d[1] - Math.max(0, d[1]) * low * 1.4, d[2] + low * 0.3]; c.arm(s, m(sag(a.up)), m(sag(a.fore)), { dir: m(a.dir), palm: m(a.palm), hold: a.hold2 ? a.hold2[0] : a.hold, w }); if (a.hold2) c.fingers(s, a.hold2[1], a.hold2[2] * w); }
}
/** Which figure is held at beat b of a phrase: list of [name, side, beats]. Going over takes `turn` beats of each. */
export function phrase(list, b, { turn = 0.88, big = 1, flip = false } = {}) {
  const all = list.reduce((s, x) => s + x[2], 0); let at = ((b % all) + all) % all, i = 0; while (at >= list[i][2]) at -= list[i++][2];
  const S = (x) => sided(x[0], flip ? (x[1] === "L" ? "R" : "L") : x[1]), p = S(list[(i + list.length - 1) % list.length]), q = S(list[i]), u = at / (list[i][2] * turn);
  const o = between(p, q, Math.min(1, u), big); // held, a figure goes on growing a little
  // ribs and arms still going outward, and the whole of it rocking a little on the breath, so that nothing's ever quite held.
  const n = list.length, own = Math.max(0, at / list[i][2] - 0.55), before = 0.45 * list[(i + n - 1) % n][2] * (1 - move(at / list[i][2], 0, 0.6)), grow = own * own * 2.2 * list[i][2] + before, wave = Math.sin(b * 2.4), late = Math.sin(b * 2.4 - 0.9); o.sink += 0.010 * wave - 0.008 * grow; o.pitch -= 0.03 * grow; o.roll += 0.022 * wave + 0.03 * grow * Math.sign(o.roll); o.tilt += 0.03 * late;
  for (const [s, g] of [["L", 1], ["R", -1]]) { const a = o[s], up = 0.045 * wave * g + 0.05 * grow; o[s] = { ...a, up: v.unit(v.add(a.up, [0.05 * grow, up, 0])), fore: v.unit(v.add(a.fore, [0.03 * grow, 0.09 * late * g + 0.05 * grow, 0])), dir: v.unit(v.add(a.dir, [0, 0.16 * Math.sin(b * 2.4 - 1.7) * g, 0])) }; }
  return o;
}
