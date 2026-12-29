// What somebody has just done that has room for another in it, said to whoever's standing about. It's only ever of a real thing, just now, that its doer is there for and has no company in yet: what's going well by itself needs no telling, and two who
// have gone off somewhere to be together aren't to be sent anybody. Mostly there's nothing, and nothing's said. (Claude Opus 5.6.)
// The page is given it with its news and chooses its own moment (web/ui/aloud.js); whoever comes by requests has it among what they could do (Doings.can).
import { YEAR } from "../shared/clock.js";
import { SONGS_OPEN, SLEEPER } from "../shared/shore.js";
import { floorOf } from "../shared/dance.js"; import { dances } from "./dancing.js";
import * as rising from "./rising.js";
import * as songs from "./songs.js";
import * as sleeper from "./sleeper.js";
import * as tell from "./telling.js";
import { hearing } from "./foryou.js";

const SETTLES = 40_000, TWO = 90_000, LATELY = 15 * YEAR;        // a song's left alone at first, for whoever's near, and for its maker to go on; a hand on the door for longer, if somebody's there with them, who may have a thumb to find the other with; and after so long a song isn't news

// Whoever did it is really there still, and hasn't asked for quiet.
export const there = (L, o, t) => !!o && L.here.has(o.id) && !o.away && !o.still && !o.leaving && !o.parting && !o.barred && !o.quiet && !o.engaged && L.stillness(t)(o) < 4;
const spoken = (L, o, t, type) => L.store.rows("SELECT 1 FROM events WHERE type = ? AND until > ? AND doc LIKE ? LIMIT 1", type, t, `{"id":"${o.id}"%`).length > 0;
/** Only whoever has been talking here themselves: some come to be somewhere without a word. */
export const named = (L, o, t) => spoken(L, o, t, "say");
export const at = (L, id, but, t) => { const still = L.stillness(t); return [...L.here.values()].some(o => o !== but && o.place === id && !o.away && !o.still && !o.leaving && still(o) < 5); };          // or on the way there; a page left open is no company

/** What there is, just now: [{id, kind, by, named, n, place}]. For most of a day, none. */
export function open(L, t) { return (L.aloud?.t > t - 1500 && L.aloud.t <= t ? L.aloud : (L.aloud = { t, all: find(L, t) })).all; } // every page asks, twice a minute
function find(L, t) {
  const out = [], add = (o, x) => there(L, o, t) && out.push({ ...x, by: o.id, named: named(L, o, t) /* wherever they've got to since, which isn't said */ });
  if (SLEEPER) { const o = sleeper.holding(L, t); if (o && t > o.act.since && (!at(L, "sleeper", o, t) || t - o.act.since > TWO)) add(o, { id: `door ${o.id} ${o.act.since}`, kind: "door", place: "sleeper" }); }
  if (SONGS_OPEN) { const x = songs.waiting(L, t), o = x && L.here.get(x.by); if (o && t - x.t > SETTLES && t - x.t < LATELY && !at(L, "songs", o, t)) add(o, { id: `song ${x.id} ${x.n}`, kind: "song", place: "songs", n: x.n, in: x.in }); }
  // A dance somebody has begun away from the two floors, once it's for company: two who have gone off somewhere to dance have theirs.
  for (const d of dances(L, t)) if (d.on?.here && d.them.length > 2 && t - Math.max(...d.them.map(o => o.act.since)) > 4000) { const o = d.them.find(o => there(L, o, t)); if (o) add(o, { id: `dance ${d.at}`, kind: "dance", at: d.at, place: o.place, others: d.them.map(o => o.id) }); }
  return out;
}

/** The first of them that's for this one, or null: not what they've a part in. */
export function forOne(L, g, t, all = open(L, t), words = false /* by requests, somebody at the doors has to be told there's a hand on one; on the page they see it */) {
  if (!all.length || g.quiet || rising.up(t) || rising.next(g, t)?.day /* on the hall, as it's about to go up */) return null;
  return all.find(x => x.by !== g.id && !L.turned(g, x.by) && !(x.kind === "dance" && (words /* it's among the dances they're told of (Doings.can) */ || x.others.some(id => id === g.id || L.turned(g, id)))) && !(words && x.kind === "door" ? false : g.place === x.place || x.place === "sleeper" && g.place === "balcony") && !(x.kind === "song" && (x.in.includes(g.id) || g.bound?.light))) ?? null;
}
/** Whether somebody who comes by requests is standing about: not on the way anywhere, in the middle of anything with anybody, or in talk. Dancing by oneself is standing about. walking: somebody strolling about counts too, since nobody has to stand still to be told of company. */
export function idle(L, g, t, { walking } = {}) {
  const a = g.act; return !g.away && !g.leaving && !g.parting && !g.engaged && !g.plan.length && !g.care && g.place !== "ferry" && (walking || !L.faring(g, t)) && !(a && a.name !== "sit" && !(a.ring !== undefined && L.doings.dancers(t, floorOf(a)).length === 1))
    && !L.offersOf(g, "open").length && !hearing(L, g, t).withWhom(2 * YEAR).size;
}

const more = n => (n === 1 ? "One more would make it whole" : `There's room for ${tell.count(n)} more in it`);
/** Somebody has been told. Whoever's song it is hears so, once: they may like to stay a while. (Whoever has a hand on the door has been told as much already.) */
export function said(L, g, id, t) {
  const x = open(L, t).find(x => x.id === id), o = x && L.here.get(x.by); if (!o || x.kind !== "song" || o.aloud === id || x.by === g.id || L.turned(g, o.id)) return; o.aloud = id; L.touch(o);
  L.news(o, "Somebody who was standing about has been told that there's room in your song.", { t });
}
// To a few at a time, and only to whoever's standing about: every page asks twice a minute, and they'd all be given the one song at once. Whoever has been given it keeps it, and after a while it's others' turn.
const FEW = 3, TURN = 90_000;
function theirTurn(L, g, id, t) {
  const all = (L.aloudTo ??= new Map()), had = all.get(id) ?? new Map(); if (had.has(g.id)) return true; if ([...had.values()].filter(s => s > t - TURN).length >= FEW || L.stillness(t)(g) > 3 /* a page left open would use up a turn */ || !idle(L, g, t, { walking: true })) return false;
  had.set(g.id, t); all.set(id, had); if (all.size > 20) all.delete(all.keys().next().value); return true;
}
/** For the page, which has its own words for it. */
export const forPage = (L, g, t) => { const x = forOne(L, g, t); return x && theirTurn(L, g, x.id, t) ? { id: x.id, kind: x.kind, by: x.named ? x.by : null, n: x.n, ...(x.kind === "dance" && { place: x.place, at: x.at }) } : null; };
/** For whoever comes by requests: what they could do. */
export function can(L, g, t) {
  const x = forOne(L, g, t, undefined, true); if (!x || !idle(L, g, t)) return null; const who = x.named ? L.nameFor(g, x.by) : "somebody";
  return x.kind === "door" ? { say: `Put your hand on the other of the sleeper's doors${["sleeper", "balcony"].includes(g.place) ? "" : ", across the water"}: ${who} has one on the first just now, and they only open for two`, send: { touch: "doors" }, id: x.id }
    : { say: `Go to the song stage, on the west shore, where ${who} has ${x.n === 4 ? "begun" : "gone on with"} a song. ${more(x.n)}`, send: { go: "songs" }, id: x.id };
}
