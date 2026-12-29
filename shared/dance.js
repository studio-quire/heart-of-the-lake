// The dance on the red floor, on the black one before the sleeper, or wherever somebody has begun one, which anybody can step into at any time: when each beat falls, and where everybody in it is. Nothing
// here is kept or sent. It follows from the lake's clock and from who's in it since when, so the page and the lake agree, two
// pages show the same ring, and somebody stepping in or out makes the others move over, slowly, wherever they are in the dance.
// What a body does with all this: web/people/moves/score.js and dances.js.
import { operaAt } from "./opera.js";
import { FACE as SLEEPER } from "./shore.js";
import { sharing, madeFloor, madeGone, madeFace, listed, wayTo, LONG } from "./made.js";

const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };

// ---- the beat ----
export const COUNT = 0.65, LOOP = 64;                                             // seconds to a count, and counts to the tune

/** A path through rows of [count, ...numbers], going on into the next time round, which is its mirror. other: what mirrors into it (its own rows if none given), flip: that row mirrored. loop: counts to a time round. */
export function path(rows, flip, other = rows, loop = LOOP) {
  const turned = (by) => other.map(([c, ...x]) => [c + by, ...flip(x)]), all = [...turned(-loop).filter((r) => r[0] < rows[0][0]), ...rows, ...turned(loop).filter((r) => r[0] > rows.at(-1)[0])], n = all.length, m = rows[0].length - 1;
  const slope = all.map((r, i) => Array.from({ length: m }, (_, k) => { if (!i || i === n - 1) return 0; const a = (r[k + 1] - all[i - 1][k + 1]) / (r[0] - all[i - 1][0]), b = (all[i + 1][k + 1] - r[k + 1]) / (all[i + 1][0] - r[0]); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); }));
  return (c) => { let i = 0, j = n - 1; while (j - i > 1) { const h = (i + j) >> 1; if (all[h][0] <= c) i = h; else j = h; } const p = all[i], q = all[i + 1], h = q[0] - p[0], u = clamp((c - p[0]) / h), w = 1 - u, out = new Array(m); for (let k = 0; k < m; k++) out[k] = p[k + 1] * w * w * (1 + 2 * u) + slope[i][k] * h * u * w * w + q[k + 1] * u * u * (3 - 2 * u) - slope[i + 1][k] * h * u * u * w; return out; };
}
const same = (x) => x, move = (t, from, takes) => { let u = clamp((t - from) / takes); u = u * (1.14 - 0.14 * u); return u * u * u * (10 + u * (6 * u - 15)); };
const FACE = path([[0, -62], [13.8, -62], [16.6, 0], [47, 0], [49.4, 62], [54.6, 62], [56.8, 0], [62.4, 0]], ([a]) => [-a]);
/** How near the middle: 1 is their place on the ring, 0 as far in as they go. */
const NEAR = path([[0, 1], [18.6, 1], [22.6, 0], [24, 0], [27.4, 1], [56.2, 1], [59.4, 0], [61.2, 0], [63.6, 1]], same);
const run = (x, up) => (x <= 0 ? 0 : x < up ? (x * x) / (2 * up) : x - up / 2), glide = (c, a, up, b, down) => run(c - a, up) - run(c - b, down); // how far, going at one a count from a to b
const GOES = (c) => glide(c, -0.4, 1.4, 14.6, 1.8) - glide(c, 48.2, 1.4, 54.8, 1.8) - glide(c, 63.6, 1.4, 90, 1), ALL = glide(60, -0.4, 1.4, 14.6, 1.8) - glide(60, 48.2, 1.4, 54.8, 1.8), HEAD = GOES(0);
const step = (a, b, x) => ease((x - a) / (b - a));
/** They go with the steps, a push from each foot and not one long glide. */
const surge = (c) => 0.075 * Math.sin(TAU * (c - 0.05)) * ((c < 14.6 ? step(0, 1.5, c) * step(16, 14.6, c) : -step(48.2, 49.6, c) * step(56, 54.8, c)) || 0);
/** Where a dance is at a moment of the lake's clock, in seconds. */
export function counted(t) { const all = t / COUNT, loop = Math.floor(all / LOOP); return { all, loop, c: all - loop * LOOP, g: loop % 2 ? -1 : 1 }; }
/** Round the ring: how many steps from where they began, how near the middle, which way they face (radians from facing in). */
export function floor(q) {
  const { c, g, loop } = q, first = loop % 2 ? ALL : 0;
  return { gone: first + g * (GOES(c) + surge(c) - HEAD), near: NEAR(c)[0], face: g * ((FACE(c)[0] * Math.PI) / 180 + TAU * move(c, 27.7, 3.2)) + (g < 0 ? TAU : 0) };
}

const lakes = all => floor(counted(all * COUNT)).gone, perOf = made => listed(made).length * LONG;
/** How many steps round a ring has gone at a count, with whatever made-up dance is on its dancers: where that leaves off, the lake's own goes on from there. */
export function goneAt(made, all) {
  if (!made) return lakes(all); const x = all - made.from, off = made.off ?? 0, per = perOf(made); if (x <= 0) return made.was ? goneAt(made.was, all) : lakes(all) + off;
  return !per ? lakes(all) + off : made.once && x > per ? lakesFrom(made, all) : lakes(made.from) + off + madeGone(made, x);
}
/** The lake's own as it goes on from the end of one that's done once; and as it is while one's about to begin, or has just. */
const lakesFrom = (made, all) => { const end = made.from + perOf(made); return lakes(all) - lakes(end) + lakes(made.from) + (made.off ?? 0) + madeGone(made, perOf(made)); };
const lakesNear = (made, all) => { const x = all - made.from; return x <= -1 && made.was ? lakesNear(made.was, all) : made.once && x > perOf(made) / 2 ? lakesFrom(made, all) : lakes(all) + (made.off ?? 0); };
/** Where a ring goes at a moment, in seconds: `floor`, but it may be doing a dance somebody has made up (made.js). {gone, near, face}; close, mill, whirl; and to: [[which way, how much they face it], …]; made: how much of it is a made-up one. */
export function goesBy(t, made) {
  const f = floor(counted(t)), o = { ...f, close: 0, mill: 0, wide: 0, whirl: 0, to: [], made: 0 }; if (!made) return o; const all = t / COUNT, { own, of } = sharing(made, all);
  // Whole turns apart is the same way to face. Which of them it is, for each, is settled at the moment one goes over into the other, and so stays as it is for as long as that takes.
  let milled = 0, at = made; while (at.was && all <= at.from - 1) at = at.was; const over = at.once && all - at.from > perOf(at) / 2 ? at.from + perOf(at) : at.from; let from = own > 0 ? floor(counted(over * COUNT)).face : null;
  Object.assign(o, { gone: own * lakesNear(made, all), near: own * f.near, face: own * f.face, made: 1 - own });
  for (const [m, w] of of) {
    const x = madeFloor(m), then = own > 0 || of.length > 1 ? madeFace(m.made, over - m.made.from) : 0, by = from === null ? 0 : TAU * Math.round((from - then) / TAU), face = x.face + by, last = m.made.once ? m.made.from + m.per : Infinity; from ??= then;
    o.gone += w * (all < m.made.from ? lakes(m.made.from) + (m.made.off ?? 0) : goneAt(m.made, Math.min(all, last))); o.near += w * x.near; o.face += w * face; o.close += w * x.close; o.mill += w * x.mill; if (w * x.mill > milled) { milled = w * x.mill; o.began = Math.round(all - m.u); /* the count the step by twos began at: who's with whom in it goes by who was there then (setsAt) */ } o.wide += w * x.wide; o.whirl += w * x.mill * x.whirl; if (x.to > 0) o.to.push([x.way, w * x.to, TAU * Math.round(face / TAU), Math.round(all - m.u)]);
  }
  const [m] = of.filter(([, w]) => w > 0.6)[0] ?? []; if (m) o.step = { key: m.key, i: m.i, u: m.u, g: m.g }; if (o.mill > 0) o.whirl /= o.mill; return o;
}
/** What a ring is to do next, whatever it's doing: act.made for everybody in it. had: what they have; next: {do, id?, once?, by?}; from: the count it begins at; all: now. */
export function madeNext(had, next, from, all) {
  if (!had && !listed(next).length) return undefined; const { was, ...now } = had ?? {}, before = !had ? undefined : all < had.from - 1 ? was ?? { do: "", from: had.from - 1e3, off: had.off } /* it hadn't begun */ : all < had.from + 1 && was ? { ...now, was: { ...was, was: undefined } } : now;
  return { ...next, from, off: Math.round((goneAt(before, from) - lakes(from)) * 1000) / 1000, ...(before && !(before.once && all > before.from + perOf(before) + 1) && (perOf(before) || before.was) && { was: before }) };
}
/** What the dancers on one floor are doing of somebody's making: the last that was asked for. */
export const madeOf = dancers => dancers.reduce((a, d) => (d.act.made && !(a?.from >= d.act.made.from) ? d.act.made : a), undefined);

// ---- the ring ----
// The hall's floor is the opera's a third of the time: then the ring goes out through the open front to the terrace, dancing, and
// comes in again after. Out there it has less room and stands closer.
const HALL = 3.9, WIDEST = 5.6, OUT = { x: 12.2, z: 0, r: 3.1 }, GOING = LOOP * COUNT * 1000;
export const ROOM = [12, 5, 18, 8];                                                // the ring, then those in the middle of it, then more of each: 26
// Gone over only while the dance has them stepping, or they'd slide while they stand and turn: once through the tune is always the same distance.
const steps = c => glide(c, 0, 1.6, 14, 2) + glide(c, 48.4, 1.6, 57, 2), EACH = steps(LOOP), stepped = t => { const { loop, c } = counted(t / 1000); return loop * EACH + steps(c); }, since = (t, now) => clamp((stepped(now) - stepped(t)) / EACH);
/** How far out the dance has gone: 0 in the hall, 1 on the terrace. Out by a few seconds before a scene, for whoever comes on early. */
export function outside(now) { const o = operaAt(now), was = operaAt(now - GOING); return o.playing ? 1 : Math.max(o.next && o.next.at - 4000 - GOING < now ? since(o.next.at - 4000 - GOING, now) : 0, was.playing && was.ends <= now ? 1 - since(was.ends, now) : 0); }

/** The other floor there is to dance on, by its place: a round of black stone under the open sky, with nothing else ever wanting it. act.at says which floor somebody's on. */
export const FLOORS = { sleeper: { x: SLEEPER.ring.x, z: SLEEPER.ring.z, y: SLEEPER.y + 0.014 } }, floorOf = act => (danceFloor(act?.at) ? act.at : "stage");

// ---- a dance begun where somebody stands (src/dancing.js) ----
// Its floor is written out in act.at, so there's nothing else to keep or send: "x,z,r", with a height after them where there are floors one over another. r is how wide a ring can be there.
// With r 0 there's no room for one (a bridge, a doorway): everybody dances on the spot, where act.own has them, turned to one another.
const HERE = /^-?\d+(\.\d+)?,-?\d+(\.\d+)?,\d+(\.\d+)?(,-?\d+(\.\d+)?)?$/, heres = new Map();
/** The floor by that name, or written out so: {x, z, r?, y?, here?}; null for the red one, and for anything else. */
export function danceFloor(at) {
  if (typeof at !== "string" || Object.hasOwn(FLOORS, at)) return FLOORS[at] ?? null;
  if (!heres.has(at)) { if (heres.size > 400) heres.clear(); const [x, z, r, y] = at.split(",").map(Number); heres.set(at, HERE.test(at) ? { x, z, r, ...(y !== undefined && { y }), here: true } : null); }
  return heres.get(at);
}
/** How far somebody would go to step into one, in metres: across the hall or the sleeper's court, which are for it, or a few steps to one that's been begun elsewhere. */
export const stepsTo = at => (danceFloor(at)?.here ? 16 : 26);
/** How many it's for. Closer than on the red floor, where there's less of it. */
export const roomOn = on => (!on?.here ? 26 : !on.r ? 8 : Math.min(16, Math.floor(TAU * on.r / 1.25)));
// How such an act is sent and kept. A page from before there were any knows two floors, and takes an act with a ring on neither for one on the red floor, across the lake from whoever it is: so what says it's a ring is put away under
// `here`, and what's left is somebody dancing where they stand with those in act.with, which it draws as a ring of them.
const OURS = ["ring", "turn", "at", "own", "made"];
export function packed(act) { if (act?.ring === undefined || !danceFloor(act.at)?.here) return act; const { here: _, ...rest } = act, here = {}; for (const k of OURS) if (k in act) { here[k] = act[k]; delete rest[k]; } return { ...rest, here }; }
export function unpacked(act) { if (!act?.here || typeof act.here !== "object") return act; const { here, ...rest } = act; return { ...rest, ...here }; }
/** The same for whoever has come with one: a guest, or what has changed of them. */
export const withDance = g => { if (g?.act?.here) g.act = unpacked(g.act); return g; };

/** Which ring there's a place in for one more, from the acts of those dancing: 0 the outer, 1 the middle, or null when it's full. */
export function placeIn(acts, on) { if (on?.here) return acts.length < roomOn(on) ? 0 : null; const n = [0, 1].map(r => acts.filter(a => a.ring === r).length); return n[0] < ROOM[0] ? 0 : n[1] < ROOM[1] ? 1 : n[0] < ROOM[2] ? 0 : n[1] < ROOM[3] ? 1 : null; }

const byNumber = (W, a, b, c) => (W <= 1 ? a : W <= 2 ? lerp(a, b, W - 1) : W <= 3 ? lerp(b, c, W - 2) : c); // alone, two, three and up
const perStep = R => Math.min(0.42, 0.36 / R);
/** Dancing alone: how far round from their own `turn` they are, once they've stopped to face the middle and until they set off again (counts 17 to 48). For whoever comes to face them (crane.js). */
export const aloneAt = loop => floor({ c: 30, g: loop % 2 ? -1 : 1, loop }).gone * perStep(1);
/** How much of a place somebody has: opening just before they arrive, closing after they've gone. */
const share = (a, now) => ease((now - a.since + 1000) / 2600) * (a.until ? 1 - ease((now - a.until) / 2200) : 1);

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), round_ = a => wrap(a - 0.35) + 0.35;          // from their place in the ring round to one way for all: by which side is settled by where they stand, and whoever has it straight behind them doesn't waver
/** Too narrow for so many to go round two and two and not through one another: then it's all of them round the one middle. */
const small = (on, n) => on?.here && on.r < (n % 2 ? 1.25 + n * 0.08 : 1.4);
/** Who's with whom in a step by twos: two and two round the ring, and three together if there's one over, as they stood when it began (count). Whoever leaves in the middle of it leaves a gap, and whoever comes waits for the next, so nobody else is ever put with another at a stroke. Two with a ribbon between them are together,
 *  if it can be. kept: {now, sets}, a page's own, or the lake's, for one floor: whom it has seen there, though they've gone since. [[{id, turn}, …], …], in order round the ring. */
function setsAt(dancers, ring, count, kept) {
  const key = `${ring} ${count}`, had = kept?.sets.get(key); if (had) return had; const t = count * COUNT * 1000;
  const all = dancers.filter(({ id, act }) => act.ring === ring && id !== "crane" && act.since <= t && !(act.until && act.until <= t)).map(({ id, act }) => ({ id, turn: turned(act.turn), tied: (act.tied ?? []).filter(o => !(act.knots?.[o] > t)) })).sort((a, b) => a.turn - b.turn || (a.id < b.id ? -1 : 1)), n = all.length;
  const from = k => { const sets = []; for (let i = 0; i < n;) { const m = n - i === 3 ? 3 : Math.min(2, n - i); sets.push(Array.from({ length: m }, (_, j) => all[(k + i + j) % n])); i += m; } return sets; }, ties = sets => sets.reduce((s, them) => s + them.filter(a => them.some(b => a.tied.includes(b.id))).length, 0);
  let sets = from(0); if (n > 3 && all.some(d => d.tied.length)) for (let k = 1; k < (n % 2 ? n : 2); k++) { const other = from(k); if (ties(other) > ties(sets)) sets = other; }
  if (n > 3 && small(danceFloor(dancers[0].act.at), n)) sets = [all];
  if (kept && t + (kept.late ?? 0) <= kept.now) { kept.sets.set(key, sets); if (kept.sets.size > 6) kept.sets.delete(kept.sets.keys().next().value); } return sets;
}
/** By which side somebody turns from their place in the ring to the one way for all: by where they stand, and once they've begun to, as it was, though the ring closes up or opens meanwhile and takes them past the line between the two. */
function sideOf(id, count, by, now, kept) { const v = round_(by); if (!kept) return v; const S = (kept.sides ??= new Map()), key = `${id} ${count}`, had = S.get(key), it = had === undefined ? v : v + TAU * Math.round((had - v) / TAU); if (now <= kept.now) { S.delete(key); S.set(key, it); if (S.size > 90) S.delete(S.keys().next().value); } return it; }
/** Where to step in at a moment (then) while a step by twos is going on: beside those who are at it, and not between two of them. turn: where they'd have stepped in; by: whom they've come to be beside, if anybody; off: whom they aren't to be. */
export function besidePairs(dancers, ring, turn, then, { by, off = [], kept } = {}) {
  const go = goesBy(then / 1000, madeOf(dancers)); if (!(go.mill > 0)) return turn; const sets = setsAt(dancers, ring, go.began, kept); if (!sets.length) return turn;
  const on = (a, b) => (((b - a) % TAU) + TAU) % TAU, far = (a, b) => Math.min(on(a, b), on(b, a));
  const gaps = sets.map((them, i) => { const a = them.at(-1), b = sets[(i + 1) % sets.length][0], wide = on(a.turn, b.turn) || TAU, inside = on(a.turn, turn) > 0.02 && on(a.turn, turn) < wide - 0.02; return { at: inside ? turn : a.turn + wide / 2, sides: [a.id, b.id] }; });
  const worth = g => (by && !g.sides.includes(by) ? 20 : 0) + 10 * g.sides.filter(id => off.includes(id)).length + far(g.at, turn), best = gaps.sort((a, b) => worth(a) - worth(b))[0]; let at = best.at; while (dancers.some(d => d.act.ring === ring && far(turned(d.act.turn), at) < 0.002)) at += 0.02; return Math.round(turned(at) * 1000) / 1000;
}

/** Everybody's place. dancers: [{id, act}], each act {since, until, ring, turn}, times in ms. middle: 0 to 1, whether something else has the
 *  middle of the floor. An act's `least`: the ring's never smaller than that while they're in it (the tame crane's, for its wings). shift: how far each ring is still turned from where it ought to be, for a page that doesn't let it be turned at a stroke; or, as `held`, how far each is turned as it's shown, for another moment than now. A Map of id to {x, z, facing, ring, part (how far round, 0 to 1), of (how many in their ring), ...}. kept: see setsAt. */
export function ringAt(dancers, now, middle = 0, shift = [0, 0], on = danceFloor(dancers[0]?.act.at), kept) {
  if (on?.here && !on.r) return onTheSpot(dancers, now, on);
  const go = goesBy(now / 1000, madeOf(dancers)), out = on ? 0 : outside(now), rings = [0, 1].map(r => {
    const all = dancers.filter(d => d.act.ring === r).map(d => ({ id: d.id, turn: (((d.act.turn ?? 0) % TAU) + TAU) % TAU, w: share(d.act, now), came: d.act.since, least: d.act.least ?? 0 })).filter(d => d.w > 0), W = all.reduce((s, d) => s + d.w, 0);
    const sets = W && go.mill > 0 ? setsAt(dancers, r, go.began, kept).map(them => them.map(m => { let d = all.find(d => d.id === m.id && d.came <= go.began * COUNT * 1000); if (!d) all.push(d = { ...m, w: 0, least: 0, gone: true }); return d; })) : []; all.sort((a, b) => a.turn - b.turn || (a.id < b.id ? -1 : 1)); let sum = 0, x = 0, y = 0;
    for (const d of all) { d.part = (sum + d.w / 2) / W; sum += d.w; x += d.w * Math.cos(d.turn - d.part * TAU); y += d.w * Math.sin(d.turn - d.part * TAU); }
    return { all, W, sets, base: Math.atan2(y, x), of: Math.max(1, all.filter(d => d.w > 0.5).length), R: Math.max(byNumber(W, 0.55, 1.0, 1.5), 1.5 + (W - 3) * 0.25, W * 1.95 / TAU) };
  }), [A, B] = rings, both = Math.min(1, B.W, A.W);
  B.R = Math.min(B.R, lerp(2.9, 1.2, out)); A.R = Math.min(Math.max(A.R, (B.R + 1.9) * both, 3.1 * middle * Math.min(1, A.W), ...A.all.map(d => d.least * d.w)), on?.here ? on.r : lerp(WIDEST, OUT.r, out));
  const at = on ? { x: on.x, z: on.z } : { x: lerp(Math.max(0, A.R - HALL), OUT.x, out), z: OUT.z * out }, places = new Map(); places.bases = [A, B].map(r => (r.all.length ? r.base : null));
  rings.forEach(({ all, W, sets, base, R, of }, r) => {
    const g = r ? -1 : 1, close = r || !both ? 0 : (lerp(B.R, Math.max(byNumber(B.W, 0.3, 0.7, 1.02), B.R - 0.8), 1 - go.near) + 1.35) * both, inner = Math.min(R, Math.max(byNumber(W, 0.30, 0.70, 1.02), R - 0.8, close, 2.4 * middle)), far = lerp(inner, R, go.near);   // the middle ones go round the other way
    const hand = !go.close ? 0 : Math.max(close, 2.4 * middle, W < 3 ? byNumber(W, 0.3, 0.52, 0.693) : 0.6 / Math.sin(Math.PI / W)), edge = on?.here ? on.r : Infinity;          // near enough for neighbours to have each other by the hand
    for (const d of all) {
      if (d.gone) continue; const them = sets.find(s => s.includes(d)), turn = p => (shift.held?.[r] ?? base + shift[r]) + p * TAU + g * go.gone * perStep(R), a = turn(d.part), r_ = lerp(lerp(far, Math.min(hand, edge), go.close), R, them || d.id === "crane" ? 0 : go.mill) /* whoever has come in the middle of a step by twos is outside it till the next */, p = { x: at.x + Math.sin(a) * r_, z: at.z + Math.cos(a) * r_, facing: a + Math.PI + g * go.face, ring: r, part: d.part, of, w: d.w, came: d.came, R, at, middle: d.id === "crane" ? Math.max(middle, go.made) : middle, ...(d.id === "crane" && go.step && { step: go.step }) };          // the crane does its own dance in its own place, while the rest do one that it doesn't know
      if (them) { // round a middle of their own; all there were would go round the middle of the floor, so where a ceremony has it, or the inner ring, they keep to theirs
        const n = them.length, i = them.indexOf(d), one = sets.length === 1, m = turn(them.reduce((s, x) => s + x.part + (x.part < them[0].part ? 1 : 0), 0) / n), far_ = n < 2 ? 0.3 : Math.min(on?.here ? on.r : Infinity, (n < 3 ? 0.44 : Math.max(0.70, 0.4 / Math.sin(Math.PI / n))) + 0.14 * go.wide), off_ = one ? 0 : Math.max(close, R - (n > 2 ? 0.85 : 0.55), Math.min((2.4 + far_) * middle, edge - far_)), hub = { x: at.x + Math.sin(m) * off_, z: at.z + Math.cos(m) * off_ }, b = m + (i - (n - 1) / 2) * TAU / n + g * go.whirl * TAU, w = go.mill * (one ? (1 - middle) * (r ? 1 : 1 - both) : 1);
        p.x = lerp(p.x, hub.x + Math.sin(b) * far_, w); p.z = lerp(p.z, hub.z + Math.cos(b) * far_, w); p.facing += wrap(b + Math.PI + g * go.face - p.facing) * w; p.set = { them: them.map(x => x.id), hub };
      }
      for (const [way, w, turns, count] of go.to) p.facing = lerp(p.facing, a + Math.PI + g * turns + sideOf(d.id, count, wayTo(way, at) - a - Math.PI, now, kept), w); if (!(places.get(d.id)?.came > d.came)) places.set(d.id, p); /* somebody who has stopped and come in again is there twice till their old place has closed */
    }
  });
  return places;
}
/** The same with no room for a ring: each where they stand, facing the middle of them all, or whichever way they stood if there's nobody else. */
function onTheSpot(dancers, now, on) {
  const go = goesBy(now / 1000, madeOf(dancers)), all = dancers.map(d => ({ id: d.id, act: d.act, own: d.act.own ?? [on.x, on.z], turn: turned(d.act.turn), w: share(d.act, now) })).filter(d => d.w > 0).sort((a, b) => a.turn - b.turn || (a.id < b.id ? -1 : 1)), W = all.reduce((s, d) => s + d.w, 0), at = { x: 0, z: 0 }, places = new Map(); places.bases = [null, null];
  for (const d of all) { at.x += d.own[0] * d.w / W; at.z += d.own[1] * d.w / W; } const R = Math.max(0.6, ...all.map(d => Math.hypot(d.own[0] - at.x, d.own[1] - at.z))), of = Math.max(1, all.filter(d => d.w > 0.5).length); let sum = 0;
  for (const d of all) { const x = at.x - d.own[0], z = at.z - d.own[1], near = ease(Math.hypot(x, z) / 0.35), own = d.act.own?.[2] ?? 0, to = own + near * Math.atan2(Math.sin(Math.atan2(x, z) - own), Math.cos(Math.atan2(x, z) - own)); places.set(d.id, { x: d.own[0], z: d.own[1], facing: go.to.reduce((f, [way, w, turns]) => lerp(f, to + turns + round_(wayTo(way, at) - to), w), to + go.face), ring: 0, part: (sum + d.w / 2) / W, of, w: d.w, R, at, middle: 0 }); sum += d.w; }
  return places;
}
const turned = t => (((t ?? 0) % TAU) + TAU) % TAU, inOrder = (dancers, ring) => dancers.filter(d => d.act.ring === ring).map(d => ({ id: d.id, turn: turned(d.act.turn), tied: [...(d.act.tied ?? []), d.act.sleeve?.to, d.act.toward].filter(Boolean) })).sort((a, b) => a.turn - b.turn || (a.id < b.id ? -1 : 1));
/** Who's at somebody's sides: the ids of the one before them in their ring and the one after, or the only other. */
export function besideIn(dancers, id) { const me = dancers.find(d => d.id === id); if (!me) return []; const all = inOrder(dancers, me.act.ring), i = all.findIndex(d => d.id === id), n = all.length; return n < 2 ? [] : [...new Set([all[(i + n - 1) % n].id, all[(i + 1) % n].id])]; }
/** The turn to give somebody who's to step in beside `id`, in the ring that one's in: the nearer of the two places at their sides to `turn`, but not between them and somebody they're tied to, nor beside any of `off`, if the other will do. */
export function nextTo(dancers, id, turn, off = []) {
  const all = inOrder(dancers, dancers.find(d => d.id === id).act.ring), n = all.length, t = turned(turn); if (n < 2) return turn; const i = all.findIndex(d => d.id === id), me = all[i];
  const gaps = [[all[(i + n - 1) % n], me], [me, all[(i + 1) % n]]].map(([a, b]) => { const o = a === me ? b : a, wide = turned(b.turn - a.turn) || TAU; return { bad: (me.tied.includes(o.id) || o.tied.includes(id)) * 2 + off.includes(o.id), in: turned(t - a.turn) < wide, mid: turned(a.turn + wide / 2) }; });
  const far = g => (g.in ? 0 : Math.abs(Math.atan2(Math.sin(g.mid - t), Math.cos(g.mid - t)))), best = gaps.sort((a, b) => a.bad - b.bad || far(a) - far(b))[0]; return best.in ? turn : Math.round(best.mid * 1000) / 1000;
}
/** A turn that doesn't part two who are tied together or have a sleeve out from one to the other, nor put somebody beside any of `off`, if there's anywhere else to step in: the nearest place that's free. */
export function apart(dancers, ring, turn, off = []) {
  const all = inOrder(dancers, ring), n = all.length; if (n < 3) return turn; const t = turned(turn);
  const gaps = all.map((a, i) => { const b = all[(i + 1) % n], wide = turned(b.turn - a.turn), at = turned(t - a.turn); return { bad: (a.tied.includes(b.id) || b.tied.includes(a.id)) * 2 + (off.includes(a.id) || off.includes(b.id)), in: at < wide, mid: turned(a.turn + wide / 2) }; }), here = gaps.find(g => g.in);
  if (!here?.bad) return turn; const far = g => Math.abs(Math.atan2(Math.sin(g.mid - t), Math.cos(g.mid - t))), free = gaps.filter(g => g.bad < here.bad).sort((a, b) => a.bad - b.bad || far(a) - far(b))[0]; return free ? Math.round(free.mid * 1000) / 1000 : turn;
}
/** The turn to give somebody who'll reach the ring at `then` from [x, z], so that they step in where they come to it. */
export function turnFor(dancers, ring, [x, z], then, at) { const p = ringAt([...dancers, { id: "", act: { ring, turn: 0, since: then - 9e3, until: null, at } }], then), me = p.get(""), a = Math.atan2(x - me.at.x, z - me.at.z), t = a - (ring ? -1 : 1) * goesBy(then / 1000, madeOf(dancers)).gone * perStep(me.R); return Math.round((((t % TAU) + TAU) % TAU) * 1000) / 1000; }
