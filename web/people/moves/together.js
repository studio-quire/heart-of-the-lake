// Two people, or several, who touch. Bodies of any two heights and builds are fitted to each other first: how near they
// stand, who bends, who goes up on their toes. That's found once, when it begins; then the timing is written by hand,
// and hands are put on the other's body where it is at that moment.
import { AT } from "../rig.js";
import { B } from "../shape.js";
import { clamp, lerp, smooth } from "../maths.js";
import { chance, choices, drift, keys, move, nudge, there } from "./time.js";
import { heldOut } from "./alone.js";
import { headroom, inside, landmark, on, part, pinch, room, settle } from "./touch.js";
import * as v from "../vec.js";

const both = (fn) => { fn("L", 1); fn("R", -1); };
const ahead = (h) => [Math.sin(h), 0, Math.cos(h)], left = (h) => [Math.cos(h), 0, -Math.sin(h)], OFF = { L: "R", R: "L" };
const G = (c) => (c.main === "L" ? 1 : -1);
const dirOn = (o, d, bone = "chest") => v.mv(o.rig.R[B[bone]], d);
/** Face to face, each `half` from the middle and `aside` to their own left. */
const facing = (c, r, half, aside = 0) => ({ at: v.add([c.mid[0], r.at[1], c.mid[2]], v.add(v.mul(ahead(c.way), -half), v.mul(left(c.way), aside))), heading: c.way });
/** From where the plan has them to that near, w of the way. Standing nearly there already they still turn to each other. */
const nearer = (c, r, w, half, aside = 0) => facing(c, r, lerp(c.T !== null && c.tau > c.T / 2 ? closeBy(c) : c.me.stays?.o === c.partner ? c.act.memo.from ??= c.me.stays.half : c.apart / 2, half, w), aside * w);
/** After, they don't go back to where they were told to stand: they stay within arm's reach, until one of them walks away.
 *  An act that `holds` leaves their hands in each other's for that many seconds, and that near. */
export const closeBy = (c) => Math.min(c.apart / 2, c.act.def.holds ? HALF(c) : 0.40 * (c.k + c.partner.m.k) / 2);
/** The other's body from the outside: a point on the trunk (y in a 1.70 m person's metres, a round it from the front). */
const hold = (c, s, o, y, a, { out = 0.045, dir, palm, w = 1, elbow, shape = "back", nudge: by = [0, 0, 0] }) => {
  const S = c.me.rig.fromChest(v.sub(c.m.joints["arm" + s], c.m.joints.chest)), most = (c.m.arm.up + c.m.arm.fore) * 0.985, far = (k) => v.dist(on(o, y, a * k, out).p, S) > most; let to = 1; // arms too short to go round somebody go as far round as they can
  if (far(1)) { let lo = 0.35, hi = 1; for (let i = 0; i < 20; i++) { const k = (lo + hi) / 2; if (far(k)) hi = k; else lo = k; } to = lo; }
  // How far that is can change at a stroke, as the other's side comes into the way: the hand slides there. And it's found finely: to within half a centimetre, as it was, hands trembled.
  const been = (c.act.memo.round ??= {}), n = s + shape, k = (been[n] = c.me.fresh || been[n] === undefined ? to : lerp(been[n], to, 1 - Math.exp(-c.dt * 9))), q = on(o, y, a * k, out); c.hand(s, v.add(q.p, by), { frame: "world", elbow, dir: dirOn(o, dir), palm: palm ? dirOn(o, palm) : v.mul(q.n, -1), hold: shape, w }); };
const lasting = (c, usual) => Math.max(c.T ?? usual, 3.2);
const mouthOf = (o) => landmark(o, "mouth"), browOf = (o) => landmark(o, "brow"); // where each face really has them

/** What goes on in two people standing close while nothing's happening: they sway as one, from foot to foot; breathe
 *  together; lean in and ease off; and each head resettles in its own time. And every few seconds
 *  something small does happen: they lean in till they nearly touch, or lift their hands and look at them, or one laughs
 *  and the other's head goes over, or one looks away and back. Big enough to be seen across a hall. */
export function alive(c, w, much = 1, o = c.partner) {
  if (c.act.def.holds || !c.partner) w = Math.max(w, c.me.kept ?? 0); if (w <= 0 || !o?.given) return; const g = c.me.rank < o.rank ? 1 : -1, t = c.t, p = (c.me.seed * 0.7 + o.seed * 0.7) % 6.283, side = 0.72 * Math.sin(t * 1.2 + p) + 0.28 * Math.sin(t * 0.47 + 2 * p), breath = Math.sin(t * 1.55 + p), lean = 0.5 + 0.5 * Math.sin(t * 0.47 + 3 * p), k = w * much, head = (n, every, size) => size * choices(t, c.seed * 0.31 + n, every, 1.0, (i) => (chance(i, c.seed + n) - 0.5) * 2);
  const x = t / 3.7 + p, i = Math.floor(x), u = (x - i) * 3.7, kind = chance(i, p + 1), me1 = chance(i, p + 2) > 0.5 === g > 0, near = kind < 0.3 ? there(u, 0.2, 1.1, 2.3, 1.2) : 0, lift = kind >= 0.3 && kind < 0.55 ? there(u, 0.2, 0.8, 2.2, 0.9) : 0, laugh = kind >= 0.55 && kind < 0.8 ? 1 : 0, away = kind >= 0.8 ? there(u, 0.4, 0.5, 1.7, 0.6) : 0, ha = laugh && me1 ? nudge(u, 0.4, 0.95) + 0.8 * nudge(u, 0.9, 1.4) + 0.5 * nudge(u, 1.35, 1.85) : 0, oh = laugh && !me1 ? there(u, 0.6, 0.8, 2.2, 1.0) : 0;
  c.lifted = lift * k;
  c.add({ pitch: (0.095 * near + 0.05 * ha) * k, ppitch: 0.035 * near * k, nod: (0.27 * lift + 0.13 * ha - 0.03 * near) * k, shrugL: 0.07 * ha * k, shrugR: 0.07 * ha * k, tilt: (0.13 * oh * (chance(i, p + 3) > 0.5 ? 1 : -1) + 0.05 * near * g) * k, turn: (me1 ? 0.42 * away * (chance(i, p + 4) > 0.5 ? 1 : -1) : 0) * k }); if (ha || oh) c.set({ smile: Math.max(c.get("smile"), 0.3 + 0.45 * Math.max(oh, there(u, 0.3, 0.4, 2.4, 1.0)) * k), open: 0.25 * ha * k });
  c.rest = 0.42 * g * side * k; c.swayed = side * k; c.add({ px: 0.012 * g * side * k, roll: 0.030 * g * side * k, pz: 0.024 * lean * k, pitch: (0.030 * lean - 0.020 * breath) * k, py: 0.006 * breath * k, shrugL: 0.026 * breath * k, shrugR: 0.026 * breath * k, tilt: (head(1, 6, 0.085) - 0.025 * g * side) * k, turn: head(2, 7.5, 0.07) * k, nod: (head(3, 6.7, 0.045) + 0.016 * breath) * k });
}

// ---- embracing

/** How these two hold each other: my pose, theirs, and how far apart they stand. */
function fitHug(c) {
  if (c.memo.hug) return c.memo.hug; const a = c.me, b = c.partner, poseOf = (o, p) => { const up = o.m.H - p.m.H, tall = clamp(up / 0.36), short = clamp(-up / 0.36); return { up, tall, short, pitch: 0.07 + 0.30 * tall - 0.03 * short, ppitch: 0.04 + 0.12 * tall, pz: -0.03 - 0.07 * tall, py: -0.010 - 0.055 * tall, nod: 0.02 + 0.10 * tall - 0.05 * short }; };
  const more = (p) => ({ ...p, nest: smooth(0.20, 0.33, -p.up), side: 0.055 * (1 - smooth(0.24, 0.34, Math.abs(p.up))) + 0.030 * (1 - smooth(0, 0.10, Math.abs(Math.abs(p.up) - 0.18))) }), p = more(poseOf(a, b)), q = more(poseOf(b, a));
  const body = (o) => ({ pitch: o.pitch, ppitch: o.ppitch, pz: o.pz, py: o.py, nod: o.nod, turn: lerp(-0.30, 0.95, o.nest), tilt: lerp(0.12 - 0.04 * o.tall, 0.10, o.nest) }), A = a.sketch(body(p), [p.side, 0, 0], 0); let near = 0.1, far = 1.1;
  for (let i = 0; i < 14; i++) { const d = (near + far) / 2, D = b.sketch(body(q), [-q.side, 0, d], Math.PI); if (Math.min(room(A, D) - 0.004, headroom(A, D) + 0.012, headroom(D, A) + 0.012) < 0) near = d; else far = d; }
  return (c.memo.hug = { ...p, half: far / 2 });
}
const hugTimes = (c) => { const t = c.tau, T = lasting(c, 8), e = T - 1.9; return { t, T, e, close: there(t, 0.25, 1.15, e + 0.75, 1.15), w: there(t, 0.55, 1.05, e + 0.15, 1.15), part: move(t, e, 0.8), open: nudge(t, 0.05, 1.45, 0.45), squeeze: nudge(t, 1.55, 3.1, 0.4) + 0.8 * nudge(t, e - 1.6, e - 0.1, 0.45) }; };

const embrace = { holds: 5,
  ease: 6, near: true,
  place(c, r) { if (!c.partner?.given || c.others.length > 1) return c.others.length > 1 ? huddle(c, r, 0.0) : r; const f = fitHug(c), h = hugTimes(c); return nearer(c, r, h.close, f.half, f.side); },
  feet: (c) => ({ wide: 0.95, L: { z: 0.03 }, R: { z: -0.04 } }),
  body(c, set) {
    const o = c.partner; if (!o?.given) { c.add({ pitch: 0.05, nod: 0.14, shrugL: 0.05, shrugR: 0.05 }); return set({ lids: 0.4, smile: 0.3 }); }
    if (c.others.length > 1) { const w = there(c.tau, 0.6, 1.2, c.T ? c.T - 1.3 : 1e9, 1.1); c.w = w; c.add({ pitch: 0.16 * w, ppitch: 0.10 * w, pz: -0.03 * w, nod: 0.16 * w }); return set({ smile: 0.6, lids: 1 - 0.85 * w * smooth(1.4, 2.0, c.tau) }); }
    const f = fitHug(c), h = (c.h = hugTimes(c)), { w } = h, g = c.first ? 1 : -1, sway = Math.sin((c.tau - 1.8) * 1.05) * move(c.tau, 1.8, 1.6) * w, rock = 0.042 * sway, again = held(c), air = Math.sin(c.t * 1.55 + c.act.t0) * w, settle = choices(c.tau, c.first ? 0.3 : 0.7, 5.2, 1.1, (i) => (i % 2 ? 1 : -1)) * w, tall = f.tall, look = h.part * (1 - move(c.tau, h.T - 0.5, 0.5));
    c.rest = 0.45 * sway * g; c.hush = 1 - w * (1 - look); c.add({ pitch: f.pitch * w - 0.05 * look - 0.03 * h.open + 0.025 * again * w, ppitch: f.ppitch * w, pz: f.pz * w, py: f.py * w, nod: f.nod * w - 0.02 * h.open + 0.075 * settle + 0.04 * again, px: rock * g, roll: 1.25 * rock * g, shrugL: 0.07 * w + 0.13 * (h.squeeze + again) + 0.025 * air, shrugR: 0.02 * w + 0.12 * (h.squeeze + again) + 0.025 * air });
    // Beside each other's face, cheek toward cheek; somebody much smaller lays theirs on the other's breast.
    c.add({ turn: w * lerp(-0.30, 0.95, f.nest) * (1 - look), tilt: w * lerp(0.12 - 0.04 * tall, 0.10, f.nest) * (1 - look) + 0.095 * settle - 0.03 * sway * g }); if (h.part > 0) c.add({ nod: look * (f.up < 0 ? -0.10 * f.short : 0.10 * tall) });
    set({ lids: 1 - 0.96 * move(c.tau, 1.2, 0.8) * (1 - move(c.tau, h.e - 0.2, 0.5)), smile: 0.35 + 0.35 * w + 0.25 * look, inner: 0.55 * w, brows: 0.7 * nudge(c.tau, 0, 1.2) });
  }, looks: true, get gaze() { return 1; },
  hands(c) {
    const o = c.partner; if (!o?.given) return heldSelf(c, move(c.tau, 0, 0.8)); if (c.others.length > 1) return arounds(c, c.w);
    const f = fitHug(c), h = c.h, t = c.tau, high = f.up > 0.15, low = f.up < -0.15, H = c.me.heading, pat = nudge((t - 2.6) % 0.62, 0, 0.62) * there(t, 3.0, 0.2, 5.4, 0.3) * (chance(2, c.seed) > 0.45 ? 1 : 0), slide = move(t, 2.2, 1) * (1 - h.part);
    both((s, g) => {
      const over = high || (!low && s === "L"), late = s === "L" ? 0 : 0.16, x = -g; // seen from them, my left is on their right
      // Open to each other on the way in; then round the side; then flat on the back.
      c.hand(s, [g * (high ? 0.48 : 0.40), over ? (high ? -0.02 : 0.10) : -0.06, high ? 0.24 : 0.30], { elbow: [g, over ? -0.1 : -0.7, -0.2], dir: [-g * 0.05, over ? 0.25 : 0.0, 1], palm: [-g, 0, 0.15], hold: "back", w: there(t, 0.05 + late * 0.5, 0.65, h.T - 0.75, 0.7) });
      const round = there(t, 0.78 + late, 0.60, h.e + 0.10, 0.7), back = there(t, 1.05 + late, 0.75, h.e, 0.6), y = over ? (high ? 1.27 - (s === "R" ? 0.10 : 0) : 1.30) : low ? (s === "L" ? 1.12 : 1.05) : 1.17, rub = slide * Math.sin(t * (over ? 1.25 : 0.95) + g), angle = x * lerp(high ? 1.95 : 1.65, over ? 2.80 : 2.72, back) + x * 0.10 * rub;
      if (round > 0) hold(c, s, o, y + (over ? 0.05 * (1 - back) : 0) + 0.060 * rub * (over ? 1 : 0.6), angle, { w: round, out: lerp(0.085, 0.056 - 0.006 * (h.squeeze + held(c)) + 0.022 * (over ? pat : 0), back), elbow: v.add(v.mul(left(H), g), [0, over ? 0.55 : -0.75, 0]), dir: v.mix([-x * 0.1, over ? 0.15 : 0.05, -1], [-x * 0.88, over ? -0.42 : 0.24, -0.05], back) });
      if (h.part > 0) hold(c, s, o, 1.30, x * 1.55, { w: there(t, h.e + 0.15, 0.55, h.T - 0.95, 0.55), out: 0.095, elbow: v.add(v.mul(left(H), g * 0.7), [0, -1, 0]), dir: [x * 0.05, 0.25, -1], palm: [-x, 0, 0], shape: "cup" }); // hands on their arms, and a look
    });
  },
};
/** Held tighter again, every few seconds, both of them at once. */
const held = (c) => { const u = (c.tau - 3.4) % 4.4; return c.tau > 3.4 && (c.T === null || c.tau < c.T - 2.6) ? nudge(u, 0, 1.9, 0.4) : 0; };
const heldSelf = (c, w) => both((s, g) => c.hand(s, [-g * 0.12, 0.02 * g - 0.02, c.m.girth(1.2 * c.k).f + 0.075 + 0.02 * g + 0.006 * c.m.f.bust], { elbow: [g, -0.5, 0.3], dir: [-g, 0.35, -0.2], palm: [0, 0, -1], hold: "easy", w }));

// ---- several at once

function circle(c, r) {
  const all = [c.me, ...c.others].filter((o) => o.given), n = all.length, at = (o) => (o === c.me ? r.at : o.smoothed(c.t).at); if (!c.memo.ring || c.memo.ring.n !== n) { const mid = v.mul(all.map(at).reduce(v.add), 1 / n), a = (o) => Math.atan2(at(o)[0] - mid[0], at(o)[2] - mid[2]), order = all.slice().sort((p, q) => a(p) - a(q)), start = a(order[0]); c.memo.ring = { n, mid, order, i: order.indexOf(c.me), start }; }
  return c.memo.ring;
}
function huddle(c, r, room) { const q = circle(c, r), wide = c.m.girth(1.1 * c.k), R = Math.max(0.40, (q.n * 0.44) / (2 * Math.PI)) + wide.f * 0.5 + room, a = q.start + (q.i / q.n) * 2 * Math.PI, w = there(c.tau, 0.2, 1.4, c.T ? c.T - 1.1 : 1e9, 1.1), to = [q.mid[0] + Math.sin(a) * R, r.at[1], q.mid[2] + Math.cos(a) * R]; return { at: v.mix(r.at, to, w), heading: a + Math.PI }; }
const beside = (c, s) => { const q = c.memo.ring; return q.order[(q.i + (s === "L" ? 1 : q.n - 1)) % q.n]; }; // looking in, my left is the next one round
function arounds(c, w) { both((s, g) => hold(c, s, beside(c, s), 1.22, (s === "L" ? -1 : 1) * 2.6, { w: smooth(0.1, 0.9, w), out: 0.05, elbow: [0, -0.4, 0], dir: [g * 0.9, 0.1, -0.1] })); }
function linked(c, w, y) { both((s, g) => { const o = beside(c, s), mine = c.me.root, his = o.root, to = v.unit([his[0] - mine[0], 0, his[2] - mine[2]]), P = v.add(v.mix(mine, his, 0.5), [0, y * (c.m.H + o.m.H) / 2, 0]), over = s === "L"; c.hand(s, v.add(P, v.add(v.mul(to, -0.055), [0, over ? 0.022 : -0.020, 0])), { frame: "world", elbow: v.add([0, -1, 0], v.mul(ahead(c.me.heading), -0.5)), dir: v.add(to, [0, over ? -0.15 : 0.12, 0]), palm: [0, over ? -1 : 1, 0], hold: "clasp", w }); void g; }); }

// ---- kissing

/** Lips to lips: the taller bends, the smaller comes up on their toes, and neither more than they must. */
function fitKiss(c) {
  if (c.memo.kiss) return c.memo.kiss; const swap = !c.first, a = swap ? c.partner : c.me, b = swap ? c.me : c.partner, zero = (o, p) => { const up = o.m.H - p.m.H; return { pitch: 0.05 + 0.5 * Math.max(0, up), ppitch: 0.02 + 0.2 * Math.max(0, up), nod: -0.02 - 0.3 * Math.max(0, -up), tilt: -0.29, turn: -0.10, py: 0, pz: 0 }; }, p = zero(a, b), q = zero(b, a), s = { d: 0.52 };
  const free = [{ ...part(s, "d", 0.10, 0.2, 0.95), home: 0.44 }]; for (const [o, n, r] of [[p, a, b], [q, b, a]]) { const h = { ...o }, up = n.m.H - r.m.H, F = (k, give, lo, hi) => free.push({ ...part(o, k, give, lo, hi), home: h[k] }); F("pitch", 0.35, -0.14, 0.95); F("ppitch", 0.14, -0.05, 0.42); F("nod", 0.32, -0.58, 0.42); F("py", up < 0 ? 0.030 : 0.035, up > 0 ? -0.10 : 0, up < -0.03 ? 0.075 * n.m.k * lerp(1, 0.4, n.old) : 0.001); }
  const body = (o) => ({ ...o, pz: -0.12 * o.ppitch - 0.05 * Math.max(0, o.pitch) });
  const miss = () => { const A = a.sketch(body(p), [0, 0, 0], 0), D = b.sketch(body(q), [0, 0, s.d], Math.PI), m = v.sub(mouthOf(D), mouthOf(A)), r = room(A, D), fa = v.mv(A.rig.turn("head"), [0, 0, 1]), fb = v.mv(D.rig.turn("head"), [0, 0, 1]); return [m[0] * 6, m[1] * 6, m[2] * 6, Math.min(0, r - 0.012) * 5, (1 + v.dot(fa, fb)) * 0.10, Math.min(0, browOf(D)[2] - browOf(A)[2] - 0.034) * 6]; };
  const left0 = settle(free, miss, { rounds: 22, reluctance: 0.010 }); const mine = swap ? q : p; return (c.memo.kiss = { ...body(mine), half: s.d / 2, up: c.m.H - c.partner.m.H, missed: left0 });
}
// Met, then apart by a breath in the middle of it, and met again.
const kissTimes = (c) => { const t = c.tau, T = lasting(c, 6), e = T - 1.9, mid = 2.0 + (e - 2.0) * 0.38, breath = e - 2.0 > 1.7 ? nudge(t, mid, mid + 1.15, 0.42) : 0; return { t, T, e, breath, again: e - 2.0 > 1.7 ? there(t, mid + 0.75, 0.7, e - 0.3, 0.6) : 0, step: there(t, 0.15, 1.2, T - 1.0, 1.0), near: there(t, 0.45, 1.05, e + 0.45, 1.25), meet: there(t, 1.45, 0.55, e, 0.75) }; };
const kiss = { holds: 24,
  ease: 6, near: true,
  place(c, r) { if (!c.partner?.given) return r; const f = fitKiss(c), h = kissTimes(c); return nearer(c, r, h.step, f.half + 0.045 * (1 - h.meet)); },
  feet(c) { if (!c.partner?.given) return {}; const f = fitKiss(c), h = kissTimes(c), tip = -Math.asin(clamp(f.py / (0.125 * Math.pow(c.k, 0.75)), 0, 0.8)) * smooth(0.2, 1, h.near); return { wide: 0.75, L: { z: 0.045, tip }, R: { z: -0.03, tip } }; },
  body(c, set) {
    const o = c.partner, t = c.tau; if (!o?.given) { c.add({ nod: -0.04 }); return set({ pucker: 0.9 * nudge(t, 0.4, 1.5), smile: 0.5, lids: 1 - 0.8 * nudge(t, 0.4, 1.3) }); } // blown from the hand
    const f = fitKiss(c), h = (c.h = kissTimes(c)), n = h.near, ease = 0.86 * n + 0.14 * h.meet * n, g = c.first ? 1 : -1, sway = Math.sin((c.tau - 1.6) * 1.5) * h.meet, turnTo = (0.07 * Math.sin((c.tau - 1.6) * 1.25) + 0.10 * h.again) * h.meet, press = nudge(c.tau, 2.3, 3.7, 0.4) * h.meet; c.rest = 0.85 * sway * g; c.hush = 1 - n;
    c.keep = { pitch: f.pitch * ease, ppitch: f.ppitch * ease, nod: f.nod * n - 0.07 * press + (f.up < 0 ? -0.04 : 0.12) * h.breath, tilt: (f.tilt * lerp(0.6, 1, h.meet) + turnTo) * n, turn: (f.turn + 0.03 * sway) * n, py: f.py * n, pz: f.pz * n }; for (const k in c.keep) c.set({ [k]: lerp(c.get(k), c.keep[k], n) });
    set({ lids: 1 - 0.97 * there(t, 1.25, 0.45, h.e + 0.55, 0.5) * (1 - 0.45 * h.breath), pucker: 0.75 * there(t, 1.35, 0.45, h.e + 0.15, 0.5), smile: 0.26 + 0.5 * move(t, h.e + 0.6, 0.6), inner: 0.35 * n, shrugL: 0.05 * n + 0.12 * press, shrugR: 0.05 * n + 0.12 * press, gy: -1.0 * nudge(t, 0.7, 1.6), brows: 0.3 * n });
  },
  get gaze() { return 1; }, looks: true,
  // Whatever breathing and swaying have done since, the mouths are brought together, half the way each.
  fit(c) {
    const o = c.partner; if (!o?.given || !c.h || !(c.h.meet > 0) || !c.first || o.act.name !== "kiss") return; for (let i = 0; i < 2; i++) { const e = v.mul(v.sub(v.sub(mouthOf(o), mouthOf(c.me)), v.mul(ahead(c.way), 0.060 * c.h.breath)), 0.5 * smooth(0, 1, c.h.meet)); shiftBy(c.me, e); shiftBy(o, v.mul(e, -1)); }
  },
  hands(c) {
    const o = c.partner, t = c.tau, g0 = G(c); if (!o?.given) { const w = there(t, 0, 0.6, (c.T ?? 4) - 0.8, 0.8), out = move(t, 1.2, 0.7); return c.hand(c.main, v.mix([g0 * 0.03, 0.20 * c.k, 0.18], [g0 * 0.12, 0.14 * c.k, 0.46], out), { elbow: [g0, -0.6, 0.2], dir: v.mix([-g0 * 0.5, 1, 0], [g0 * 0.1, 0.4, 1], out), palm: v.mix([0, 0.2, -1], [0, 1, 0.2], out), hold: "flat", w }); }
    const h = c.h, f = fitKiss(c), w = (a, b = 0.8) => there(t, a, b, h.e + 0.75, 0.9), H = c.me.heading, side = left(H), S = o.m.head, lead = f.up > 0.04 || (Math.abs(f.up) <= 0.04 && c.first), J = o.m.joints.head, stroke = Math.sin((t - 1.4) * 1.7) * h.meet;
    if (lead) { // a hand to the cheek, and one at the waist
      const p = o.rig.point("head", [J[0] + 90 * S, J[1] - (82 - 20 * stroke) * S, J[2] + (14 - 28 * stroke) * S]); c.hand("R", p, { frame: "world", elbow: v.add(v.mul(side, -0.7), [0, -1, 0]), dir: dirOn(o, [-0.02, 0.86, -0.42], "head"), palm: dirOn(o, [-1, 0.05, 0.05], "head"), hold: "cheek", w: w(0.55, 0.95) }); c.fingers("R", [0.17, 0.21, 0.26, 0.33, 0.12, 0.10 + 0.42 * (0.5 + 0.5 * Math.sin(t * 3.4)), 0.25 * (0.5 + 0.5 * Math.sin(t * 3.4))], h.meet); // the thumb goes back and forth
      hold(c, "L", o, 1.04 + 0.02 * stroke, -1.95 - 0.35 * move(t, 1.7, 1.2) * h.meet, { w: w(0.70), out: 0.050, elbow: v.add(side, [0, -0.5, 0]), dir: [0.55, 0.05, -0.8] });
    } else { // one laid over the hand that's on their own cheek, one on the breast: nobody's arms in each other's way
      const Q = c.m.joints.head, q = c.m.head, off = 0.5 + 0.5 * stroke; c.hand("L", c.me.rig.point("head", [Q[0] + 122 * q, Q[1] - (92 - 14 * off) * q, Q[2] + (40 - 20 * off) * q]), { frame: "world", elbow: v.add(side, [0, -0.9, 0]), dir: dirOn(c.me, [-0.10, 0.88, -0.45], "head"), palm: dirOn(c.me, [-1, 0, 0.05], "head"), hold: "back", w: w(1.15, 0.8) }); hold(c, "R", o, 1.225, 0.42, { w: w(0.80), out: 0.045, elbow: v.add(v.mul(side, -1), [0, -0.9, 0]), dir: [0.12, 0.96, -0.1] });
    }
  },
};
function shiftBy(o, e) { const P = o.rig.pose, d = v.mv(v.ry(-o.heading), e); P[AT.px] += d[0]; P[AT.py] += d[1]; P[AT.pz] += d[2]; o.rig.torso(P, { at: o.root, heading: o.heading }); }

// ---- hands

const HALF = (c) => 0.17 + 0.155 * (c.m.k + c.partner.m.k) / 2 + 0.25 * (c.m.girth(1.1 * c.k).f - 0.11);
/** Both hands in both of theirs, at a height that suits the two. up: 0 as they reach, 1 held. */
function bothHands(c, o, w, { y = 0.575, wide = 0.115, still = 0 } = {}) {
  const F = ahead(c.way), L = left(c.way), mid = v.add(v.mix(c.me.root, o.root, 0.5), v.mul(L, (c.first ? 1 : -1) * 0.030 * (c.swayed ?? 0))), h = y * (c.m.H + o.m.H) / 2 + 0.075 * (c.lifted ?? 0) + 0.012 * Math.sin(c.t * 1.55 - 0.6) * (1 - still), under = c.first, press = 0.10 * nudge(c.t % 6.1, 2, 3.4);
  both((s, g) => { const P = v.add(mid, v.add(v.mul(L, g * wide), [0, h, 0])); c.hand(s, v.add(P, v.add(v.mul(F, -0.066), [0, under ? -0.034 : 0.030, 0])), { frame: "world", elbow: v.add([0, -1, 0], v.mul(L, g * 0.7)), dir: v.add(F, v.add([0, under ? 0.18 : -0.12, 0], v.mul(L, -g * 0.15))), palm: v.add([0, under ? 1 : -1, 0], v.mul(L, -g * 0.25)), hold: "back", curl: under ? -0.06 : 0.02, w }); });
}
/** Their hands left in each other's between one thing and the next; whoever's speaking has one of theirs free. */
export function keepHands(c, o, w) {
  const d = v.sub(o.root, c.me.root), first = c.me.rank < o.rank, way = Math.atan2(d[0], d[2]), free = (M) => (M.act.name === "talk" && M.act.t0 <= c.t ? M.main : null), mine = free(c.me), his = free(o), F = ahead(way), L = left(way), mid = v.add(v.mix(c.me.root, o.root, 0.5), v.mul(L, (first ? 1 : -1) * 0.030 * (c.swayed ?? 0))), h = 0.56 * (c.m.H + o.m.H) / 2 + 0.075 * (c.lifted ?? 0) + 0.012 * Math.sin(c.t * 1.55 - 0.6);
  both((s, g) => { if (mine === s || his === OFF[s]) return; c.hand(s, v.add(mid, v.add(v.mul(L, g * 0.115), v.add(v.mul(F, -0.066), [0, h + (first ? -0.034 : 0.030), 0]))), { frame: "world", elbow: v.add([0, -1, 0], v.mul(L, g * 0.7)), dir: v.add(F, [0, first ? 0.18 : -0.12, 0]), palm: v.add([0, first ? 1 : -1, 0], v.mul(L, -g * 0.25)), hold: "back", curl: first ? -0.06 : 0.02, w }); });
}
const alongside = (c) => Math.abs(Math.atan2(Math.sin(c.me.given.heading - c.partner.given.heading), Math.cos(c.me.given.heading - c.partner.given.heading))) < 1.1 && c.apart < 1.6;
/** One hand in theirs, standing or walking side by side; it swings with their steps. */
export function sideHand(c, o, w) {
  const s = c.me.sideOf(o), g = s === "L" ? 1 : -1, lead = c.first ? c.me : o, H = c.me.heading, S = left(H), go = lead.feet.going, sw = go * 0.10 * Math.cos(2 * Math.PI * lead.feet.phase - 0.4), P = v.add(v.mix(c.me.root, o.root, 0.5), v.add([0, 0.485 * (c.m.H + o.m.H) / 2 + 0.05 * Math.abs(sw), 0], v.mul(ahead(H), 0.05 + sw))), under = c.first;
  c.hand(s, v.add(P, v.add(v.mul(S, -g * 0.020), [0, 0.066, 0])), { frame: "world", elbow: v.add(v.mul(S, g * 0.5), v.mul(ahead(H), -1)), dir: v.add([0, -1, 0], v.mul(ahead(H), under ? 0.30 : 0.16)), palm: v.mul(S, g), hold: "clasp", curl: under ? 0 : 0.06, w }); return s;
}
const hands = { holds: 10,
  near: true, ease: 6,
  place(c, r) { if (c.others.length > 1) return huddle(c, r, 0.36); if (!c.partner?.given || alongside(c)) return r; const w = there(c.tau, 0.1, 1.2, c.T ? c.T - 0.9 : 1e9, 0.9); return nearer(c, r, w, HALF(c)); }, feet: () => ({ wide: 0.8 }),
  body(c, set) { const w = move(c.tau, 0.3, 1.1), g = c.first ? 1 : -1, sway = Math.sin(c.t * 0.75) * w; c.rest = 0; if (c.partner?.given && c.others.length === 1 && !alongside(c)) { const up = c.m.H - c.partner.m.H; alive(c, w); void sway; void g; c.add({ pitch: (0.035 + 0.12 * Math.max(0, up)) * w, tilt: w * 0.07 * choices(c.t, c.seed, 8, 1.2, (i) => (chance(i, c.seed + 1) > 0.5 ? 1 : -1)), py: -0.01 * w }); const down = choices(c.t, c.seed + 4, 7, 0.5, (i) => (chance(i, c.seed + 6) > 0.72 ? 1 : 0)); c.add({ nod: 0.34 * down * w }); } set({ smile: 0.45 * w + 0.12, inner: 0.25 * w }); },
  hands(c) { const end = c.T ? 1 - move(c.tau, c.T - 0.8, 0.8) : 1; if (c.others.length > 1) { circle(c, { at: c.me.root }); return linked(c, move(c.tau, 0.5, 1) * end, 0.53); } const o = c.partner; if (!o?.given) return heldOut(c, move(c.tau, 0, 0.9) * end); if (alongside(c)) return void sideHand(c, o, move(c.tau, 0, 0.8) * end); bothHands(c, o, move(c.tau, c.first ? 0.25 : 0.55, 0.95) * end); },
};

// The vow: a hand raised beside the other's face with one finger to the sky as witness, the other hand open at their heart.
// First one, then the other, then both. Alone or in company, the hand goes up by one's own temple.
const vow = { holds: 24,
  near: true, ease: 6, place(c, r) { if (c.others.length !== 1 || !c.partner?.given) return r; return nearer(c, r, there(c.tau, 0.1, 1.2, c.T ? c.T - 0.9 : 1e9, 0.9), HALF(c) * 0.90); }, feet: () => ({ wide: 0.75 }),
  body(c, set) { const w = there(c.tau, 0.2, 1.0, c.T ? c.T - 1.0 : 1e9, 1.0), r = (c.r = raised(c)); c.w = w; c.rest = -0.4; alive(c, w); c.add({ pitch: -0.02 * r.up * w, yaw: 0.10 * r.up * w, tilt: 0.06 * w, py: 0.004 * r.up }); set({ smile: 0.32, inner: 0.45 * w, lids: 1, open: 0 }); if (c.others.length !== 1) c.add({ nod: -0.10 * w }); },
  hands(c) {
    const o = c.partner, { w, r } = c, { k } = c, f = c.m.girth(1.22 * k).f + 0.006 * c.m.f.bust;
    if (c.others.length !== 1 || !o?.given) { c.hand("R", [-0.20, 0.27 * k, 0.20], { elbow: [-0.8, -1, -0.1], dir: [0.02, 1, 0.05], palm: [0.25, 0, 1], hold: "finger", w }); return c.hand("L", [0.035, 0.0, f + 0.050], { elbow: [1, -0.7, 0], dir: [-0.9, 0.4, -0.1], palm: [0, 0, -1], hold: "easy", w }); }
    const H = c.me.heading, S = left(H), J = o.m.joints.head, h = o.m.head, by = o.rig.point("head", [J[0] + 135 * h, J[1] - 60 * h, J[2] + 60 * h]), breast = on(o, 1.27, -0.30, 0.13);
    c.hand("R", by, { frame: "world", elbow: v.add(v.mul(S, -0.8), [0, -0.8, 0]), dir: v.add([0, 1, 0], v.mul(ahead(H), 0.10)), palm: v.add(v.mul(S, 0.75), v.mul(ahead(H), 0.55)), hold: "finger", w: w * r.up });
    c.hand("L", breast.p, { frame: "world", elbow: v.add(v.mul(S, 0.5), [0, -1, 0]), dir: v.add(ahead(H), [0, 0.45, 0]), palm: v.add([0, 1, 0], v.mul(ahead(H), -0.35)), hold: "cup", curl: -0.05, w: w * r.heart });
  },
};
function raised(c) { const T = Math.max(6, c.T ?? 9), t = c.tau, a = 0.5, half = T * 0.40; const mine = c.first ? there(t, a, 1.1, half + 0.4, 1.0) : move(t, half, 1.1), late = c.first ? move(t, T * 0.66, 1.0) : 0; const up = c.others.length === 1 ? Math.max(mine, late) : 1; return { up, heart: c.first ? move(t, half - 0.2, 1.0) : there(t, a + 0.5, 1.1, 1e8, 1) }; }

// ---- giving

/** Which of the two gives: said by the act (gives: true or false), else settled between them. */
const giver = (c) => (c.more.gives === undefined ? (c.partner?.act.more.gives === undefined ? c.first : !c.partner.act.more.gives) : !!c.more.gives);
const gift = { // with both hands, and taken with both
  near: true, ease: 6, place(c, r) { return c.partner?.given ? nearer(c, r, there(c.tau, 0.1, 1.2, (c.T ?? 7) - 0.9, 0.9), HALF(c) + 0.09) : r; }, feet: () => ({ wide: 0.8 }),
  body(c, set) { const t = c.tau, T = lasting(c, 7), give = (c.give = giver(c)), pass = (c.pass = move(t, 2.7, 0.7)), low = give ? there(t, 1.4, 0.8, 3.0, 1.0) : there(t, 3.9, 0.7, T - 1.5, 0.9); c.T1 = T; c.rest = 0.3 * G(c); alive(c, move(t, 1.2, 1), 0.6); c.add({ pitch: 0.17 * low, ppitch: 0.07 * low, pz: -0.03 * low, nod: 0.10 * low + (give ? 0.22 * nudge(t, 0.3, 1.8) : 0.34 * there(t, 1.7, 0.5, 3.7, 0.5)) }); set({ smile: give ? 0.4 : lerp(0.25, 0.75, pass), brows: give ? 0.4 : 1.4 * nudge(t, 0.7, 2.4) }); },
  hands(c) {
    const t = c.tau, o = c.partner, k = c.k, f = c.m.girth(1.1 * k).f + 0.006 * c.m.f.belly, w = there(t, c.give ? 0 : 1.2, 0.8, c.give ? 3.3 : c.T1 - 0.3, 0.9); if (!o?.given) return heldOut(c, w); const at = (c.box = boxAt(c)), F = ahead(c.way), L = left(c.way), mine = c.give ? t < 3.15 : t > 2.45; void f;
    both((s, g) => { const reach = mine || !c.give ? at : at, off = c.give ? 0.075 : 0.105; const P = v.add(reach, v.add(v.mul(L, g * off * (c.give ? 1.15 : 0.62)), v.add(v.mul(F, -(c.give ? 0.085 : 0.075)), [0, c.give ? -0.02 : -0.065, 0]))); c.hand(s, P, { frame: "world", elbow: v.add([0, -1, 0], v.mul(L, g * 0.6)), dir: v.add(F, v.mul(L, -g * (c.give ? 0.15 : 0.1))), palm: c.give ? v.add(v.mul(L, -g), [0, 0.35, 0]) : [0, 1, 0], hold: "cup", w }); });
  },
  props(c) { const t = c.tau; if (!c.partner?.given || !c.box) return []; return (c.give ? t > 0.1 && t < 2.9 : t >= 2.9 && t < c.T1 - 0.15) ? [{ kind: "gift", at: c.box, w: Math.min(1, t * 2.5, (c.T1 - 0.15 - t) * 2.5), turn: c.way + (c.give ? 0 : Math.PI) }] : []; },
};
/** Where the box is, whoever's asked: from the giver's breast, across, to the taker's. */
function boxAt(c) {
  const g = c.give ? c.me : c.partner, r = c.give ? c.partner : c.me, t = c.tau, way = c.give ? c.way : c.way + Math.PI, F = ahead(way), own = (o, d, y) => v.add(o.root, v.add(v.mul(F, d * (o.m.girth(1.1 * o.m.k).f + 0.20)), [0, y * o.m.k, 0])), mid = v.add(v.mix(g.root, r.root, 0.5), [0, 1.07 * (g.m.k + r.m.k) / 2 + 0.03 * nudge(t, 1.2, 3.4), 0]);
  const a = v.mix(own(g, 1, lerp(0.98, 1.10, move(t, 0, 1.0))), mid, move(t, 1.2, 1.1)); return v.mix(a, own(r, -1, 1.10), move(t, 3.2, 1.1));
}

const ring = { holds: 24, // a hand laid in a hand, and the ring brought to it and slid home
  near: true, ease: 6, place(c, r) { return c.partner?.given ? nearer(c, r, there(c.tau, 0.1, 1.2, (c.T ?? 8) - 0.9, 0.9), HALF(c) + 0.01) : r; }, feet: () => ({ wide: 0.8 }),
  body(c, set) { const t = c.tau, T = (c.T1 = lasting(c, 8)), give = (c.give = giver(c)), look = there(t, 1.3, 0.5, 4.7, 0.6); c.rest = 0; alive(c, move(t, 1.0, 1.0), 0.8); c.add({ nod: 0.42 * look + (give ? 0.05 * look : 0), pitch: 0.06 * look + 0.02, tilt: 0.05 * (give ? 1 : -1) }); set({ smile: lerp(0.28, 0.7, move(t, 4.6, 0.8)), inner: 0.4, lids: 1 - 0.18 * look, brows: give ? 0 : 1.0 * nudge(t, 2.8, 5) }); void T; },
  hands(c) {
    const o = c.partner, t = c.tau, T = c.T1; if (!o?.given) return heldOut(c, there(t, 0.2, 0.9, T - 1, 0.9)); const end = 1 - move(t, T - 0.8, 0.8), F = ahead(c.way), L = left(c.way), y = 0.665 * (c.m.H + o.m.H) / 2 + 0.008 * Math.sin(c.t * 1.55), way = c.give ? c.way : c.way + Math.PI, mid = v.add(v.mix(c.me.root, o.root, 0.5), v.add([0, y, 0], v.mul(left(way), 0.02)));
    const hers = v.mad(mid, ahead(way), 0.075), clasp = move(t, 4.9, 0.9); // the wrist of the hand the ring goes on
    if (!c.give) { c.hand("R", [-0.02, 0.0, c.m.girth(1.22 * c.k).f + 0.055 + 0.006 * c.m.f.bust], { elbow: [-1, -0.7, 0.1], dir: [0.88, 0.42, -0.1], palm: [0, 0, -1], hold: "orchid", w: move(t, 0.6, 0.9) * end }); c.hand("L", hers, { frame: "world", elbow: v.add([0, -1, 0], v.mul(L, 0.7)), dir: v.add(F, [0, -0.10, 0]), palm: [0, -1, 0], hold: [0.10, 0.12, 0.10, 0.16, 0.55, 0.1, 0.1], w: move(t, 0.5, 1.0) * end }); c.hand("R", v.add(hers, v.add(v.mul(F, 0.03), v.add(v.mul(L, -0.03), [0, 0.055, 0]))), { frame: "world", elbow: v.add([0, -0.8, 0], v.mul(L, -1)), dir: v.add(F, v.mul(L, 0.4)), palm: [0, -1, 0], hold: "clasp", curl: -0.1, w: clasp * end }); return; }
    c.hand("L", v.add(hers, v.add(v.mul(F, -0.150), v.add([0, -0.040, 0], v.mul(L, -0.01)))), { frame: "world", elbow: v.add([0, -1, 0], v.mul(L, 0.8)), dir: v.add(F, v.mul(L, -0.25)), palm: [0, 1, 0], hold: "cup", w: move(t, 0.9, 0.9) * end });
    const finger = v.add(o.rig.at("ring2L"), [0, 0.0, 0]), from = v.mad(finger, F, -0.10), slide = keys(t, [[2.5, 0], [3.1, 0.35], [4.0, 1.12], [4.3, 1.05]]), P = v.mix(v.add(from, [0, 0.05 * (1 - move(t, 2.2, 0.5)), 0]), finger, slide), w = there(t, 1.4, 1.0, 4.45, 0.6);
    c.hand("R", v.add(P, v.add(v.mul(F, -0.085), v.add(v.mul(L, -0.050), [0, 0.085, 0]))), { frame: "world", elbow: v.add([0, -0.7, 0], v.mul(L, -1)), dir: v.add(v.mul(F, 0.75), v.add([0, -0.75, 0], v.mul(L, 0.42))), palm: v.add(v.mul(L, 0.8), v.add([0, -0.5, 0], v.mul(F, -0.2))), hold: "pinch", w: w * end });
    c.hand("R", v.add(hers, v.add(v.mul(F, -0.13), v.add(v.mul(L, -0.02), [0, 0.040, 0]))), { frame: "world", elbow: v.add([0, -0.8, 0], v.mul(L, -1)), dir: v.add(F, v.mul(L, 0.3)), palm: [0, -1, 0], hold: "clasp", curl: -0.12, w: clasp * end });
  },
  props(c) { if (!c.partner?.given || c.give === undefined) return []; const t = c.tau; if (c.give) return t > 1.2 && t < 4.2 ? [{ kind: "ring", at: pinch(c, "R"), lean: 0, turn: c.way }] : []; return t >= 4.2 ? [{ kind: "ring", at: v.mix(c.me.rig.at("ring1L"), c.me.rig.at("ring2L"), 0.55), turn: c.way }] : []; },
};
// Walking out with somebody, hand in hand.
const walk = { gaze: 0.5, body(c, set) { if (c.partner) set({ smile: 0.42 }); }, hands(c) { const o = c.partner; if (o?.given && c.others.length === 1) { const d = v.dist(c.me.root, o.root); sideHand(c, o, move(c.tau, 0.3, 1.0) * (1 - smooth(1.05, 1.35, d)) * (c.T ? 1 - move(c.tau, c.T - 0.8, 0.8) : 1)); } } };

export const ACTS = { embrace, kiss, hands, vow, gift, ring, walk };
