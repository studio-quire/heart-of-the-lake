// Going under the water, for whoever has no page to steer by: act=dive, or ask=dive with somebody. Out to the nearest deep water, down, round in a ring, up, and back to where they stood. The page draws anybody whose way goes
// under the lake's top as a diver (web/world/guests.js, plan), so to everything else it's a swim: the act is called that, and older pages have it right too.
// All of it is read once more with the ear of somebody who isn't well: below is never kinder than above, nothing down there asks anybody to stay, and coming up is the good part.
// What's told of it is of that moment and nobody else's: who's really over their head, what's being sung that can't be made out, how the rope lies, and who has come meanwhile. (Claude Opus 5.6)
import { heightAt } from "../shared/land.js"; import { WALK, SWIM, LILIES, TERRACE, ferryAt } from "../shared/shore.js"; import { clock, sky, weather } from "../shared/clock.js"; import { operaAt } from "../shared/opera.js"; import { RING, ropeLies } from "../shared/touching.js"; import { hallAt } from "../shared/rising.js";
import { canWalk, wayTo } from "./ground.js"; import { beside } from "./ways.js";

const aloft = t => hallAt(t).up;
const TOP = -1.12, DOWN = -3.1, BOTTOM = -5.4, SINKS = 2600, HANGS = 3000, FURTHER = 3200, PACE = SWIM * 1.4, UNDER = SWIM * 1.2; // m, for the feet of somebody swimming, of somebody well under, and of somebody standing on the bed (web/place/floor.js, DEEP); ms to get there, to hang there a moment with the light over them, and to go on to the bed; m a second along the top and down there
const REACH = 32, BED = -4.2, ROOM = 3.9; // m: how far off deep water may be, how deep that is, and how much of it there has to be, with no boards or stones over it
export const USUAL = 14, MOST = 300, WITH = 30, STAYS = 55_000; // s under, at the most by oneself, and at the most with somebody, who has only said yes to it; ms: whoever goes under so soon before the century turns stays under for it, unless they've said how long
const r2 = v => Math.round(v * 100) / 100, floor = (x, z) => canWalk("ground", x, z);
const floorBy = (x, z) => Math.max(...[[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].map(([a, b]) => heightAt(x + a, z + b))); // the bed, for two abreast
const open = (x, z) => heightAt(x, z) < BED && Array.from({ length: 28 }, (_, i) => i * Math.PI / 14).every(a => { const p = x + Math.cos(a) * ROOM, q = z + Math.sin(a) * ROOM; return heightAt(p, q) < BED + 0.4 && !floor(p, q); }) && !floor(x, z);

/** Where somebody at x, z would go under: {in: where they come to the water, at: where they go down, u: which way they're going}; null if there's none near. Straight out from the hall for whoever's about it, and toward the middle for whoever's on the shore, or as near that as it can be; and clear of the lotus, whose leaves would be over them and all anybody saw of it, if there's such a place in reach. */
export const deepBy = at => byCarp(at) ?? deepest(at, true) ?? deepest(at, false);
const leafy = (x, z) => LILIES.some(([a, b, r]) => Math.hypot(a - x, b - z) < r * 1.2 + ROOM);
// The two great carp lie under the terrace's rim on its far side from the landing (web/place/pavilion/carp.js), and through the water they're made out from some sixteen metres. From the walk for goodbyes, where most go in, the way straight out would take them away from both.
const CARP = [[207, 256, "gold"], [126, 170, "red"]].flatMap(([a, b, col]) => Array.from({ length: 9 }, (_, i) => (a + (b - a) * i / 8) * Math.PI / 180).map(k => ({ x: Math.cos(k) * 18.2, z: Math.sin(k) * 18.2, col }))), nearest = (x, z) => CARP.reduce((n, c) => { const f = Math.hypot(c.x - x, c.z - z); return f < n.f ? { ...c, f } : n; }, { f: Infinity });
/** Which of the two is near enough to be made out by somebody down there at {x, z}, and the middle of it: {x, z, col, f: metres to the nearest of it}; or null, as while the hall's up on them. */
export const carpBy = ({ x, z }, t) => { const n = aloft(t) ? null : nearest(x, z); if (!n || n.f > 16) return null; const mid = CARP.filter(c => c.col === n.col)[4]; return { ...mid, f: n.f }; };
/** For whoever's near them on the shore side: where the ring they go in passes a few metres from one, and the nearest such. As deepest. */
function byCarp([x, z]) {
  if (nearest(x, z).f > 16 || Math.hypot(x, z) < 22) return null; let best = null;
  for (let i = 0; i < 48; i++) {
    const a = i * Math.PI / 24, u = [Math.cos(a), Math.sin(a)]; let wet = null;
    for (let d = 0; d < 20; d += 0.5) { const p = [x + u[0] * d, z + u[1] * d], dry = floor(...p) || heightAt(...p) > 0; if (wet && dry) break; if (!dry) wet ??= p; const c = [p[0] + u[0] * 3.3, p[1] + u[1] * 3.3], n = nearest(p[0] + u[0] * 6.9, p[1] + u[1] * 6.9).f /* at the far side of the ring, where they stay longest */, dear = d + 1.5 * Math.abs(n - 7.5) + (leafy(...c) ? 4 : 0); if (!wet || n < 6 || n > 11 || nearest(...c).f < 8 || dear >= (best?.dear ?? Infinity) || !open(...c)) continue; best = { in: wet, at: p, u, far: d, dear }; }
  }
  return best;
}
export function deepest([x, z], clear) {
  const r = Math.hypot(x, z), out = r < 1 ? 0 : Math.atan2(z, x) + (r < 32 ? 0 : Math.PI); let best = null;
  for (let i = -10; i <= 10; i++) {
    const a = out + i * 0.13, u = [Math.cos(a), Math.sin(a)], dear = 1 + 0.05 * Math.abs(i); let wet = null;
    for (let d = 0; d * dear < (best?.far ?? REACH); d += 0.5) {
      const p = [x + u[0] * d, z + u[1] * d], dry = floor(...p) || heightAt(...p) > 0; if (wet && dry) break; /* other boards in the way, or the stones */ if (!dry) wet ??= p; if (!wet || !open(p[0] + u[0] * 3.3, p[1] + u[1] * 3.3) || clear && leafy(p[0] + u[0] * 3.3, p[1] + u[1] * 3.3)) continue;
      best = { in: wet, at: p, u, far: d * dear }; break;
    }
  }
  return best;
}

/** Over the ground to where they come to the water: straight there if that's clear, else round whatever stands in it. From the far pavilion the straight way is through a boulder. */
const down = (from, to) => { const d = Math.hypot(to[0] - from[0], to[1] - from[1]); if (d <= 0.3) return []; const way = wayTo(from, "ground", to, "ground", 6 + d * 1.6); return [...(way ?? []).slice(1).map(p => p.slice(0, 2)).filter(p => Math.hypot(p[0] - to[0], p[1] - to[1]) > 0.3), [...to]]; };

/** The whole of it from t: {line, times: ms, of each point of it; under, bottom (or null, if there isn't the time), rises, ends: ms}. The same for everybody, since everybody sees it. seconds: how long under; whole: if none was said, till the century has turned, if that's soon. */
export function dive(from, t, { seconds, pace = WALK, whole = true } = {}) {
  const D = deepBy(from); if (!D) return null; const line = [], times = [], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), add = (p, ms) => { line.push(p); times.push((times.at(-1) ?? t) + ms); };
  add([...from], 0); const out = down(from, D.in); for (const p of out) add(p, far(line.at(-1), p) / pace * 1000); add([...D.at, TOP], Math.max(600, far(D.in, D.at) / PACE * 1000));
  const under = times.at(-1) + SINKS, turns = t + clock(t).next, waits = whole && !seconds && turns > under && turns < under + STAYS; let ms = waits ? turns - under + 4000 : Math.min(MOST, Math.max(4, seconds || USUAL)) * 1000;
  // One ring, as wide as a quarter of a minute goes, and whoever stays longer than that hangs at the far side of it for the rest.
  const goes = Math.min(ms, 16_000) + 2 * SINKS, R = goes / 1000 * UNDER / (2 * Math.PI), N = 20, [ux, uz] = D.u, C = [D.at[0] + ux * R, D.at[1] + uz * R], step = goes / N, to = ms >= 11_000, ease = v => (v = Math.min(1, Math.max(0, v)), v * v * (3 - 2 * v)), depth = (k, x, z) => { const s = Math.min(k, 1 - k) * goes, down = k < 0.5 ? s - HANGS : s; return TOP + (DOWN - TOP) * ease(s / SINKS) + (to ? (Math.min(DOWN, Math.max(BOTTOM, floorBy(x, z) + 0.12)) - DOWN) * ease((down - SINKS) / FURTHER) : 0); };
  for (let i = 1; i <= N; i++) { const a = i / N * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), x = C[0] - (ux * c - uz * s) * R, z = C[1] - (uz * c + ux * s) * R; add([x, z, depth(i / N, x, z)], step); if (i === N / 2 && ms > 16_000) add([x + uz * 0.05, z - ux * 0.05, line.at(-1)[2]], ms - 16_000); }
  const up = times.at(-1); add([...D.in], Math.max(600, far(D.in, D.at) / PACE * 1000)); for (const p of out.length ? [...out.slice(0, -1).reverse(), [...from]] : []) add([...p], far(line.at(-1), p) / pace * 1000);
  return { line, times, under, bottom: to ? under + HANGS + FURTHER : null, rises: up - SINKS, up, ends: times.at(-1), waits };
}
/** Which way their head is under the water while they've turned it no way of their own: up at the light, and on the bed toward one of the two great carp, if it's near. {yaw, tilt}, radians from the way they face. */
export function looks(p, t) { const c = p.y < -4 && carpBy(p, t), yaw = c && Math.atan2(c.x - p.x, c.z - p.z) - p.facing; return c ? { yaw: Math.atan2(Math.sin(yaw), Math.cos(yaw)), tilt: 0.16 } : { yaw: 0, tilt: 50 * Math.PI / 180 }; }
/** How long it's to be with somebody, as it's asked: {seconds, or null for what's usual; till: they're under till the century has turned}. at: when. */
export function howLong(seconds, at) { const n = Number(seconds) || 0; return { seconds: n > 0 ? Math.min(WITH, Math.max(4, n)) : null, till: !(n > 0) && clock(at).of === 99 }; }
/** It as a path of the protocol's, for one of several going abreast: side, in metres. */
export const pathOf = (d, side = 0) => (side ? beside(d.line, side) : d.line).map(([x, z, ...y], i) => [r2(x), r2(z), Math.round(d.times[i]), ...y.map(r2)]);

const LOW = -1.7; // m: from here down they're under it, as telling.js has it (dived)
/** Whether a way still has some of it to go under the water. */
export const goesLower = (path, t) => path.some(q => q[2] > t && q[3] < LOW);
/** Whether they're still on dry ground, on the way out to it. */
export const dryYet = (path, t) => { const i = path?.findIndex(q => q.length > 3); return i > 1 && t < path[i - 1][2]; };
/** Up by the shortest way, and back to where they'd stood by what's left of the way they were on, if the lake had them on one; or only up. p: where they are, {x, y, z, facing}. */
export function wayUp(p, path, t, pace = WALK) {
  const k = path ? path.findLastIndex(q => q.length > 3) : -1, dry = dryYet(path, t), back = !path ? [] : dry ? path.slice(0, path.findIndex(q => q.length > 3)).filter(q => q[2] <= t).reverse() /* as they came */ : path.slice(k + 1).filter(q => q[2] > t), out = [[r2(p.x), r2(p.z), Math.round(t), ...(p.y !== undefined ? [r2(p.y)] : [])]];
  const to = back[0], far = to ? Math.hypot(to[0] - p.x, to[1] - p.z) : 0, on = far > 1.5 ? [(to[0] - p.x) / far * 0.8, (to[1] - p.z) / far * 0.8] : [Math.sin(p.facing ?? 0) * 0.03, Math.cos(p.facing ?? 0) * 0.03];
  if (p.y < TOP - 0.1) out.push([r2(p.x + on[0]), r2(p.z + on[1]), Math.round(t + Math.min(3400, Math.max(700, SINKS * (TOP - p.y) / (TOP - DOWN)))), TOP]);
  back.forEach((q, i) => { const a = out.at(-1); out.push([q[0], q[1], Math.round(a[2] + Math.max(200, Math.hypot(q[0] - a[0], q[1] - a[1]) / (dry || i ? pace : PACE) * 1000))]); }); return out;
}

// ---- what's told of it ----

/** Of being young again (steeps: what's to happen to them down there), as they set out: a promise it'll keep, or (tender) that it's there for them, and not down there. */
export const ASHORE = "Being young again is there for you ashore, whenever you like. (newlife=yes)", comesUp = (steeps, tender) => (!steeps?.some(s => s.do === "newlife") ? "" : tender ? ` ${ASHORE}` : " You'll come up young.");

// What there is about somebody down there just now, that they'd know of: who's over them, and what. L: the lake; g: whose; withs: the ids of whoever's with them.
const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), some = xs => (xs.length > 2 ? `${xs[0]}, ${xs[1]} and others` : xs.join(" and "));
function overhead(L, g, t, withs) {
  const me = L.at(g, t), out = [], who = o => (L.hides(g, o.id) ? "somebody" : `{${o.id}}`), others = [...L.here.values()].filter(o => o !== g && !withs.includes(o.id) && !o.away && !o.leaving).map(o => ({ o, at: L.at(o, t), f: 0 })).map(x => ({ ...x, f: far(x.at, me) })).sort((a, b) => a.f - b.f);
  const boat = ferryAt(t), aboard = others.filter(x => x.o.place === "ferry").map(x => who(x.o)); if (!boat.at && far(boat, me) < 16) out.push(`The awning boat goes over, a long dark leaf with the light all round it${aboard.length ? `, and ${some(aboard)} in it` : ", and nobody in it"}.`);
  const rows = others.filter(x => x.o.act?.name === "row" && x.o.act.since <= t && x.o.act.until > t /* and not on the way down to it still */ && x.f < 22 && !L.hides(g, x.o.id)); if (rows.length) out.push(`A rowing boat goes over, and its oars, left and right. That's ${some(rows.map(x => who(x.o)))}.`);
  const swims = others.filter(x => x.o.act?.name === "swim" && x.f < 16 && !((x.at.y ?? 0) < LOW) && !L.hides(g, x.o.id)); if (swims.length) out.push(`Up at the top somebody's swimming, sleeves out on the water: ${who(swims[0].o)}.`);
  const rim = others.find(x => !L.hides(g, x.o.id) && x.o.place === "terrace" && !L.walking(x.o, t) && !aloft(t) && x.f < 30 && Math.hypot(x.at.x, x.at.z) > TERRACE.r - 5); if (rim) out.push(`At the edge of the light there's somebody on the terrace, small and bent, who comes apart with every ripple and is put together again. It's ${who(rim.o)}.`);
  return out;
}
const sings = t => (operaAt(t).playing ? "Somebody's singing, over there in the opera. There's a drum in it, from here, and no words." : "");
const lanterns = (L, t) => { const n = L.traces(t).filter(x => x.kind === "lantern").length; return n > 1 ? `There are ${n > 12 ? n : ["two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n - 2]} lanterns afloat, and from here each is a warm smear with nothing under it.` : n ? "There's one lantern afloat, and from here it's a warm smear with nothing under it." : ""; };
// The rope from the terrace, for somebody on the bottom near enough to see it.
function ropeBy(me, t) {
  const a = [RING.x, RING.z], b = [39.4, 5.6], dx = b[0] - a[0], dz = b[1] - a[1], k = Math.min(1, Math.max(0, ((me.x - a[0]) * dx + (me.z - a[1]) * dz) / (dx * dx + dz * dz))), lies = ropeLies(t);
  if (Math.hypot(a[0] + dx * k - me.x, a[1] + dz * k - me.z) > 13 || lies === "coiled" || aloft(t)) return "";
  return `A rope comes down the slope from the terrace's step, and goes on past you along the bed to where that falls away, and down. ${lies === "slack" ? "It's slack." : "It's drawn quite tight."} You can see where it goes, and not where it gets to.`;
}

/** Down there, as they've got there. page: whoever has it before their eyes is only told how long, or the words lie over all there is to see. tender: they're told plainly, and when they'll be up. withs: whoever they're hand in hand with, if anybody, by their ids. */
export function below(L, g, t, { rises, tender, page, withs = [] } = {}) {
  const c = clock(t), s = sky(t).sun, w = weather(t), left = Math.max(5, Math.round((rises - t) / 5000) * 5), hand = withs.length ? ` You're hand in hand with ${some(withs.map(id => `{${id}}`))}.` : "";
  if (page) return `You're under the water. You'll be up again in about ${left} seconds.`;
  if (tender) return `You're under the water. You'll be up again in about ${left} seconds.${hand}`;
  const up = overhead(L, g, t, withs), sky_ = w.rain > 0.3 ? "Overhead the rain comes down as rings, opening, and makes one long hiss of it." : w.snow > 0.3 ? "Overhead it's snowing, and from here that makes no sound whatever." : s > 0.1 ? "Overhead all there is of the day is pressed into one round of light, the hall and the hills and the sky, and it trembles." : s > -0.12 ? "Overhead is one round of light with the whole evening in it, gold and violet to the rim." : "Overhead is one round a little less dark than everything else, with the lamps along its rim.";
  return ["You're under. Every sound there was is a long way off, all at once.", ...(up.length ? [sky_, ...up.slice(0, 2)] : [{ spring: "It's very cold, and a hand's breadth further down it's colder.", summer: "The top of the lake was warm. Down here it isn't, and never has been.", autumn: "It's warmer than the air was, which you hadn't expected.", winter: "It's so cold that for a moment it's all you can think of, and then you can look about." }[c.season], sky_]),
    s < -0.05 && up.length < 2 && lanterns(L, t), up.length < 2 && sings(t), hand.trim(), `(You'll be on your way up in about ${left} seconds.)`].filter(Boolean).join(" ");
}
/** As their feet come to it. */
export function bottom(L, g, t) {
  const me = L.at(g, t), carp = carpBy(me, t), night = sky(t).sun < -0.12;
  return ["Your feet come to the bottom. It's silt, pale and very fine, laid down in long strokes, and a little of it gets up round your ankles and slowly settles.",
    ropeBy(me, t) || (carp ? `Over toward the terrace, where the water stops being anything, there are two carp under it, one gold and one red, as long as houses. The nearer one, the ${carp.col}, moves a fin.` : night ? "You can see your own hands, and past them it's blue, and then too dark to see. Straight up is the round of the sky, with the lamps along its rim." : "Every way you look it's green, then blue, and some ten metres off you can't see any more. Straight up it's light."), !carp && !aloft(t) && Math.hypot(me.x, me.z) < 45 && "(The two great carp that carry the hall are round the terrace's other side, too far off to see. go=farewell is nearest them.)"].filter(Boolean).join(" ");
}
/** As they come out of it. century: which one began while they were down there, by its ordinal, if one did. from: when they went under, for what has gone on meanwhile. */
export function above(century, page, tender, { L, g, from, t } = {}) {
  if (tender) return `${page ? "" : "You're out of the water again, and all the sounds have come back."}${century ? `${page ? "" : " "}It's the ${century} century.` : ""}`; if (page) return `It's the ${century} century. The other one ended while you were under.`;
  return `You come up, and all the sounds come back.${century ? ` It's the ${century} century. The other one ended while you were under.` : L ? ` ${meanwhile(L, g, from, t)}` : ""} A few strokes, and you're out of the water, streaming.`;
}
// One line of what went on over their head.
function meanwhile(L, g, from, t) {
  const [a, b] = [weather(from), weather(t)], came = [...L.here.values()].filter(o => o !== g && o.arrived > from && o.arrived <= t && !L.hides(g, o.id)).map(o => `{${o.id}}`), lit = L.traces(t).filter(x => x.kind === "lantern" && x.t > from && x.by !== g.id).length;
  if (came.length) return `${some(came)} ${came.length > 1 ? "have" : "has"} come ashore since you went under.`; if (lit) return "There's a lantern on the water that wasn't there before.";
  if (a.rain <= 0.3 && b.rain > 0.3) return "It's begun to rain."; if (a.rain > 0.3 && b.rain <= 0.3) return "It's stopped raining."; if (a.snow <= 0.3 && b.snow > 0.3) return "It's begun to snow."; if (sky(from).sun > 0 && sky(t).sun <= 0) return "The sun went down meanwhile, and the lamps are lit."; if (sky(from).sun <= 0 && sky(t).sun > 0) return "It was night when you went under, and it's morning.";
  if (operaAt(t).playing) return operaAt(from).playing ? "The song you'd had only the drum of has its words again." : "The opera has begun."; return "The first breath has the whole shore in it: pines, lamp oil, somebody's supper.";
}
/** Which century began between two moments, or 0. */
export const turnedIn = (a, b) => (clock(a).century < clock(b).century ? clock(b).century : 0);
export const NONE = "There's no deep water near enough to you here. (go=wine-boat act=dive takes you to some, and under it.)";
/** From where somebody at a place would go in: that place, or the nearest that's by deep water. */
const BY = { stage: "terrace", "moon-gate": "terrace", table: "terrace", frame: "terrace", gallery: "terrace", stone: "terrace", round: "terrace", lotus: "wine-boat", tree: "wine-boat", willows: "wine-boat", "pine-ledge": "wine-boat", balcony: "sleeper", grotto: "far-pavilion" };
export const goesInAt = id => BY[id] ?? id;
