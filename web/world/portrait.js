// Where a photographer would stand for these people: close enough for their faces, both of them seen, hands not hidden
// behind a sleeve, nobody else cut in half by the edge, and nothing growing out of a head. It's worked out from where
// their heads and arms really are, so it's for a still, once everyone has settled. (Claude Opus 5.6.)
import * as THREE from "three";
import { clearBetween } from "./camera.js";
import { floorAt, ground } from "/place/floor.js";
import { GATE, HALL } from "/place/pavilion/plan.js";
import { hollow } from "/place/grotto/plan.js";
import { ARBOUR, GROTTO, FACE } from "/shared/shore.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D = Math.PI / 180;
// How far the line from p to q passes from the bone a-b, looking only at what's between them (not at p itself).
const ray = new THREE.Ray(), on = V(), off = V();
export function between(p, q, a, b, r) { const d = q.clone().sub(p), L = d.length(); ray.set(p, d.divideScalar(L)); ray.distanceSqToSegment(a, b, on, off); const t = on.clone().sub(p).length(); return t > 0.05 && t < L ? Math.max(0, 1 - on.distanceTo(off) / r) : 0; }

// The lattice either side of the moon gate can be seen through, but nobody's face should be.
export const lattice = (p, q) => { if ((p.x - GATE.x) * (q.x - GATE.x) >= 0) return false; const t = (GATE.x - p.x) / (q.x - p.x), z = Math.abs(p.z + (q.z - p.z) * t), y = p.y + (q.y - p.y) * t; return z > 1.5 && z < 6.1 && y < HALL.beam + 1.1; };

const bone = (b, n) => V(...b.rig.point(n, b.m.joints[n]));
export function bodyOf(e) {
  const b = e.body; if (!b.rig) { const h = e.pos.clone().add(V(0, 1.5, 0)), f = V(Math.sin(e.heading), 0, Math.cos(e.heading)); return { eyes: h, crown: h.clone().add(V(0, 0.2, 0)), face: f, arms: [], hands: [], feet: e.pos.clone(), skull: h }; }
  const eyes = b.headPosition(), skull = bone(b, "head").add(V(0, 0.08, 0)), face = eyes.clone().sub(skull).setY(0).normalize();
  return { eyes, skull, face, crown: eyes.clone().add(V(0, 0.22, 0)), feet: e.pos.clone(), hands: ["handL", "handR"].map(n => bone(b, n)), arms: ["L", "R"].flatMap(s => { const a = bone(b, "arm" + s), f = bone(b, "fore" + s), h = bone(b, "hand" + s); return [[a, f, 0.13], [f, h, 0.14], [h, bone(b, "middle2" + s), 0.11]]; }) };
}

/** Whether somebody's under the water, and not only in it. */
export const dived = e => e.how === "swim" && e.at.y < -1.35;
/** Somebody under the water, from over it and near: it can only be seen into from above, not at a slant nor from far off (place/water.js), and from under it there's nothing to be seen. Whoever floats beside
 *  them is in it too. As much of their face as one who looks where they're going has to show. */
function beneath(S, O, { how, aspect }) {
  const n = S.length, mid = S.reduce((v, s) => v.add(V(s.feet.x, s.eyes.y, s.feet.z)), V()).divideScalar(n), least = ({ close: 0.85, wide: 2.7 }[how] ?? 1.5) + Math.max(...S.map(s => Math.hypot(s.feet.x - mid.x, s.feet.z - mid.z))) / Math.min(1, aspect), list = [];
  for (let i = 0; i < 24; i++) for (const steep of [33, 40, 50]) for (const more of O.length ? [1, 1.7] : [1]) { // more: with room for whoever's by them
    const half = least * more, a = i / 24 * 2 * Math.PI, up = Math.sin(steep * D), d = Math.max(half / Math.tan((how === "wide" ? 25 : 17) * D), (0.6 - mid.y) / up), from = V(mid.x + Math.sin(a) * Math.cos(steep * D) * d, mid.y + up * d, mid.z + Math.cos(a) * Math.cos(steep * D) * d);
    let s = S.reduce((t, b) => t + turned(b, from), 0) * 1.4 / n - (steep - 33) * 0.03 - (more - 1); for (const b of S) { if (clearBetween(b.eyes, from) < 1) s -= 4 / n; for (const c of S) if (c !== b) s -= between(b.eyes, from, c.skull, c.skull.clone().addScaledVector(c.face, -1.4), 0.5) * 4 / n; /* nor one of them behind the other, who lies along the water */ }
    const lens = Math.atan(half / d), at = mid.clone().add(V(-Math.sin(a), 0, -Math.cos(a)).multiplyScalar(how === "close" ? 0 : half * 0.45)); /* with some of what lies on the water beyond them */
    const ahead = at.clone().sub(from).normalize(), side = V(Math.cos(a), 0, -Math.sin(a)), over = side.clone().cross(ahead), high = Math.tan(lens) * at.distanceTo(from), over_ = over.y < 0 ? -1 : 1; let decked = 0;
    // Nor the terrace, a bridge or a jetty between, over the water they're under: two beside the terrace were half hidden by its rim. Where each line comes down to the water, whether there are boards or stone above it.
    for (const x of [-0.8, 0, 0.8]) for (const y of [-0.8, 0]) { const q = at.clone().addScaledVector(side, x * high * aspect).addScaledVector(over, y * high * over_); if ([0.5, 0.3, 0.12].some(h => { const t = (from.y - h) / (from.y - q.y); return t > 0 && floorAt(from.x + (q.x - from.x) * t, from.z + (q.z - from.z) * t, 0.3) > h; })) decked++; }
    s -= decked; for (const o of O) { // nobody else before them, or cut in half by the edge
      const xs = [o.eyes, o.feet].map(q => q.clone().sub(from)).map(v => [v.dot(side), Math.max(0.2, v.dot(ahead))]), wide = Math.tan(lens) * aspect, x0 = Math.min(...xs.map(([x, z]) => (x - 0.9) / z)) / wide, x1 = Math.max(...xs.map(([x, z]) => (x + 0.9) / z)) / wide;
      if (x0 < 1 && x1 > 1 || x0 < -1 && x1 > -1 || x0 < 1 && x1 > -1 && o.eyes.distanceTo(from) < d * 0.8) s -= 2.5;
    }
    list.push({ s, from, at, fov: 2 * lens / D, a, near: steep });
  }
  list.sort((p, q) => q.s - p.s); return { ...list[0], list: list.slice(0, 12) };
}

/** How well a face is turned to whoever's looking from there: full or in profile, 1.6 to 1; past that less and less, to -1.7 for the back of a head. */
export function turned(b, from) { const t = Math.acos(Math.min(1, Math.max(-1, from.clone().sub(b.eyes).setY(0).normalize().dot(b.face)))) / D; return t < 35 ? 1.6 : t < 95 ? 1.6 - (t - 35) * 0.010 : t < 130 ? 1.0 - (t - 95) * 0.075 : -1.7; }

/** The sleeper's face, as whoever's looking counts it, while the hall's before it and they're on the hall; or null. */
export const facing = place => ((place.hallNow?.before || place.hallNow?.passing) && place.side === "hall" ? place.ofLake(V(0, 16.5, FACE.z + 7)) : null);
/** Whoever's on the benches of the listening arbour, with the vines they're listening to: from beside them and a little behind, so that there's the side of a
 *  face as well, and not only grass at their back. Null if that isn't where they are. Gives what portrait does. */
export function listening(entries, others, { sun, aspect = 1.5 } = {}) {
  if (!entries.length || entries.length > 4 || !entries.every(e => e.g.place === "arbour" && e.g.act?.name === "sit")) return null;
  const S = entries.map(bodyOf), O = others.map(bodyOf), n = S.length, eyes = S.reduce((v, s) => v.add(s.eyes), V()).divideScalar(n), middle = V(ARBOUR.x, eyes.y, ARBOUR.z), toward = middle.clone().sub(eyes).setY(0).normalize(), h = Math.atan2(toward.x, toward.z), apart = Math.max(...S.map(s => s.eyes.distanceTo(eyes))), fov = aspect < 1 ? 58 : 46; let best = null;
  for (const side of [-1, 1]) for (const off of [100, 110, 120, 132]) for (const d of [3.6, 4.4, 5.2]) for (const up of [0.15, 0.55]) {
    const a = h + side * off * D, dir = V(Math.sin(a), 0, Math.cos(a)), from = eyes.clone().addScaledVector(dir, d + apart * 1.6); from.y = Math.max(eyes.y + up, floorAt(from.x, from.z, eyes.y) + 1.2);
    // they're to one side of it, looking across at the flowers
    const at = eyes.clone().addScaledVector(toward, 1.25 + d * 0.16); at.y = eyes.y + 0.62; let s = -Math.abs(off - 112) * 0.02 - Math.abs(d - 4.4) * 0.25 - up * 0.3;
    for (const b of S) { if (clearBetween(b.eyes, from) < 1) s -= 6 / n; for (const c of S) if (c !== b) s -= between(b.eyes, from, c.skull.clone().setY(c.skull.y - 0.6), c.skull.clone().add(V(0, 0.09, 0)), 0.24) * 2; }
    if (clearBetween(middle, from) < 0.6) s -= 2;
    for (const o of O) { const w = o.eyes.clone().sub(from), z = -w.dot(dir); if (z > 0.2 && z < d + 0.4 && Math.hypot(w.x + dir.x * z, w.z + dir.z * z) < 0.35 + z * 0.35) s -= 3; }
    if (sun && sun.y > 0) s += (sun.x * dir.x + sun.z * dir.z) * 0.4;
    if (!best || s > best.s) best = { s, from, at, fov, a };
  }
  return best;
}

const within_ = p => Math.hypot(p.x - GROTTO.x, p.z - GROTTO.z) < 1.9 && Math.abs(p.y - GROTTO.y) < 1.5;
/** Whoever stands in the grotto nearer to the camera than those it's of: they aren't drawn. */
export const nearer = (entries, others, from) => { const far = q => Math.hypot(q.x - from.x, q.z - from.z), most = Math.max(...entries.map(e => far(e.pos))); return others.filter(o => within_(o.pos) && far(o.pos) < most + 0.3); };
/** In the grotto, from just inside the falling water: the ledges, with whoever it's of to one side of them, looking. With nobody, the ledges by themselves.
 *  Two or more are taken from wherever none of them is behind another, their faces rather than their backs.
 *  Whoever stands near the mouth is taken from the ledges instead, with the falling water behind them. hide: whoever's in the way, who isn't drawn (and so
 *  isn't said to be in it). Null if that isn't where they are. */
export function inGrotto(entries, others, { at = null } = {}) {
  if (entries.length ? !entries.every(e => within_(e.pos)) || entries.length > 4 : !(at && Math.hypot(at.x - GROTTO.x, at.z - GROTTO.z) < 1)) return null;
  const mid = entries.reduce((s, e) => s + e.pos.z, 0) / (entries.length || 1) - GROTTO.z, side = entries.length ? (mid > 0.05 ? -1 : 1) : 0, from = V(72.45, GROTTO.y + 1.72, GROTTO.z + side * 0.42);
  if (!entries.length) return { from, at: V(76.2, GROTTO.y + 1.32, GROTTO.z), fov: 56, hide: others.filter(o => within_(o.pos) && o.pos.x < GROTTO.x) };
  if (entries.length > 1) {
    let best = null;
    for (const [ex, ledges] of [[72.45, false], [75.55, true]]) for (const z of [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]) {
      const eye = V(ex, GROTTO.y + (ledges ? 1.62 : 1.72), GROTTO.z + z), at = V(76.2, GROTTO.y + 1.32, GROTTO.z + mid * 0.6);
      if (ledges) { const back = entries.map(e => Math.atan2(e.pos.z - eye.z, eye.x - e.pos.x)), m = (Math.min(...back) + Math.max(...back)) / 2; at.set(eye.x - Math.cos(m) * 2, GROTTO.y + 1.28, eye.z + Math.sin(m) * 2); } const ahead = Math.atan2(at.z - eye.z, at.x - eye.x);
      const seen = entries.map(e => { const dx = e.pos.x - eye.x, dz = e.pos.z - eye.z, a = Math.atan2(dz, dx) - ahead; return { a: Math.atan2(Math.sin(a), Math.cos(a)), d: Math.hypot(dx, dz), face: -(dx * Math.sin(e.heading) + dz * Math.cos(e.heading)) / Math.hypot(dx, dz) }; }).sort((p, q) => p.a - q.a);
      const apart = Math.min(...seen.slice(1).map((p, i) => p.a - seen[i].a)), wide = Math.max(...seen.map(p => Math.abs(p.a))), near = Math.min(...seen.map(p => p.d)), s = Math.min(apart, 0.42) * 6 - Math.max(0, wide - 0.42) * 7 - Math.max(0, 1.4 - near) * 5 + seen.reduce((t, p) => t + p.face, 0) / seen.length * 0.8;
      if (!best || s > best.s) best = { s, eye, at, far: Math.max(...seen.map(p => p.d)), fov: ledges ? 52 : 56 };
    }
    return { from: best.eye, at: best.at, fov: best.fov, hide: others.filter(o => within_(o.pos) && Math.hypot(o.pos.x - best.eye.x, o.pos.z - best.eye.z) < best.far + 0.3) };
  }
  const xs = entries.map(e => e.pos.x), out = Math.min(...xs) < 73.9, eye = out ? V(Math.max(75.3, Math.max(...xs) + 1.2), GROTTO.y + 1.62, GROTTO.z + side * 0.3) : from, to = out ? V(entries.reduce((s, e) => s + e.pos.x, 0) / entries.length, GROTTO.y + 1.28, GROTTO.z + mid * 0.8) : V(76.2, GROTTO.y + 1.32, GROTTO.z - side * 0.12);
  // Nobody nearer than they are, nor so close behind the camera's line to them that a shoulder comes into it.
  const far = p => Math.hypot(p.x - eye.x, p.z - eye.z), most = Math.max(...entries.map(e => far(e.pos))); return { from: eye, at: to, fov: out ? 50 : 56, hide: others.filter(o => within_(o.pos) && far(o.pos) < most + 0.3) };
}

/** entries: from Guests.all, whose picture it is. others: everybody else. lamps: [{at}]. how: "close", "near", "act" (as near as shows what they're doing) or "wide" (small, with the place round them).
 *  prefer: a heading to look from if it's as good; within: and no further round from it than this (radians). Gives {from, at, fov}.
 *  seen: what outward() saw from each one's face (vantage.js), for a photograph. Then that says what's in the way and not the list of columns and floors, nearer places with a wider lens are thought of as
 *  well, for where there's no room, and it gives `list` too: the best few that aren't all from one side, for choose(). */
export function portrait(entries, others, { sun, lamps = [], aspect = 1.5, how = "act", prefer = null, within = null, past = null, seen = null } = {}) {
  // In the grotto there's rock all round, which clearBetween knows nothing of, and never room to stand clear of everybody: whoever's nearer than they are isn't drawn, as in inGrotto.
  if (entries.some(dived)) return beneath(entries.map(bodyOf), others.map(bodyOf), { how, aspect });
  const cave = entries.some(e => within_(e.pos)), rock = q => q.x > 71.9 && hollow(q.x, q.y, q.z) < 0.08, S = entries.map(bodyOf), O = cave ? [] : others.map(bodyOf), n = S.length, avg = f => S.reduce((v, s) => v.add(f(s)), V()).divideScalar(n), eyes = avg(s => s.eyes), top = Math.max(...S.map(s => s.crown.y)), foot = Math.min(...S.map(s => s.feet.y)), tall = top - foot;
  const fov = { close: 28, act: 30, near: 34, wide: 42 }[how] ?? 34, half = Math.tan(fov * D / 2), low = { close: 0.36, act: 0.60, near: 1.02, wide: 3.6 }[how] ?? 1.02;          // how much of them, down from the crown
  // A hand in another's, or lifted to their face, is the moment; hands hanging down aren't.
  const touch = n < 2 ? 0 : S.reduce((t, b) => t + Math.max(0, ...b.hands.map(q => Math.max(0, ...S.filter(c => c !== b).map(c => Math.max(1 - q.distanceTo(c.skull) / 0.45, ...c.hands.map(r => 0.8 - q.distanceTo(r) / 0.4)))))), 0) * 5.5 / n;
  // past: something a long way behind them that the picture's as much of as of them, the sleeper's face when the hall's before it: from the far side of them, level, with all of it over their shoulders.
  const open = seen ? (i, f) => (i < seen.points.length ? seen.open(i, f) : 1) : (i, f) => (clearBetween(S[i].eyes, f) < 1 ? 0 : 1), list = [];
  if (past && how !== "close") {
    const wide = Math.max(0.5, ...S.map(s => Math.hypot(s.eyes.x - eyes.x, s.eyes.z - eyes.z) + 0.35)), lens = 36, h = Math.tan(lens * D / 2), away = Math.max(how === "wide" ? 7.4 : 5.2, wide / (h * aspect) / 0.8), a = Math.atan2(eyes.x - past.x, eyes.z - past.z);
    for (const off of [0, 0.10, -0.10, 0.22, -0.22, 0.36, -0.36]) for (const k of [1, 0.86]) { const f = V(eyes.x + Math.sin(a + off) * away * k, Math.max(eyes.y, floorAt(eyes.x, eyes.z, eyes.y) + 1.35) + 0.62, eyes.z + Math.cos(a + off) * away * k); if (S.some(b => clearBetween(b.eyes, f) < 1 || lattice(b.eyes, f)) || clearBetween(eyes, V(eyes.x + (past.x - eyes.x) * 0.3, eyes.y + 0.8, eyes.z + (past.z - eyes.z) * 0.3)) < 1) continue; const got = O.some(o => { const z = V(o.eyes.x - f.x, 0, o.eyes.z - f.z), l = z.length(); return l < away * k - 0.3 && Math.abs(Math.atan2(z.x, z.z) - Math.atan2(eyes.x - f.x, eyes.z - f.z)) < 0.3; }); if (got) continue; return { s: 9, from: f, at: V(eyes.x, eyes.y - 0.02 + (aspect < 0.8 ? 0.25 : 0), eyes.z), fov: aspect < 0.8 ? 46 : lens, a: a + off }; }
  }
  let best = null; const p = V(), dir = V();
  for (let i = 0; i < 48; i++) {
    const a = i / 48 * 2 * Math.PI; if (within !== null && prefer !== null && Math.cos(a - prefer) < Math.cos(within)) continue; const side = V(Math.cos(a), 0, -Math.sin(a)); dir.set(Math.sin(a), 0, Math.cos(a));
    const xs = S.flatMap(s => [s.eyes, s.feet, ...s.hands].map(q => side.dot(q))), x0 = Math.min(...xs) - 0.2, x1 = Math.max(...xs) + 0.2, h = Math.max(tall * low + 0.14, n === 1 && how === "act" ? top - Math.max(foot - 0.2, Math.min(...S[0].hands.map(q => q.y)) - 0.3) + 0.25 : 0);        // and somebody alone with whatever's in their hands
    const d = Math.max(h / 2 / half / 0.92, (x1 - x0) / 2 / (half * aspect) / 0.7) + 0.2;
    for (const [k, up] of how === "wide" ? [[1, 0.5], [1, 1.6], [0.7, 0.5], [1.3, 1.4], ...(seen ? [[0.5, 0.3], [0.7, 1.2]] : [])] : [[1, 0.06], [1, 0.42], [1.25, 0.2], [1.1, 0.85], ...(seen ? [[0.74, 0.12], [0.56, 0.1], [0.4, 0.06], ...(n > 3 ? [[1.1, 1.8]] : [])] : [])]) {
      // Nearer than it would like to be, it takes a wider lens, so as to have as much of them.
      const tight = seen && k < (how === "wide" ? 0.7 : 1), lens = tight ? Math.min(how === "wide" ? 62 : 58, 2 * Math.atan(half / k) / D) : fov, half_ = tight ? Math.tan(lens * D / 2) : half;
      const at = eyes.clone().addScaledVector(side, (x0 + x1) / 2 - side.dot(eyes)); at.y = how === "wide" ? top + h * 0.02 : top + 0.13 - h / 2 - (k - 1) * 0.1;
      const from = at.clone().addScaledVector(dir, d * k); from.y = Math.max(eyes.y + up, floorAt(from.x, from.z, eyes.y) + 1.15);
      let s = entries.reduce((t, e) => t + (e.g.carries ? 1.6 * (dir.x * Math.cos(e.heading) - dir.z * Math.sin(e.heading)) : 0), 0) /* what they're carrying is in their left hand */ - (how === "wide" && seen ? Math.abs(k - 0.72) * (k > 1 ? 6 : 1.6) /* from any further they were 150 pixels high */ : Math.abs(k - 1) * (how === "wide" ? 0.5 : tight ? 2.6 : 1.5)) - Math.abs(up - 0.06) * 0.4;
      for (const e of [-0.86, -0.45, 0.45, 0.86]) for (const y of [0, half_ * d * k * 0.7]) { p.copy(at).addScaledVector(side, e * half_ * aspect * d * k); p.y += y; const c = clearBetween(p, from); if (c < 1) s -= (Math.abs(e) > 0.6 ? 0.75 : 1.3) * (seen ? 0.4 : 1); }                    // or a column across half of it
      p.copy(eyes).addScaledVector(dir, -16); p.y = eyes.y + 0.4; s -= (1 - clearBetween(eyes, p)) * 3.6; p.y -= 9; if (clearBetween(eyes, p) === 1) s += 0.6 + Math.min(up, 0.9);                 // somewhere to look past them to, not a wall; and from high up, down over it
      if (cave && !seen) for (const t of [0, 0.3, 0.6]) if (rock(p.lerpVectors(from, eyes, t))) s -= 6;
      if (seen) for (const b of S) s -= Math.max(0, 1.15 - b.skull.distanceTo(from)) * 9;                                       // nobody's nose against the lens
      for (let i = 0; i < n; i++) {
        const b = S[i]; s -= (lattice(b.eyes, from) ? 1 : 1 - open(i, from)) * 7 / n;                                                                  // a post, a wall, a hill
        s += turned(b, from) * (2 / n);         // full face, or profile, not the back of a head
        for (const down of [0, 0.08]) {                                                                                    // their eyes, their mouth
          p.copy(b.eyes).addScaledVector(b.face, 0.05); p.y -= down; let hid = 0;
          for (const c of S) { for (const [u, v, r] of c.arms) hid = Math.max(hid, between(p, from, u, v, r)); if (c !== b) hid = Math.max(hid, between(p, from, c.skull, c.skull.clone().add(V(0, 0.09, 0)), 0.17)); }
          s -= hid * 1.8 * (2 / n);
        }
        for (const q of b.hands) if (q.y > b.eyes.y - 0.75) for (const c of S) if (c !== b || n === 1) s -= between(q, from, c.skull.clone().setY(c.skull.y - 0.75), c.skull, 0.2) * 0.35 / n;    // hands held up between them are seen
        for (const l of lamps) { const w = l.at.clone().sub(b.eyes), f = w.dot(dir) * -1; if (f > 0.5 && f < 22) { const ex = side.dot(l.at.clone().sub(from)) / (d * k + f) - side.dot(b.eyes.clone().sub(from)) / (d * k), ey = (l.at.y - from.y) / (d * k + f) - (b.crown.y - from.y) / (d * k); if (Math.abs(ex) < 0.055 && ey > -0.09 && ey < 0.07) s -= 0.9; } }
      }
      s += touch;
      for (const o of O) {
        const z = from.clone().sub(o.eyes).dot(dir), x = Math.abs(side.dot(o.eyes.clone().sub(at))) / Math.max(0.2, z) / (half * aspect); if (z < 0.2 || x > 1.35 / (z < 2 ? 0.6 : 1)) continue;
        if (z < d * k - 0.3) { s -= x < 1.5 ? 4 : 0; continue; }                                                          // in the way
        const r = 0.42 / z / (half * aspect); if (x + r > 1 && x - r < 1) s -= 2.2; else if (x < 1) s -= Math.min(...S.map(b => Math.abs(side.dot(o.eyes.clone().sub(b.eyes))))) < 0.4 ? 0.8 : 0.1;
      }
      if (sun && sun.y > 0) { const l = sun.x * dir.x + sun.z * dir.z; s += l < -0.6 ? -1.1 : l * 0.5; }                 // light on them, not behind them
      if (ground.on === "hall") s -= dir.x * 1.5 + up * 0.9;                                                               // in the air what's to be seen is past the open front, and level with them
      s -= dir.x * 0.9;                                                                                                   // from the west: the lake and the mountains behind
      if (prefer !== null) s += Math.cos(a - prefer) * 1.2;
      if (!best || s > best.s) best = { s, from, at, fov: lens, a, near: k }; if (seen) list.push({ s, from, at, fov: lens, a, near: k });
    }
  }
  if (best && seen) { best.list = []; for (const c of list.sort((p, q) => q.s - p.s)) { if (best.list.length > 13) break; if (best.list.filter(q => Math.cos(q.a - c.a) > 0.94).length < 2 && !best.list.some(q => q.a === c.a && q.near === c.near)) best.list.push(c); } }
  if (cave) best.hide = nearer(entries, others, best.from);
  return best;
}
