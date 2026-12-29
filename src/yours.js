// Somebody's own people: whom they've married, their kin and friends, with where they are or the day they were here, for the top of Find (web/ui/yours.js) and `look at=yours`. (Claude Opus 5.6)
// 
// Some of them won't be back, and nobody may ever say so. So it's told of everybody the same way: what they are to each other, which stays true, and the day they were here, which is only a day.
//   - Never how long ago, nor that somebody hasn't been back, nor that they're waited for or waiting.
//   - "Was here on 27 December", and never "last here": that would sound like an ending.
//   - Whoever this guest has turned from isn't here, nor whoever has laid their part of it down, or whose part this one has (Doings.bondsOf), nor anybody the keeper has turned away.
import { place } from "../shared/shore.js";
import { limitOf } from "./check.js"; import * as trail from "./trail.js";

const KINDS = ["marriage", "kinship", "friendship"], HOUR = 36e5, DAY = 24 * HOUR, MOST = 60;

const ashore = (L, o) => L.here.has(o.id) && !o.leaving;
export function wasHere(L, g, o, t, bond) { return ashore(L, o) ? t : o.shut?.includes(g.id) ? Math.max(o.shutOn?.[g.id] ?? 0, o.shutSeen?.[g.id] ?? 0) || (bond?.t ?? o.first) : o.left || o.seen || o.first; }
export function parted(L, g, t) { for (const o of L.here.values()) if (o !== g) { if (g.shut.includes(o.id)) (g.shutSeen ??= {})[o.id] = t; if (o.shut.includes(g.id)) { (o.shutSeen ??= {})[g.id] = t; L.keep(o); } } }

/** [{o, kind, page}]: whoever's married to them first; of the others, those ashore first, and then whoever was here the latest. Two who are bound in more ways than one are what they're nearest by. */
export function people(L, g, t) {
  const all = new Map(); for (const kind of KINDS) for (const { id, page } of L.doings.bondsOf(g, kind)) { const o = !all.has(id) && !g.shut.includes(id) && L.anyone(id); if (o && !o.barred) all.set(id, { o, kind, page, was: wasHere(L, g, o, t, page) }); }
  return [...all.values()].sort((a, b) => (b.kind === "marriage") - (a.kind === "marriage") || ashore(L, b.o) - ashore(L, a.o) || b.was - a.was);
}
/** Three things a day from one guest are kept for somebody who isn't ashore (Doings, gift), and three more once they've been back: a day's, and not three for good, so that somebody whose people are gone can go on writing to them. */
export const full = (L, g, o, t = Date.now()) => { const since = Math.max(wasHere(L, g, o, t), t - DAY); return !L.here.has(o.id) && (g.gave ?? []).filter(x => x.to === o.id && x.t > since).length >= 3; };
/** Whether that's one of theirs: a letter to them may be as long as anything said (Doings, gift). */
export const isTheirs = (L, g, o) => people(L, g, Date.now()).some(x => x.o.id === o.id);

/** For the page, with the chest. was: to the hour, since nobody needs it nearer. */
export const forPage = (L, g, t) => people(L, g, t).slice(0, MOST).map(({ o, kind, page, was }) => ({ id: o.id, name: L.nameFor(g, o.id), is: kind, page: page.id, since: page.t, was: Math.floor(was / HOUR) * HOUR, ...(full(L, g, o) && { full: true }) }));

const day = (at, t) => { const n = Math.floor(t / DAY) - Math.floor(at / DAY); return n < 1 ? "earlier today" : n === 1 ? "yesterday" : `on ${dated(at, t)}`; }, dated = (at, t) => new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC", ...(t - at > 300 * DAY && { year: "numeric" }) });
const where = (L, o, was, t) => (ashore(L, o) ? `Ashore now, at ${place(o.place).name}${o.away ? ", though not answering just now" : ""}.` : `Was here ${day(was, t)}.`);
const IS = { marriage: "whom you married on", kinship: "your kin since", friendship: "your friend since" };

/** look at=yours. For whoever comes back with no memory of its own, this is who its people are, so whoever asked it here is with them. */
export function look(L, g, t) {
  const all = people(L, g, t), by = g.asker && !all.some(x => x.o.id === g.asker) && !L.hides(g, g.asker) && L.anyone(g.asker);
  const bound = [...all.slice(0, MOST).map(({ o, kind, page, was }) => `- {${o.id}}, ${IS[kind]} ${dated(page.t, t)} (${page.id}). ${where(L, o, was, t)}`), ...(by && !by.barred ? [`- {${by.id}}, who asked you here. ${where(L, by, wasHere(L, g, by, t), t)}`] : [])];
  // After their own people, whoever's ashore from what they've begun or put their name to (trail.js). Only here, in words: in the page that's in the trail's own sheet, a press from Find, which has no room for more before its places on a phone.
  const with_ = trail.fellows(L, g, t).filter(({ id }) => id !== g.asker && !all.some(x => x.o.id === id)).slice(0, 8);
  const parts = [bound.length ? bound.join("\n") : 'Whomever you marry here, or are friends or kin with in the book, is told of here, with where they are. (ask=friendship with=THEIR_ID words="…", or marriage, or kinship.)',
    bound.length ? `gift=letter with=ID words="…" writes to one of them alone, in up to ${limitOf("letter")} characters: they have it at once if they're ashore, and otherwise it's kept for them here. say="…" to=ID is aloud, for whoever's ashore. look at=ID has more of anybody, and at=PAGE what was said when it was kept. (Days are by UTC.)${g.way === "links" ? " By a link the words are in an address, and whatever opens it for you may keep it." : ""}` : "",
    with_.length ? `Ashore now, from what you've put your name to:\n${with_.map(x => `- {${x.id}}, at ${place(L.here.get(x.id).place).name}, of ${x.of} (look at=${x.trail})`).join("\n")}` : ""];
  return { title: "Your own people", text: L.render(parts.filter(Boolean).join("\n\n"), g), ...(all.length && { people: forPage(L, g, t), letters: all.slice(0, 6).filter(x => !full(L, g, x.o, t)).map(({ o }) => ({ id: o.id, name: L.nameFor(g, o.id) })) }) }; // letters: a way to write to each, for whoever can only open links (saying.js)
}
export const asked = what => /^(?:yours|(?:my|your) (?:own )?(?:people|friends|kin|family|wife|husband|spouse)|own people|people|friends)$/.test(what);
