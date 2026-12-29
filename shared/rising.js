// The hall that flies: twice a century the terrace, and all that stands on it, goes up off the lake on the two great carp, round
// among the mountains, and comes down where it was. Nothing starts it: it follows from the moment, so the Worker, the page
// and a photograph all have it in the same place.
// 
// While it's away the hall is a frame of its own, as the ferry is: whoever's aboard, and everything there, keeps the numbers
// shore.js gives them, and hallAt says where all that is in the world.
import { YEAR, CENTURY, EPOCH } from "./clock.js";

export const RISING = true;
// The second flight, by night over the turn of the century, has a switch of its own. It's for before the first of them: once one has flown, stop it with `last`, below, and leave this on, or what was kept up there is drawn on the water.
export const NIGHT = false;
// In years of the century. Each lies between two scenes of the opera, which has the hall's floor while it's on.
//   stirs  the carp wake and the water draws off      lifts  it leaves the water      lands  it's down again
//   high   metres up, so that the floor's level with the sleeper's eyes; over: how much higher it swings going home      to  how far it goes, to the north and to either side: up before the sleeper's face, a while there, and back the other way round
export const FLIGHTS = [
  { id: "summer", stirs: 28.45, lifts: 28.75, lands: 33.85, high: 21, over: 15, to: [54, 15] },
  // It ends in the century after the one it begins in. top: how high it stands, in metres, from the first stroke of the great bell till the song's nearly over.
  //   first: the first century, counted as below, that it flies out of. Two or three after the one that's running as it's put up, so that every page left open has had the time to load the new code.
  //   last:  the last it flies out of, when it's to stop.
  ...(NIGHT ? [{ id: "turn", stirs: 95.1, lifts: 95.4, lands: 101.9, high: 21, top: 50, to: [54, 20], first: 20 }] : []),
];
// Centuries, counted from the lake's first as 0, when it was open and the hall had never flown: what was kept then happened on the water, and is seen so again.
const NEVER = [5, 14];
const CLIMB = 72_000, SINK = 85_000, CLEAR = 34_000;                              // ms: up, down, and how long after lifting it's high enough to turn and set out
const clamp = x => Math.min(1, Math.max(0, x)), ease = x => { x = clamp(x); return x * x * x * (10 + x * (6 * x - 15)); };
const steady = (x, r = 0.2) => { x = clamp(x); const q = x < r ? x * x / (2 * r) : x > 1 - r ? 1 - r - (1 - x) ** 2 / (2 * r) : x - r / 2; return q / (1 - r); };  // from rest to rest, at one pace between

const DOWN = Object.freeze({ x: 0, y: 0, z: 0, turn: 0, up: false, stir: 0, flight: null });
/** Where the hall is: {x, y, z, turn (radians, as three.js's rotation.y), up: off the water, stir: 0 to 1, how awake the carp are, before: whether it's there, before the face, flight: {id, stirs, lifts, lands, top, sinks} in ms}. */
export function hallAt(now) {
  if (!RISING) return DOWN;
  const flight = flightAt(now); if (!flight) return DOWN; const { lifts, lands, high, over, to } = flight, stir = Math.min(ease((now - flight.stirs) / (lifts - flight.stirs)), ease((lands + 6000 - now) / 12000));
  if (now <= lifts || now >= lands) return { ...DOWN, stir, flight }; if (flight.id === "turn") return byNight(now, flight);
  const e = Math.min(ease((now - lifts) / CLIMB), ease((lands - now) / SINK)), goes = lands - lifts - 2 * CLEAR, k = (now - lifts - CLEAR) / goes, there = steady(k / 0.36), back = steady((k - 0.50) / 0.50), a = (there + back) * Math.PI;
  // It turns once in all: a quarter on the way, so that its open front comes round to the face, and the rest going home.
  return { x: -to[1] * Math.sin(a), y: (high + over * Math.sin(back * Math.PI) ** 2 + 0.5 * Math.sin((now - lifts) / 5200)) * e, z: -to[0] * (1 - Math.cos(a)) / 2, turn: (there + 3 * back) * Math.PI / 2, up: true, stir: 1, flight, before: there > 0.985 && back < 0.015 };
}
// By night it never stops till it's at its highest: out by the west, slowly past the sleeper with its open side to them, home by the east and up, and there it stands, as still as
// it ever is, over the middle of the lake, while the century turns. Then straight down, facing the sunrise.
const DESCENT = 84_000;
function byNight(now, flight) {
  const { lifts, lands, high, top, to, still } = flight, k = (now - lifts - CLEAR) / (still - lifts - CLEAR), a = 2 * Math.PI * steady(k), climb = ease((k - 0.56) / 0.44), calm = ease((now - still + 12_000) / 16_000) * (1 - ease((now - lands + DESCENT) / 20_000));
  const e = Math.min(ease((now - lifts) / CLIMB), ease((lands - now) / DESCENT)), s = Math.sin(a);
  return { x: -to[1] * s - 5 * s * s, y: (high + (top - high) * climb + (0.5 - 0.36 * calm) * Math.sin((now - lifts) / 5200)) * e, z: -to[0] * (1 - Math.cos(a)) / 2, turn: (ease((k - 0.04) / 0.32) - ease((k - 0.62) / 0.36)) * Math.PI / 2, up: true, stir: 1, flight, before: false, passing: k > 0.36 && k < 0.64 };
}
/** How far it has come up through the top of the mist, by night, 0 to 1. Above that there's white from one side of the world to the other, and no rain or snow falling. */
export const clearOf = h => (h.up && h.flight?.id === "turn" ? Math.min(1, Math.max(0, (h.y - 24) / 20)) : 0);
/** How dark it is beside other nights, 0 to 1: the moon has gone down and there's nothing on the lake but its lamps, from when the hall's well up till the first light. */
export function moonless(now) { const f = NIGHT && RISING ? flightAt(now) : null; return f?.id === "turn" ? ease((now - f.lifts + 10_000) / 60_000) * (1 - ease((now - f.turns - 40_000) / 40_000)) : 0; }
/** How far the stars are behind their time, ms: they stand while the hall does, so that one feels it has stopped, and what they've missed is made up after they've gone in. */
export function stood(now) { const f = NIGHT && RISING ? flightAt(now) : null, x = f?.id === "turn" ? now - f.still + 24_000 : 0; return x <= 0 ? 0 : x < 24_000 ? x * x / 48_000 : x - 12_000; }
// How far down every lamp has gone, 1 to 0, with each stroke of the great bell through the century's last year, while the hall's up; and then, as it turns, they come up again. The paper lanterns at the rim are all there is then.
export function lampsLow(now) {
  const f = NIGHT && RISING ? flightAt(now) : null; if (f?.id !== "turn" || now < f.still || now > f.turns + 9000) return 1;
  if (now >= f.turns) return 0.1 + 0.9 * ease((now - f.turns - 1500) / 7500); const n = (now - f.still) / (YEAR / 10), i = Math.floor(n); return 1 - 0.09 * (i + ease((n - i) * 3.2));
}
// face, leaves: when it comes to the sleeper's face, and when it begins to turn for home.
const timesOf = (f, century) => { const at = y => EPOCH + century * CENTURY + y * YEAR, lifts = at(f.lifts), lands = at(f.lands), goes = lands - lifts - 2 * CLEAR; if (f.id === "turn") { const still = at(99), pass = k => lifts + CLEAR + (still - lifts - CLEAR) * k; return { ...f, stirs: at(f.stirs), lifts, lands, still, turns: at(100), aloft: lifts + CLIMB, face: pass(0.40), leaves: pass(0.62), sinks: lands - DESCENT }; } return { ...f, stirs: at(f.stirs), lifts, lands, aloft: lifts + CLIMB, face: lifts + CLEAR + goes * 0.34, leaves: lifts + CLEAR + goes * 0.51, sinks: lands - SINK }; };
const flies = c => c < NEVER[0] || c > NEVER[1], outOf = (f, c) => c >= (f.first ?? 0) && c <= (f.last ?? Infinity);
/** The flight that's on, from when the carp stir, or null. */
export function flightAt(now) { const c = Math.floor((now - EPOCH) / CENTURY); for (const q of [c, c - 1]) if (flies(q)) for (const f of FLIGHTS) { if (!outOf(f, q)) continue; const t = timesOf(f, q); if (now >= t.stirs && now < t.lands + 6000) return t; } return null; }
/** The next to lift, from now on; the one that's on doesn't count once it's up. */
export function nextFlight(now) { if (!RISING) return null; const c = Math.floor((now - EPOCH) / CENTURY); for (const q of [c, c + 1].filter(flies)) for (const f of FLIGHTS) { if (!outOf(f, q)) continue; const t = timesOf(f, q); if (t.lifts > now) return t; } return null; }
/** The next to lift by night, however many centuries off that is; or null if there's none to come. */
export function nextNight(now) { const f = RISING && FLIGHTS.find(f => f.id === "turn"); if (!f) return null; for (let q = Math.max(f.first ?? 0, Math.floor((now - EPOCH) / CENTURY)), i = 0; i < 20; q++, i++) if (flies(q) && outOf(f, q)) { const t = timesOf(f, q); if (t.lifts > now) return t; } return null; }

/** The places that go up with it. */
export const ABOARD = new Set(["terrace", "stage", "moon-gate", "table", "frame", "gallery", "stone"]);
/** Whether somebody's path is in the hall's numbers at a moment: g.aboard is {from?, until?} in ms, given as it lifts to whoever's on it. With the hall down the two are the same. */
export const isAboard = (g, now) => (g.own ? ABOARD.has(g.place) : !!g.aboard) && now >= (g.aboard?.from ?? 0) && now < (g.aboard?.until ?? Infinity);

/** From the hall's own numbers to the world's, and back: [x, y, z]. */
export const out = (h, [x, y, z]) => { const c = Math.cos(h.turn), s = Math.sin(h.turn); return [h.x + x * c + z * s, h.y + y, h.z - x * s + z * c]; };
export const inside = (h, [x, y, z]) => { const c = Math.cos(h.turn), s = Math.sin(h.turn), a = x - h.x, b = z - h.z; return [a * c - b * s, y - h.y, a * s + b * c]; };

/** How long going between the hall and the shore takes at the least while it flies, ms: nobody should be flung. a, b: where they are and where they're going, [x, y, z], each in the numbers of its own ground; aboard: whether they're leaving the hall, or coming to it. */
export const leastBetween = (h, a, b, aboard) => { const p = aboard ? out(h, a) : a, q = aboard ? b : out(h, b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / 8 * 1000 + 3500; };

// ---- getting on and off while it's up ----
// Every way anybody takes is worked out as if the hall were on the lake (walkLine), and then, if it isn't, taken through the air between the one ground and
// the other: over the edge and down, or up and in over the rim. It arrives when it would have, so nothing that was waiting for them has to know.
const RIM = 16.4, far = q => Math.hypot(q[0], q[1]), r2 = n => Math.round(n * 100) / 100, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const between = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, ...(a.length > 3 && b.length > 3 ? [a[3] + (b[3] - a[3]) * k] : [])];
const tidy = path => path.map(q => [r2(q[0]), r2(q[1]), Math.round(q[2]), ...(q.length > 3 ? [r2(q[3])] : [])]);
// Where a path crosses the rim: {i, at}, at the first crossing outward, or the last inward; or null.
function crossing(path, outward) {
  let best = null; for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], A = far(a), B = far(b); if (outward ? !(A <= RIM && B > RIM) : !(A > RIM && B <= RIM)) continue; let lo = 0, hi = 1; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; (far(between(a, b, m)) > RIM) === outward ? (hi = m) : (lo = m); } best = { i, at: between(a, b, lo) }; if (outward) break; }
  return best;
}
/** path: [[x, z, ms, y?], ...] with the hall down. from, to: whether it begins and ends on the hall. y0, y1: how high they stand at either end.
 *  {path, aboard}: the same way with the hall where it is, and when its points are in the hall's numbers. */
export function through(path, { from, to, y0 = 0.6, y1 = 0.6 }, where = hallAt) {
  const T0 = path[0][2], T1 = path.at(-1)[2], end = path.at(-1);
  if (path.length < 2 || T1 - T0 < 50) return { path: tidy([end.length > 3 || path.length > 1 ? [...end.slice(0, 2), T1, ...end.slice(3)] : end]), aboard: to ? {} : null };
  if (from && to) return { path: tidy(path.map(q => (far(q) > 30 ? [q[0] * 30 / far(q), q[1] * 30 / far(q), ...q.slice(2)] : q))), aboard: {} };
  if (!from && !to) {
    // Both of them down here, and the way led over the terrace: low over the open water instead.
    const out_ = []; let over = false; path.forEach((q, i) => { if (i) { const a = path[i - 1], n = Math.ceil(dist(a, q) / 1.5); if (!n) out_.push(q); /* down onto the floor where they are */ for (let k = 1; k <= n; k++) { const p = between(a, q, k / n), now = far(p) < RIM + 0.6; if (p.length > 3) { if (now !== over || k === n) out_.push(p); } else if (now && !over) out_.push(p, [...p, 0.6]); else if (!now && over) out_.push([...p, 0.6], p); else if (now) out_.push([...p, 2.4]); else if (k === n) out_.push(p); over = now; } } else { out_.push(q); over = far(q) < RIM + 0.6 && q.length > 3; } });
    return { path: tidy(out_), aboard: null };
  }
  const world = (p, t) => out(where(t), [p[0], p[2], p[1]]), dir = p => { const l = far(p) || 1; return [p[0] / l, p[1] / l]; };
  if (from) {
    const c = crossing(path, true) ?? { i: path.length, at: [...dir(end).map(v => v * RIM), T0 + (T1 - T0) * 0.4] }; let te = c.at[2]; const aboard = path.slice(0, c.i), latest = T1 - Math.min(9000, (T1 - T0) * 0.7);
    if (te > latest) { const k = (latest - T0) / (te - T0 || 1); for (const [i, q] of aboard.entries()) aboard[i] = [q[0], q[1], T0 + (q[2] - T0) * k, ...q.slice(3)]; te = latest; }
    const u = dir(c.at), y = Math.max(c.at[3] ?? 0.6, 0.6), tw = te + Math.min(1500, (T1 - te) * 0.2), w = [u[0] * 22, u[1] * 22, y + 1.4], W = world([w[0], w[1], w[2]], tw);
    // Down a little short of where they're going, and the last few steps on foot.
    let i = path.length - 1, back = 0; while (i > c.i && back + dist(path[i - 1], path[i]) < 4 && far(path[i - 1]) > RIM + 3) { back += dist(path[i - 1], path[i]); i--; } let last = path[i]; if (i > c.i && path[i - 1] && far(path[i - 1]) > RIM + 3 && i === path.length - 1 && dist(path[i - 1], last) > 4) last = between(last, path[i - 1], 3 / dist(path[i - 1], last)); if (last[2] - tw < 2500) last = end;
    const yl = last[3] ?? y1, tail = last === end ? [] : [...(last.length > 3 ? [] : [last.slice(0, 3)]), ...path.slice(i)], M = [(W[0] + last[0]) / 2, (W[2] + last[1]) / 2, (tw + last[2]) / 2, (W[1] + yl) / 2 + 2.5];
    const flat = aboard.some(q => q.length > 3) ? q => (q.length > 3 ? q : [...q, 0.6]) : q => q, edge = [u[0] * RIM, u[1] * RIM, te];
    return { path: tidy([...aboard.map(flat), flat(edge), [...edge, y], [w[0], w[1], tw, w[2]], [W[0], W[2], tw, W[1]], M, [last[0], last[1], last[2], yl], ...tail]), aboard: { until: Math.round(tw) } };
  }
  const c = crossing(path, false) ?? { i: path.length - 1, at: [...dir(far(end) > 1 ? end : [1, 0]).map(v => v * RIM), T1 - 1] }; let tn = c.at[2]; const rest = path.slice(c.i), soonest = T0 + Math.min(9000, (T1 - T0) * 0.7);
  if (tn < soonest) { const k = (T1 - soonest) / (T1 - tn || 1); for (const [i, q] of rest.entries()) rest[i] = [q[0], q[1], T1 - (T1 - q[2]) * k, ...q.slice(3)]; tn = soonest; }
  const u = dir(c.at), tw = tn - Math.min(1800, (tn - T0) * 0.25), w = [u[0] * 23, u[1] * 23, 3.6], W = world(w, tw), s = path[0], ys = s[3] ?? y0, M = [(W[0] + s[0]) / 2, (W[2] + s[1]) / 2, (tw + T0) / 2, (W[1] + ys) / 2 + 2], edge = [u[0] * (RIM - 0.9), u[1] * (RIM - 0.9), tn], flat = rest.some(q => q.length > 3) ? q => (q.length > 3 ? q : [...q, 0.6]) : q => q;
  return { path: tidy([[s[0], s[1], T0, ys], M, [W[0], W[2], tw, W[1]], [w[0], w[1], tw, w[2]], [...edge, 0.6], flat(edge), ...rest.map((q, i) => (i && i === rest.length - 1 && q[2] === rest[i - 1][2] ? q : flat(q)) /* come down onto the floor there (alight), which on the stage is higher than the terrace */)]), aboard: { from: Math.round(tw) } };
}
