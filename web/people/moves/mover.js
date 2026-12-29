// How a body gets from moment to moment. Acts say what somebody's doing (their files say how they're written); this
// says where the body goes and when, keeps its weight over its feet, eases from one thing into the next without a
// jump, works out two people who touch together, and can start in the middle of anything, for a photograph.
//
// What's coming is known (a path has times; an act a beginning and often an end), so bodies begin a little before they
// must and arrive under control. Nothing here waits on the server.
import { AT, SIZE } from "../rig.js";
import { B } from "../shape.js";
import { clamp, lerp, smooth, rng, TAU } from "../maths.js";
import { Props } from "../props.js";
import { ACTS } from "./acts.js";
import { Feet } from "./feet.js";
import { standing, gait, arms, eyes } from "./ordinary.js";
import { SHAPES, FINGERPARTS, outOf } from "./touch.js";
import { alive, closeBy, keepHands } from "./together.js";
import { chance, choices, wrap } from "./time.js";
import { care } from "../care.js";
import * as v from "../vec.js";

const HAND = new Set(Object.keys(AT).filter((n) => /^[hedn][LR][xyz]$|^(index|middle|ring|little|spread|thumb|across)[LR]$/.test(n)).map((n) => AT[n]));
const BODY = [...Array(SIZE).keys()].filter((i) => !HAND.has(i)), HANDS = [...HAND];
const everyone = new Set();
const GRID = 0.06, REACH = 7; // corners are rounded over about .4 s either way
let BELL = Array.from({ length: 2 * REACH + 1 }, (_, i) => 0.5 + 0.5 * Math.cos(((i - REACH) / (REACH + 1)) * Math.PI)); { const all = BELL.reduce((a, b) => a + b, 0); BELL = BELL.map((b) => b / all); }
const LIVED = 20, DANCED = 75; // how many of its last pictures (thirty a second) cloth lives through too, so that a sleeve in the air is in the air
const BRIEF = 0.3; // the same for a page with no time to spare (given.brief): all of it at once for a crowd takes longer than a frame may, and then the next frame is late as well, for ever
// How quickly what's left of a change of plan dies away, in where they are, how high, and which way they face. Whoever's steered answers at once, in a stride.
const DIES = [4.6, 9, 6], STEERED = [8, 12, 13];
const DEEP = 0.12; // m into what they stand on, as they go over its edge
const PRE = 2.6; // seconds of living before a first picture, so that nobody's drawn from a standing start

export class Mover {
  constructor(me) {
    this.me = me; this.m = me.m; this.rig = me.rig; const r = rng(me.m.seed + "/manner");
    this.manner = { seed: r() * 100, swing: lerp(0.75, 1.25, r()), sway: lerp(0.7, 1.35, r()), bounce: lerp(0.8, 1.2, r()), stride: lerp(0.95, 1.05, r()), out: lerp(0.05, 0.2, r()), open: r(), left: r() < 0.13, upright: lerp(-0.03, 0.03, r()), quick: lerp(0.9, 1.12, r()), warm: r() };
    this.main = this.manner.left ? "L" : "R";
    for (const n of ["want", "off", "rate", "last", "vel"]) this[n] = new Float32Array(SIZE);
    this.feet = new Feet(this); this.props = new Props(me.object); this.hang = { L: { f: 0, o: 0, vf: 0, vo: 0 }, R: { f: 0, o: 0, vf: 0, vo: 0 } };
    this.act = this.plain("stand", 0); this.next = null; this.lag = 0; this.jump = { at: 0, x: [0, 0, 0], v: [0, 0, 0], h: 0, vh: 0 };
    this.root = [0, 0, 0]; this.heading = 0; this.speed = [0, 0, 0]; this.turning = 0; this.gaze = { y: 0, p: 0, vy: 0, vp: 0 }; this.seed = this.manner.seed; this.fresh = true; everyone.add(this);
  }
  dispose() { everyone.delete(this); }
  k0() { return this.m.k; }
  get old() { return this.me.old ?? 0; }
  /** A tempo of one's own, slower with age: multiply a duration by it. */
  get slow() { return lerp(1, 1.75, this.old) / this.manner.quick; }
  plain(name, t0) { return { name, def: ACTS[name], others: [], t0, T: null, more: {}, memo: {}, left: null }; }

  /** Begin something. with: the others in it (what makePerson gave); seconds: how long it lasts, all of it, if that's
   *  known; elapsed: how long it's been going (below 0: it's about to begin). seat: how high what they sit on is. */
  play(name, { with: others = [], seconds = null, elapsed = 0, ...more } = {}) {
    if (!ACTS[name]) name = "stand";
    others = others.map((o) => o?.mover).filter((o) => o && o !== this);
    const quiet = (a) => ["stand", "walk", "run"].includes(a.name), a = this.next ?? this.act;
    if (quiet(a) && ["stand", "walk", "run"].includes(name) && !others.length && !a.others.length) return;
    this.asked = { name, others, T: seconds, more, elapsed };
  }
  take(t) { // an act asked for since the last picture
    const q = this.asked; if (!q) return; this.asked = null; if (this.time === t) this.fresh = true; // told something new about the very same moment, as when a still is being put together: begin again from nothing
    const act = { ...this.plain(q.name, t - q.elapsed), others: q.others, T: q.T, more: q.more }, was = this.act;
    if (this.fresh || was.name === act.name && ["sit", "kneel", "talk", "listen", "hands", "offer", "sleeves", "dance", "doze", "swim", "scull", "aboard", "round"].includes(act.name) && !this.over(was, t)) { act.t0 = this.fresh ? act.t0 : was.t0; act.memo = act.others.join() === was.others.join() ? was.memo : {}; this.act = act; this.changed = true; return; }
    // Somebody low down gets up before the next thing.
    if (was.def.out && !this.over(was, t) && t - was.t0 > 0.2) { was.left ??= t; this.next = act; } else { this.beside(was, t); this.act = act; this.next = null; this.changed = true; }
  }
  /** Something done close to one other is over: they stay beside each other, their hands maybe still together. */
  beside(a, t) {
    if (a.closed || !a.def.near || !a.def.place || a.others.length !== 1 || !a.others[0].given || a.T === null || t < a.t0 + a.T * 0.7) return; a.closed = true;
    const c = this.context(t, a); if (c.apart < 1.8) this.stays = { o: a.others[0], half: closeBy(c), apart: c.apart, at: this.smoothed(t).at, t, hold: a.def.holds ?? 0 };
  }
  /** Seconds into the way out of an act; below 0 while it's still on. */
  leaving(a, t) { const out = (a.def.out ?? 0) * this.slow; return a.left !== null ? t - a.left : a.T && a.def.out ? t - a.t0 - (Math.max(a.T, out + 1) - out) : -1; }
  over(a, t) { const out = (a.def.out ?? 0) * this.slow; return a.def.out ? this.leaving(a, t) >= out : a.T !== null && t - a.t0 >= a.T; }

  // ---- when

  /** given: {position, heading, speed}, and if they're known: going ([x, y, z] metres a second, for somebody steered), where(ahead seconds) => {x, y, z, facing}, floor(x, z), ground(x, z, from) (the same for whoever goes by it, wherever they're seen: gone to along the floor from [x, z, y], and no lower than one wades),
   *  carried (aboard something that moves), water (how deep they stand in it), every (seconds they may go between
   *  pictures, for somebody far off). t: the lake's own clock, in seconds, so everybody sees the same. */
  update(t, given) {
    if (this.time !== undefined && t < this.time && t > this.time - 1) t = this.time; if (given.every && !this.fresh && !this.asked && t >= this.time && t - this.time < given.every) { const d = t - this.time, r = this.root; return void this.me.object.position.set(r[0] + this.speed[0] * d, r[1] + this.speed[1] * d, r[2] + this.speed[2] * d); } // carried on as they were going, till they're next worked out
    const p = given.position; this.given = { ...given, p: Array.isArray(p) ? p : [p.x, p.y, p.z], heading: given.heading ?? 0, speed: given.speed ?? 0 };
    this.given.speed ||= 0; this.given.heading ||= 0; this.told = this.time ?? -1e9; this.now = t; this.forget(); this.take(t); // ||=: one speed that was no number stayed in the body for good, and nothing of it was drawn
    const set = this.set(), late = set.some((o) => o !== this && o.now !== t && o.now >= this.told - 1e-6 && o.now > t - 0.02); if (late && set.length > 1) return; // the last of them does it for all
    Mover.live(set, t);
  }
  /** Everybody whose bodies have to be worked out with mine. */
  set() { const all = [this]; for (const a of all) { for (const o of a.act.others) if (o.given && o.act.others.length && !all.includes(o)) all.push(o); const s = a.stays; if (s && s.hold > this.now - s.t && s.o.given && s.o.stays?.o === a && !all.includes(s.o)) all.push(s.o); } return all; }

  static live(set, t) {
    for (const o of set) { if (o.lost && !(t < o.mends)) o.anew(t); if (o.time === undefined || t - o.time > 1.2 || t < o.time) o.fresh = true; }
    if (set.some((o) => o.fresh)) for (const o of set) if (o.time === t) o.fresh = true; // worked out a moment ago without the one who's just come
    const fresh = set.filter((o) => o.fresh), brief = fresh.length > 0 && set.every((o) => o.given.brief), pre = brief ? BRIEF : PRE;
    if (fresh.length) { for (const o of fresh) o.begin(t - pre); for (let i = 1; i < pre * 30; i++) { Mover.moment(fresh, t - pre + i / 30); for (const o of fresh) { const first = Math.round(pre * 30) - (brief ? 4 : o.act.def.silk ? DANCED : LIVED); if (i === first) o.shown = undefined; if (i >= first) o.show(o.time, i === first); } } }
    const dt = Math.max(...set.map((o) => t - o.time)), n = Math.ceil(dt / (Math.min(...set.map((o) => o.given.every ?? 0)) > 0.06 ? 0.1 : care.less ? 0.07 : 0.05) - 1e-6); // a slow machine still lives every moment, it just doesn't show them all
    for (let i = 1; i < n; i++) Mover.moment(set, t - dt + (dt * i) / n);
    Mover.moment(set, t);
    for (const o of set) { o.show(t, false); let sum = o.root[0] + o.root[1] + o.root[2] + o.heading; for (const x of o.rig.pose) sum += x; o.lost = !Number.isFinite(sum); }
  }
  /** A body that has come to no number stays so, since each picture carries on from the last: nothing is drawn of whatever hangs from the bones that have, and
so nothing was left of people but their skirts. It begins again from nothing, cloth and all; at most every two seconds, as it's many moments' work. Said once. */
  anew(t) {
    if (!this.mends) console.warn("a body was lost and begun again:", this.act.name, "with", this.act.others.length); this.mends = t + 2; this.lost = false; this.fresh = true;
    for (const n of ["want", "off", "rate", "last", "vel"]) this[n].fill(0); this.rig.pose.fill(0); this.feet = new Feet(this); this.hang = { L: { f: 0, o: 0, vf: 0, vo: 0 }, R: { f: 0, o: 0, vf: 0, vo: 0 } }; this.gaze = { y: 0, p: 0, vy: 0, vp: 0 };
    this.act.memo = {}; this.leaning = this.kept = this.off0 = this.lift = 0; this.limp = this.stays = this.perch = this.flown = this.swum = this.eyesAt = this.noticed = null; this.sway = this.silken = this.down = this.restsOn = this.shown = undefined; this.me.hanging.fresh = this.me.hanging.silk.fresh = true;
  }
  begin(t) { this.time = t; this.lag = 0; this.jump = { at: t, x: [0, 0, 0], v: [0, 0, 0], h: 0, vh: 0 }; this.off.fill(0); this.rate.fill(0); const r = this.rootAt(t); Object.assign(this, { root: r.at, heading: r.heading, speed: [0, 0, 0], turning: 0, fresh: true, was: null }); }

  /** How much my hands are still in the hands of whoever I was just close to: through the end of what we did, while
   *  nothing else is asked, and into whatever we do next. */
  keeps(o, t) {
    const a = this.act, s = this.stays, still = s?.o === o && t - s.t < s.hold ? 1 : 0; if (a.def.holds && a.others.length === 1 && a.others[0] === o && t >= a.t0) { a.memo.kept ??= still; return Math.max(a.memo.kept, a.T === null ? 0 : smooth(0.55, 0.75, (t - a.t0) / a.T)); }
    return still && (["stand", "talk", "listen"].includes(a.name) || t < a.t0) ? 1 - smooth(s.hold - 1.4, s.hold, t - s.t) : 0;
  }
  static moment(set, t) {
    for (const o of set) o.trunk(t);
    for (const o of set) o.act.def.fit?.(o.c, o);
    for (const o of set) o.limbs();
    for (const o of set) { o.fresh = false; o.changed = false; o.time = t; }
  }

  // ---- where

  /** Where the plan has them at second t, before any smoothing. */
  path(t) {
    const g = this.given, d = t - this.now - this.lag; if (g.where) { const w = g.where(d); return { x: w.x, y: w.y ?? g.p[1], z: w.z, facing: w.facing ?? g.heading }; }
    const s = clamp(d, -1, 0.5), [x, y, z] = g.going ?? [Math.sin(g.heading) * g.speed, 0, Math.cos(g.heading) * g.speed]; return { x: g.p[0] + x * s, y: g.p[1] + y * s, z: g.p[2] + z * s, facing: g.heading }; // whoever turns right about goes the new way before they face it
  }
  /** The same with the corners taken off: they set out a little early, lean into turns and slow before they stop. Kept on
   *  a grid of moments while the plan stays as it is, since it's asked for many times over. */
  smoothed(t) {
    if (!this.given.where || this.given.carried) { const p = this.path(t); return { at: [p.x, p.y, p.z], heading: p.facing }; }
    const k = Math.floor(t / GRID), u = t / GRID - k, w = [(1 - u) ** 3 / 6, (3 * u ** 3 - 6 * u * u + 4) / 6, (-3 * u ** 3 + 3 * u * u + 3 * u + 1) / 6, u ** 3 / 6]; let x = 0, y = 0, z = 0, h = 0, first;
    for (let i = 0; i < 4; i++) { const q = this.knot(k - 1 + i); first ??= q[3]; x += q[0] * w[i]; y += q[1] * w[i]; z += q[2] * w[i]; h += (first + wrap(q[3] - first)) * w[i]; }
    return { at: [x, y, z], heading: h };
  }
  knot(k) {
    let q = this.knots.get(k); if (q) return q; const raw = (i) => { let p = this.raws.get(i); if (!p) this.raws.set(i, (p = this.path(i * GRID))); return p; };
    q = [0, 0, 0, 0]; let h = raw(k - REACH).facing, first = h; for (let j = -REACH; j <= REACH; j++) { const p = raw(k + j), w = BELL[j + REACH]; h += wrap(p.facing - h); q[0] += p.x * w; q[1] += p.y * w; q[2] += p.z * w; q[3] += (h - first) * w; }
    q[3] += first; this.knots.set(k, q); return q;
  }
  forget() { this.knots = new Map(); this.raws = new Map(); }
  planned(t) {
    const r = this.smoothed(t), a = this.act, n = this.next, tau = t - a.t0; let q = r;
    if (a.def.place && (a.T === null || tau < a.T + 0.5) && tau > -2.5) q = a.def.place(this.context(t, a), r) ?? r; else if (n?.def.place) q = n.def.place(this.context(t, n), r) ?? r;
    const s = this.stays; if (s && q === r && !a.def.place && s.o.given) { // still beside whoever they were just with
      const b = s.o.smoothed(t).at, d = v.sub(b, r.at), apart = Math.hypot(d[0], d[2]), moved = Math.abs(apart - s.apart) + v.dist(r.at, s.at), w = 1 - smooth(0.1, 0.7, moved); if (w > 0 && apart > 0.05) { const way = Math.atan2(d[0], d[2]), go = Math.max(0, apart / 2 - s.half) * w; q = { at: [r.at[0] + Math.sin(way) * go, r.at[1], r.at[2] + Math.cos(way) * go], heading: r.heading }; } else if (t <= this.now) this.stays = null;
    }
    const seat = this.perch; if (seat && q === r) { // up off a seat they're still in front of it, until they walk away
      seat.at ??= r; const w = 1 - smooth(0.2, 1.4, Math.hypot(r.at[0] - seat.at.at[0], r.at[2] - seat.at.at[2])), h = seat.at.heading; if (w > 0) q = { at: [r.at[0] + Math.sin(h) * seat.far * w, r.at[1], r.at[2] + Math.cos(h) * seat.far * w], heading: r.heading }; else if (t <= this.now) this.perch = null;
    } else if (seat) seat.at = null;
    return q;
  }
  /** Where the middle of them is, or will be, at second t. What an abrupt change of plan leaves over dies away. */
  rootAt(t) {
    const r = this.planned(t), j = this.jump, [X, Y, H] = j.dies ?? DIES, u = Math.max(-0.05, t - j.at), die = (x, vel, w) => (x + (vel + w * x) * u) * Math.exp(-w * u);
    if (u > 4) return r; return { at: [r.at[0] + die(j.x[0], j.v[0], X), r.at[1] + die(j.x[1], j.v[1], Y), r.at[2] + die(j.x[2], j.v[2], X)], heading: r.heading + die(j.h, j.vh, H) };
  }
  /** How fast the plan alone has them going at t, over the last fiftieth of a second. */
  paced(t) { const p = this.planned(t), q = this.planned(t - 0.02); return { v: v.mul(v.sub(p.at, q.at), 50), spin: wrap(p.heading - q.heading) * 50 }; }
  /** And how fast they're going, with what's left over from a change of plan dying away. That part has to be its speed at this very moment:
while somebody steers, the plan changes every picture and this is where the next one carries on from, so a speed from even a hundredth of a
second before was handed on and on, and past a hundred pictures a second it grew instead of dying, and their whole body swung
about their own place as they went. */
  going(t) {
    const g = this.paced(t), j = this.jump, [X, Y, H] = j.dies ?? DIES, u = Math.max(-0.05, t - j.at), fade = (x, vel, w) => (vel - w * (vel + w * x) * u) * Math.exp(-w * u);
    if (u > 4) return g; return { v: [g.v[0] + fade(j.x[0], j.v[0], X), g.v[1] + fade(j.x[1], j.v[1], Y), g.v[2] + fade(j.x[2], j.v[2], X)], spin: g.spin + fade(j.h, j.vh, H) };
  }
  travel(t, dt) {
    const a = this.act, leaving = this.next !== null;
    if (leaving) this.lag += dt; else if (this.lag > 0) this.lag = Math.max(0, this.lag - dt * 0.28); if (this.lag !== this.lagged) { this.lagged = this.lag; this.forget(); } // got up late: hurry a little to catch up
    if (this.was && dt > 0 && !this.given.carried) {
      const w = this.was, now = this.rootAt(w.t), { v: vel, spin } = this.going(w.t), gap = v.sub(w.at, now.at), turn = wrap(w.heading - now.heading);
      if (v.len(gap) > 3) this.jump = { at: w.t, x: [0, 0, 0], v: [0, 0, 0], h: 0, vh: 0 };
      else if (v.len(gap) > 5e-4 || v.dist(vel, w.v) > 0.02 || Math.abs(turn) > 1e-3 || Math.abs(spin - w.spin) > 0.05) { const p = this.planned(w.t), q = this.paced(w.t); this.jump = { at: w.t, dies: this.given.going ? STEERED : DIES, x: v.sub(w.at, p.at), v: v.sub(w.v, q.v), h: wrap(w.heading - p.heading), vh: clamp(w.spin - q.spin, -5, 5) }; }
    }
    void a; const r = this.rootAt(t), g = this.going(t); this.root = this.grounded(t, r.at, g.v, dt); this.heading = r.heading; this.speed = g.v; this.turning = g.spin; this.was = { t, at: r.at, heading: r.heading, v: g.v, spin: g.spin };
  }
  /** Where they're seen can be metres from where the plan has them, when late news of a turn changes it, and dies back to it over a second. How high the plan is there says
   *  nothing of the ground they're seen on: up on the terrace with a plan that's already down its steps, they sank into the stone to the hips, and their feet, which look for
   *  the ground themselves, stayed on top, legs wide apart. So then they go by the ground under them, as it is over the same few strides as a plan's corners are rounded over. */
  grounded(t, at, speed, dt) {
    const { ground } = this.given; let more = 0; if (ground && !this.given.carried) { // from the plan's own spot over to theirs, and on from there, before and behind
      const p = this.planned(t).at, w = smooth(0.12, 0.5, Math.hypot(at[0] - p[0], at[2] - p[2])), here = [at[0], at[2], ground(at[0], at[2], [p[0], p[2], p[1]])]; if (w > 0) {
        more = BELL[REACH] * here[2]; for (const s of [-1, 1]) for (let j = 1, was = here; j <= REACH; j++) { const x = at[0] + speed[0] * j * s * GRID, z = at[2] + speed[2] * j * s * GRID; was = [x, z, ground(x, z, was)]; more += BELL[REACH + j] * was[2]; }
        more -= at[1]; more *= w * (1 - smooth(0.9, 1.5, -more)); // somebody come down out of the air goes on coming down, and isn't pulled
      }
      more = Math.max(more, here[2] - DEEP - at[1]); // and whatever the plan says, no deeper than that in what they're on: at the top of a stair, or the edge of a deck, rounding the corner took them into it
    }
    this.lift = this.fresh ? more : lerp(this.lift ?? 0, more, 1 - Math.exp(-dt * (more > this.lift ? 15 : 12))); return Math.abs(this.lift) < 1e-4 ? at : [at[0], at[1] + this.lift, at[2]]; // news comes in one picture, and nobody's to hop for it
  }
  floor(p) { return this.given.floor ? this.given.floor(p[0], p[2]) ?? p[1] : p[1]; }
  fromBody(p) { return v.add(this.root, v.mv(v.ry(this.heading), p)); }
  toBody(p) { return v.mv(v.ry(-this.heading), v.sub(p, this.root)); }
  /** Which side of me somebody's on, "L" or "R", for the hand that goes to theirs. Somebody straight ahead is on neither, and the hands took turns, a picture each: so it
   *  stays what it was till they're well over on the other, and then the body goes from the one to the other as it does between acts. */
  sideOf(o) {
    const x = this.toBody(o.root)[0], was = !this.fresh && this.beside_?.o === o ? this.beside_.s : null, s = was && Math.abs(x) < 0.15 ? was : x > 0 ? "L" : "R"; if (was && s !== was) this.changed = true; this.beside_ = { o, s }; return s;
  }

  // ---- what

  /** What an act is told. tau: seconds since it began; left: until it ends; out: seconds into the way out of it (below 0
   *  until then); t: a clock everybody shares. */
  context(t, act) {
    const T = act.T, tau = t - act.t0, o = act.others[0] ?? null;
    const c = { t, tau, T, left: T === null ? 1e3 : Math.max(0, T - tau), out: this.leaving(act, t), me: this, m: this.m, k: this.m.k, act, memo: act.memo, more: act.more, old: this.old, slow: this.slow, seed: this.seed, partner: o, others: act.others, main: this.main };
    if (o?.given) { const a = this.smoothed(t).at, b = o.smoothed(t).at, d = v.sub(b, a); c.apart = Math.hypot(d[0], d[2]); c.way = c.apart > 0.05 ? Math.atan2(d[0], d[2]) : this.given.heading; c.mid = v.mix(a, b, 0.5); c.first = this.rank < o.rank; }
    return c;
  }
  /** Something about each of us that settles who goes first, the same whoever asks. */
  get rank() { return this.m.seed + "/" + this.seed; }

  trunk(t) {
    const dt = this.fresh ? 0 : clamp(t - this.time, 0, 0.1); this.dt = dt;
    if (this.next && this.over(this.act, t)) { this.act = this.next; this.next = null; this.changed = true; }
    if (this.over(this.act, t)) this.beside(this.act, t);
    if (!this.next && this.act.name !== "stand" && this.over(this.act, t)) { this.act = this.plain("stand", t); this.changed = true; }
    this.travel(t, dt);
    const act = this.act, coming = t < act.t0, def = coming ? ACTS.stand : act.def, c = (this.c = this.context(t, act)), T = this.want; c.dt = dt; c.coming = coming; c.def = def;
    c.get = (n) => T[AT[n]]; c.set = (o) => { for (const n in o) { if (!(n in AT)) throw Error("no part called " + n); T[AT[n]] = o[n]; } }; c.add = (o) => { for (const n in o) { if (!(n in AT)) throw Error("no part called " + n); T[AT[n]] += o[n]; } };
    T.fill(0); const f = this.feet; f.wish = {}; if (def.feet) f.wish = def.feet(c) ?? {}; if ((def.holds && act.others.length === 1 && c.tau > 2 && c.left > 2.4) || (this.kept > 0.5 && !def.feet)) for (const s of ["L", "R"]) { const q = choices(t, this.seed + (s === "L" ? 0.2 : 0.7), 6.1, 0.25, (i) => (chance(i, this.seed + 5) - 0.5) * 0.15); f.wish[s] = { ...f.wish[s], z: (f.wish[s]?.z ?? 0) + q }; } // nobody stands long without moving a foot
    f.tips(dt, this.fresh); if (this.fresh) f.place(t);
    const going = f.going; standing(c); f.update(t, dt, { beat: def.beat?.(c) ?? null, carried: this.given.carried || def.carried || def.aloft?.(c), rest: this.fresh ? c.rest : this.restsOn ?? c.rest, slow: def.steps ?? 1, small: def.small ?? 1 });
    if (going > 0.05 && !f.going && !this.fresh) this.changed = true; // off the ground in the middle of a step
    if (f.going > 0) gait(c); this.shift(c); def.body?.(c, c.set); if (this.kept > 0 && !def.holds && this.stays?.o.given) alive(c, this.kept, 1, this.stays.o); this.restsOn = c.rest; const e = this.me.expression?.(t, c); if (e) for (const n in e.face) T[AT[n]] = lerp(T[AT[n]], e.face[n], (e.much ?? 0.7) * (c.hush ?? 1)); eyes(c, everyone);
    const down = this.given.carried || def.carried || def.aloft?.(c) || c.j?.air ? 0 : 1; this.down = this.fresh ? down : lerp(this.down, down, 1 - Math.exp(-dt * 14)); if (this.down > 0.01) this.weigh(this.down); this.ease(dt, BODY, (def.ease ?? 7) / Math.sqrt(c.slow)); this.rig.old = this.old; this.rig.torso(this.rig.pose, { at: this.root, heading: this.heading });
  }
  /** The weight goes over the foot that carries it: hips out over it and up on that side, ribs the other way to pay for it. */
  shift(c) { const l = this.feet.over, w = (1 - smooth(0, 1, this.feet.going)) * (this.fresh ? 1 : this.down ?? 1), n = l * w, bob = this.fresh ? 0 : this.feet.spring(c.dt); if (w < 0.001) return; c.add({ py: bob * w * c.k, nod: -0.6 * bob * w }); const v0 = v.mv(v.ry(-this.heading), this.speed); c.add({ pitch: clamp(v0[2] * 0.10, -0.06, 0.09) * w, ppitch: clamp(v0[2] * 0.05, -0.03, 0.05) * w }); c.add({ px: 0.050 * c.k * n, proll: -0.052 * n, roll: 0.075 * n, tilt: -0.016 * n, py: -0.006 * Math.abs(n) }); }

  limbs() {
    const c = this.c, T = this.want; c.free = { L: 1, R: 1 };
    const R = this.rig, frames = { chest: (p) => p, world: (p) => R.toChest(p), body: (p) => R.toChest(this.fromBody(p)) }, back = v.tr(R.R[B.chest]), turn = { chest: (d) => d, world: (d) => v.mv(back, d), body: (d) => v.mv(back, v.mv(v.ry(this.heading), d)) };
    /** Put a hand somewhere. at: the wrist; elbow: which way it points; dir: the fingers' way; palm: the way it faces; all in
     *  one frame ("chest", "body" or "world"). hold: how the fingers lie. w: how much of it, 0 to 1. */
    c.hand = (s, at, { frame = "chest", elbow, dir, palm, hold, w = 1, curl = 0 } = {}) => {
      w = clamp(w); if (w <= 0) return; c.free[s] *= 1 - w; const put = (n, q) => ["x", "y", "z"].forEach((a, i) => { const j = AT[n + s + a]; T[j] = lerp(T[j], q[i], w); });
      if (at) put("h", frames[frame](at)); if (elbow) put("e", turn[frame](v.unit(elbow))); if (dir) put("d", turn[frame](v.unit(dir))); if (palm) put("n", turn[frame](v.unit(palm))); if (hold) c.fingers(s, hold, w, curl);
    };
    c.fingers = (s, hold, w = 1, curl = 0) => { const h = typeof hold === "string" ? SHAPES[hold] : hold; FINGERPARTS.forEach((f, i) => { const j = AT[f + s]; T[j] = lerp(T[j], h[i] + (i < 4 ? curl : 0), w); }); };
    /** The same by the arm's own bones: which way the upper arm and the forearm go from the shoulder. */
    c.arm = (s, upper, fore, { frame = "chest", ...more } = {}) => { const S = v.sub(R.rest[B["arm" + s]], R.rest[B.chest]), u = turn[frame](v.unit(upper)), f = turn[frame](v.unit(fore)), e = v.mad(S, u, this.m.arm.up), h = v.mad(e, f, this.m.arm.fore), out = v.flat(v.sub(e, S), v.unit(v.sub(h, S))); c.hand(s, h, { ...more, elbow: null }); if (v.len(out) > 0.01) c.hand(s, null, { elbow: out, w: more.w ?? 1 }); if (more.dir) c.hand(s, null, { frame, dir: more.dir, palm: more.palm, w: more.w ?? 1 }); };
    arms(c); const near = this.act.others.length === 1 ? this.act.others[0] : this.act.others.length ? null : this.stays?.o; c.holding = 0;
    const apart = near?.given && near.c ? v.dist(near.root, this.root) : 9; if (apart < 1.15) { c.holding = Math.min(this.keeps(near, c.t), near.keeps(this, c.t)) * (1 - smooth(0.98, 1.15, apart)); if (c.holding > 0) keepHands(c, near, c.holding); } this.kept = c.holding;
    if (this.act.t0 <= c.t || c.def.hands) c.def.hands?.(c);
    this.ease(this.dt, HANDS, Math.max(Math.min(c.def.ease ?? 5, 5.2), (c.def.ease ?? 0) > 9 ? c.def.ease : 0) / Math.sqrt(c.slow) / lerp(1, 1.25, c.old)); this.clear(); R.arms(R.pose); if (this.act.others.length && c.partner?.given && !c.coming) this.round(c.partner); R.legs(this.loose(c, this.feet.footing(R.pose)));
  }

  /** Legs that carry nothing: an act's legs(c) gives {w, L: [thigh, shin], R}, ways to go from the hip in the pelvis's own frame (x out, y up, z ahead). */
  loose(c, feet) {
    const now0 = c.def.legs && !c.coming ? c.def.legs(c) : null, want = now0?.w ?? 0, was = this.off0 ?? 0; if (now0) this.limp = now0; /* not `kept`, which is how much hands are: the two were one, and whoever took somebody's hands straight out of the air came to no number at all */ this.off0 = this.fresh ? want : was + clamp(want - was, -this.dt / 0.3, this.dt / 0.14); if (this.off0 <= 0 || !this.limp) return feet; const l = { ...this.limp, w: smooth(0, 1, this.off0) }; const R = this.rig, H = this.heading;
    for (const [s, g] of [["L", 1], ["R", -1]]) {
      const [a, b] = l[s], turn = (d) => v.mv(R.R[B.pelvis], v.unit([d[0] * g, d[1], d[2]])), S = R.fromPelvis(this.m.joints["thigh" + s]), knee = v.mad(S, turn(a), this.m.thigh), at = v.mad(knee, turn(b), this.m.shin), d = turn(v.add(b, [0, 0, 0.25])), flat = Math.hypot(d[0], d[2]), f = feet[s];
      const pole = v.add(v.sub(knee, v.mix(S, at, 0.5)), v.mul(turn([0, 0, 1]), 0.03)), yaw = H + wrap(Math.atan2(d[0], d[2]) - H) * smooth(0.15, 0.6, flat) * 0.9, now = [Math.sin(f.yaw), 0, Math.cos(f.yaw)];
      feet[s] = { at: v.mix(f.at, at, l.w), yaw: f.yaw + wrap(yaw - f.yaw) * l.w, pitch: lerp(f.pitch, Math.asin(clamp(d[1], -1, 1)) * 0.92, l.w), pole: v.mix(now, v.unit(pole), l.w), toe: 0.8 };
    }
    return feet;
  }

  /** Keep the hips low enough that both legs reach their feet: softly, so a knee straightens rather than snaps. */
  weigh(much) {
    const T = this.want, m = this.m, most = (m.thigh + m.shin) * 0.990, H = v.ry(this.heading), soft = 0.011, feet = this.feet.footing(T); let sum = 1;
    for (const s of ["L", "R"]) {
      const free = T[AT["f" + s]]; if (free > 0.98) continue;
      const { at } = feet[s], hip = v.add(this.root, v.mv(H, [m.joints["thigh" + s][0] + T[AT.px], 0, T[AT.pz] - 0.02 * this.old])), dx = Math.hypot(hip[0] - at[0], hip[2] - at[2]), y = m.hip + T[AT.py] - 0.018 * this.old * m.k + this.root[1] - (s === "L" ? 1 : -1) * T[AT.proll] * m.joints.thighL[0];
      sum += (1 - free) * Math.exp(Math.min(40, (y - (at[1] + Math.sqrt(Math.max(0.04, most * most - dx * dx)))) / soft));
    }
    const most2 = 0.12 * m.k; T[AT.py] -= much * most2 * Math.tanh((soft * Math.log(sum)) / most2); // past that the foot has to come instead
  }

  /** When what's wanted changes at a stroke, carry on from how things were and going the way they were; the difference dies away. */
  ease(dt, which, w = 7) {
    const P = this.rig.pose, T = this.want, { off, rate, last, vel } = this, e = Math.exp(-w * dt);
    for (const i of which) {
      if (this.fresh) off[i] = rate[i] = 0; else {
        if (this.changed) { off[i] = last[i] - T[i]; rate[i] = clamp(vel[i], -5, 5); }
        const x = off[i], b = rate[i] + w * x; off[i] = (x + b * dt) * e; rate[i] = (rate[i] - b * w * dt) * e;
      }
      const now = T[i] + off[i]; vel[i] = dt > 0 ? (now - last[i]) / dt : 0; last[i] = P[i] = now;
    }
  }
  /** A hand on its way somewhere goes round the body, not through it. */
  clear() {
    const P = this.rig.pose, R = this.rig; if (this.c.def.through) return;
    for (const s of ["L", "R"]) { const a = AT["h" + s + "x"], p = R.fromChest([P[a], P[a + 1], P[a + 2]]), n = v.mv(v.tr(R.R[B.chest]), outOf(this, p, 0.045, 0)); for (let i = 0; i < 3; i++) P[a + i] += n[i]; }
  }

  /** Arms go round somebody, not through them: an elbow or forearm that's in the other swings out, and takes the hand with it a little. */
  round(o) {
    const P = this.rig.pose, R = this.rig; for (let i = 0; i < 3; i++) {
      const back = v.tr(R.R[B.chest]); let any = false;
      for (const s of ["L", "R"]) { // each part of the forearm says how far it has to go, the deepest most
        const e = R.at("fore" + s), h = R.at("hand" + s), a = AT["h" + s + "x"], b = AT["e" + s + "x"], pushes = [0.05, 0.35, 0.7].map((u) => { const q = outOf(o, v.mix(e, h, u), 0.045); return { u, q, deep: v.len(q) }; }), sum = pushes.reduce((x, p) => x + p.deep, 0); if (sum < 1e-6) continue; any = true;
        for (const { u, q, deep } of pushes) { const n = v.mv(back, q), w = deep / sum; for (let k = 0; k < 3; k++) { P[a + k] += n[k] * w * u * 0.7; P[b + k] += n[k] * w * 9; } }
      }
      if (!any) return; R.arms(P);
    }
  }
  /** The body as it would be in some pose, without moving anybody: for working out how two fit. */
  sketch(pose, at = [0, 0, 0], heading = 0) { const r = (this.draft ??= new this.rig.constructor(this.m)); r.old = this.old; r.pose.fill(0); for (const n in pose) r.pose[AT[n]] = pose[n]; r.torso(r.pose, { at, heading }); return { m: this.m, rig: r }; }

  // ---- shown

  show(t, still) {
    const c = this.c, loose = c.def.loose?.(c) ?? 0; this.sway ??= { x: [0, 0], v: [0, 0], was: [0, 0] };
    if (this.shown === t && !still) return; const l = v.mv(v.ry(-this.heading), this.speed), a = this.sway, dt = Math.min(0.05, t - (this.shown ?? t)); this.shown = t;
    if (dt > 0) { const acc = [clamp((l[2] - a.was[0]) / dt, -6, 6), clamp((l[0] - a.was[1]) / dt + this.turning * 0.8, -6, 6)]; for (const i of [0, 1]) { a.v[i] += (-46 * a.x[i] - 7 * a.v[i] - acc[i] * 1.6) * dt; a.x[i] = clamp(a.x[i] + a.v[i] * dt, -0.35, 0.35); } } a.was = [l[2], l[0]];
    this.me.show(dt, { still: still || dt <= 0, origin: this.root, ground: this.root[1], moving: this.speed, loose, water: c.def.surface ? this.root[1] + c.def.surface(c) : null, sway: a.x, t, lee: c.def.lee?.(c) ?? 0, ...this.silk(c, dt) });
    this.props.show(c.coming ? [] : c.def.props?.(c) ?? [], c); this.eyesAt = this.point(); this.me.oar = c.coming ? null : c.def.oar?.(c) ?? null;
  }
  /** What an act asks of silk: silk(c) gives {out, supple}, how far the long inner sleeves are out and how freely the skirt swings;
   *  both come and go by themselves. And who's close enough for sleeves to lie on. */
  silk(c, dt) {
    const w = (!c.coming && c.def.silk?.(c)) || {}, s = (this.silken ??= { silk: w.out ?? 0, supple: w.supple ?? 0 }), go = (a, b, up, down) => a + clamp(b - a, -dt / down, dt / up); s.silk = go(s.silk, w.out ?? 0, 0.7, 1.1); s.supple = go(s.supple, w.supple ?? 0, 1, 1.5);
    return { ...s, others: [...new Set([...this.act.others, this.stays?.o])].filter((o) => o?.given && v.dist(o.root, this.root) < 1.3).map((o) => o.me) };
  }
  point() { const j = this.m.joints.head, h = this.m.head; return this.rig.point("head", [j[0], j[1] + 30 * h, j[2] + 85 * h]); }
  /** Where to look to look them in the eyes. */
  face() { return this.eyesAt ?? v.add(this.root, [0, this.m.H * 0.92, 0]); }
}
void TAU;
