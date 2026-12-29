// Whoever has heard somebody name a place has the finished line for going there with them, hand in hand: they may not want the way so much as to go with somebody. It stands under the words, if they were to them; and if they were to nobody,
// one or two of those who are about and looking have it among what they could do. It's offered once for each place and person, never of anybody who has asked for quiet or has company already, and whether anything was being asked for is left
// to whoever reads it. (Claude Opus 5.6.)
import { YEAR } from "../shared/clock.js";
import { place } from "../shared/shore.js";
import { placeSaid, reeveSaid } from "../shared/along.js"; import { nookOf } from "../shared/nooks.js";
import { said } from "./small.js"; import { whereabouts } from "../shared/onmap.js";
import { there } from "./aloud.js";
import * as spots from "./spots.js";

const LATELY = 3 * YEAR, FEW = 2, line = (id, p) => ({ ask: "walk", with: id, place: p });

// They could go: they're both about, one of them at least isn't there or on the way, and neither has asked the other already. What asks the database of all that's lately happened comes last, since this is gone through in every answer.
// p: a place's id; or a mark's on the guests' map, with the mark.
function could(L, g, o, p, t, mark) {
  return !!o && !(mark ? Math.hypot(L.at(o, t).x - mark.x, L.at(o, t).z - mark.z) < (mark.re ? 2.5 : 6) /* Reeve's on the terrace, where most who ask for them are standing */ : o.place === p) && !L.rites.busy(g) && !g.quiet && g.place !== "ferry" && o.place !== "ferry" && !L.turned(g, o.id) && !L.offersOf(o, "open").some(x => x.goes) && there(L, o, t);
}
const key = (o, p, said) => `${said}${o.id} ${p}`, had = (g, o, p, said = "") => !!g.along?.includes(key(o, p, said)) || !said && !!g.along?.includes(key(o, p, "to ")), once = (g, o, p, said = "") => { g.along = [...(g.along ?? []), key(o, p, said)].slice(-40); };

/** What's named in it: a place of the lake's, {p, name}; or if there's none, a spot some guest has named, {p, name, mark}; or Reeve, whom people ask to be brought to. A spot's name never stands without whose it is. */
const where = (L, g, o, words) => { const p = placeSaid(words), r = reeveSaid(words) && nookOf("reeve"); if (p && p !== r?.place /* "to Reeve, on the terrace" */) return { p, name: place(p).name }; const m = !r && o && spots.saidOf(L, words, g, o); return r ? { p: r.id, mark: r, own: true, name: r.name } : m && { p: m.x.id, mark: m.x, name: L.render(`the spot {${m.x.by}} named ${said(m.x.by, m.name)}, ${whereabouts(m.x)}`, g) }; };
/** Every place, or spot on the guests' map, that o has named since then to g, or to nobody by name in g's hearing: their ids. */
export const namedSince = (L, g, o, t) => new Set(L.store.aroundNow(t).filter(e => e.id === o.id && (e.to ? e.to === g.id : e.hears.has(g.id))).map(e => where(L, g, o, e.words)?.p).filter(Boolean));
/** For words said to g: where they'd be going, or null. "Show me the way" is about the place they named a moment before. */
export function under(L, g, id, t) {
  const o = L.here.get(id); if (!o) return null; const to = L.store.aroundNow(t - LATELY).filter(e => e.id === id && (!e.to || e.to === g.id)).map(e => where(L, g, o, e.words)).filter(Boolean).at(-1), p = to?.p;
  if (!p || had(g, o, p, "to ") || !could(L, g, o, p, t, to.mark)) return null; once(g, o, p, "to "); return { place: p, name: to.name, ...(to.mark && !to.own && { guests: true }), send: line(id, p) };
}
/** Of what's been said to nobody by name in g's hearing in the last two minutes: {say, send}, or null. */
export function can(L, g, t) {
  const told = (L.alongTo ??= new Map());
  for (const e of L.store.aroundNow(t - 2 * YEAR).filter(e => !e.to && e.id !== g.id && e.hears.has(g.id)).reverse()) {
    const o = L.here.get(e.id), at = where(L, g, o, e.words), p = at?.p, to = told.get(e.n) ?? new Set(); if (!p || !o || to.size >= FEW || had(g, o, p) || !could(L, g, o, p, t, at.mark)) continue;
    once(g, o, p); to.add(g.id); told.set(e.n, to); if (told.size > 60) told.delete(told.keys().next().value);
    return { say: `Take ${L.nameFor(g, e.id)} to ${at.name}, hand in hand, if that's what they were wanting: they're asked first, and need only say yes`, send: line(e.id, p) };
  }
  return null;
}
