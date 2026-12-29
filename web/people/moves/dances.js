// Dances: alone, in twos, and in a ring anybody can step into; sleeves raised as signs; and an opera singer's gestures.
// All of them are figures (figures.js) strung on a beat.
import { clamp, lerp, smooth, TAU } from "../maths.js";
import { between, bodyOf, feetOf, handsOf, over, phrase, sided, FIGURES } from "./figures.js";
import { knees } from "./low.js";
import { arcs, bounce, carry, COUNT, counted, floor as ground, hand, holder, LOOP, treads, trunk } from "./score.js";
import { chance, drift, move, nudge, there, wrap } from "./time.js";
import * as made from "./made.js"; import { goesBy } from "/shared/dance.js"; import { wayTo as wayOf } from "/shared/made.js";
import * as v from "../vec.js";

const mod = (x, n) => ((x % n) + n) % n;
const eyesTo = (c, o) => { if (!o.eye) return; c.led = true; const h = c.me.rig.at("hand" + o.eye), head = c.me.rig.at("head"); c.look = v.add(head, v.mul(v.unit(v.sub(h, head)), 3)); };
const inOut = (c, up = 1.1, down = 1.2) => move(c.tau, 0, up) * (c.T === null ? 1 : 1 - move(c.tau, c.T - down, down));

/** Everybody in the dance and my place in it. Whoever stands where decides the order round the ring; from then on it's all by
 *  the lake's clock (score.js), so somebody who comes late is in step. */
function ringOf(c, r, t) {
  if (c.more.ring) return inTheRing(c, r, t); const m = c.memo, all = [c.me, ...c.others].filter((o) => o.given), n = all.length;
  if (m.n !== n) {
    const spots = all.map((o) => ({ o, at: o === c.me ? r.at : o.smoothed(t).at })), one = n === 1, R1 = 0.55, mid = one ? v.add(r.at, [Math.sin(r.heading) * R1, 0, Math.cos(r.heading) * R1]) : v.mul(spots.map((s) => s.at).reduce((p, q) => v.add(p, q)), 1 / n);
    for (const s of spots) s.a = Math.atan2(s.at[0] - mid[0], s.at[2] - mid[2]); spots.sort((p, q) => p.a - q.a || (p.o.rank < q.o.rank ? -1 : 1));
    let x = 0, y = 0; spots.forEach((s, i) => { x += Math.cos(s.a - (i / n) * TAU); y += Math.sin(s.a - (i / n) * TAU); }); // the ring turned so that nobody goes far to their place
    Object.assign(m, { n, mid, i: spots.findIndex((s) => s.o === c.me), order: spots.map((s) => s.o), base: Math.atan2(y, x), R: one ? R1 : n === 2 ? 0.98 : Math.max(1.4, (n * 1.95) / TAU) });
  }
  const its = n === 1 && c.more.made, q = counted(t), f = its ? goesBy(t, its) : ground(q), own = counted(t - late(c, t)), two = n === 2, { i, R } = m; let a, far, face = f.face, palm = 0, side = null;
  if (two) { // round each other palm to palm for the first of it, one way and then the other
    const k = (m.order[0].m.k + m.order[1].m.k) / 2, turns = (move(q.c, 0.4, 7.4) - move(q.c, 8.6, 7.2)) * 0.62 * TAU - move(q.c, 48.2, 7) * 0.5 * TAU; // each round leaves them in the other's place
    palm = there(q.c < 40 ? q.c : q.c - LOOP, -1.2, 1.3, 15.4, 1.3); const dir = q.c < 40 && q.c > 8.2 ? -1 : 1;
    a = q.g * turns - (q.g < 0 ? TAU / 2 : 0); far = lerp(lerp(0.70, R, f.near), 0.425 * k, palm); face = f.face + wrap(-q.g * dir * 0.62 * nip(q.c) - f.face) * palm; side = q.g * dir > 0 ? "R" : "L";
  } else { a = f.gone * Math.min(0.42, 0.36 / R); far = lerp(Math.max(n === 1 ? 0.30 : 1.02, R - 0.8), R, f.near); }
  a += m.base + (i / n) * TAU; if (its) { far = lerp(far, 0.3, Math.max(f.close, f.mill)); a += f.whirl * TAU * f.mill; for (const [way, w] of f.to) face = lerp(wrap(face), wrap(wayOf(way, { x: m.mid[0], z: m.mid[2] }) - a - Math.PI), w); } return { ...q, own, i, n, order: m.order, palm, side, at: v.add(m.mid, [Math.sin(a) * far, 0, Math.cos(a) * far]), heading: a + Math.PI + face };
}
/** Nobody's quite on the beat, nor as far off it as last time: seconds behind it, a fifth of one at the most when young. */
const late = (c, t) => 0.01 + 0.15 * chance(5, c.seed) + 0.11 * c.old + 0.04 * drift(t / 7, c.seed);
/** How each of them makes it their own: how much they give the whole of it, the sway of the hips, how low they go, how they carry the head, how far they reach. */
const style = (c) => (c.act.memo.style ??= { big: lerp(0.80, 1.12, chance(7, c.seed)), hip: lerp(0.55, 1.35, chance(8, c.seed)), sink: lerp(0.75, 1.2, chance(9, c.seed)), tilt: lerp(-0.05, 0.05, chance(10, c.seed)), reach: lerp(0.85, 1.12, chance(6, c.seed)), high: lerp(-0.05, 0.05, chance(11, c.seed)) });
/** The dance on the red floor, open to anybody (shared/dance.js): it says where I am in it; whoever is in the middle has it all in a mirror. */
function inTheRing(c, r, t) {
  const m = c.memo, p = c.more.ring.at(t) ?? m.at; if (!p) return { ...counted(t), own: counted(t), i: 0, n: 1, order: [], palm: 0, side: null, at: r.at, heading: r.heading }; m.at = p;
  const turned = (q) => (p.ring ? { ...q, g: -q.g } : q), all = c.more.ring.others(t * 1000);
  return { ...turned(counted(t)), own: turned(counted(t - late(c, t))), i: Math.max(0, all.findIndex(([, o]) => o === c.me)), n: p.of, part: p.part, ring: p.ring, order: all.map(([, o]) => o), all, id: all.find(([, o]) => o === c.me)?.[0], set: p.set, middle: [p.at.x, p.y, p.at.z], palm: 0, side: null, at: [p.x, p.y, p.z], heading: p.facing };
}
/** The arc is always thrown to the left, or in the mirror to the right: whose turn is whose, either way about. */
const seat = ({ g, n }, i) => (g > 0 ? (n - i) % n : i), mySeat = (q) => (q.part === undefined ? seat(q, q.i) : ((q.g > 0 ? 1 - q.part : q.part) % 1) * q.n);
/** Palm to palm they change hands at the eighth count, and as the round begins again: facing straight on, just then. */
const nip = (c) => smooth(0, 1.4, Math.min(Math.abs(c - 8.2), c, LOOP - c));

// ---- a sleeve held out, taken, and what comes along the ribbon (web/world/ribbons.js says when, arms) ----
const sleevesOf = (c) => { const a = c.more.ring?.arms; if (!a) return []; if (c.memo.armsAt !== c.t) { c.memo.armsAt = c.t; c.memo.arms = a(c.t * 1000); } return c.memo.arms; };
const wayTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
/** Half of the way round to whoever it's to, for as long as they look at one another. They go on in their own places, and in step. */
function turnsTo(c, q) { let h = q.heading; for (const x of sleevesOf(c)) if (x.turn > 0) h += clamp(wrap(wayTo(q.at, x.to) - q.heading) * 0.6, -0.85, 0.85) * x.turn; return h; }
/** The arm that's nearer goes out to them, from the shoulder, at the height of a hand held out: open, with the end of the sleeve lying over it; or closed on the ribbon. A pull draws it in, and one that's felt draws it out. */
function reaches(c, { s, to, reach, high, open, tug = 0 }, w) {
  if (reach <= 0) return; const g = s === "L" ? 1 : -1, k = c.k, h = c.me.heading, at = c.me.root, S = [at[0] + Math.cos(h) * 0.17 * g * k, at[1] + 0.79 * c.m.H, at[2] - Math.sin(h) * 0.17 * g * k], a = wayTo(S, to), beat = c.q ? Math.sin(c.q.all * Math.PI) : 0;
  const far = (0.50 - 0.02 * c.old - 0.13 * tug + 0.012 * beat) * k, p = [S[0] + Math.sin(a) * far, S[1] + (high + 0.018 * beat) * k, S[2] + Math.cos(a) * far], up = clamp(high * 1.6, 0, 0.9), dir = [Math.sin(a), 0.10 + up, Math.cos(a)], out = [Math.cos(h) * g, 0, -Math.sin(h) * g];
  c.hand(s, p, { frame: "world", elbow: [out[0] * 0.5, -0.9, out[2] * 0.5], dir, palm: v.mix([-out[0] * 0.3, -0.8, -out[2] * 0.3], [0, 1, 0], open), hold: open > 0.5 ? "flat" : "orchid", w: reach * w });
}

/** How far round the dance has them from how they'd be standing, on the way into it and out again. It's the shorter way as that begins, and from there it goes on with the dance: asked anew at each moment, the shorter way
 *  went over to the other side as the dance carried them past it, and turned them most of a half round between two pictures. Followed on a grid of moments, since a body asks where it'll be before it's there. */
function round(c, off) {
  const T = c.T, out = !c.more.ring && T > 4.3 && c.tau >= T - 2.2, from = c.act.t0 + (out ? T - 2.2 : -0.3), at = ((c.memo.turned ??= {})[from] ??= []), k = clamp(Math.round((c.t - from) * 10), 0, 40);
  for (let i = at.length; i <= k; i++) { const t = from + i / 10, r = c.me.smoothed(t), o = ringOf(c, r, t).heading - r.heading; at.push(i ? at[i - 1] + wrap(o - at[i - 1]) : wrap(o)); }
  return at[k] + wrap(off - at[k]);
}
// Shares of more than one dance, while one's going over into another; and whoever's in the middle of a big ring has a made-up one in a mirror, as they have the lake's.
const mixed = (of) => { const all = of.filter(([w]) => w > 0).map(([w, f]) => [w, f()]); return Object.fromEntries(Object.keys(all[0][1]).map((k) => [k, all.reduce((s, [w, x]) => s + w * x[k], 0)])); };
const placed = (of) => ({ at: of.reduce((s, [w, h]) => v.add(s, v.mul(h.at, w)), [0, 0, 0]), going: of.reduce((s, [w, h]) => v.add(s, v.mul(h.going, w)), [0, 0, 0]) });
const inRing = (q, D) => ({ ...D, of: D.of.map(([m, w]) => [made.own(q.ring ? { ...m, g: -m.g } : m, q.part), w]) });

const dance = {
  small: 0.9, ease: 5, silk: () => ({ out: 1, supple: 1 }),
  place(c, r) {
    const q = ringOf(c, r, c.t); if (c.more.ring?.arms) q.heading = turnsTo(c, q); let w = move(c.tau, -0.3, 2.4) * (c.T === null ? 1 : 1 - move(c.tau, c.T - 2.2, 2.4)); const ring = c.more.ring, y = ring ? lerp(r.at[1], q.at[1], w) : r.at[1]; if (ring) w = move(c.tau, -0.3, 2.4);
    return w >= 1 ? { at: [q.at[0], y, q.at[2]], heading: q.heading } : { at: [lerp(r.at[0], q.at[0], w), y, lerp(r.at[2], q.at[2], w)], heading: r.heading + round(c, q.heading - r.heading) * w };
  },
  feet: (c) => (c.more.made ? made.feet(made.shares(c.more.made, c.t)) : { wide: 0.95 }),
  legs: (c) => (c.j?.air ? made.legs(c) : null), loose: (c) => 0.4 * (c.j?.air ?? 0),
  props: (c) => (c.made?.of.length ? made.things(c, c.made) : []),
  beat(c) { if (c.tau < 0.2 || c.left < 0.6) return null; const t = c.t - late(c, c.t) * 0.6, its = c.more.made && made.treads(made.shares(c.more.made, t), t / COUNT); return its === undefined || !c.more.made ? treads(counted(t)) : its; },
  body(c) {
    const q = (c.q = ringOf(c, { at: c.me.root, heading: c.me.heading }, c.t)), w = (c.w = inOut(c)), S = style(c), big = w * lerp(1, 0.6, c.old) * S.big, arc = (c.arc = arcs(q, mySeat(q), q.n)), D = (c.made = c.more.made ? inRing(q, made.shares(c.more.made, c.t - late(c, c.t))) : null), b = !D?.of.length ? trunk(q.own, arc) : mixed([[D.own, () => trunk(q.own, arc)], ...D.of.map(([m, w]) => [w, () => made.trunk(m)])]), knees_ = !D?.of.length ? bounce(q.own) : D.own * bounce(q.own) + made.bounce(D, c.t / COUNT);
    c.add({ py: -(b.sink * S.sink + 0.012 + knees_) * big * c.k, px: 0.045 * b.hip * S.hip * big * c.k, proll: -0.075 * b.hip * S.hip * big, roll: (b.lean + 0.05 * b.hip * S.hip) * big, ppitch: b.bend * 0.3 * big, pz: -0.18 * b.bend * big * c.k, pitch: b.bend * 0.7 * big, pyaw: b.twist * 0.35 * big, yaw: b.twist * 0.65 * big, nod: b.nod * big, tilt: (b.tilt + S.tilt) * big, kxL: 0.12 * big, kxR: 0.12 * big });
    c.set({ smile: lerp(c.get("smile"), b.smile, w), lids: 1 - 0.35 * w * smooth(0.10, 0.24, b.nod) }); if (D?.of.length) { made.lower(c, D); made.face(c, D); } else c.j = null; const eyes = D ? made.looks(c, D, q) : undefined; c.look = eyes === undefined ? this.watches(c, q, arc) : eyes;
    { const is = sleevesOf(c).map((x) => x.key + x.s).join(); if (is !== (c.memo.sleeves ?? "")) { c.memo.sleeves = is; c.me.changed = true; } } // a hand let go of, or another's: from where the arms were, and not at a stroke
    for (const x of sleevesOf(c)) if (x.look > 0) { // over a sleeve they look at one another, or at whoever's holding theirs out
      const head = c.me.rig.at("head"), to = v.add(head, v.mul(v.unit(v.sub(x.who?.face?.() ?? x.eyes, head)), 3)), was = c.look ?? v.add(head, v.mul([Math.sin(c.me.heading), -0.1, Math.cos(c.me.heading)], 3)); c.look = v.mix(was, to, x.look * w); c.led = true;
      const side = x.s === "L" ? 1 : -1; c.add({ yaw: 0.22 * side * x.turn * w, roll: 0.05 * side * (x.reach + (x.tug ?? 0)) * w, tilt: 0.05 * side * x.look * w }); c.set({ smile: lerp(c.get("smile"), 1, 0.8 * (x.glad ?? 0) * w) });
    }
  },
  /** One another: the next one ahead and the one behind as the sleeves swing, those across when everybody's in, and whoever has the arc. */
  watches(c, q, arc) {
    const { order, i, n } = q, face = (j) => order[(((j % n) + n) % n)]?.face?.() ?? null; if (n > 2 && order.length < n) return null; if (n > 2) { const at = q.c + 3 * chance(12, c.seed), k = Math.floor(at / 4) + 16 * q.loop; if (chance(k, c.seed + 0.5) < 0.3) return face(i + 1 + Math.floor(chance(k + 0.5, c.seed) * (n - 1))); q = { ...q, c: q.own.c }; } // now and then somebody looks at whoever they like
    if (q.c > 28.2 && q.c < 30.4) return null;
    if (n === 1) { const own = (s) => { c.led = true; const p = c.me.rig.at("hand" + s), h = c.me.rig.at("head"); return v.add(h, v.mul(v.unit(v.sub(p, h)), 3)); }; if (q.c > 23 && q.c < 26 || q.c > 60 && q.c < 62) return null; return own(arc ? ((arc.u > 3.4) !== arc.back) === (q.g > 0) ? "L" : "R" : Math.floor((q.c + 1) / 2) % 2 === (q.g > 0 ? 1 : 0) ? "R" : "L"); }
    if (n === 2) return face(i + 1);
    if (q.c > 32.5 && q.c < 47.5) { const j = seat(q, Math.round(holder(q, n))); return j === i ? (arc.u > 3 ? face(i - q.g) : face(i + q.g)) : face(j); }
    if (q.c < 15.5 || q.c > 48 && q.c < 56) { const ahead = q.c < 40 ? 1 : -1; return Math.floor((q.c + 0.4) / 2) % 2 ? face(i + ahead * q.g) : face(i + ahead * q.g * 2); }
    return face(i + Math.floor(n / 2) + (n % 2 && q.c > 40 ? 1 : 0));
  },
  hands(c) {
    const { q, arc, w } = c, big = lerp(1, 0.7, c.old); for (const s of ["L", "R"]) { const D = c.made, h = !D?.of.length ? hand(q.own, s, arc) : placed([...(D.own > 0 ? [[D.own, hand(q.own, s, arc)]] : []), ...D.of.map(([m, w]) => [w, made.hand(m, s)])]), more = style(c).reach; h.at = [h.at[0] * more, (h.at[1] + style(c).high * smooth(0, 0.4, h.at[1])) * lerp(1, more, 0.6), h.at[2]]; carry(c, s, h, w, big); }
    if (c.made?.of.length) made.arms(c, c.made, q);
    for (const x of sleevesOf(c)) reaches(c, x, w);
    if (q.n !== 2 || q.palm <= 0) return; const o = q.order[1 - q.i], p = smooth(0.35, 0.95, q.palm) * w * smooth(0.2, 0.8, nip(q.c)), s = q.side, mid = v.mix(c.me.root, o.root, 0.5), y = 0.79 * Math.min(c.m.H, o.m.H), to = v.unit(v.sub(o.root, c.me.root)); // the near hands, flat to each other at the height of the lower shoulder
    c.hand(s, v.add(mid, [-to[0] * 0.020, y - 0.09, -to[2] * 0.020]), { frame: "world", elbow: [-to[0] * 0.6, -1, -to[2] * 0.6], dir: [-to[0] * 0.05, 1, -to[2] * 0.05], palm: to, hold: "flat", w: p });
    const f = s === "L" ? "R" : "L", g = f === "L" ? 1 : -1, sway = Math.sin(q.all * Math.PI / 2); carry(c, f, { at: [g * 0.54, 0.24 + 0.10 * sway, -0.02], going: [0, 0.16 * Math.cos(q.all * Math.PI / 2) / COUNT, 0] }, p); // and the free one trailing its sleeve
  },
};
function blend(p, q, w) { if (w <= 0) return p; if (w >= 1) return q; const o = {}; for (const n in p) o[n] = typeof p[n] === "number" ? lerp(p[n], q[n] ?? 0, w) : w < 0.5 ? p[n] : q[n]; for (const s of ["L", "R"]) { const a = p[s], b = q[s], m = (k) => v.unit(v.mix(a[k], b[k], w)); o[s] = { up: m("up"), fore: m("fore"), dir: over(a.dir, b.dir, w), palm: over(a.palm, b.palm, w), hold: a.hold, hold2: [a.hold2 ? a.hold2[1] : a.hold, b.hold, w] }; } return o; }

// A sleeve for a sign. side: "left" or "right", the dancer's own; "both" when a word has been found; null to wait, swaying.
const SIDES = { left: "L", right: "R", L: "L", R: "R" };
const sleeves = {
  ease: 6, small: 0.6, near: true, gaze: 0.8, silk: () => ({ out: 1, supple: 0.6 }), feet(c) { return feetOf(c, signOf(c), c.w); },
  body(c, set) { const o = c.o; bodyOf(c, o, c.w); if (c.partner) c.add({ turn: -o.turn * 0.85 * lerp(1, 0.62, c.old) * c.w }); set({ smile: 0.45 }); if (c.bow) { const b = there(c.since, 0.7, 0.8, 2.1, 0.9); c.add({ pitch: 0.26 * b, ppitch: 0.14 * b, pz: -0.05 * b, nod: 0.24 * b }); set({ smile: 0.45 + 0.3 * b, lids: 1 - 0.6 * b }); } },
  hands(c) { handsOf(c, c.o, c.w); },
};
function signOf(c) {
  const m = c.act.memo, side = c.more.side ?? null, t = c.t; c.w = inOut(c, 0.9);
  if (!("side" in m)) Object.assign(m, { side, at: c.act.t0, from: sided("gather", "R") }); else if (m.side !== side) Object.assign(m, { side, at: t, from: m.o });
  const u = c.since = t - m.at, s = SIDES[side]; let o; c.bow = side === "both";
  if (s) { const to = sided("raise", s), sway = Math.sin(t * 1.15); to.roll += 0.035 * sway; to.sink += 0.012 * (1 + sway); o = between(m.from, to, u / 1.25, 0.8); }
  else { const x = Math.sin((t * TAU) / 5.2), to = blend(sided("moon", "L"), sided("moon", "R"), smooth(-1, 1, x)); for (const h of ["L", "R"]) { const g = h === "L" ? 1 : -1; to[h].up = v.unit([0.42, -0.86, 0.30 + 0.12 * x * g]); to[h].fore = v.unit([0.05 + 0.18 * x * g, -0.42, 0.85]); to[h].dir = v.unit([0.0, -0.35 - 0.2 * x * g, 0.9]); } Object.assign(to, { nod: 0.04, lids: 1, sink: 0.02 + 0.015 * Math.cos((t * TAU) / 2.6), tip: 0, back: 0, cross: 0, eye: null }); o = u < 1.4 ? between(m.from, to, u / 1.4, 0.5) : to; }
  return (c.o = m.o = o);
}

// Singing, and the opera's scenes. more.figures: [[seconds, figure, "L" or "R"], ...] counted from the act's beginning, each
// reached a little after its second and held until the next; without them a singer has their own. more.mouth: (t) => 0 to 1
// if the voice is known. more.big: how much is made of it.
const ARIA = [["heart", "R", 3], ["point", "R", 3], ["moon", "L", 2], ["banner", "L", 3], ["tears", "R", 3], ["trail", "L", 2], ["stand", "R", 3], ["gather", "R", 1], ["sky", "L", 3], ["bough", "R", 3], ["heart", "L", 2]];
const sung = (c) => {
  const big = (c.more.big ?? 1.1) * lerp(1, 0.6, c.old), list = c.more.figures; c.w = inOut(c, 0.9, 1.0); if (!list?.length) return (c.o = phrase(ARIA, c.tau / 1.5, { big, turn: 0.62 }));
  let i = -1; while (i + 1 < list.length && list[i + 1][0] <= c.tau) i++; const f = (x) => sided(FIGURES[x?.[1]] ? x[1] : "gather", x?.[2] === "L" ? "L" : "R"), a = list[i], next = list[i + 1]?.[0] ?? c.tau + 9; if (!a) return (c.o = sided("gather", "R"));
  const go = Math.min(a[3] ?? 1.9, Math.max(0.8, (next - a[0]) * 0.8)), u = (c.tau - a[0]) / go, o = between(f(list[i - 1]), f(a), Math.min(1, u), big); return (c.o = o);
};
const sing = {
  ease: 5, small: 0.55, out: 0, silk: () => ({ out: 1, supple: 0.6 }), feet(c) { const o = sung(c); return c.more.low ? { wide: 0.8 } : feetOf(c, o, c.w); },
  body(c, set) { bodyOf(c, c.more.low ? { ...c.o, sink: 0, back: 0, side: 0 } : c.o, c.w); if (c.more.low) floor(c); eyesTo(c, c.o); const t = c.t, m = c.more.mouth ? c.more.mouth(t) : c.def === perform ? 0 : (0.25 + 0.55 * Math.pow(0.5 + 0.5 * drift(t * 1.7, c.seed), 1)) * (1 - 0.85 * nudge(mod(t, 4.2), 3.5, 4.2, 0.5)) * (1 + 0.10 * Math.sin(t * 34)); if (m > 0) set({ open: clamp(m) * c.w, brows: 0.8 * m }); c.add({ pitch: -0.02 * m, shrugL: 0.03 * m, shrugR: 0.03 * m }); },
  hands(c) { handsOf(c, c.o, c.w); },
};
const perform = { ...sing };
/** The same gestures from the floor (more.low: "heels" or "knees"). They stay down as long as it lasts. */
function floor(c) { knees(c, { heels: c.more.low === "knees" ? 0 : 1 }); }
// Everybody's hand up together as somebody rises into the air, or walks off for good; held, and let sway like grass.
const sendoff = {
  ease: 6, feet(c) { return feetOf(c, (c.o = sided("farewell", c.main)), c.w ?? 0); },
  body(c, set) { c.w = move(c.tau, 0.25 * chance(3, c.seed) * 2, 1.2) * (c.T === null ? 1 : 1 - move(c.tau, c.T - 1.6, 1.5)); const x = Math.sin(c.t * 0.95 + 0.6 * chance(4, c.seed)); c.o.roll += 0.03 * x; bodyOf(c, c.o, c.w); set({ smile: 0.4, inner: 0.4 }); if (c.more.at) c.look = c.more.at; },
  hands(c) { const x = Math.sin(c.t * 0.95 + 0.6 * chance(4, c.seed) - 0.5), late = Math.sin(c.t * 0.95 + 0.6 * chance(4, c.seed) - 1.2), g = c.main === "L" ? 1 : -1; const o = { ...c.o }; o[c.main] = { ...o[c.main], fore: v.unit([0.10 + 0.16 * x * g, 0.96, 0.22]), dir: v.unit([0.02 + 0.34 * late * g, 1, 0.08]) }; handsOf(c, o, c.w); },
};
void chance;
export const ACTS = { dance, sleeves, sing, perform, sendoff };
