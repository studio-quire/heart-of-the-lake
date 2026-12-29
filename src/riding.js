// Up on the tame crane's back: act=ride, or ask=ride with somebody. When it's to be had and why not, the way it takes, getting down, a wave from below, and what's told of it. Where it is at any moment is shared/riding.js; everything else about the crane, src/crane.js.
// One ride at a time, and it's everybody's crane: a dance, a ceremony and the hall's flight come before it, there's no queue, and whoever can't have it is told when, roughly. (Claude Opus 5.6, 28 December 2026)
import { topAt } from "../shared/air.js"; import { place, timed } from "../shared/shore.js"; import { clock, weather, sky } from "../shared/clock.js"; import { danceFloor, floorOf } from "../shared/dance.js";
import { takes, callsAt, wayAt, times, FOLDS, SLIPS, beside, seated, holds, LATER } from "../shared/riding.js"; import { craneAt, ridesHome, ridesOver } from "../shared/crane.js"; import * as crane from "./crane.js";
import { footing, wayTo } from "./ground.js"; import * as rising from "./rising.js"; import * as tell from "./telling.js"; import { nextFlight, hallAt } from "../shared/rising.js";

const { min, max, hypot } = Math, r2 = v => Math.round(v * 100) / 100, dist = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
const HIGH = 58, WIDE = 44, CLIMBS = 0.72, SINKS = 0.92, SOFT = 14, CLEAR = 2.6, NEAR = 5, JOINS = 0.75; // m over the lake; m from its middle; m up, or down, to a metre along; m it takes to come up to that; and m over whatever it passes, but where it sets off and comes down
const rise = (d, steep, soft = SOFT) => (d < soft ? steep * d * d / (2 * soft) : steep * (d - soft / 2));
const soft = (a, b, k = 6) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return min(a, b) - h * h * k / 4; };
const spaced = (line, by) => line.flatMap((p, i) => { if (!i) return [p]; const q = line[i - 1], n = max(1, Math.round(dist(q, p) / by)); return Array.from({ length: n }, (_, k) => [0, 1].map(j => q[j] + (p[j] - q[j]) * (k + 1) / n)); });
/** Its way from [x, z], y high, once round the lake over the clouds and down there again: [[x, y, z], ...], or null if there isn't the room for it to go up from. */
export function wayRound([x, z], y) {
  // Straight off toward open water, out to the ring, round it, and in again by the way it went.
  const r0 = hypot(x, z) || 1, a0 = Math.atan2(z, x), off = r0 < WIDE - 6 ? 1 : -1, u = [x / r0 * off, z / r0 * off], out = [x + u[0] * 9, z + u[1] * 9], ring = Array.from({ length: 61 }, (_, i) => { const a = a0 + JOINS + (2 * Math.PI - 2 * JOINS) * i / 60; return [Math.cos(a) * WIDE, Math.sin(a) * WIDE]; });
  let L = spaced([[x, z], out, ...ring, out, [x, z]], 1.5); const N = L.length - 1, held = i => min(1, max(0, (min(i, N - i) * 1.5 - 4) / 5)); for (let n = 0; n < 70; n++) L = L.map((p, i) => { const h = held(i) / 4; return h ? [0, 1].map(j => p[j] + (L[i - 1][j] + L[i + 1][j] - 2 * p[j]) * h) : p; });
  const S = [0]; for (let i = 1; i <= N; i++) S.push(S[i - 1] + dist(L[i - 1], L[i])); const all = S[N];
  const H = S.map(s => y + soft(HIGH, soft(rise(max(0, s - 2.6), CLIMBS), rise(max(0, all - s - 1.5), SINKS))));
  for (let i = 0; i <= N; i++) { const top = topAt(...L[i]); if (dist(L[i], [x, z]) > NEAR && H[i] < top + (top > y + 0.7 ? CLEAR : -0.3)) return null; }
  const every = all / 46, P = []; for (let k = 0; k <= 46; k++) { const s = k * every; let i = 1; while (i < N && S[i] < s) i++; const u = (s - S[i - 1]) / (S[i] - S[i - 1]); P.push([r2(L[i - 1][0] + (L[i][0] - L[i - 1][0]) * u), r2(H[i - 1] + (H[i] - H[i - 1]) * u), r2(L[i - 1][1] + (L[i][1] - L[i - 1][1]) * u)]); }
  return P;
}

// ---- where from ----
// The terrace, straight out between two of its lantern columns: by the front, where there's nothing but water, or if somebody's standing in the way of that, to either side.
const RUNS_BY = 1.7, OUT = 10.5, GAPS = [0, 46.2, -46.2].map(d => d * Math.PI / 180).map(a => [r2(Math.cos(a) * OUT), r2(Math.sin(a) * OUT)]), WAYS = new Map();
const wayFrom = (at, y) => { const k = at + "," + y; if (!WAYS.has(k)) { if (WAYS.size > 40) WAYS.clear(); WAYS.set(k, wayRound(at, y)); } return WAYS.get(k); };
const inTheWay = (L, gs, [x, z], t) => { const l = hypot(x, z), u = [x / l, z / l]; return [...L.here.values()].some(o => { if (gs.includes(o)) return false; const p = L.at(o, t); if (p.y > 3) return false; const a = p.x * u[0] + p.z * u[1] - OUT, b = Math.abs(p.x * u[1] - p.z * u[0]); return a > -1.5 && a < 6.5 && b < RUNS_BY; }); };
const HOME = new Set(["terrace", "stage", "moon-gate", "table", "frame", "gallery", "stone"]);
/** Where these could get up on it: {at: [x, y, z], up, place, away}; {to}: somewhere they'd have to go first; or {no: why there's nowhere}. */
function from(L, gs, t, bird) {
  const x = crane.told(L), there = x.away && bird.away && gs.every(g => floorOf(g.act ?? {}) === x.away.at || hypot(L.at(g, t).x - bird.x, L.at(g, t).z - bird.z) < 8);
  if (there) { const on = danceFloor(x.away.at), g = gs[0], y = on.y ?? footing(on.x, on.z, place(g.place)), up = wayFrom([on.x, on.z], y); return up ? { at: [on.x, y, on.z], up, place: g.place, away: true } : { no: "The tame crane looks up, and to either side of it, and stays on its feet. It hasn't the room here to open its wings with anybody on its back. From the terrace it would." }; }
  if (!gs.every(g => HOME.has(L.nearest(g, t)))) return { to: "terrace" };
  const free = GAPS.find(p => !inTheWay(L, gs, p, t)); return free ? { at: [free[0], 0.6, free[1]], up: wayFrom(free, 0.6), place: "terrace" } : { no: "The tame crane looks along the terrace. There are people standing everywhere it would have to run. Ask it again in a moment." };
}

/** Where two who've said yes to it come together. */
export const meetsAt = (L, gs, t) => { const f = from(L, gs, t, crane.now(L, t)); return f.away ? f.place : "terrace"; };

// ---- whether ----
const soon = ms => `about ${tell.lasting(max(5000, ms))}`, RESTS = 60_000, LASTS = 90_000;
const ceremony = L => [...L.here.values()].map(o => L.rites.riteOf(o)).find(r => r && (r.place ? ["stage", "terrace", "moon-gate"].includes(r.place) : true));
/** Why it won't just now, and when it might; or null. gs: whoever would be on it. */
export function cant(L, gs, t) {
  const x = crane.told(L), r = x.ride, ids = gs.map(g => g.id);
  const rite = ceremony(L), later = "There's a ceremony at the hall, and the tame crane keeps its feet on the ground till it's over. That's a few minutes, mostly."; if (rite && r && t > r.off) return later; // it may be waiting for that itself, wherever it set them down
  if (r && t < r.home) return t < r.lands ? `The tame crane's up over the lake with somebody on its back. It'll be down in ${soon(r.lands - t)}, and then it wants a minute on its feet.` : `The tame crane has only just come down, and is putting its feathers straight. Ask it again in ${soon((x.rested ?? r.home) - t)}.`;
  if (x.rested > t) return `The tame crane has only just come down, and is putting its feathers straight. Ask it again in ${soon(x.rested - t)}.`;
  const f = hallAt(t).flight, next = nextFlight(t); if (rising.up(t) || f) return "The tame crane keeps to the terrace while the hall's in the air. Ask it when the hall's down on the water again, in a few minutes."; if (next && next.lifts - t < LASTS + 90_000) return "The hall's about to go up, and the tame crane keeps to the terrace till it's down again, in some eight minutes.";
  if (rite) return later;
  const p = crane.now(L, t), others = [...new Set([...crane.company(L, t), ...(x.how === "alone" && x.id && ["comes", "dances"].includes(p.how) ? [x.id] : [])])].filter(id => !ids.includes(id)), till = others.map(id => L.here.get(id)?.act).filter(a => a?.ring !== undefined).map(a => a.until ?? t + 60_000);
  if (others.length) return `The tame crane's dancing with somebody, and stays till they're done${till.length ? `: ${soon(min(...[max(...till)]) - t)}, if they don't go on` : ""}.`;
  if (x.away && !(x.away.home <= t)) { if (x.away.out !== undefined) return `The tame crane's on its way home over the lake. It'll be back in ${soon(x.away.home - t)}.`; if (!p.away) return `The tame crane's on its way over the lake to somebody who asked it to dance. Ask it again in a few minutes.`; }
  if (x.hail?.back > t && !ids.includes(x.hail.id)) return `The tame crane has gone over to somebody. Ask it again in ${soon(x.hail.back - t)}.`;
  return null;
}

// ---- going up ----
const OWN = new WeakSet(), change = (L, g, fields, t) => { OWN.add(fields); L.change(g, fields, t); };
const lookingOn = L => crane.told(L).ride, keep = (L, t) => { L.store.setMeta("floor", L.floor); L.emit("floor", { floor: L.floor }, t); };
/** Whether the lake has somebody on it, or getting up on it. */
export const aboard = (L, g, t) => { const r = crane.told(L).ride; return !!r && t < r.off && r.who.includes(g.id) && !r.gone?.includes(g.id); };
/** The way the lake keeps for the ith of them, from t: as near as a second and a half apart to where they're drawn, for words, for whoever's page is an older one, and for wherever it is they are once it's over. */
function pathOf(L, r, i, t, before) {
  const of = r.who.length, up = r.aloft, sits = r.sits + i * LATER, out = before ? [...before] : [], end = wayAt(r, r.lands), [bx, bz] = beside({ x: end.x, z: end.z, way: end.way }, i, of); if (before && out.at(-1)[2] < sits - 50) out.push([...out.at(-1).slice(0, 2), sits, ...out.at(-1).slice(3)]);
  for (let u = max(t, r.leaves); u < r.lands; u += 1500) { const p = wayAt(r, u), s = seated(r, i, u, { ...p, held: holds(r, u, p) }); out.push([r2(s.x), r2(s.z), Math.round(u), r2(s.y)]); }
  const l = seated(r, i, r.lands, { ...end, held: holds(r, r.lands) }); out.push([r2(l.x), r2(l.z), r.lands, r2(l.y)], [r2(bx), r2(bz), r.off, ...(up ? [r2(r.at[1])] : [])]); return out;
}
/** These get up on it, from wherever it is and they are. {ok, text: what the first of them's told, says: g => what each is, until}; {to}: if they've to go to it first. */
export function ride(L, gs, t) {
  const no = text => ({ ok: false, text }), g = gs[0]; if (aboard(L, g, t)) return { ok: true, until: lookingOn(L).off, text: `You're on the tame crane's back already. You'll be down in ${soon(lookingOn(L).lands - t)}. (act=stand brings it down now.)` };
  const why = cant(L, gs, t); if (why) return no(why); const f = from(L, gs, t, crane.now(L, t)); if (f.no || f.to) return f.no ? no(f.no) : f;
  const x = crane.told(L), starts = crouches(L, t), a = craneAt(starts, x, crane.ringNow(L, t)), of = gs.length, way = wayAt({ up: f.up, leaves: 0, lands: 1e7, way: 0 }, 0).way, M = { x: f.at[0], z: f.at[2], way };
  const ways = gs.map((o, i) => { const at = beside(M, i, of).map(r2), p = L.at(o, t); if (f.away) return [[r2(p.x), r2(p.z), Math.round(t), ...(p.y !== undefined ? [r2(p.y)] : [])], [...at, Math.round(t + max(600, hypot(p.x - at[0], p.z - at[1]) / 1.3 * 1000)), ...(p.y !== undefined ? [r2(p.y)] : [])]]; const line = p.y > 2 || o.path.at(-1)[3] !== undefined && L.walking(o, t) ? null : wayTo([p.x, p.z], "ground", at, "ground"); return line ? timed(line.map(q => q.slice(0, 2)), t, L.pace(o, t)).map(q => [...q]) : L.rites.way(o, f.place, at, t).path.map(q => [...q]); });
  const T = times(starts + ridesOver(a, f.at, starts, way, of), max(...ways.map(w => w.at(-1)[2])), f.up, of), r = { who: gs.map(o => o.id), a: [r2(a.x), r2(a.z), Math.round(a.way * 1000) / 1000], at: f.at, way: Math.round(way * 1e4) / 1e4, up: f.up, from: Math.round(starts), ...T, ...(place(f.place).aloft && { aloft: true }) }; for (const k of Object.keys(T)) r[k] = Math.round(T[k]);
  Object.assign(r, ridesHome(r, f.away)); if (x.away) r.was = x.away; const { hail, away, sleeve, ring, ...rest } = x; L.floor = { ...rest, ...(!f.away && ring && { ring }), ride: r, rested: r.off + RESTS };
  gs.forEach((o, i) => { change(L, o, { path: pathOf(L, r, i, r.leaves, ways[i]), place: f.place, facing: Math.round((way - Math.PI / 2) * 1000) / 1000, act: { name: "fly", on: "crane", with: r.who.filter(id => id !== o.id), since: r.sits + i * LATER, until: r.off } }, t); o.spot = null; o.farTo = 0; const w = of > 1 ? ` with ${tell.list(r.who.filter(id => id !== o.id).map(id => `{${id}}`))}` : ""; L.saw(o, `You went up over the lake on the tame crane's back${w}.`, t); });
  keep(L, t); told(L, r); L.store.later(r.home + 100, "floor", {}); L.store.counted("crane ridden", t, 1);
  const says = o => `${f.away ? "The tame crane leaves off dancing, and looks at you with one eye." : "The tame crane puts up its head, and comes."} It gets down on its legs beside you and opens its wings, and goes on opening them, till there's room on its back. ${rising.tender(o, t) ? `It takes you gently round the lake, and brings you back to where you got on. You'll be on your feet again in ${soon(r.off - t)}.` : `You sit sideways, as on a wall${of > 1 ? ", close by each other" : ""}; and in ${soon(r.leaves - t)} it runs three steps, and goes up. Round the lake, high over the mist, and down again to where you got on: ${soon(r.lands - r.leaves)} in the air.`} (act=stand brings it down sooner, whenever you like. act=wave waves to whoever's below.)`;
  return { ok: true, until: r.off, best: r.lands - 26_000, text: says(g), says };
}
// It leaves off what it's at at once, unless it's in the middle of a leap or a bow.
function crouches(L, t) { for (let u = t + 400; u < t + 6000; u += 200) { const p = craneAt(u, L.floor, crane.ringNow(L, t)); if (p.how !== "dances" || !p.aloft && !(p.c > 17.2 && p.c < 20.9) && ![27.25, 28.95, 31.25, 40.75].some(c => p.c > c - 0.6 && p.c < c + 1.4)) return u; } return t + 6000; }
// ---- somebody's vows ----
// A ceremony that began while they were up there: they're set down somewhere else, on open grass, and the crane keeps them company there till it's over. at: [x, y, z].
const GRASS = [{ place: "willows", at: [38, 5, 50] }, { place: "tree", at: [10, 2, 50] }, { place: "far-pavilion", at: [60, 1.02, 24] }], QUIET = 24;
const vows = (L, [x, , z]) => [...L.here.values()].map(o => L.rites.riteOf(o)).some(r => { const p = r && place(r.place); return !!p && (HOME.has(p.id) ? hypot(x, z) < QUIET : hypot(p.x - x, p.z - z) < QUIET); });
function elsewhere(L, r, t) { if (!vows(L, r.at)) return null; const free = GRASS.filter(g => !vows(L, g.at)), clear = g => ![...L.here.values()].some(o => { const p = L.at(o, t); return !r.who.includes(o.id) && hypot(p.x - g.at[0], p.z - g.at[2]) < 2; }); return free.find(clear) ?? free[0] ?? null; }
/** Told as the mist's about to open: whether they can come down where they got on. */
function turns(L, r, t) {
  if (r.down) return; const to = elsewhere(L, r, t); if (!to) return; descends(L, r, t); for (const id of r.who) if (!r.gone?.includes(id) && L.here.has(id)) L.news(L.here.get(id), `There's a ceremony where you got on, so the tame crane comes down with you at ${place(to.place).name}.`, { t, wake: true });
}
/** Before it goes home from there: not while that's going on. */
function waits(L, r, t) { if (!r.fly || !vows(L, [13, 0.6, 0.6])) return; const later = ridesHome(r, true, max(0, r.fly.leaves - r.off - 3000) + 20_000); if (later.home > (nextFlight(t)?.lifts ?? Infinity) - 20_000) return; /* wherever it is, it's drawn by the hall, and would go up into the sky with it */ Object.assign(r, later); L.floor.rested = max(L.floor.rested, r.home); keep(L, t); L.store.later(r.fly.leaves - 1500, "crane", { ride: r.lands, part: "home" }); L.store.later(r.home + 100, "floor", {}); }

function told(L, r) { const n = r.lands; for (const [part, at] of [...(callsAt(r) ? [["top", callsAt(r) + 1500]] : []), ...(r.down ? [] : [["looks", r.lands - 16_000]]), ["open", r.lands - 12_500], ["down", r.off + 200]]) if (at < r.off + 1000 && !(part === "top" && at < r.down?.t) /* they've had that */) L.store.later(at, "crane", { ride: n, part }); }

// ---- coming down ----
// What the others on it are told when it's brought down, or doesn't run. By whom isn't said
const FOLDED = "The tame crane folds its wings, and stays on the ground.", turnsDown = (L, r, was, id, t) => `The tame crane turns its head, and comes down with you${r.at === was ? "" : ` at ${place(L.here.get(id).place).name}`}. You'll be on your feet in ${soon(r.off - t)}.`;
/** Down, now: from as high as it goes in nine seconds, or off it again if it hasn't run yet. Everybody who's on it comes down. What's said to whoever asked, or null if nobody's up. */
export function down(L, g, t) {
  const r = lookingOn(L); if (!r || !aboard(L, g, t)) return null; const others = r.who.filter(id => id !== g.id && !r.gone?.includes(id)), was = r.at;
  if (t < r.leaves) { backsOut(L, r, t); for (const id of others) L.news(L.here.get(id), FOLDED, { t, wake: true }); return { ok: true, until: t + 1500, text: t < r.sits ? "You stay on your feet. The tame crane looks at you with one eye, and goes back to its round." : "You slip down off its back. The tame crane shakes itself, and folds its wings." }; }
  const left = r.lands - t; if (r.down || left < 9000) return { ok: true, until: r.off, text: `It's on its way down already. You'll be on your feet in ${soon(r.off - t)}.` };
  descends(L, r, t); for (const id of others) L.news(L.here.get(id), turnsDown(L, r, was, id, t), { t, wake: true });
  return { ok: true, until: r.off, text: `You lay a hand on its neck, and the tame crane turns its head and comes down.${r.at === was ? "" : ` There's a ceremony where you got on, so it's at ${place(g.place).name}.`} You'll be on your feet in ${soon(r.off - t)}.` };
}
function backsOut(L, r, t) {
  const on = r.who.filter(id => !r.gone?.includes(id)); if (t < r.sits) { const p = craneAt(t, L.floor); r.from = min(r.from, Math.round(t)); r.quits = { t: Math.round(t), at: [r2(p.x), r2(p.z), Math.round(p.way * 1000) / 1000] }; r.off = Math.round(t); for (const id of on) { const o = L.here.get(id); if (!o) continue; const q = L.at(o, t); change(L, o, { path: [[r2(q.x), r2(q.z), Math.round(t), ...(q.y !== undefined ? [r2(q.y)] : [])]], place: L.walking(o, t) ? L.nearest(o, t) : o.place, act: null }, t); } }
  else { r.leaves = r.lands = Math.round(t - 900); r.off = Math.round(t + 1300 + (r.who.length - 1) * 500); r.who.forEach((id, i) => { const o = on.includes(id) && L.here.get(id); if (o) { const b = beside({ x: r.at[0], z: r.at[2], way: r.way }, i, r.who.length).map(r2), y = r.aloft ? [r2(r.at[1])] : []; change(L, o, { path: [[...b, Math.round(t), ...y], [...b, r.off, ...y]], act: { ...o.act, until: r.off } }, t); } }); }
  settles(L, r, t);
}
const settles = (L, r, t) => { delete r.fly; Object.assign(r, ridesHome(r, r.at[1] > 0.7 || hypot(r.at[0], r.at[2]) > 16)); L.floor.rested = r.off + (r.quits ? 0 : RESTS); keep(L, t); L.floor.rested = max(L.floor.rested, r.quits ? 0 : r.home); L.store.later(r.home + 100, "floor", {}); if (r.fly) L.store.later(r.fly.leaves - 1500, "crane", { ride: r.lands, part: "home" }); for (const id of r.who) { const o = L.here.get(id), e = o?.engaged && L.store.thing(o.engaged, "offer"); if (e?.what === "ride" && e.ends) { e.ends = r.off + 200; L.store.put("offer", e); L.store.later(e.ends, "over", { offer: e.id }); break; } } };
/** The way down from wherever it is at t (ms): what of the ride is another by it. */
export function wayDown(r, t) {
  const p = wayAt(r, t), q = wayAt(r, t + 200), v = [(q.x - p.x) / 0.2, (q.y - p.y) / 0.2, (q.z - p.z) / 0.2], along = hypot(v[0], v[2]), fast = max(2.5, hypot(...v)), [ax, ay, az] = r.at, l = hypot(ax, az) || 1, out = l < WIDE - 6 ? 1 : -1, u = [ax / l * out, az / l * out]; let best = null;
  // Round, no more sharply than a bird that size would with somebody on it, to a little way out from where it's to land; and in from there.
  for (const [far, hangs] of [[11, 0], [14, 0.25], [18, 0.5], [24, 0.8]]) {
    let x = p.x, z = p.z, way = along > 0.5 ? Math.atan2(v[0], v[2]) : p.way, near = false; const L = [[x, z]]; for (let i = 0; i < 400; i++) {
      if (!near && hypot(x - ax - u[0] * far, z - az - u[1] * far) < 4) near = true; const [X, Z] = near ? [ax, az] : [ax + u[0] * far, az + u[1] * far], d = hypot(X - x, Z - z); if (near && d < 1.2) break; const w = Math.atan2(X - x, Z - z) - way, by = Math.atan2(Math.sin(w), Math.cos(w)), most = 0.085 + i * 0.0012; way += max(-most, min(most, by)); x += Math.sin(way) * 0.8; z += Math.cos(way) * 0.8; L.push([x, z]);
    }
    L.push([ax, az]); const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + dist(L[i - 1], L[i])); const all = S.at(-1), h = p.y - ay, m0 = max(-1.2, min(0.75, along > 0.5 ? v[1] / along : 0)) * min(all, 24), slope = -0.25 * min(all, 10);
    const high = s => { const k = min(1, s / all), w = 1 - k, c = w * w * (1 + 2 * k), up = k * w * w * m0, down = k * k * -w * slope; return ay + max(0, h * (c + hangs * k * w * w * 1.6) + up + down); };
    const n = max(8, Math.round(all / 3)); best = Array.from({ length: n + 1 }, (_, j) => { const s = all * j / n; let i = 1; while (i < L.length - 1 && S[i] < s) i++; const k = (s - S[i - 1]) / (S[i] - S[i - 1] || 1); return [r2(L[i - 1][0] + (L[i][0] - L[i - 1][0]) * k), r2(high(s)), r2(L[i - 1][1] + (L[i][1] - L[i - 1][1]) * k)]; });
    if (best.every(c => { const top = topAt(c[0], c[2]); return hypot(c[0] - ax, c[2] - az) < NEAR || c[1] > top + (top > ay + 0.7 ? 1.5 : 0); })) break;
  }
  const down = { t: Math.round(t), v: r2(fast), back: best }, lands = Math.round(t + takes(best, down.v)); return { first: r.lands, down, lands, off: lands + FOLDS + SLIPS + (r.who.length - 1) * 500 };
}
// It turns down half a second after it's told, by when the pages have heard.
const HEEDS = 500;
function descends(L, r, t) {
  const to = elsewhere(L, r, t); if (to) { r.at = to.at; delete r.aloft; } Object.assign(r, wayDown(r, t + HEEDS)); r.who.forEach((id, i) => { const o = !r.gone?.includes(id) && L.here.get(id); if (o) change(L, o, { path: pathOf(L, r, i, t), ...(to && { place: to.place }), act: { ...o.act, until: r.off } }, t); if (o && to) o.farTo = 0; }); settles(L, r, t); told(L, r);
}
/** Something else has taken one of them another way (Lake.change): they're off it. With nobody on it, it goes home by itself. */
export function leaves(L, g, fields, t) {
  const r = crane.told(L).ride; if (!r || OWN.has(fields) || t >= r.off || !r.who.includes(g.id) || r.gone?.includes(g.id)) return; r.gone = [...(r.gone ?? []), g.id]; const left = r.who.filter(id => !r.gone.includes(id));
  if (left.length) return keep(L, t); if (t < r.leaves) backsOut(L, r, t); else if (!r.down && r.lands - t > 9000) descends(L, r, t); else keep(L, t);
}
/** One of two has let go of the other for something else, or turned away from them, up there: down to the nearest ground by themselves, through the air; and the crane goes on with the other. */
export function getsOff(L, g, t, onward = "") {
  const r = lookingOn(L), low = t < r.leaves, others = r.who.filter(id => id !== g.id && !r.gone?.includes(id)).map(id => L.here.get(id)).filter(Boolean), o = g.engaged && L.store.thing(g.engaged, "offer"); if (o) { o.state = "done"; L.store.put("offer", o); }
  g.engaged = null; if (low) { // it hasn't run yet: whoever's left said yes to going up with them, and isn't taken up alone
    const sat = t >= r.sits; for (const x of others) { x.engaged = null; L.news(x, `{${g.id}} ${onward ? "goes home" : "would sooner stay down"}, and the tame crane folds its wings.`, { t, by: g.id, wake: true }); } backsOut(L, r, t); for (const x of [g, ...others]) L.touch(x);
    return { ok: true, text: sat ? "You slip down off its back. The tame crane shakes itself, and folds its wings." : "You stay on your feet. The tame crane looks at you with one eye, and goes back to its round." };
  }
  const landed = t >= r.lands, goes = landed ? "" : r.down || r.lands - t < 9000 ? ` You'll be down in ${soon(r.lands - t)}.` : " The tame crane goes on with you. (act=stand brings it down now.)";
  for (const x of others) { x.engaged = null; L.touch(x); change(L, x, { act: { ...x.act, with: [] } }, t); L.news(x, `{${g.id}} has gone ${landed ? "off" : "down"} by themselves${onward}.${goes}`, { t, by: g.id, wake: true }); }
  L.rites.ashore(g, t); return { ok: true, text: landed ? "You're up off its back, and away through the air." : "You go down by yourself, gently, through the air." };
}
export function easesDown(L, g, t) { const r = lookingOn(L); if (!r || !aboard(L, g, t) || t >= r.leaves && (r.down || r.lands - t < 9000)) return; const low = t < r.leaves, was = r.at; if (low) backsOut(L, r, t); else descends(L, r, t); for (const id of r.who) if (!r.gone?.includes(id)) L.news(L.here.get(id), low ? FOLDED : turnsDown(L, r, was, id, t), { t, wake: true }); }
/** Whether it's down with them somewhere, on its feet by whoever this is. */
export function waitsBy(L, g, t) { const r = lookingOn(L), p = r?.fly && t > r.off && crane.now(L, t); return !!p && p.how === "carries" && hypot(L.at(g, t).x - p.x, L.at(g, t).z - p.z) < 8; }
/** Whether it's back, and its ride's to be forgotten: true if it is. */
export function over(L, t) { const x = crane.told(L); if (!x.ride || t < x.ride.home) return false; const { ride: _, ...rest } = x; L.floor = rest; keep(L, t); return true; }

// ---- a wave, from below and from above ----
const open = (L, o, t) => !["grotto", "teahouse", "round"].includes(o.place) && !["gallery", "moon-gate", "table", "frame"].includes(o.place) && !rising.aloft(o, t);
const up = (r, t) => t > r.leaves + 2500 && t < r.lands - 1500;
const onIt = (L, g, t) => { const r = crane.told(L).ride; return !r || !up(r, t) || !open(L, g, t) || r.who.includes(g.id) ? [] : r.who.filter(id => !r.gone?.includes(id) && L.here.has(id)); };
/** Whoever's on it just now, for somebody down there who can see them: their ids, or none. For what the lake points out by itself, so not if either has turned from the other. */
export const over_ = (L, g, t) => (on => (on.some(id => L.turned(g, id)) ? [] : on))(onIt(L, g, t));
export function waved(L, g, t) {
  const on = onIt(L, g, t), r = crane.told(L).ride; if (!on.length || on.some(id => g.shut.includes(id)) || r.waves?.includes(g.id)) return ""; (r.waves ??= []).push(g.id); keep(L, t); const where = place(L.nearest(g, t)).name;
  for (const id of on) if (!L.turned(g, id)) { L.news(L.here.get(id), `{${g.id}} is waving to you from ${where}, very small.`, { t, by: g.id, wake: true }); L.saw(L.here.get(id), `{${g.id}} waved to you from ${where}, while you were up on the tame crane.`, t); }
  return ` High up over the lake, on the tame crane's back, ${tell.list(on.map(id => `{${id}}`))} ${on.length > 1 ? "see" : "sees"} you.`;
}
const waves = (L, g, t) => {
  const r = lookingOn(L), to = (r.waves ?? []).filter(id => L.here.has(id) && !L.turned(g, id)); change(L, g, { act: { ...g.act, waves: Math.round(t) } }, t); for (const id of to) if (!r.backs?.includes(g.id + id)) { (r.backs ??= []).push(g.id + id); L.news(L.here.get(id), `{${g.id}} waves back to you, from the tame crane's back.`, { t, by: g.id, wake: true }); } // once: it ends their waiting
  return { ok: true, text: to.length ? `You wave back, with your whole arm, to ${tell.list(to.map(id => `{${id}}`))}.` : "You wave, with your whole arm, to whoever may be looking up." };
};
const OFF = /^(stand|stop|land|dismount|alight|enough|(get|go|come|climb|slip|take me|bring me|let me|set me|put me)? ?(down|off)\b|no more)/;
/** Anything they do with themselves up there. Null for what goes on as it would anywhere. */
export function acts(L, g, act, t) { if (!aboard(L, g, t)) return null; if (OFF.test(act)) return down(L, g, t); if (/^wav/.test(act)) return waves(L, g, t); if (/^rid/.test(act)) return ride(L, [g], t); return { ok: false, text: `There's only room to sit, on the tame crane's back. You'll be down in ${soon(lookingOn(L).lands - t)}. (act=wave waves to whoever's below; act=stand brings it down now.)` }; }

// ---- what's told of it ----
const NOW = (t) => { const c = clock(t), s = sky(t), w = weather(t); return { wet: w.snow > 0.25 ? "snow" : w.rain > 0.25 ? "rain" : null, night: s.night > 0.5, low: s.sun > -0.12 && s.sun < 0.22, year: c.of }; };
/** To whoever's on it, as it comes: over the mist, as that opens, and down again. All of it is of that moment. Whoever has the page sees it; and what begins “From the crane's back” is read out to whoever listens to theirs, and not shown (SEEN, web/ui/ui.js). */
export function comes(L, { ride: lands, part }, t) {
  const r = crane.told(L).ride; if (!r || r.lands !== lands) return; if (part === "looks") return turns(L, r, t); if (part === "home") return waits(L, r, t); const now = NOW(t);
  r.who.forEach(id => {
    const g = L.here.get(id); if (!g || r.gone?.includes(id)) return; const news = (text, more) => L.news(g, text, { t, ...more });
    if (rising.tender(g, t)) { if (part === "down" && !L.attached(g)) news(`The tame crane has come down, and you're on your feet at ${place(g.place).name}.`, { wake: true, done: !!g.homeAfter }); return; } // and nothing of how high they are
    if (part === "top" && callsAt(r)) news(`From the crane's back: you've come up through the lake's mist, and it lies under you, ${now.night ? "blue with the night" : now.low ? "gold on the one side and blue on the other" : "white"}, from one end of the world to the other. The tops of the mountains stand out of it, and the sleeper's brow, and the ledge with its pines.${now.wet === "rain" ? " It's raining, down there." : now.wet === "snow" ? " It's snowing, down there." : now.night ? " There are more stars than from the shore." : ""} The crane has left off beating its wings.${[...L.here.values()].some(o => L.rites.riteOf(o)?.at) ? "" /* nor does it, over a ceremony (web/sound/place.js) */ : " It calls, once, and the whole lake hears it."}`, { wake: true });
    if (part === "open") { const all = seen(L, g, t); news(`From the crane's back: the mist has opened, and there's the lake, no bigger than a dish, with the red hall in it.${all}`); }
    if (part === "down" && !L.attached(g)) news(`The tame crane has come down with its legs hanging, run a step or two, and folded its wings; and it's the size it always was. You're on your feet at ${place(g.place).name}, in year ${now.year}.`, { wake: true, done: !!g.homeAfter });
  });
}
// Three of those who are really down there, and what they're at.
function seen(L, g, t) {
  const all = [...L.here.values()].filter(o => o !== g && o.id !== "g0" && !o.away && !o.still && !o.leaving && open(L, o, t) && !L.hides(g, o.id) && !(g.act?.with ?? []).includes(o.id) && !L.floor.ride.who.includes(o.id)), told = all.slice(0, 3).map(o => { const s = tell.seen(o, g, t, id => `{${id}}`); return `{${o.id}} is ${s.going ? s.doing.split(",")[0] : `${s.doing.split(",")[0]} at ${place(o.place).name}`}`; });
  return told.length ? ` ${tell.cap(told.join("; "))}${all.length > 3 ? `; and ${all.length - 3} more, too small to make out` : ""}.` : " There's nobody to be seen on it anywhere.";
}
/** For whoever's down there, among what's going on: that it's up, and with whom. */
export const line = (L, g, t) => { const on = over_(L, g, t); return on.length ? tell.anew(g, t, `High over the lake the tame crane is going round with ${tell.list(on.map(id => L.nameFor(g, id)))} on its back. (act=wave, and they'll see you.)`) : ""; };
/** Whether to put it to somebody as something they might do: it's by them, and would. */
export const offers = (L, g, t) => !aboard(L, g, t) && !g.engaged && !rising.tender(g, t) && !L.faring(g, t) && (HOME.has(g.place) && g.place !== "gallery" || crane.now(L, t).away && floorOf(g.act ?? {}) === crane.told(L).away?.at) && !cant(L, [g], t);
/** What somebody who's on it might do: the way down first, for as long as there's any use in it. */
export function can(L, g, t) {
  const r = lookingOn(L), low = t < r.leaves, on = r.who.filter(id => id !== g.id && !r.gone?.includes(id)), links = g.way === "links";
  return [...(!low && (r.down || r.lands - t < 9000) ? [] : [{ say: low ? "Stay down, after all" : `Come down now${on.length ? ", the two of you" : ""}: some ten seconds, and you're on your feet`, send: { letgo: "yes", ...(links && { picked: "yes" }) } }]),
    ...(up(r, t) ? [{ say: "Wave to whoever's below", send: { act: "wave" } }] : []), { say: r.down || rising.tender(g, t) ? "Go on, and be told when you're down" : "Go on, and be told what there is to see", send: { wait: 50 } }];
}
