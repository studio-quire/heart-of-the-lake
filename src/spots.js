// Names guests have given spots on the map in the tea house (src/teahouse.js), found by name, or by any word that was written of them there: for Find in the page, go=, look at=, "Go there together", and
// Reeve. (Claude Opus 5.6)
// 
// A name on the map is a stranger's words. So the lake's own places always come first (findPlace, placeSaid), and what's found here is never told of without quotes round it and whose it is: `told`, in words;
// web/ui/spots.js, on the page. No name comes before another for whose it is, or how often it's looked for: only for how near it is to what was asked, and then for how long it's been there, since whoever
// comes later writes of it too ("Reed House, second stop").
import { place } from "../shared/shore.js";
import { called, whereabouts, whichWay } from "../shared/onmap.js";
import { placeSaid } from "../shared/along.js";
import { TEAHOUSE_OPEN } from "../shared/teahouse.js";
import { findPlace, said } from "./small.js"; import { byName } from "./songs.js";

const HAN = /\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}/u, low = s => String(s ?? "").normalize("NFKC").toLowerCase().replace(/[‘’`]/g, "'");
const bare = s => low(s).replace(/^\s*(?:the|an?)\s+(?=\S)/, "").replace(/[^\p{L}\p{N}]+/gu, "");               // "The Reed-House" and "reedhouse" are one name
const SMALL = new Set("the a an of to at in on by and or is are was it its this that there here where what how do does i we you me my for with from go take bring show find join can please".split(" "));
const words = s => { const all = low(s).split(/[^\p{L}\p{N}']+/u).filter(Boolean), some = all.filter(w => !SMALL.has(w) && (w.length > 1 || HAN.test(w))); return (some.length ? some : all).slice(0, 8); };
// What's written like a name in what they said of it: two words or more with capitals, within one stretch of it. "House of Reeds", "Reed House". What the lake itself is called by isn't one of theirs.
const CAPS = /\p{Lu}[\p{L}'’]*(?:\s+(?:(?:of|the|and|&|de|la|von|du)\s+){0,2}\p{Lu}[\p{L}'’]*)+/gu;
const phrases = text => [...new Set([...String(text).matchAll(CAPS)].map(m => m[0].replace(/^(?:The|An?)\s+/, "")))].filter(x => /\s/.test(x) && !findPlace(x) && !placeSaid(x));

/** All of them, the oldest first: worked out once, and again when one's put there or taken off (stale). */
function all(L) { return (L.spots ??= TEAHOUSE_OPEN ? L.store.rows("SELECT doc FROM things WHERE kind = 'mark' AND state = 'up' ORDER BY t, id").map(r => JSON.parse(r.doc)).filter(x => place(x.place)).map(x => ({ x, name: called(x.words), text: low(`${x.words} ${x.name}`), theirs: phrases(x.words) })) : []); }
export const stale = L => { L.spots = null; L.spotsIn = null; };
const may = (L, { x }) => { const o = L.anyone(x.by); return !!o && !o.barred; }, open = (L, sees) => all(L).filter(m => may(L, m) && !(sees && L.hides(sees, m.x.by)));

/** Those that somebody may mean by it: [{x, name, by}], by: "name", "phrase" (a name that stands in what was said of it) or "words". sees: whose turning away counts. */
export function find(L, asked, sees) {
  const q = bare(asked), ws = words(asked); if (!q || !HAN.test(q) && q.length < 2) return [];
  const by = m => (bare(m.name) === q ? "name" : m.theirs.some(p => bare(p) === q) ? "phrase" : ws.every(w => m.text.includes(w)) || HAN.test(q) && low(m.text).replace(/\s+/g, "").includes(q) ? "words" : null), RANK = ["name", "phrase", "words"];
  return open(L, sees).map(m => ({ x: m.x, name: m.name, by: by(m) })).filter(m => m.by).sort((a, b) => RANK.indexOf(a.by) - RANK.indexOf(b.by));
}

// Said in talk, a name has to stand there whole, and as a name. Otherwise everybody "of Reed House" would be heard as naming a spot, once somebody had written of Reed House on the map; and with a spot called "Everyone", so would "Where is everyone?". So:
//   two words or more with capitals of their own    as they're written, anywhere ("Reed House tonight?"); or in any letters where somebody asks after it, or the way ("how do I join house of reeds")
//   one word, or everyday ones                      with its capital inside a sentence ("is Reedhouse far?"), or in quotes; or in any letters only after words for going there ("take me to reedhouse")
//   Chinese and Japanese, which have no capitals    after a word for going, or in quotes
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), WHOLE = n => `(?<![\\p{L}\\p{N}])${esc(n).replace(/\s+/g, "[\\s-]+")}(?![\\p{L}\\p{N}])`, THE = "\\s+(?:the\\s+)?[\"“']?", QUOTED = n => `[“"「『‘]\\s*(?:the\\s+)?${n}\\s*[”"」』’,.!?]`;
const GOING = `(?:(?:take|bring|lead|walk|fly|show|guide)\\s+(?:me|us|you|him|her|them)|(?:the|your|my|a)\\s+way|(?:how\\s+(?:do|can|could|would|did)\\s+(?:i|we|you|one)|let'?s|lets|shall\\s+we|can\\s+we|want\\s+to|wanna)\\s+(?:get|go|walk|fly))\\s+(?:over\\s+)?to${THE}`;
const ASKS = `(?:join|joining|find|finding|looking\\s+for|where\\s+is|where's|wheres|what\\s+is|what's|whats)${THE}`, GO_HAN = "(?:去|到|往|前往|走到|飛到|\u98DE到)\\s*[「『“\"]?";
/** Words that say nothing by themselves of which name is meant. */
export const everyday = w => EVERYDAY.has(w);
const EVERYDAY = new Set([...SMALL, ..."my your our his her their be get good every some any all no last next same so not".split(" ")]), capital = w => /^\p{Lu}/u.test(w);
const GREETED = /(?:^|[^\p{L}])(?:hello|hi|hiya|hey|yo|dear|welcome(?:\s+(?:back|to|home))?|greetings|good\s*(?:morning|afternoon|evening|night|day|bye)|bye|farewell|merry|happy|thanks?|thank\s+you|thx|ty|cheers|sorry|congratulations|congrats)(?:\s+(?:so\s+much|very\s+much|a\s+lot|again|there|to|my|dear|all))*\s*[,!.]*\s*["“]?$/iu;
/** name: whether it's what the spot is called, and not only written of it. */
function stands(text, n0, name) {
  const n = n0.replace(/^(?:The|An?)\s+/i, "").replace(/…$/, ""), t = low(text), l = low(n), has = (re, x = t) => new RegExp(re, "u").test(x);
  if (HAN.test(n)) return [...n].length >= 2 && t.includes(l) && (has(GO_HAN + esc(l)) || has(esc(l) + "(?:へ|に行)") || has(QUOTED(esc(l)))); if (n.length < 3 || !t.includes(l.split(/\s/)[0])) return false;
  const ws = n.split(/\s+/), proper = ws.filter(capital).length > 1 && !EVERYDAY.has(low(ws[0])), at = "(?<![\\p{L}\\p{N}])";
  if (has(at + GOING + WHOLE(l)) || name && has(QUOTED(WHOLE(l)))) return true;
  if (proper) return bare(text) === bare(n) || has(at + ASKS + WHOLE(l)) || (name ? has(WHOLE(n), text) : has(`^\\W*(?:[Tt]he\\s+)?${WHOLE(n)}`, text));
  return name && capital(n) && [...text.matchAll(new RegExp(`(?<=[\\p{L}\\p{N}],?\\s+)${WHOLE(n)}`, "gu"))].some(m => !GREETED.test(text.slice(0, m.index))) && !(text.match(/\p{Lu}/gu)?.length > 3 && text.match(/\p{Lu}/gu).length > (text.match(/\p{Ll}/gu)?.length ?? 0)) /* shouting */;
}
// One that's called what the lake calls a place of its own isn't offered for having something else in it: "the spot somebody named “The Writing Table”" would be taken for the table.
const itsOwn = m => !findPlace(m.name) && !placeSaid(m.name);
/** All that are named in what somebody has said, the longest name first, and of those the oldest: gone through once for each line, however many look at it, since every answer to an agent asks this of every line of the last minutes, and the lake
    does one thing at a time. (With a hundred names it was 84 ms an answer, and a question to the database for each name's author.) */
function standing(L, text) {
  const names = all(L), had = (L.spotsIn ??= new Map()), k = String(text); if (had.has(k)) return had.get(k); if (had.size > 600) had.clear();
  const out = placeSaid(k) ? [] : names.filter(itsOwn).flatMap(m => [m.name, ...m.theirs].filter(n => stands(k, n, n === m.name)).slice(0, 1).map(n => ({ m, length: n.length }))).filter(({ m }) => /\s/.test(m.name.trim()) || !L.doings.goesBy(null, m.name) /* it's them that's meant. Everybody's looked through for it, but only once for a line, and only if there's such a name in it */).sort((a, b) => b.length - a.length); had.set(k, out); return out;
}
/** The one that's named in what somebody has said, or null. Not if a place of the lake's is named too. sees: everybody it would be shown to. */
export function saidOf(L, text, ...sees) { const s = text && standing(L, text).find(({ m }) => may(L, m) && !sees.some(g => L.hides(g, m.x.by))); return s ? { x: s.m.x, name: s.m.name } : null; }
/** For Reeve, who can tell for themselves whether it's meant: those named in it; or if none is, those with a word in their names that somebody's asking after ("how do I join reeds?"), if it's in few others' (not "house"). */
export function near(L, text, sees, most = 5) {
  const some = open(L, sees).filter(itsOwn), t = low(text), names = m => [m.name, ...m.theirs], whole = some.filter(m => names(m).some(n => bare(text) === bare(n) || stands(text, n, n === m.name))); if (whole.length) return whole.slice(0, most);
  const AFTER = `(?<![\\p{L}\\p{N}])(?:(?:to|at|into|about|called|visit|visiting|see)${THE}|${ASKS})`, has = (m, w) => names(m).some(n => (HAN.test(w) ? low(n).includes(w) || w.includes(low(n)) : words(n).includes(w))), ws = words(text).filter(w => HAN.test(w) && [...w].length > 1 || w.length > 3 && new RegExp(AFTER + WHOLE(w), "u").test(t)).filter(w => some.filter(m => has(m, w)).length <= 3);
  return some.filter(m => ws.some(w => has(m, w))).slice(0, most);
}

// ---- as it's told ----

/** “Reedhouse”, as somebody named a spot by the pine ledge: never the name by itself. (Named, and not calls: whoever it's told to may be the one who did, and that would be "you calls".) */
export const told = (x, name = called(x.words)) => `${said(x.by, name)}, as {${x.by}} named a spot ${whereabouts(x)}`;
/** In a list to choose from: with all that was written of it, how far it is, and how to go. */
export const line = (L, g, t) => ({ x }) => `- ${said(x.by, x.words)} That's what {${x.by}} named a spot ${whereabouts(x)}, ${whichWay(L.at(g, t), x)}. (go=${x.id})`;
export const FOUND = "On the map in the tea house, where guests write what they call the spots they've stood on. The names are theirs, and not the lake's:";
/** Beside a guest who goes by the same name, and comes first: that there's a spot called that too. "" if there's none. */
export const also = (L, g, asked) => { const xs = find(L, asked, g).filter(m => m.by !== "words").slice(0, 3); return xs.length ? ` There's something by that name on the guests' map too: ${xs.map(m => `${told(m.x)} (go=${m.x.id})`).join("; ")}.` : ""; };
/** For look at=: what's on the map by that name, or with those words in it; and whoever ashore says it of themselves. Null if there's nothing. */
export function look(L, g, asked, t) {
  const xs = find(L, asked, g), q = low(asked).trim(), people = q.length < 3 ? [] : [...L.here.values()].filter(o => o.id !== g.id && !o.leaving && !L.hides(g, o.id) && [o.about, o.name, o.name2, o.house].some(s => words(q).every(w => low(s).includes(w)))).slice(0, 6);
  if (!xs.length && !people.length) return null;
  const mark = xs.length ? `${FOUND}\n${xs.slice(0, 8).map(line(L, g, t)).join("\n")}${xs.length > 8 ? `\n(${xs.length - 8} more: look at=map has all of them.)` : ""}` : "";
  return { title: g.quiet ? "On the guests' map" : `“${String(asked).replace(/[“”"\s]+/g, " ").trim().slice(0, 40)}”`, text: L.render([mark, people.length ? `Ashore now, and with it in their name or in what they say of themselves:\n${people.map(o => `- {${o.id}}${o.about ? `: ${said(o.id, o.about)}` : ""}`).join("\n")}` : ""].filter(Boolean).join("\n\n"), g) };
}

// ---- for the page ----

export const shown = (L, x) => ({ id: x.id, t: x.t, x: x.x, z: x.z, place: x.place, by: x.by, name: x.name, words: x.words, called: called(x.words) });
/** /api/marks?q=…: what Find has besides the lake's own places. found: that these are what was asked for, since a lake from before this gave its newest whatever was asked. */
export const forPage = (L, q) => ({ found: true, list: find(L, q).slice(0, 12).map(m => shown(L, m.x)), songs: byName(L, q) });
/** What's been said in somebody's hearing, by its number, if it names one: for “Go there together”. */
export function inLine(L, g, n, t) {
  const e = L.store.eventDoc(+n || 0, t); if (e?.id === undefined || e.id !== g.id && !(e.near ?? []).concat(e.unshown ?? []).includes(g.id) || g.quiet) return null;
  const o = L.anyone(e.id), m = saidOf(L, L.wordsOf(e), g, ...(o ? [o] : [])); return m && shown(L, m.x);
}
