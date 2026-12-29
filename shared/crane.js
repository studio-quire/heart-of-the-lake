// The tame crane: where it is, and what it's doing, at any moment. Nothing of it is sent but how the floor stands (`told`, below), and that only when it
// changes: the rest follows from the lake's clock, so it's the same crane for everybody, and agents are told of the one that's drawn.
// What its body does with this: web/place/crane/moves.js. (Claude Opus 5.6.)
// 
// It goes about the terrace. When somebody dances alone on the red floor it comes and dances with them, to the same tune; when a second comes it
// stays, and has a place in the ring with them (a guest's idea). To two or more already dancing it comes after a while, or when
// it's asked. And now and then by day it dances by itself, if the floor's been empty, so that there's something to join.
//   told: {how: "alone" | "empty" | "taken", id?, turn?, since, was?}    how the floor stands: one dancer (with their act's turn, so that it knows where to face them), none, or more than one (or a ceremony). was: how it stood before, while that still matters.
// An older page takes "taken" to mean that it goes back to its walk. So these are beside it, and change nothing that was there:
//   ring: {turn, opens, from, there, on?, out?, to?}    its own place in the ring, all in ms: when the ring opens for it; when it leaves off what it was at; when it's there; and once it's to go, when it does. on: it was dancing already. to: whom it goes on dancing with, alone
//   away: {at, ...}    it's off dancing somewhere else, by air: below, over the lake
//   at: {x, z, way, cx, R}    where it goes back to its walk from, and what it goes round to get there      off: it's been let go, till the floor's empty or somebody asks it
import { counted, outside, aloneAt, ringAt, apart, danceFloor, roomOn, COUNT, LOOP } from "./dance.js";
import { wayAt, holds, round_ } from "./riding.js"; import { sky } from "./clock.js"; import { within } from "./shore.js";

const { sin, cos, hypot, atan2, floor, min, max, PI } = Math, TAU = 2 * PI, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); }, wrap = a => atan2(sin(a), cos(a));

// ---- its walk: round the edges of the stage and never across it, standing a good while at each stop ----
const ROUND = [[6.6, 3.4], [3.4, 5.6], [-1.2, 5.8], [2.8, 6.2], [7.6, 5.4], [11.0, 2.2], [10.9, -1.6], [7.2, -2.6], [3.6, -5.6], [-0.8, -5.8], [2.8, -6.2], [7.8, -6.0]], PACE = 0.46, STAY = 17;
const legs = ROUND.map((a, i) => { const b = ROUND[(i + 1) % ROUND.length], d = hypot(b[0] - a[0], b[1] - a[1]); return { a, b, d, takes: d / PACE, way: atan2(b[0] - a[0], b[1] - a[1]) }; }), LAP = legs.reduce((s, l) => s + STAY + l.takes, 0);
/** t in seconds. walk: {from, to} of the walking nearest to now, for its feet. */
function strolling(t) {
  let u = t % LAP, i = 0; const lap = t - u; let at = lap; while (u > STAY + legs[i].takes) { u -= STAY + legs[i].takes; at += STAY + legs[i].takes; i++; }
  const l = legs[i], before = legs[(i + legs.length - 1) % legs.length], go = u - STAY, k = smooth((go + 2.0) / 2.2), s = go <= 0 ? 0 : l.takes * eased(go / l.takes, l.takes) * PACE, way = before.way + wrap(l.way - before.way) * k;
  return { x: l.a[0] + sin(l.way) * s, z: l.a[1] + cos(l.way) * s, way, how: "about", stood: u < STAY ? u : 0, walk: go > -2.2 ? { from: at + STAY - 2.0, to: at + STAY + l.takes } : { from: at - before.takes, to: at } };
}
/** Going evenly, with a second to set off and a second to stop. */
function eased(u, takes) { const e = min(0.45, 0.8 / takes), d = 1 - e; return (u < e ? u * u / (2 * e) : u > 1 - e ? d - (1 - u) ** 2 / (2 * e) : u - e / 2) / d; }

// ---- its dance: sixty-four counts, the length of the tune ----
// It moves over the floor only while it's stepping or in the air, so that a foot that's down can stay down.
// A leap takes as long as falling does, a little eased by its wings: hung any longer, it has no weight.
const FALLS = 9.3, aloft = high => Math.sqrt(8 * high / FALLS) / COUNT;
/** Leaps: [the count its feet leave, counts in the air, how high in metres, how far it turns]. A hop, and then the great one; and one at the bit of grass. */
export const LEAPS = [[27.25, 0.30, 0.35 * PI], [28.95, 1.08, 0.95 * PI], [31.25, 0.62, 0.70 * PI], [40.75, 0.80, 0]].map(([at, high, by]) => [at, aloft(high), high, by]);
/** It begins to go, and to turn, as it pushes off, and has only stopped once its legs have taken the landing: counts before and after its feet are off the floor. */
export const LEANS = 0.15, SETTLES = 0.22;
const thrown = (c, at, long) => { const all = long + LEANS + SETTLES; return eased(clamp((c - at + LEANS) / all), 6); };
/** When it goes on its feet, and steps to a count, dancing with one. */
export const GOES = [[0, 14, 1], [15.0, 17.1, 1.9], [33.4, 34.4, 2], [44.0, 45.0, 2], [48, 56, 3]];
/** Counts at which it can begin, or leave off. */
const CALM = [0.2, 14.5, 34.6, 46.8, 56.6];
// It goes round one way and then the other, so far that it's across from whoever's dancing, face to face, from count 17 to 48: first they bow to
// each other, close to; and then it leaps back.
const M = aloneAt(1) - aloneAt(0), FIRST = -1.80, BACK = FIRST + M - TAU * Math.round((FIRST + M - 1.8) / TAU), SWAY = Math.sign(FIRST);
const gone = c => FIRST * eased(clamp(c / 14), 14 * COUNT) + BACK * eased(clamp((c - 48) / 8), 8 * COUNT), along = c => SWAY * (smooth(c / 1.5) * smooth((14.6 - c) / 1.8) - smooth((c - 48) / 1.0) * smooth((56 - c) / 1.4));
const turned = c => LEAPS.reduce((s, [at, long, , by]) => s + by * thrown(c, at, long), 0);
const FAR = [[0, 2.35], [3, 2.75], [11, 2.75], [14, 2.35], [15.0, 2.35], [17.1, 1.02], [27.25, 1.02], [28.95, 1.38], [33.4, 2.30], [34.4, 2.05], [44.0, 2.05], [45.0, 2.35], [48, 2.35], [52, 2.90], [56, 2.35], [64, 2.35]];
const far = c => { let i = 0; while (i < FAR.length - 2 && FAR[i + 1][0] <= c) i++; const [a, p] = FAR[i], [b, q] = FAR[i + 1]; const leap = LEAPS.find(l => l[0] === a); return p + (q - p) * (leap ? thrown(c, ...leap) : c > 17.1 && c < 33.4 ? 0 : smooth((c - a) / (b - a))); };
/** Where the dance has it. t in seconds; turn: that of whoever it's dancing with. */
export function dancing(t, turn = 0) {
  const { c, g, loop } = counted(t), a = turn + aloneAt(loop) + PI + g * (gone(c) - FIRST), out = outside(t * 1000), R = min(far(c), 2.95 - 0.55 * out);                    // out on the terrace there are columns
  return { x: 12.2 * out + sin(a) * R, z: cos(a) * R, way: a + PI - g * along(c) * 1.32 + g * turned(c), how: "dances", c, g, in: g * along(c), turn };
}
/** The next moment after t at which it could begin or leave off. */
export const calm = t => { const { all, c } = counted(t), next = CALM.find(k => k >= c - 1e-6) ?? CALM[0] + LOOP; return (all - c + next) * COUNT; };

// ---- the same dance, in a ring of them ----
// It has a place among them as anybody has (ringAt makes room for it), and goes in and out along its own spoke, and round the inside, so that it never
// crosses anybody. It struts round with them; goes into the middle to bow, and calls there with its wings up as the ring closes in round it; leaps back to
// the place that's been kept for it; and when they all run back the other way, it runs once round before their faces with its wings out, and goes in with them for the last bow.
export const CRANE = "crane", LEAST = 1.5;                                          // metres: a ring with it in is never smaller, for its wings
/** As one of the dancers, for ringAt; or null. */
export const inRing = told => (told?.ring ? { id: CRANE, act: { name: "dance", ring: 0, turn: told.ring.turn, since: told.ring.opens, until: told.ring.out ?? null, least: LEAST } } : null);
/** Those who dance on the red floor, and it among them if it is. */
export const withCrane = (dancers, told) => { const c = inRing(told); return c ? [...dancers, c] : dancers; };
// How near the middle it goes: with two others, hardly at all, or it would come between them.
const DEEP = [[1.5, 1.22], [1.75, 0.65], [2.0, 0.5]], deep = R => (R <= 1.5 ? 1.22 : R >= 2 ? max(0.5, R - 1.5) : (([a, p], [b, q]) => p + (q - p) * (R - a) / (b - a))(...(R < 1.75 ? DEEP : DEEP.slice(1))));
const into = c => (c < 15 || c > 33 ? 0 : c < 17.1 ? smooth((c - 15) / 2.1) : 1 - 0.28 * thrown(c, ...LEAPS[0]) - 0.72 * thrown(c, ...LEAPS[1])), pecks = c => smooth(c - 33.4) * smooth(45 - c);
const RUNS = [48, 56], withThem = c => smooth((c + 0.8) / 1.5) * smooth((15.2 - c) / 1.8) - smooth((c - 63.2) / 1.5);
// Round the inside: how far out, and how far round, from its own place and back to it. u: 0 to 1.
const HELD = 0.35, SPAN = 1.26, inner = P => clamp(P - 1.35, 0.45, 1.4), loop = (P, u) => { const th = TAU * eased(u, 4), edge = sin(min(1, min(u, 1 - u) / 0.3) * PI / 2), r = P + (inner(P) - P) * edge; return [sin(th) * r, cos(th) * r, th, r]; };
const heads = (P, u) => { const [x, z] = loop(P, max(0, u - 0.004)), [X, Z] = loop(P, min(1, u + 0.004)), h = atan2(X - x, Z - z) - PI; return u < 0.5 ? wrap(h) : wrap(h - PI) + PI; };       // which way that takes it, from 0, facing the middle, on round to PI, facing out
// In a dance that guests have made up (made.js) it keeps to its own place, and answers each step with eight counts of its own dance that can be done there: down in a bow, and up with a call; its hop and two leaps, once round; something picked up off
// the ground, tossed, and leapt at. (With the whole of its own dance going on by the tune, it stood with its wings out for the run round the ring that there was no room for.) Its own count is the lake's, so much further on: `shift`, in seconds. And when they hold a sleeve up for it, it goes up from among them and round over their heads, as if it had the end of it.
const PARTS = [17, 33.9, 25], ANSWERS = { bow: 17, kneel: 17, wing: 17, hands: 17, jump: 25, in: 25, crane: 25, feather: 33.9, bubbles: 33.9 }, answers = ({ key, i }) => ANSWERS[key] ?? PARTS[i % 3]; // the count each of them begins at
const OVERHEAD = [0.7, 7.3], HOVERS = 2.75, WHEELS = 1.25;                            // counts of the step it's off the ground for; metres up, over the tallest hand; and metres from the middle
function overhead(p, a, P, { u, g }, t, c) {
  const at = u => { const v = (u - OVERHEAD[0]) / (OVERHEAD[1] - OVERHEAD[0]), up = smooth(v / 0.24) * smooth((1 - v) / 0.24), th = a + g * TAU * eased(clamp((v - 0.12) / 0.76), 4), r = P + (WHEELS - P) * up; return [p.at.x + sin(th) * r, p.at.z + cos(th) * r, HOVERS * up]; };
  const [x, z, high] = at(u), A = at(u - 0.12), B = at(u + 0.12), far = hypot(B[0] - A[0], B[1] - A[1]), v = (u - OVERHEAD[0]) / (OVERHEAD[1] - OVERHEAD[0]), heads = atan2(B[0] - A[0], B[1] - A[1]), k = smooth(v / 0.10) * smooth((1 - v) / 0.14), since = t - (u - OVERHEAD[0]) * COUNT;
  return { x, z, high, way: a + PI + wrap(heads - a - PI) * k, how: "dances", aloft: true, c, g, in: 0, steep: 0, since, lands: since + (OVERHEAD[1] - OVERHEAD[0]) * COUNT, climbs: clamp((B[2] - A[2]) / (far || 1), -1, 1) * 0.5, banks: 0.42 * g * k, among: true, at: p.at, R: p.R, ...(p.y !== undefined && { y: p.y }) };
}
/** Where the dance has it, with others. t in seconds; p: its place among them, from ringAt. */
function among(t, p) {
  let { c, g } = counted(t); const over = p.step?.key === "sleeve" && p.step.u > OVERHEAD[0] && p.step.u < OVERHEAD[1], part = p.step && !over ? answers(p.step) : undefined, shift = part === undefined ? 0 : (part + clamp(p.step.u, 0, 8) - c) * COUNT; c += shift / COUNT; const a = atan2(p.x - p.at.x, p.z - p.at.z), P = max(p.R, 0.6), clear = 1 - (p.middle ?? 0), th = withThem(c); let r = P - ((P - min(P, deep(P))) * into(c) + 0.25 * pecks(c)) * clear, round = 0, way = -g * th * 1.32 + g * turned(c), look = g * th;
  if (over) return overhead(p, a, P, p.step, t, c);
  if (c > RUNS[0] && c < 57.4) {
    const u = eased(clamp((c - RUNS[0]) / (RUNS[1] - RUNS[0])), 8 * COUNT), [, , far, out] = loop(P, u), swing = smooth((c - 54) / 3.2);          // coming out to its place again, it swings on round till it faces them
    round = g * (clear > 0.5 ? far : 0); r = P + (out - P) * clear; way += g * (heads(P, u) + PI * swing) * (clear > 0.5 ? 1 : 0); look = -g * 0.6 * smooth((c - 48.6) / 1) * smooth((55.6 - c) / 1.4);     // at those it goes by
  }
  if (c > 56) r -= max(0, P - hypot(p.x - p.at.x, p.z - p.at.z)) * clear;                 // in with all of them for the last throw, and out again
  return { x: p.at.x + sin(a + round) * r, z: p.at.z + cos(a + round) * r, way: a + PI + way, how: "dances", c, g, in: look, among: true, ...(part !== undefined && { part, shift }), steep: Math.acos(clamp((P - HELD - inner(P)) / SPAN, 0.2, 0.9)), at: p.at, R: p.R, ...(p.y !== undefined && { y: p.y }) };
}
const placed = (t, told, ring) => { const act = inRing(told).act; return ring?.(t * 1000)?.R ? ring(t * 1000) : ringAt([{ id: CRANE, act: { ...act, since: 0, until: null } }], t * 1000).get(CRANE); };

// ---- which of them, and the way between ----
const SETS_OFF = 2.5, COMES = 1.05, EVERY = 3;
// By itself: one time through the tune in three, by day, while nothing else wants the floor. The turn before it, it's walking over.
const alone = t => {
  for (const n of [-1, 0, 1].map(k => floor(t / COUNT / LOOP) + k)) {
    const from = (n * LOOP + CALM[0]) * COUNT, to = (n * LOOP + LOOP - 1) * COUNT;
    if (n % EVERY === 1 && t < to + 40 && !outside(from * 1000) && !outside(to * 1000 + 20_000) && sky(from * 1000).sun > 0.05) return { from, to };
  }
  return null;
};
// Going to a ring or away from one it goes round it, not through. A way as points, a step apart or so.
function round(a, b, cx, R) {
  const near = min(R + 1.1, 3.7), polar = p => [hypot(p.x - cx, p.z), atan2(p.x - cx, p.z)], [ra, wa] = polar(a), [rb, wb] = polar(b); if (rb < ra) return round(b, a, cx, R).reverse();
  const clear = p => { const dx = b.x - p.x, dz = b.z - p.z, u = clamp(((cx - p.x) * dx - p.z * dz) / (dx * dx + dz * dz || 1)); return hypot(p.x + dx * u - cx, p.z + dz * u) > near - 0.35; };
  const put = (r, w) => { const x = cx + sin(w) * r, z = cos(w) * r, k = min(1, 15.1 / hypot(x, z)); return { x: x * k, z: z * k }; }, out = [{ x: a.x, z: a.z }], start = max(ra, near); if (start > ra + 0.05 && !clear(a)) out.push(put(start, wa));
  let by = wrap(wb - wa); if (cx > 6 && sin(wa + by / 2) > 0) by -= Math.sign(by) * TAU;                                             // out on the terrace, by the hall's side of it and not along the edge
  for (let i = 0; i <= 24 && !clear(out.at(-1)); i++) out.push(put(start, wa + by * i / 24)); out.push({ x: b.x, z: b.z }); return out;
}
const length = P => P.reduce((s, p, i) => s + (i ? hypot(p.x - P[i - 1].x, p.z - P[i - 1].z) : 0), 0);
function upTo(P, s) { let i = 1; while (i < P.length - 1) { const d = hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); if (s <= d) break; s -= d; i++; } const a = P[i - 1], b = P[i], d = hypot(b.x - a.x, b.z - a.z) || 1; return [a.x + (b.x - a.x) * s / d, a.z + (b.z - a.z) * s / d]; }
/** Going that way between two moments, its corners rounded; and facing where it goes, but at either end as it stood and as it will stand. */
function goesBy(P, a, b, t, from, to, how) {
  const L = length(P), at = s => { let x = 0, z = 0; for (const o of [-0.5, -0.25, 0, 0.25, 0.5]) { const w = min(0.5, s, L - s) / 0.5, [X, Z] = upTo(P, clamp(s + o * w, 0, L)); x += X / 5; z += Z / 5; } return [x, z]; };
  const s = L * eased(clamp((t - from) / (to - from)), to - from), [x, z] = at(s), k = smooth((t - from) / 1.0), e = smooth((t - to + 1.0) / 1.0), heads = s => { const [a, b] = at(max(0, s - 0.15)), [c, d] = at(min(L, s + 0.15)); return atan2(c - a, d - b); };
  if (L < 0.3) return { x, z, way: a.way + wrap(b.way - a.way) * clamp((t - from) / (to - from)), how, walk: { from, to } };
  let way = a.way + wrap(heads(0) - a.way), end = 0; for (let u = 0.2; u < s + 0.2; u += 0.2) way += wrap(heads(min(u, s)) - way); if (e > 0) end = wrap(b.way - heads(L)) + wrap(heads(L) - way);      // followed from the start, so that it never turns about the other way half-way through
  return { x, z, way: a.way + (way - a.way) * k + end * e, how, walk: { from, to } };
}
// What doesn't change while the floor stands as it does is worked out once for each `told`: each looks back through the one before many times over, and
// four deep that came to a fifth of a second for every answer.
const WAYS = new WeakMap(), once = told => f => { if (!WAYS.has(told)) WAYS.set(told, f()); return WAYS.get(told); };
/** From wherever `was` has it to its place in the dance, from the first calm moment it can be there. */
function comes(t, since, was, turn = 0, keep = f => f()) {
  if (t < since) return was(t);
  const { now, there, from, a, b } = keep(() => setsOff(since, was, turn));
  if (!a) return { ...dancing(t, turn), since: now.since ?? since };
  return t < from ? { ...was(t), called: true, there } : t < there ? { ...goesBy(round(a, b, 12.2 * outside(there * 1000), 0.8), a, b, t, from, there, "comes"), there } : { ...dancing(t, turn), since: there };
}
/** When it goes, and from where to where; or only `now`, if it's dancing in that place already. */
function setsOff(since, was, turn) {
  const now = was(since), busy = now.how === "dances"; if (busy && now.turn === turn) return { now };
  const free = busy ? calm(since) : since, takes = (p, q) => max(1.4, length(round(p, q, 12.2 * outside(since * 1000), 0.8)) / COMES); let there = free, from = 0;
  for (let n = 0; n < 9; n++) {
    there = calm(there + 0.5); const q = dancing(there, turn); from = there - 6; for (let i = 0; i < 4; i++) from = there - takes(was(busy ? free : max(free, from)), q);
    if (from >= free) break;
  }
  if (busy) from = free;                                                              // it goes from its place in the one dance to its place in the other
  return { now, there, from, a: was(from), b: dancing(there, turn) };
}
/** And back, from the first calm moment after. */
function goes(t, since, was, keep = f => f()) {
  if (t < since) return was(t);
  const now = keep(() => was(since)); if (now.how !== "dances") return now.how === "about" ? strolling(t) : back(t, since, now);
  const from = calm(since); return t < from ? { ...dancing(t, now.turn), since: now.since, ends: from } : back(t, from, dancing(from, now.turn));
}
function back(t, from, p, cx = 12.2 * outside(from * 1000), R = 0.8) { let to = from + 6, P; for (let i = 0; i < 4; i++) { P = round(p, strolling(to), cx, R); to = from + max(1.2, length(P) / GOES_BACK); } return t < to ? goesBy(round(p, strolling(to), cx, R), p, strolling(to), t, from, to, "goes") : { ...strolling(t), since: to }; }

// ---- going over to somebody who's just come ashore ----
// hail: {id, line, way, from, there, out, home, back}, beside how the floor stands: whom it has gone to see; its way there, [[x, z], ...], from its round to a step or two before them; which way it faces, them; when it sets off, is there,
// and leaves, in ms; and its way home, to wherever its round has got to by `back`. A page from before it was made leaves it on its round.
export const HURRIES = 1.35, GOES_BACK = 0.8;                                        // metres a second
const TURNS = [8.4, 10.6]; // seconds after it's there: it has bowed, and turns aside, the way it'll go, to be about its own business: face to face for half a minute it seemed to be waiting for something
/** How far round that is. turns: as it was, once it has been worked out: leaving sooner it goes home another way, and its head would come round to the other side at a stroke. */
export const turnsBy = h => { const [e, f] = h.home; return h.turns ?? clamp(wrap(atan2(f[0] - e[0], f[1] - e[1]) - h.way), -1.25, 1.25); };
const points = L => L.map(([x, z]) => ({ x, z }));
function hailing(t, h, base) {
  const from = h.from / 1000, there = h.there / 1000, out = h.out / 1000; if (t < from) return base(t); const P = points(h.line), by = turnsBy(h), aside = u => by * smooth((u - there - TURNS[0]) / (TURNS[1] - TURNS[0])), end = { ...P.at(-1), way: h.way };
  if (t < there) { const a = base(from); return { ...goesBy([{ x: a.x, z: a.z }, ...P.slice(1)], a, end, t, from, there, "comes"), there, hails: h.id }; }
  if (t < out) return { ...end, way: h.way + aside(t), aside: -aside(t), how: "greets", since: there, stood: t - there, stays: out - there, hails: h.id, ...(by && t > there + TURNS[0] - 0.8 && t < there + TURNS[1] + 0.8 && { walk: { from: there + TURNS[0], to: there + TURNS[1] } }) };
  end.way += aside(out);
  const to = h.back / 1000; if (t < to) return goesBy(points(h.home), end, base(to), t, out, to, "goes"); const b = base(t); return b.how === "about" && b.walk?.from < to ? { ...b, since: to } : b; // part of the way through a stretch of its round, where its feet weren't at the beginning (moves.js)
}

/** The crane at a moment (ms): {x, z, way, how: "about" | "comes" | "dances" | "goes" | "greets", c (the count, dancing), with (whose id, when it's one), among (true, when it's more)}.
 *  ring: its place in the ring at a moment (ms), from ringAt; it's asked only while it has one. */
export function craneAt(now, told, ring) { return at(now / 1000, told ?? { how: "empty", since: 0 }, ring); }
function at(t, told, ring) { const r = told.ride; if (r && t * 1000 >= r.from && t * 1000 < r.home) return ridden(t, r); if (r?.was && t * 1000 < r.from) return leavesOff(t, told, r); if (told.away && t * 1000 >= told.away.goes && t * 1000 < (told.away.home ?? Infinity)) return off(t, told, ring); const h = told.hail; return h && t * 1000 >= h.from && t * 1000 >= told.since ? hailing(t, h, u => stands(u, told, ring)) : stands(t, told, ring); }
function stands(t, told, ring) {
  const since = told.since / 1000, was = u => (told.was ? at(u, told.was, ring) : strolling(u)), r = told.ring;
  if (t < since) return was(t);
  if (r) {
    const from = r.from / 1000, there = r.there / 1000, out = (r.out ?? Infinity) / 1000, danced = r.on ? {} : { since: there };
    if (t >= there && t < out) return { ...among(t, placed(t, told, ring)), ...danced, ...(r.out && !r.to && { ends: out }) };
    if (t < there && t < out) { if (t < from) return { ...was(t), called: true, there }; const a = was(from), b = among(there, placed(there, told, ring)); return { ...goesBy(round(a, b, b.at.x, b.R), a, b, t, from, there, "comes"), there }; }
    if (told.at) return back(t, out, told.at, told.at.cx, told.at.R);
    if (told.how === "alone" && r.to === told.id) return { ...dancing(t, told.turn), with: told.id };
  }
  if (told.how === "alone") return { ...comes(t, since + (told.was?.how === "taken" ? 8 : SETS_OFF), was, told.turn, once(told)), with: told.id };
  if (told.how === "taken") return goes(t, since, was, once(told));
  const own = alone(t); if (own && own.from - 60 > since) return t < own.to ? { ...comes(t, own.from - 15, strolling), self: true } : goes(t, own.to, u => dancing(u));
  return t < since + 45 ? goes(t, since, was, once(told)) : strolling(t);
}

// ---- over the lake, to a dance that somebody has begun somewhere else (a guest's idea) ----
// told.away: {at, y, turn, opens, goes, leaves, there, out?, lands?, home?, way, back?}, beside how the floor stands, all in ms. at: whose floor (act.at), and y how high it lies; turn and opens: its place in their ring, as in `ring`; goes: when it leaves off its walk and makes
// for the terrace's edge; leaves: when its feet leave the stone; there; out: when it leaves them; lands, back on the terrace; home: when it's on its walk again. way, back: how it flies, four points [x, y, z] for each. A page from before leaves it on its walk.
const FLIES = 12, STONE = 0.6, COMES_WITH = 7;                                        // metres a second; how high the terrace is
/** The floor of the terrace it flies from and comes down to: clear of the ring, when that's out there. */
const edge = t => (outside(t * 1000) ? { x: 10.2, z: 8.6 } : { x: 13, z: 0.6 });
const bezier = ([a, b, c, d], s) => { const w = 1 - s, k = [w * w * w, 3 * w * w * s, 3 * w * s * s, s * s * s]; return [0, 1, 2].map(i => a[i] * k[0] + b[i] * k[1] + c[i] * k[2] + d[i] * k[3]); };
const RULED = new WeakMap(), ruled = P => { if (!RULED.has(P)) { const at = [0]; let p = bezier(P, 0); for (let i = 1; i <= 48; i++) { const q = bezier(P, i / 48); at.push(at[i - 1] + hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])); p = q; } RULED.set(P, at); } return RULED.get(P); };
/** A point so far along it, 0 to 1 of its length. */
const aloftAt = (P, u) => { const L = ruled(P), to = clamp(u) * L[48]; let i = 1; while (i < 48 && L[i] < to) i++; return bezier(P, (i - 1 + clamp((to - L[i - 1]) / (L[i] - L[i - 1] || 1))) / 48); };
/** From the terrace to somewhere, or the other way about: up and out over the open water to the east of the hall, never over its roofs lower than they are, and in from the lake's side, where nothing's in the way. */
export function flightTo(from, to) {
  const d = hypot(to[0] - from[0], to[2] - from[2]), l = hypot(to[0], to[2]) || 1, west = clamp((6 - to[0]) / 30), n = v => Math.round(v * 100) / 100;
  return [from, [from[0] + min(26, 6 + d * 0.25), from[1] + 7 + d * 0.05 + 18 * west, from[2]], [to[0] - to[0] / l * min(16, d * 0.35), to[1] + 6 + d * 0.03 + 6 * west, to[2] - to[2] / l * min(16, d * 0.35)], to].map(p => p.map(n));
}
/** How long that takes it, in seconds. */
export const flightTakes = P => ruled(P)[48] / FLIES + 2.6;
/** Slow to get going, and slower to come down. */
const glided = (u, T) => { const a = min(0.3, 2 / T), b = min(0.45, 3.4 / T), v = 1 / (1 - a / 2 - b / 2); return u < a ? v * u * u / (2 * a) : u > 1 - b ? 1 - v * (1 - u) ** 2 / (2 * b) : v * (u - a / 2); };
function flying(t, P, from, to, a, b) {
  const T = to - from, u = clamp((t - from) / T), at = v => aloftAt(P, glided(clamp(v), T)), p = at(u), q = at(u - 0.02), r = at(u + 0.02), heads = atan2(r[0] - q[0], r[2] - q[2]), far = hypot(r[0] - q[0], r[2] - q[2]), s = at(u + 0.06), o = at(u + 0.02), turns = u < 0.9 ? wrap(atan2(s[0] - o[0], s[2] - o[2]) - heads) : 0;
  const k = smooth((t - from) / 1.2), e = smooth((t - to + 1.4) / 1.4), way = a + wrap(heads - a) * k; return { x: p[0], y: p[1], z: p[2], way: way + wrap(b - way) * e, how: "flies", since: from, lands: to, climbs: clamp((r[1] - q[1]) / (far || 1), -1, 1), banks: clamp(turns * 1.4, -0.5, 0.5) };
}
// ---- with somebody on its back (riding.js) ----
// It comes over to where it'll take them up, opens its wings, runs and goes up; and when it's down and they're off it, it goes home, on its feet or by air. how: "comes", "carries" (standing), "flies", "goes".
const puts = (r, ms) => { if (!r.quits) return holds(r, ms); const h = holds(r, r.quits.t), k = smooth(1 - (ms - r.quits.t) / 1600); return { ...h, size: 1 + (h.size - 1) * k, crouch: h.crouch * k, lift: h.lift * k, open: h.open * k }; }; // and as it folds its wings again for whoever would sooner not, after all
// Asked for a ride where it has flown to dance with them: it dances on till it can leave off, there, and ends where it was reckoned to (r.a). Their ring's gone by then, so it's its steps that are taken from there, and not its place.
function leavesOff(t, told, r) { const x = { ...told, away: r.was }, p = off(t, x), e = off(r.from / 1000, x), [ax, az, way] = r.a; return { ...p, x: p.x + ax - e.x, z: p.z + az - e.z, way: p.way + way - e.way }; }
function ridden(t, r) {
  const ms = t * 1000, [ax, az, away] = r.a, M = { x: r.at[0], z: r.at[2], way: r.way }, on = (p, held) => ({ y: r.at[1], ...p, how: "carries", rides: r.who, held });
  if (r.quits && ms >= r.quits.t && !r.fly) { const [x, z, way] = r.quits.at; return { ...back(t, r.quits.t / 1000, { x, z, way }), held: puts(r, ms) }; } // they'd sooner not, after all
  const left = r.quits && ms >= r.quits.t; if (!left && ms < r.there) return { ...goesBy(rideTo({ x: ax, z: az }, M, r.who.length, r.from), { x: ax, z: az, way: away }, M, t, r.from / 1000, r.there / 1000, "comes"), y: r.at[1], there: r.there / 1000, hails: r.who[0] };
  if (!left && ms < r.leaves) return on(M, holds(r, ms));
  if (!left && ms < r.lands) { const p = wayAt(r, ms); return { ...p, how: "flies", rides: r.who, held: holds(r, ms, p), since: r.leaves / 1000, lands: r.lands / 1000 }; }
  const e = r.quits ? { x: r.quits.at[0], y: r.at[1], z: r.quits.at[1], way: r.quits.at[2] } : wayAt(r, r.lands), L = { x: e.x, z: e.z, way: e.way }, fly = r.fly; if (ms < r.off + 1200) return on({ ...L, y: e.y }, puts(r, ms)); // folding its wings: it's as big as it was till it has
  if (!fly) return { ...back(t, r.off / 1000 + 1.2, L), held: holds(r, ms) };
  const a = fly.leaves / 1000, b = fly.lands / 1000, P = fly.way, end = { x: P[3][0], z: P[3][2], way: atan2(P[3][0] - P[2][0], P[3][2] - P[2][2]) }; if (t < a) return on({ ...L, y: e.y }, puts(r, ms)); return t < b ? flying(t, P, a, b, L.way, end.way) : back(t, b, end);
}
/** When it's back at its round, from where they got off it; and by what way, if that's by air. */
export function ridesHome(r, far, waits = 0 /* ms, by where it's set them down, for whatever's going on at home */) {
  const e = r.quits ? { x: r.quits.at[0], y: r.at[1], z: r.quits.at[1], way: r.quits.at[2] } : wayAt(r, r.lands), after = r.quits ? r.quits.t : r.off + 1200; if (!far) { let to = after + 6000; const L = { x: e.x, z: e.z, way: e.way }; for (let i = 0; i < 5; i++) to = after + 1000 * max(1.2, length(round(L, strolling(to / 1000), 12.2 * outside(after), 0.8)) / GOES_BACK); return { home: Math.round(max(to, after + 1700)) }; }
  const E = edge((after + waits) / 1000 + 14), way = flightTo([E.x, STONE, E.z], [e.x, e.y, e.z]).reverse(), leaves = r.off + 3000 + waits, lands = leaves + Math.round(flightTakes(way) * 1000), end = { x: E.x, z: E.z, way: atan2(way[3][0] - way[2][0], way[3][2] - way[2][2]) }; let home = lands / 1000 + 6; for (let i = 0; i < 4; i++) home = lands / 1000 + max(1.2, length(round(end, strolling(home), 12.2 * outside(lands), 0.8)) / GOES_BACK);
  return { fly: { leaves, lands, way }, home: Math.round(home * 1000) };
}
const rideTo = (a, M, of, t) => { if (hypot(M.x - a.x, M.z - a.z) < 0.3) return [a, M]; const via = round_(a, M, of), first = via[0] ?? M; return [...round(a, first, 12.2 * outside(t), 0.8), ...(via.length ? [...via.slice(1), M] : [])]; };
/** When it could be there from where it stands: ms. a: {x, z}; at: [x, y, z]; way: which way it's to face there; of: how many are waiting. */
export const ridesOver = (a, at, t, way, of) => (hypot(at[0] - a.x, at[2] - a.z) < 0.3 ? 900 : Math.round(1000 * max(1.4, length(rideTo({ x: a.x, z: a.z }, { x: at[0], z: at[2], way }, of, t)) / HURRIES)));
/** Whether somebody's on it, or it's for them already, or it isn't back yet. */
export const isRidden = (told, now) => !!told?.ride && now < told.ride.home;

/** As one of the dancers there; or null. */
export const inAway = told => (told?.away ? { id: CRANE, act: { name: "dance", ring: 0, turn: told.away.turn, since: told.away.opens, until: told.away.out ?? null, least: LEAST, at: told.away.at } } : null);
/** Whether it's gone, or going, at a moment (ms). */
export const isAway = (told, now) => !!told?.away && now >= told.away.goes && !(now >= told.away.home);
/** Whether a dance is somewhere it could come to: with room for wings, under the open sky. at: its floor; place: where whoever's in it is; n: how many of them there are. */
const UNDER = new Set(["stage", "moon-gate", "table", "frame", "gallery", "stone", "teahouse", "grotto", "arbour", "songs", "far-pavilion", "round", "wine-boat", "balcony", "ferry"]);
export const comesTo = (at, place, n) => { const on = danceFloor(at); return !!on && !UNDER.has(place) && !within(on.x, on.z) && (on.r ?? 7) >= LEAST && n <= COMES_WITH && n < roomOn(on); };
/** It's asked: how it would go, or null if there's no gap in their ring. dancers: those there; y: how high they are; ring: its place in the hall's, if it has one. */
export function goesAway(t, told, dancers, at, y) {
  const s = t / 1000 + 0.8, a = stands(s, told), E = edge(s), walk = max(1.4, length(round(a, E, 12.2 * outside(t), 0.8)) / HURRIES), on = danceFloor(at); let there = calm(s + walk + flightTakes(flightTo([E.x, STONE, E.z], [on.x, y, on.z])));
  const b = placeFor(dancers.map(d => ({ ...d, act: { ...d.act, at } })), there * 1000, a, false, undefined, at); if (!b) return null; const way = flightTo([E.x, STONE, E.z], [b.q.x, y, b.q.z]), T = flightTakes(way); there = calm(s + walk + T); const leaves = there - T;
  const ms = x => Math.round(x * 1000); return { at, y, turn: b.turn, opens: ms(there - 1.8), goes: ms(leaves - walk), leaves: ms(leaves), there: ms(there), way };
}
/** Whoever asked it has begun again a few steps from there while it's on its way: the same flight, to where they are now. dancers, at, y: as for goesAway. Null if there's no gap for it. */
export function goesOnTo(told, dancers, at, y) {
  const x = told.away, there = x.there / 1000, on = danceFloor(at), b = placeFor(dancers.map(d => ({ ...d, act: { ...d.act, at } })), there * 1000, { x: on.x, z: on.z }, false, undefined, at); if (!b) return null;
  const [p, q, r, s] = x.way, by = [b.q.x - s[0], y - s[1], b.q.z - s[2]], n = v => Math.round(v * 100) / 100; return { ...x, at, y, turn: b.turn, way: [p, q, r.map((v, i) => n(v + by[i])), [n(b.q.x), n(y), n(b.q.z)]] };
}
/** And how it comes home, leaving them at `out` (ms). */
export function comesHome(told, out, ring) {
  const x = told.away, a = off(out / 1000, told, ring), E = edge(out / 1000 + 14), back = flightTo([E.x, STONE, E.z], [a.x, a.y ?? x.y, a.z]).reverse(), lands = out / 1000 + flightTakes(back), end = { x: E.x, z: E.z, way: atan2(back[3][0] - back[2][0], back[3][2] - back[2][2]) }; let home = lands + 6; for (let i = 0; i < 4; i++) home = lands + max(1.2, length(round(end, strolling(home), 12.2 * outside(lands * 1000), 0.8)) / GOES_BACK);
  return { ...x, out: Math.round(out), lands: Math.round(lands * 1000), home: Math.round(home * 1000), back };
}
function off(t, told, ring) {
  const x = told.away, goes = x.goes / 1000, leaves = x.leaves / 1000, there = x.there / 1000, out = (x.out ?? Infinity) / 1000, act = inAway(told).act, on = danceFloor(x.at), its = u => { const p = ring?.(u * 1000); return p?.R ? p : { ...ringAt([{ id: CRANE, act: { ...act, since: 0, until: null } }], u * 1000).get(CRANE), y: x.y }; }, dances = u => ({ y: x.y, ...among(u, its(u)) });
  if (t < goes) return { ...stands(t, told), called: true, there }; const E = { x: x.way[0][0], z: x.way[0][2] } /* where its flight begins, as it was worked out: the ring may have begun to go out since, and the edge be another */, heads = P => atan2(P[1][0] - P[0][0], P[1][2] - P[0][2]);
  if (t < leaves) { const a = stands(goes, told); return goesBy(round(a, E, 12.2 * outside(x.goes), 0.8), a, { ...E, way: heads(x.way) }, t, goes, leaves, "goes"); }
  if (t < there && t < out) { const b = dances(there); return { ...flying(t, meets(x.way, b), leaves, there, heads(x.way), b.way), there, to: x.at }; }
  if (t < out) return { ...dances(t), since: there, away: x.at, ...(x.out && { ends: out }) };
  const lands = x.lands / 1000, end = { x: x.back[3][0], z: x.back[3][2], way: atan2(x.back[3][0] - x.back[2][0], x.back[3][2] - x.back[2][2]) }; if (t < lands) { const a = dances(out); return flying(t, x.back, out, lands, a.way, end.way); } // (its place as it left is where the way back begins)
  return back(t, lands, end);
}
/** The way there, ending where its place in the ring is by then: somebody may have stepped in or out while it was in the air. */
const MET = new WeakMap(), meets = (P, b) => { const e = P[3]; if (hypot(b.x - e[0], b.z - e[2], (b.y ?? e[1]) - e[1]) < 0.02) return P; const had = MET.get(P); if (had && hypot(b.x - had[3][0], b.z - had[3][2], (b.y ?? had[3][1]) - had[3][1]) < 0.02) return had; const Q = [P[0], P[1], P[2], [b.x, b.y ?? e[1], b.z]]; MET.set(P, Q); return Q; };

// ---- a sleeve held out to it, by whoever's alone with it ----
// told.sleeve: {id, since, takes, lets}, beside how the floor stands, in ms and all of it known from the moment the sleeve goes out: whose; since when; when it has the end in its bill; and when it lets go.
// It takes it as soon as its head's free (not in a leap, a bow or the run, nor with the grass in its bill), and lets go as its bill opens anyhow: to call at the roof, as it throws its head up, or to shake itself.
const FREE = [[0.6, 17.0], [21.0, 22.0], [25.4, 26.2], [33.9, 34.7], [37.9, 38.8], [43.0, 45.0], [56.7, 58.0], [62.3, 64]], OPENS_AT = [23.0, 39.5, 47.0, 60.0], HOLDS = 6.5;
/** From when it's held out, t (ms): {takes, lets}, or null if it won't be dancing with them. told: how the floor stands. */
export function takesAt(t, told) {
  let u = t / 1000 + 1.1; for (const end = u + 75; u < end; u += 0.1) { const p = stands(u, told), { c } = counted(u); if (p.how === "dances" && !p.ends && p.with === told.id && u - (p.since ?? 0) > 1.2 && FREE.some(([a, b]) => c >= a && c <= b)) break; if (u + 0.1 >= end) return null; }
  const { all, c } = counted(u), early = c > 42 && c < 46, lets = Math.min(...OPENS_AT.map(k => k + (k - c < (early ? 2 : HOLDS / COUNT) ? LOOP : 0))); return { takes: Math.round(u * 1000), lets: Math.round((all - c + lets) * COUNT * 1000) };
}

// ---- for the lake, when it's settled that it goes on with more than one, or comes to them, or leaves them ----
const OVER = [[15.05, 15.4], [27, 29.4], [44, 47.5], [56.2, 57.2], [62.2, 64]];         // counts at which it can go over to its place in the ring: while it's going somewhere anyhow, or standing; not in the strut or the run, when it goes round the other way from them
const settled = (dancers, then) => dancers.map(d => ({ id: d.id, act: { ...d.act, since: then - 9e3, until: null } }));
const EASES = 1.9, goesFrom = s => (1 + EASES * s) * Math.exp(-EASES * s);                // how a page has it go over (web/place/crane/follow.js): what's left of the way after s seconds
/** The turn that has its place in the ring nearest to p, and not between two who are tied together; null if there's none. then: ms. all: with everybody there who's on the way. opens: it goes straight over to it from p, while the others make room, and should pass nobody close, nor have the whole ring whirl about to make room. */
export function placeFor(dancers, then, p, all = true, opens, floor) {
  const D = all ? settled(dancers, then) : dancers; let best = null;
  for (let i = 0; i < 48; i++) { const turn = Math.round(i / 48 * TAU * 1000) / 1000; if (apart(dancers, 0, turn) !== turn) continue; if (dancers.some(d => d.act.ring === 0 && Math.abs(wrap((d.act.turn ?? 0) - turn)) < 0.002)) continue; /* the very same as somebody's: which side of them that is goes by their names, and it came between two who were tied */ const q = among(then / 1000, ringAt([...D, { id: CRANE, act: { ring: 0, turn, since: then - 9e3, until: null, least: LEAST, at: floor } }], then).get(CRANE)), far = hypot(q.x - p.x, q.z - p.z); let cost = far; if (best && cost >= best.cost) continue;
    if (opens) { const A = [...dancers, { id: CRANE, act: { ring: 0, turn, since: opens, until: null, least: LEAST } }], at = s => ringAt(A, then + s * 1000), dx = p.x - q.x, dz = p.z - q.z; let near = 9, rush = 0, was = null; for (let s = 0; s < 3.3; s += 0.3) { const r = at(s), o = r.get(CRANE); if (was) for (const [id, x] of r) { const y = was.get(id); if (y) rush = max(rush, hypot(x.x - y.x, x.z - y.z)); } was = r; if (!o) continue; const c = among(then / 1000 + s, o), k = goesFrom(s); for (const d of dancers) { const x = r.get(d.id); if (x && d.act.since < then + s * 1000) near = min(near, hypot(c.x + dx * k - x.x, c.z + dz * k - x.z)); } } cost += 4 * max(0, 1.15 - near) + 3 * max(0, rush - 0.5); }
    if (!best || cost < best.cost) best = { turn, cost, q }; }
  return best;
}
/** Dancing with one, and there are more now: {turn, opens, from, there, on}, or null. */
export function goesOn(t, told, dancers, ring) {
  const from = goesOver(t), opens = Math.round(t + 1000), b = placeFor(dancers, from, craneAt(from, told, ring), true, opens);
  return b && { turn: b.turn, opens, from, there: from, on: true };
}
/** On its walk, and it's to come: the same, from the first calm moment it can be there. */
export function comesIn(t, told, dancers, ring) {
  let there = t / 1000, from = 0, b = null;
  for (let n = 0; n < 9; n++) {
    there = calm(there + 0.5); from = there - 6;
    for (let i = 0; i < 3; i++) { const a = craneAt(max(t, from * 1000), told, ring); b = placeFor(dancers, there * 1000, a, false); if (!b) return null; from = there - max(1.4, length(round(a, b.q, b.q.at.x, b.q.R)) / 1.15); }
    if (from * 1000 >= t) return { turn: b.turn, opens: Math.round(there * 1000 - 1600), from: Math.round(from * 1000), there: Math.round(there * 1000) };
  }
  return null;
}
/** When it can leave off, a calm moment from t (ms) on; and for how it leaves, where from: `at`. */
export const leaves = t => Math.round(calm(t / 1000) * 1000);
export function leavesFrom(out, told, ring) { const p = craneAt(out - 1, told, ring), n = x => Math.round(x * 100) / 100; return { x: n(p.x), z: n(p.z), way: n(wrap(p.way)), cx: n(p.at?.x ?? 12.2 * outside(out)), R: n(p.R ?? 0.8) }; }
/** One's left, and it goes on with them: when it goes over. */
export function goesOver(t) { const { all, c } = counted(t / 1000 + 0.3), next = min(...OVER.map(([a, b]) => (c < a ? a : c <= b ? c : a + LOOP))); return Math.round((all - c + next) * COUNT * 1000); }
