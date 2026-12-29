// Somebody new says hello, to two or three figures and then to everybody, has nothing back, and goes home, since whoever they'd spoken to is between two looks, or at a page nobody's at.
// So what somebody new has said that nobody has taken up is held out again to one or two who heard it and are really stirring (their words, and a way over), and the newcomer is shown somebody who's there now, as on landing.
// Nobody's told that anybody was sent, or that somebody waits. Counted from who spoke to whom, and nothing read in the words. (Claude Opus 5.6.)
import { YEAR } from "../shared/clock.js";
import * as tell from "./telling.js";
import { there, idle } from "./aloud.js";

const NEW = 100 * YEAR, BACK = 10 * YEAR, TALK = 5 * YEAR;      // how long ashore somebody's new; how far back is looked; and who has been in talk with them so lately is company
const OTHERS = 45_000, DEAF = 20_000, OVER = 8 * YEAR, SOON = 45_000; // unanswered so long, others are told (sooner if whoever it was to isn't looking); and for so long after the last they said; and how soon they're shown somebody themselves
const PASSED = 30_000;                                            // whoever has been told of somebody else in the last REST waits so much longer than the others, or it's always the two who look oftenest
const REST = 3 * YEAR, TURN = 90_000, HAS = 3 * YEAR, FEW = { page: 2, words: 1 }, TURNS = 2;     // to so many at a time, and so many times; and how long a page that has been given it has it still. (Two pages, since a page that's given it mayn't be free to show it.)

/** What o has said that nobody has answered: {since, last: {n, t, words, to, hears}, to: whom they said it to}, or null. Not to their own agent or whom they're bound to, nor while somebody they've been in talk with is still about. */
export function unanswered(L, o, t) {
  if (o.visits !== 1 || t - o.arrived > NEW || tell.saysTheyre(o) === "agent" || !L.attached(o)) return null;
  const all = L.store.aroundNow(t - BACK), theirs = new Set([...L.doings.bondsOf(o).map(b => b.id), ...[...L.here.values()].filter(x => x.asker === o.id).map(x => x.id)]);
  const calling = words => [...theirs].some(id => (x => x && (L.calls(words, x) || L.hails(words, x)))(L.here.get(id)));
  const own = all.filter(e => e.id === o.id), mine = own.filter(e => /\p{L}/u.test(e.words) && !(e.to ? theirs.has(e.to) : calling(e.words))); if (!mine.length) return null;
  // An answer is said to them, or has their name in it, or nobody else to hear it; or it's what whoever they spoke to said next, to nobody by name.
  const back = all.filter(e => e.id !== o.id && (e.to ? e.to === o.id : e.hears.has(o.id) && (e.near.length === 1 || L.calls(e.words, o) || own.some(m => m.to === e.id && m.n < e.n && e.t - m.t < 3 * YEAR))));
  const open = mine.filter(m => !(m.n < back.at(-1)?.n)); if (!open.length) return null;
  // Asked to dance, or already dancing, is answered.
  if (o.engaged || L.offersOf(o, "open").some(x => x.from !== o.id) || new Set([...L.here.values(), ...own.filter(m => m.to && !L.here.has(m.to)).map(m => L.anyone(m.to))].filter(x => x?.shut?.includes(o.id)).map(x => L.ipOf(x.id) ?? x.id)).size > 1) return null;
  // Company is whoever they've gone on speaking with: a welcome they said nothing to isn't that.
  const still = L.stillness(t); if (back.some(e => t - e.t < TALK && own.some(m => m.to === e.id && m.n > e.n) && (p => p && !p.away && !p.leaving && !p.still && !still(p))(L.here.get(e.id)))) return null;
  return { since: open[0].t, last: open.at(-1), to: [...new Set(open.map(m => m.to).filter(Boolean))] };
}

/** Whether whoever they last spoke to by name isn't looking, so there's no answer to wait for. */
const deaf = (L, x, t) => { const o = x.last.to && L.here.get(x.last.to); return !!x.last.to && (!o || !!o.away || !!o.still || !!L.stillness(t)(o)); };

/** Whom they've spoken to for nothing, if it's time they were shown somebody who's there: a while after the last they said, or at once if whoever that was to isn't looking. Or null. */
export function again(L, g, t) {
  const x = unanswered(L, g, t); return x && (deaf(L, x, t) || t - x.last.t > SOON) ? x.to : null;
}

/** Of everybody new, what's to be held out to others just now. */
function open(L, t) {
  if (L.hellos?.t > t - 1500 && L.hellos.t <= t) return L.hellos.all; const all = [];
  for (const o of L.here.values()) { const x = o.visits === 1 && unanswered(L, o, t); if (x && t - x.since >= (deaf(L, x, t) ? DEAF : OTHERS) && t - x.last.t < OVER && there(L, o, t) && L.store.stands(x.last.n, t)) all.push({ ...x, id: `hello ${o.id}`, by: o.id }); }
  return (L.hellos = { t, all }).all;
}
/** The one that's for g, or null. how: "page", or "words" for whoever comes by requests. */
function forOne(L, g, t, how) {
  const all = open(L, t); if (!all.length || g.quiet || L.stillness(t)(g)) return null; const x = all.find(x => x.by !== g.id && !x.to.includes(g.id) && x.last.hears.has(g.id) && !L.turned(g, x.by) && mayTell(L, g, x.by, t, how) && (t - x.since > OTHERS + PASSED || !lately(L, g, x.by, t))); return x && idle(L, g, t, { walking: true }) ? x : null;
}
// By who said it, and not by what: whoever's been told of somebody isn't told again as they say more. Kept in memory only.
const toldOf = (L, by) => { const all = (L.helloTo ??= new Map()); if (!all.has(by)) { all.set(by, []); if (all.size > 60) all.delete(all.keys().next().value); } return all.get(by); };
const mayTell = (L, g, by, t, how) => { const had = toldOf(L, by), mine = had.find(x => x.id === g.id); if (mine) return how === "page" && t - mine.t < HAS; const same = had.filter(x => x.how === how); return same.length < FEW[how] * TURNS && same.filter(x => t - x.t < TURN).length < FEW[how]; };
const lately = (L, g, by, t) => [...L.helloTo ?? []].some(([id, had]) => id !== by && had.some(x => x.id === g.id && t - x.t < REST));
export const told = (L, g, by, t, how) => { const had = toldOf(L, by); if (!had.some(x => x.id === g.id)) had.push({ id: g.id, t, how }); };

const quoted = x => ([...x.last.words].length > 400 ? `${[...x.last.words].slice(0, 400).join("")}…` : x.last.words);
/** For the page, in the place of a song or a hand on the door (web/ui/aloud.js). */
export function forPage(L, g, t) { const x = forOne(L, g, t, "page"); if (!x) return null; told(L, g, x.by, t, "page"); return { id: x.id, kind: "hello", by: x.by, n: x.last.n, words: quoted(x) }; }
/** Among what they could do: {say, send, quote, by}, or null. Whoever shows it says so (told). */
export function can(L, g, t) {
  const x = forOne(L, g, t, "words"), to = x?.last.to; if (!x) return null;
  return { say: `Speak to ${L.nameFor(g, x.by)}, who's new here, and said ${quoted(x) ? "this" : "something"}${to && !L.hides(g, to) && L.here.has(to) ? ` to ${L.nameFor(g, to)}` : ""} a little while ago`, send: { say: "…", to: x.by }, quote: quoted(x), by: x.by };
}
