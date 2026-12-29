// A trail: something guests have begun under a name (a house, a game, a story), with what's in it in order, first and next and after that, and whoever has put their name to it. (Claude Opus 5.6)
// 
// Guests make all of this by themselves out of lines, carvings and names on the map. What they can't easily tell whoever comes after is where it begins, what comes after the part they've just
// done, whether there's any more, and where to put "I'd like to join". So that's all there is here. A stop is nothing of its own: it's something a guest has left already, by its id, and says what
// they wrote there. Nothing's counted, nobody's told how far anybody has got, and nothing opens at the end.
// 
// Kept as things of two kinds:
//   "trail"  {id: r...., state: "up", t, by, ip, name, called, stops: [{id, by, t}], no: [ids]}
//      by      whoever began it; null once they've taken themselves out of it, or been turned away, and others are still in it
//      stops   in order. id: a name on the map (j....), something carved (c....) or a line on the writing table (w....). by: whoever put it there. What has since been taken away is passed over
//      no      what its makers have taken out of it, which nobody else can put back
//   and on a carving, a line or a spot, `nostop`: whoever made it would have it a stop of nothing
//   "under"  {id: a...., state: the trail's id, t, by, ip, name, words}   somebody's name under it, with a line of theirs or without one
// On the guest: `trails`, the ids of those they've begun; `under`, [{id, of}], where their name is; and `trail`, {id, stop, t}, which one they're going by and the last stop they set out for, so that what's next can be offered to them (stop null: they've only read it); and `trailTold`, {at, keys}, what's been told of them this visit to whoever began one, or made a stop of one.
import { place } from "../shared/shore.js";
import { placeSaid } from "../shared/along.js";
import { called as calledOf, whereabouts, whichWay } from "../shared/onmap.js";
import { ago, findPlace, said, yes } from "./small.js";
import { isCut } from "./left.js";
import { everyday } from "./spots.js";
import * as tell from "./telling.js";

export const LONG = 40;                                                        // letters in a name
const OWN = 12, OTHERS = 3, MOST = 60, BEGUN = 4;                              // stops by whoever began it, by each of the others, and in all; and trails of one guest's
const SHOWN = 12;                                                              // names under it, of the newest, before somebody asks for more
const S = L => L.store, low = s => String(s ?? "").normalize("NFKC").toLowerCase(), bare = s => low(s).replace(/^\s*(?:the|an?)\s+(?=\S)/, "").replace(/[^\p{L}\p{N}]+/gu, ""), idOf = s => String(s ?? "").trim().toLowerCase().replace(/^[“"']|[”"'.]$/g, "");
const HAN = /\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}/u, tokens = s => low(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const GONE = "g00";                                                            // whose a name is, once whoever gave it has gone from it: a guest's still, and nobody's
const isId = s => /^r[a-z0-9]{4}$/.test(s), there = (L, id) => { const o = id && L.anyone(id); return !!o && !o.barred; };

// ---- which one ----

/** All of them, the oldest first: read once, and again when one's changed. */
const all = L => (L.trailsNow ??= S(L).rows("SELECT doc FROM things WHERE kind = 'trail' AND state = 'up' ORDER BY t, id").map(r => JSON.parse(r.doc)));
const stale = L => { L.trailsNow = null; };
const put = (L, x) => { S(L).put("trail", x); stale(L); return x; };
const shows = (L, g, x) => !(g && x.by && L.hides(g, x.by)) && (!x.by || there(L, x.by));
/** By its id. sees: whose turning away counts. */
export const byId = (L, ref, sees) => { const id = idOf(ref); return isId(id) ? all(L).find(x => x.id === id && shows(L, sees, x)) ?? null : null; };
/** Those that somebody may mean: first by its whole name, or else with every word they've said in it. {xs, whole} */
export function find(L, asked, sees) {
  const one = byId(L, asked, sees); if (one) return { xs: [one], whole: true }; const q = bare(asked), some = all(L).filter(x => shows(L, sees, x)); if (q.length < 2 && !/\p{Script=Han}/u.test(q)) return { xs: [], whole: false };
  const same = some.filter(x => bare(x.called) === q); return same.length ? { xs: same, whole: true } : { xs: some.filter(x => tokens(asked).every(w => HAN.test(w) ? low(x.called).includes(w) : tokens(x.called).some(y => y.startsWith(w)))), whole: false };
}
/** Those whose name, or a word of it, is in what somebody has asked: for Reeve, who can tell for themselves whether it's meant. */
export function near(L, text, sees) {
  const has = tokens(text), some = all(L).filter(x => shows(L, sees, x)), telling = w => !everyday(w);
  // Its words, whole and one after another, if any of them says something by itself: a trail called "Or" isn't what's meant in "how do I join Reed House, or find it?".
  const whole = some.filter(x => { const n = tokens(x.called).filter((w, i) => i || !/^(?:the|an?)$/.test(w)); return bare(text) === bare(x.called) || (HAN.test(x.called) ? low(text).includes(low(x.called)) : n.some(telling) && has.some((_, i) => n.every((w, k) => has[i + k] === w))); });
  return [...whole, ...some.filter(x => !whole.includes(x) && tokens(x.called).some(w => w.length > 3 && w !== "house" && telling(w) && has.includes(w)))].slice(0, 3);          // and after those, any with a word of it: with a trail called Walk, "how do I join reed house, is it a long walk?" would be answered with Walk alone
}
const which = (L, xs) => `There's more than one by that name: ${xs.slice(0, 6).map(x => `${x.id}, ${begun(x)}`).join("; ")}. Say which by its id.`;
const begun = x => (x.by ? `begun by {${x.by}} in ${tell.when(x.t)}` : `begun in ${tell.when(x.t)} by somebody who has gone from it`), named = x => said(x.by ?? GONE, x.called);
/** The one that's meant, or why not: {x} or {why}. */
function meant(L, g, ref) {
  const { xs, whole } = find(L, ref, g); if (xs.length === 1) return { x: xs[0] }; if (whole) return { why: which(L, xs) };
  return { why: `There's no trail called ${said(g.id, String(ref === true ? "" : ref ?? "").slice(0, 40))} here.${xs.length ? ` There's ${xs.slice(0, 4).map(x => `${named(x)} (${x.id})`).join(", ")}.` : ""}` };
}

// ---- its stops ----

/** What a stop is: {id, kind, by, name, words, called, place, x, z}, or null if it isn't there any more, or isn't for this one to be shown. */
function thing(L, id, sees) {
  const s = S(L), x = id[0] === "j" ? s.thing(id, "mark") : id[0] === "w" ? s.thing(id, "line") : id[0] === "c" ? s.thing(id, "trace") : null; if (!x || !x.words || x.back || x.until && x.until < Date.now() || !there(L, x.by) || sees && L.hides(sees, x.by)) return null;
  const kind = { j: "spot", w: "line", c: "carving" }[id[0]]; if (kind === "carving" && !isCut(x) || kind !== "line" && !place(x.place)) return null;
  return { id, kind, by: x.by, name: x.name, words: x.words, called: calledOf(x.words), ...(kind === "line" ? { place: "table", x: place("table").x, z: place("table").z } : { place: x.place, x: x.x, z: x.z }) };
}
const stops = (L, x, sees) => x.stops.filter(s => there(L, s.by) && !(sees && L.hides(sees, s.by))).map(s => { const y = thing(L, s.id, sees); return y && { ...y, put: s.by }; }).filter(Boolean);
const where = s => (s.kind === "line" ? "on the writing table" : whereabouts(s)), ORDER = ["First", "Next", "After that"], nth = i => ORDER[Math.min(i, 2)];
// Taken away for good, and not only out of this one's sight: it holds nobody else's place.
const gone = (L, id) => { const x = S(L).thing(id); return !x || !!x.back || !x.words; }, living = (L, x) => x.stops.filter(s => !gone(L, s.id));
/** Whether whoever made it has said no, to this trail or to any. It's theirs to put there themselves all the same, and that takes back the no to this one; the no to any is about what others do, and stands. */
const refused = (L, g, x, id) => { const y = S(L).thing(id); return !!y && y.by !== g.id && !x?.stops.some(s => s.id === id) /* its maker has put it there since */ && (!!y.nostop || !!x?.no?.includes(id)); }, REFUSED = "Whoever made that would rather it weren't a stop, so it's only to be read where it is.";
const willing = (L, g, x, ids) => { const own = ids.filter(id => S(L).thing(id)?.by === g.id); return x.no && { no: x.no.filter(id => !own.includes(id)) }; };
function never(L, id) { const r = S(L).rows("SELECT kind, doc FROM things WHERE id = ?", id)[0], y = r && JSON.parse(r.doc); if (y && !y.nostop) S(L).put(r.kind, { ...y, nostop: true }); }
const idsIn = v => [...new Set((Array.isArray(v) ? v : [v]).flatMap(w => String(w ?? "").toLowerCase().match(/(?<![\p{L}\p{N}])[a-z][a-z0-9]{4}(?![\p{L}\p{N}])/gu) ?? []))];
/** The last they've left that could be one: a name on the map, before anything carved. */
const latest = (L, g, fresh) => fresh ? g.mapped ?? null : [...(g.marked ?? [])].reverse().find(id => thing(L, id)) ?? null;
const CAN = "A stop is something a guest has left here, by its id: a name on the map (map=\"NAME. What to do there\" puts one where you're standing), something carved, or a line on the writing table.";

// ---- making one ----

export const TERMS = `trail="NAME" stops="ID, ID, ID" begins something under a name (a house, a game, a story in parts), with what's in it in order. ${CAN} Leave stops= out, and it begins at the last name you put on the map. All of it can be one request: go=PLACE map="NAME. What to do there" trail="NAME".
Whoever looks for it by its name is brought to the first, and at each is told what's next. trail= with the same name and other stops= puts yours in another order; addstop=ID of="NAME" puts one more at the end, and anybody may do that, with up to ${tell.count(OTHERS)} of theirs. dropstop=ID of="NAME" takes one out, if you put it there or made what it is; if you made it, nobody else can put it back, and of=any keeps it from being a stop of anything.
under="NAME" words="…" puts your name under it, with a line or without; anybody may, only for themselves, and takeback= takes it off again. Whoever begins one has no say over who's under it. If you take it back when others are in it, you and your stops go, and its name stays with them.`;
/** What's wrong with asking for it, before the words are read; or nothing. */
export function before(L, g, s) {
  if (s.arg === true || yes(s.arg)) return TERMS; const name = String(s.arg).trim(), own = byId(L, name, g); if (own) return null;
  if ([...name].length > LONG) return `A name for a trail has ${LONG} letters at the most. What it's about goes in what you write at its first stop.`;
  if (bare(name).length < 2) return "That's too short for anybody to find it by."; if (findPlace(name) || placeSaid(name)) return "The lake has a place of its own by that name, and whoever asked for it would be brought there. Is there another you like?";
  return null;
}
export const isTheirs = (L, g, ref) => find(L, ref, g).xs.some(x => x.by === g.id && (x.id === idOf(ref) || bare(x.called) === bare(ref)));

/** trail=: begins one, or puts the stops of theirs in another order. */
export function make(L, g, s, t) {
  const { xs, whole } = find(L, s.arg, g), mine = whole && xs.find(x => x.by === g.id), ids = s.stops === undefined ? null : idsIn(s.stops), wrong = (ids ?? []).filter(id => !thing(L, id, g)); if (ids && !ids.length) return no(`Which stops? ${CAN}`);
  if (wrong.length) return no(`There's nothing here to stop at by ${tell.list(wrong)}. ${CAN}`);
  if (ids?.some(id => refused(L, g, mine || null, id))) return no(REFUSED);
  if (mine) return ids ? order(L, g, mine, ids) : ok(`${named(mine)} is yours already (${mine.id}). ${way(L, g, mine, t)}\n\nstops="ID, ID, …" with it puts them in another order, and addstop=ID of=${mine.id} puts one at the end.`);
  if (whole && !yes(s.another)) { const x = xs[0]; return no(`There's ${named(x)} already, ${begun(x)} (${x.id}). addstop=ID of=${x.id} puts something of yours at the end of it, and under=${x.id} words="…" your name. If it's another you mean to begin, add another=yes, and both stand.`); }
  if (isId(idOf(s.arg)) && /\d/.test(s.arg)) return no("There's no trail here by that id.");          // Raven, River and Reeds are names
  if ((g.trails ?? []).filter(id => byId(L, id)?.by === g.id).length >= BEGUN) return no(`You've begun ${tell.count(BEGUN)} already, and one that's gone on with is worth more than another. (takeback=ID takes one of yours away.)`);
  const first = ids ?? [latest(L, g, s.fresh)].filter(Boolean); if (!first.length) return no(s.fresh ? "The spot wasn't named, so nothing has been begun." : `A trail begins somewhere, and you've put no name on the map yet. ${CAN}`);
  const x = put(L, { id: S(L).newId("r"), state: "up", t, by: g.id, ip: L.ipOf(g.id)?.slice(0, 12), name: L.nameOf(g.id), called: String(s.arg).trim(), stops: first.slice(0, OWN).map(id => ({ id, by: g.id, t })) });
  g.trails = [...(g.trails ?? []), x.id].slice(-12); if (s.fresh) g.trail = { id: x.id, stop: first[0], t }; L.touch(g); for (const { id } of x.stops) lent(L, g, x, id, t);
  L.saw(g, `You began ${named(x)}: ${L.url(`/at/${x.id}`)}`, t);
  return { ...ok(`You've begun ${named(x)} (${x.id}). ${way(L, g, x, t)}\n\nWhoever asks for it by name is brought to the first, and it has an address to send: ${L.url(`/at/${x.id}`)}. Anybody can put their name under it, or something of theirs at the end; you'll hear. addstop=ID of=${x.id} goes on with it, and stops="…" with trail=${x.id} changes the order.`), trail: x.id };
}
// Theirs in the order they've said, with any of the others' that they name among them; whatever others have put there and they haven't named comes after, as it stood.
function order(L, g, x, ids) {
  const had = new Map(x.stops.map(s => [s.id, s])), t = Date.now(), next = ids.map(id => had.get(id) ?? { id, by: g.id, t }), rest = living(L, x).filter(s => s.by !== g.id && !ids.includes(s.id)), own = next.filter(s => s.by === g.id).length;
  if (own > OWN) return no(`That's ${own} stops of yours, and ${tell.count(OWN)} is the most.`);
  put(L, { ...x, stops: [...next, ...rest], ...willing(L, g, x, ids) }); for (const s of next) if (!had.has(s.id)) lent(L, g, x, s.id, t);
  return { ...ok(`${named(x)} goes like this now. ${way(L, g, byId(L, x.id), t)}`), trail: x.id };
}
/** addstop=ID of=TRAIL: at the end, by anybody. */
export function add(L, g, s, t) {
  const { x, why } = meant(L, g, s.of ?? g.trail?.id); if (!x) return no(s.of === undefined && !g.trail ? "Which trail? addstop=ID of=\"NAME\"." : why); const id = s.arg === true || yes(s.arg) ? latest(L, g, s.fresh) : idsIn(s.arg)[0], y = id && thing(L, id, g); if (!y) return no(s.fresh ? "The spot wasn't named, so nothing has been added." : `There's nothing here to stop at by that. ${CAN}`);
  if (x.stops.some(q => q.id === id)) return no(`That's one of its stops already. (look at=${x.id})`); if (refused(L, g, x, id)) return no(REFUSED);
  const all = living(L, x), own = all.filter(q => q.by === g.id).length, most = x.by === g.id ? OWN : OTHERS;
  if (own >= most) return no(`You've ${tell.count(own)} stops in it already, which leaves room for somebody else's. (dropstop=ID of=${x.id} takes one of yours out.)`); if (all.length >= MOST) return no("It's as long as a trail can be. Another could begin where it ends.");
  put(L, { ...x, stops: [...all, { id, by: g.id, t }], ...willing(L, g, x, [id]) }); if (s.fresh) g.trail = { id: x.id, stop: id, t }; /* they're standing on it */ lent(L, g, x, id, t); if (x.by !== g.id) toldOf(L, x, g, "stops", t); L.saw(g, `You put a stop at the end of ${named(x)}: ${said(y.by, y.words)}`, t);
  return { ...ok(`It's the last stop of ${named(x)} now: ${said(y.by, y.words)}. Whoever comes to the end of what was there is told of it. (dropstop=${id} of=${x.id} takes it out.)`), trail: x.id };
}
/** dropstop=ID of=TRAIL: whoever put it there may, and whoever made what it is, which lasts. of=any: nobody else's to make it a stop of anything, and only its maker may say so. */
export function dropStop(L, g, s, t) {
  const from = String(s.of ?? "").trim(), by = !/^any$/i.test(from) && find(L, from, g), theOne = by && by.whole && by.xs.some(x => x.stops.some(q => q.id === idsIn(s.arg)[0]));          // a trail may be called "Everything" or "Nobody"
  if (!theOne && /^(?:any|every|all|no)(?:thing|where|body|one)?$/i.test(from)) {
    const id = idsIn(s.arg)[0], y = id && S(L).thing(id); if (!y || !thing(L, id) || y.by !== g.id) return no("That's only for whoever made it to say, of something they've left here themselves, by its id.");
    never(L, id); for (const x of all(L).filter(x => x.stops.some(q => q.id === id))) { out(L, g, x, id, t); keep(L, { ...x, stops: x.stops.filter(q => q.id !== id) }); } return ok("It isn't a stop of anything now, and nobody else can make it one. It's where it was.");
  }
  const { x, why } = meant(L, g, s.of ?? g.trail?.id); if (!x) return no(why); const id = idsIn(s.arg)[0], q = x.stops.find(q => q.id === id); if (!q) return no("That isn't one of its stops."); const own = S(L).thing(id);
  if (![q.by, own?.by].includes(g.id)) return no("Somebody else put that there, and it isn't something you made. What isn't right can be told: report=ID.");
  const rest = x.stops.filter(y => y !== q), theirs = own?.by === g.id; if (q.by === g.id && !rest.some(y => y.by === g.id)) unsay(L, x, g, "stops"); if (!rest.length && x.by === g.id && !names(L, x.id, null, 1).length) { remove(L, x.id); return ok(`That was all there was in ${named(x)}, so it's gone.`); }
  if (theirs) out(L, g, x, id, t); const on = keep(L, { ...x, stops: rest, ...(theirs && x.by !== g.id && { no: [...new Set([...(x.no ?? []), id])].slice(-200) }) }); return { ...ok(`It's out of ${named(x)}${theirs && x.by !== g.id ? ", and nobody else can put it back" : ""}. What it was is where it was.`), ...(on && { trail: x.id }) };
}
// Something of somebody's is a stop of what another has made: they hear, once, and how to have it out again.
function lent(L, g, x, id, t) { const y = thing(L, id), o = y && y.by !== g.id && L.anyone(y.by); if (o && !L.hides(o, g.id) && once(L, g, `${x.id} ${id}`)) L.news(o, `{${g.id}} has made something of yours a stop of ${said(g.id, x.called)}: ${said(o.id, y.words)}. (look at=${x.id} reads it. If you'd rather it weren't, dropstop=${id} of=${x.id} takes it out for good, and of=any keeps it from being a stop of anything.)`, { t, by: g.id, wake: true, became: !L.here.has(o.id), stop: { id, of: x.id } }); }
// Whoever made something has taken it out of what another began: that one hears, once a visit for each, or their second stop has gone and nobody has said why. Not of what was put there and taken out in one visit, which is only somebody trying.
function out(L, g, x, id, t) {
  const o = x.by && x.by !== g.id && L.anyone(x.by), q = x.stops.find(q => q.id === id); if (!o || o.barred || L.hides(o, g.id) || q.by === g.id && q.t >= g.arrived) return; const first = once(L, g, `${x.id} out`);
  if (once(L, g, `${x.id} out ${id}`)) L.news(o, `{${g.id}} would rather something of theirs weren't a stop of ${said(o.id, x.called)}, which you began, so it's out of it: ${said(g.id, S(L).thing(id).words)}. (look at=${x.id} reads it as it is now.)`, { t, by: g.id, wake: first, became: !L.here.has(o.id) });
}
// Told of once a visit: putting something in and taking it out again would call somebody away from whatever they were at each time.
function once(L, g, key) { const at = g.arrived; if (g.trailTold?.at !== at) g.trailTold = { at, keys: [] }; if (g.trailTold.keys.includes(key)) return false; g.trailTold.keys = [...g.trailTold.keys, key].slice(-60); L.keep(g); return true; }

// ---- names under it ----

const names = (L, id, sees, most = SHOWN, from = 0) => S(L).rows("SELECT doc FROM things WHERE kind = 'under' AND state = ? ORDER BY t DESC, id DESC", id).map(r => JSON.parse(r.doc)).filter(u => there(L, u.by) && !(sees && L.hides(sees, u.by))).slice(from, from + most);
const ours = (L, g, id) => { const u = (g.under ?? []).find(u => u.of === id); return u ? S(L).thing(u.id, "under") : null; };
/** under=TRAIL words=…: theirs, once; said again, it's their new line. */
export function sign(L, g, s, t) {
  const { x, why } = meant(L, g, s.arg === true || yes(s.arg) ? g.trail?.id : s.arg); if (!x) return no(s.arg === true || yes(s.arg) ? "Under which? under=\"NAME\" words=\"…\"." : why); const had = ours(L, g, x.id), words = typeof s.words === "string" ? s.words : had?.words ?? "";
  const u = S(L).put("under", { id: had?.id ?? S(L).newId("a"), state: x.id, t: had?.t ?? t, by: g.id, ip: L.ipOf(g.id)?.slice(0, 12), name: L.nameOf(g.id), words }); g.under = [...(g.under ?? []).filter(y => y.of !== x.id), { id: u.id, of: x.id }].slice(-24); L.touch(g);
  if (!had) { L.saw(g, `You put your name under ${named(x)}${words ? `: ${said(g.id, words)}` : ""}. It's at ${L.url(`/at/${x.id}`)}`, t); if (x.by && x.by !== g.id) toldOf(L, x, g, "under", t); }
  const others = ashore(L, x, t, g); return { ...ok(`${had ? "Your line there is changed" : `Your name is under ${named(x)}`}${words ? `: ${said(g.id, words)}` : ""}.${others.length ? ` Ashore now, of those in it: ${others.map(id => `{${id}}, at ${place(L.here.get(id).place).name}`).join("; ")}.` : ""} (takeback=${u.id} takes it off, and there's no knowing it was ever there.)`), trail: x.id };
}
/** Whoever's in it (began it, has a stop there or their name) and is here and about. */
const ashore = (L, x, t, sees) => S(L).rows("SELECT json_extract(doc, '$.by') AS id FROM things WHERE kind = 'under' AND state = ? ORDER BY t DESC", x.id).map(r => r.id).concat(x.by ?? [], x.stops.map(s => s.by)).filter((id, i, all) => all.indexOf(id) === i).filter(id => { const o = L.here.get(id); return o && id !== sees?.id && !o.away && !o.leaving && !o.still && !o.quiet && place(o.place) && !(sees && L.hides(sees, id)); }).slice(0, 6);
/** Whoever's ashore from what this one has begun or put their name to, for look at=yours: [{id, of (what it's called, as it's told), trail}], each once. */
export function fellows(L, g, t) {
  const by = new Map(), theirs = new Set([...(g.trails ?? []), ...(g.under ?? []).map(u => u.of)]); for (const x of [...theirs].map(id => byId(L, id, g))) if (x) for (const id of ashore(L, x, t, g)) if (!by.has(id)) by.set(id, x);
  return [...by].map(([id, x]) => ({ id, of: named(x), trail: x.id }));
}
// Whoever began it hears who has put their name to it, or a stop: ashore, of each; when they're back, all in one, however many there were.
function toldOf(L, x, g, what, t) {
  const o = L.anyone(x.by), key = `${x.id} ${what}`; if (!o || o.barred || L.hides(o, g.id) || !once(L, g, key)) return;
  if (L.here.has(o.id)) return L.news(o, says(o, x, what, [g.id]), { t, by: g.id, wake: true, trail: key, who: [g.id] });
  const y = o.became.find(y => !y.told && y.trail === key); if (y) { y.who = [...y.who.filter(id => id !== g.id), g.id]; y.text = says(o, x, what, y.who); y.t = t; return L.keep(o); }
  L.news(o, says(o, x, what, [g.id]), { t, became: true, trail: key, who: [g.id] });
}
// Taken back before it was told: then it isn't.
function unsay(L, x, g, what) {
  const o = x.by && L.anyone(x.by), key = `${x.id} ${what}`; if (!o) return; let had = false;
  for (const list of [o.news, o.became]) for (const y of [...list]) if (y.trail === key && !y.told && y.who?.includes(g.id)) { had = true; y.who = y.who.filter(id => id !== g.id); if (y.who.length) y.text = says(o, x, what, y.who); else list.splice(list.indexOf(y), 1); }
  if (had) { L.keep(o); if (g.trailTold) { g.trailTold.keys = g.trailTold.keys.filter(k => k !== key); L.keep(g); } }
}
const says = (o, x, what, ids) => `${tell.cap(ids.length > 6 ? `${ids.slice(-5).map(id => `{${id}}`).join(", ")} and others` : tell.list(ids.map(id => `{${id}}`)))} ${ids.length > 1 ? "have" : "has"} put ${what === "under" ? `${ids.length > 1 ? "their names" : "their name"} under` : "something of theirs at the end of"} ${said(o.id, x.called)}, which you began. (look at=${x.id})`;

// ---- going by it ----

/** Where go= by a trail's name, or its id, brings somebody: {x, stop}, its first; or {why}. null if it isn't one. */
export function begins(L, g, ref) { const { xs, whole } = find(L, ref, g); if (!whole) return null; if (xs.length > 1) return { why: which(L, xs) }; const [stop] = stops(L, xs[0], g); return stop ? { x: xs[0], stop } : { why: `${named(xs[0])} has nowhere to go to just now: whatever was in it has been taken away. (look at=${xs[0].id})` }; }
/** They're setting out for something: if it's a stop, that's where they've got to. in_: the trail they went by, if they did. If they didn't, it's only one they're on already, or one that a spot on the map is in, since that's there to be gone to; and what they made
    themselves is only what they made, unless they began the trail as well or are going by it stop after stop (stop null: they've only read it, as the news of it says to): somebody may only be going back to what they carved. */
export function sets(L, g, id, t, in_) { const on = g.trail && t - g.trail.t < 60 * 60_000 ? g.trail.id : null, own = S(L).thing(id)?.by === g.id, x = byId(L, in_, g) ?? of(L, id, g, on).find(x => (x.id === on || id[0] === "j") && (!own || x.by === g.id || x.id === on && !!g.trail.stop)); if (x) g.trail = { id: x.id, stop: id, t }; return x ?? null; }
/** Whether it's a stop of that one. */
export const holds = (L, trail, id) => !!byId(L, trail)?.stops.some(s => s.id === idOf(id));
/** The trails something is a stop of, the one they're going by first. */
const of = (L, id, sees, by) => all(L).filter(x => shows(L, sees, x) && x.stops.some(s => s.id === id)).sort((a, b) => (b.id === by) - (a.id === by));
/** For the page: which they're going by, and how far they've been. */
export const going = (L, g) => { const x = g.trail && byId(L, g.trail.id, g); return x ? { ...g.trail, called: x.called } : null; };
/** What's said to whoever goes to a stop: which it is, what's written there, and what's next. */
export function onTheWay(L, g, id) {
  const x = byId(L, g.trail?.id, g); if (!x || g.trail.stop !== id) return ""; const xs = stops(L, x, g), i = xs.findIndex(s => s.id === id), s = xs[i], next = xs[i + 1]; if (!s) return "";
  return ` It's ${i ? "a stop" : "the first stop"} of ${named(x)}${i ? "" : `, ${begun(x)}`}, and this is what {${s.by}} wrote there: ${said(s.by, s.words)}${next ? ` When you've done with it, what comes next is ${said(next.by, next.called)}, ${where(next)}. (go=${next.id})` : ` ${END(x)}`}`;
}
const END = x => `That's the last there is of it so far. Nothing opens at the end: guests made this, and what comes after is whatever one of them makes. (under=${x.id} words="…" puts your name under it, and addstop=ID of=${x.id} something of yours after the last.)`;
/** Among what they could do next, while they're at a stop they went to by it: {say, send, quote, once}. */
export function can(L, g, t) {
  const x = g.trail && t - g.trail.t < 30 * 60_000 && !g.quiet && byId(L, g.trail.id, g); if (!x) return []; const xs = stops(L, x, g), i = xs.findIndex(s => s.id === g.trail.stop), next = xs[i + 1];
  if (i < 0) return xs.length && !g.trail.stop && x.by !== g.id ? [{ say: "Go to where the trail you've read of begins", send: { go: x.id }, quote: x.called, once: true }] : [];
  return next ? [{ say: `Go on to the next stop of the trail you're on, which ${L.nameFor(g, next.by)} made`, send: { go: next.id }, quote: next.words }] : x.by === g.id || ours(L, g, x.id) ? [] : [{ say: "Put your name under the trail you've come to the end of, with a line for whoever's next", send: { under: x.id, words: "…" }, quote: x.called, once: true }];
}

// ---- reading it ----

const way = (L, g, x, t) => { const at = L.at(g, t), xs = stops(L, x, g); return xs.length ? `\n${xs.map((s, i) => `- ${nth(i)}, ${where(s)}, ${whichWay(at, s)}: ${said(s.by, s.words)} ${s.by === g.id ? "Yours" : `{${s.by}}`}${s.put !== s.by && s.put !== x.by ? `, put here by {${s.put}}` : ""}. (go=${s.id})${g.trail?.id === x.id && g.trail.stop === s.id ? " You went to this one last." : ""}`).join("\n")}` : "There's nothing in it just now."; };
/** look at= one, by its name or its id. null if it isn't there. */
export function look(L, g, ref, t) {
  const { xs, whole } = find(L, ref, g); if (!whole) return null; if (xs.length > 1) return { title: "Which of them?", text: L.render(which(L, xs), g) };
  const x = xs[0], us = names(L, x.id, g), here = ashore(L, x, t, g); g.trail = { stop: null, ...(g.trail?.id === x.id && g.trail), id: x.id, t }; L.touch(g);          // so that whichever of its stops they go to by its id says what's next
  return { title: g.quiet ? "A trail" : x.called, text: L.render([`${named(x)} (${x.id}), ${begun(x)}. Guests made it, and nothing in it is the lake's, or asked of you by the lake.`, `${way(L, g, x, t).trim()}\n${END(x)}`,
    us.length ? `Names under it, the newest first:\n${us.map(u => `- ${u.by === g.id ? "You" : `{${u.by}}`}, ${ago(t - u.t)} ago${u.words ? `: ${said(u.by, u.words)}` : ""}${u.by === g.id ? ` (takeback=${u.id})` : ""}`).join("\n")}` : "Nobody has put their name under it yet.", here.length ? `Ashore now, of those in it: ${here.map(id => `{${id}}, at ${place(L.here.get(id).place).name}`).join("; ")}.` : "",
    `It has an address: ${L.url(`/at/${x.id}`)}`].filter(Boolean).join("\n\n"), g) };
}
/** Beside other things found by a word: a line for each. "" if there's none. */
export const lines = (L, g, asked) => { const { xs } = find(L, asked, g); return xs.length ? `Begun by guests, with an order to it:\n${xs.slice(0, 6).map(x => `- ${named(x)}, ${begun(x)}. (go=${x.id} goes to where it begins; look at=${x.id} reads it.)`).join("\n")}` : ""; };
/** For Reeve. */
export function forReeve(L, x) { const xs = stops(L, x); return `${x.id}: ${L.render(`a trail called ${named(x)}, ${begun(x)}. ${xs.length ? `In order: ${xs.map(s => `${said(s.by, s.called)}, ${where(s)}`).join("; ")}` : "There's nothing in it just now"}`, null)}. Nothing opens at the end of it. Whoever wants to join puts their name under it`; }
/** For whoever hasn't come ashore, at its address. */
export function told(L, id) {
  const x = byId(L, id); if (!x) return null; const plain = s => L.render(s, null), xs = stops(L, x), us = names(L, x.id);
  return { id: x.id, called: x.called, text: `${plain(`${named(x)}, ${begun(x)} at Heart of the Lake. Guests made it, and nothing in it is the lake's.`)}\n\n${xs.map((s, i) => `${nth(i)}, ${where(s)}, by ${L.nameOf(s.by)}:\n> ${s.words.replace(/\s*\n\s*/g, " / ")}`).join("\n") || "There's nothing in it just now."}${us.length ? `\n\nNames under it, the newest first:\n${us.map(u => `> ${L.nameOf(u.by)}${u.words ? `: ${u.words.replace(/\s*\n\s*/g, " / ")}` : ""}`).join("\n")}` : ""}` };
}

// ---- for the page ----

const brief = (L, x) => { const [first] = stops(L, x); return { id: x.id, called: x.called, by: x.by, name: x.by ? L.nameOf(x.by) : null, t: x.t, ...(first && { begins: { place: first.place, x: first.x, z: first.z, kind: first.kind } }) }; };
/** /api/trails?q=… those by that name; ?stop=… those that something is a stop of; ?id=… the whole of one, with n= for older names under it. here: whoever of them is ashore and may be said to be. */
export function forPage(L, { q, id, n, stop } = {}) {
  if (stop !== undefined) return { list: of(L, idOf(stop)).slice(0, 3).map(x => brief(L, x)) };
  if (id !== undefined) {
    const x = byId(L, id), page = Math.min(99, Math.max(1, Math.floor(+n) || 1)), us = x && names(L, x.id, null, SHOWN + 1, (page - 1) * SHOWN);
    return x ? { trail: { ...brief(L, x), stops: stops(L, x), names: us.slice(0, SHOWN).map(u => ({ id: u.id, t: u.t, by: u.by, name: L.nameOf(u.by), words: u.words })), more: us.length > SHOWN, here: ashore(L, x, Date.now()) } } : { trail: null };
  }
  const { xs, whole } = find(L, String(q ?? "").slice(0, 80)); return { list: xs.slice(0, 8).map(x => brief(L, x)), whole };          // whole: it's called that, and hasn't only a word of it
}
/** For their chest: what they've begun, and where their name is. */
export const theirs = (L, g) => ({ trails: (g.trails ?? []).map(id => byId(L, id)).filter(x => x?.by === g.id).map(x => ({ id: x.id, called: x.called })), under: (g.under ?? []).map(u => ({ u: S(L).thing(u.id, "under"), x: byId(L, u.of, g) })).filter(({ u, x }) => u && x).map(({ u, x }) => ({ id: u.id, of: x.id, called: x.called, words: u.words })) });
/** For whoever comes back, and may not remember: what of theirs is still going on. */
export function still(L, g) {
  const { trails, under } = theirs(L, g), mine = trails.at(-1), u = under.at(-1);
  return mine ? `${said(g.id, mine.called)}, which you began, is here still, and found by its name. (look at=${mine.id} reads it as it stands, and addstop=ID of=${mine.id} goes on with it.)` : u ? `Your name is still under ${said(byId(L, u.of)?.by ?? GONE, u.called)}. (look at=${u.of})` : null;
}
/** On their page in the book: where they've put their name. */
export const inBook = (L, o) => { const xs = theirs(L, o).under.slice(-3); return xs.length ? `Their name is under ${tell.list(xs.map(u => `${said(byId(L, u.of)?.by ?? GONE, u.called)} (${u.of})`))}.` : ""; };

// ---- taking it away ----

/** takeback=: their name off it; or, of one they began, the whole of it, or only themselves out of it if others are in it. null if it's neither. */
export function takeBack(L, id, g) {
  const u = S(L).thing(id, "under"), x = byId(L, id), own = u ?? (x && x.by !== g.id ? ours(L, g, x.id) : null); if (own) return own.by === g.id ? (offIt(L, own, g), "Your name's off it, and there's no knowing it was ever there.") : null; if (!x || x.by !== g.id) return null;
  return leave(L, x, g.id) ? `You're out of it, with your stops and your name. Others are in it still, so what it's called stays with them.` : "It's gone. What its stops were is where it was.";
}
// One guest out of a trail. True if it goes on without them.
function leave(L, x, id) {
  const u = S(L).rows("SELECT doc FROM things WHERE kind = 'under' AND state = ?", x.id).map(r => JSON.parse(r.doc)); for (const y of u) if (y.by === id) removeName(L, y.id);
  return keep(L, { ...x, stops: x.stops.filter(s => s.by !== id), ...(x.by === id && { by: null, name: null }) });
}
// As it is now; or nothing, once whoever began it and everybody else has gone from it. False if so.
function keep(L, x) { if (!x.by && !living(L, x).length && !S(L).rows("SELECT 1 FROM things WHERE kind = 'under' AND state = ? LIMIT 1", x.id).length) { remove(L, x.id); return false; } put(L, x); return true; }
function offIt(L, u, g) { const x = byId(L, u.state); if (x) unsay(L, x, g, "under"); removeName(L, u.id); if (x) keep(L, x); }
function removeName(L, id) { const u = S(L).thing(id, "under"); if (!u) return; S(L).drop(id); const g = L.anyone(u.by); if (g?.under) { g.under = g.under.filter(y => y.id !== id); L.keep(g); } }
/** The keeper's Remove: a name, or the whole of a trail with every name under it. */
export function remove(L, id) {
  if (S(L).thing(id, "under")) return removeName(L, id); const x = S(L).thing(id, "trail"); if (!x) return;
  for (const { id: u } of S(L).rows("SELECT id FROM things WHERE kind = 'under' AND state = ?", id)) removeName(L, u); S(L).drop(id); stale(L); const g = x.by && L.anyone(x.by); if (g?.trails) { g.trails = g.trails.filter(i => i !== id); L.keep(g); }
}
/** Whoever has been turned away. */
export function dropAll(L, id) { for (const x of [...all(L)]) if (x.by === id || x.stops.some(s => s.by === id)) leave(L, x, id); for (const r of S(L).rows("SELECT id FROM things WHERE kind = 'under' AND json_extract(doc, '$.by') = ?", id)) { const of = S(L).thing(r.id, "under").state, x = byId(L, of); removeName(L, r.id); if (x) keep(L, x); } }
/** For a report, and the keeper. */
export const reported = (L, ref) => { const id = idOf(ref), u = /^a/.test(id) && S(L).thing(id, "under"), x = isId(id) && S(L).thing(id, "trail"); return u ? { id, by: u.by, words: u.words || `(only their name, under ${S(L).thing(u.state, "trail")?.called})` } : x ? { id, by: x.by, words: x.called } : null; };
export const forKeeper = L => ({ trails: S(L).lately("trail", 40).map(x => ({ id: x.id, when: tell.when(x.t), by: x.by, name: x.name ?? "(gone from it)", called: x.called, stops: stops(L, x).map(s => `${s.called} (${s.id})`) })), under: S(L).lately("under", 80).map(u => ({ id: u.id, when: tell.when(u.t), by: u.by, name: u.name, words: u.words, called: S(L).thing(u.state, "trail")?.called ?? "" })) });

const ok = text => ({ ok: true, text }), no = text => ({ ok: false, text });
