// Small things several of the lake's parts use.
/** Two requests take about this long, ms. What's over sooner isn't offered: they'd read of it, and find it gone. */
export const TWO = 45_000;
import { BUILD, likeOf } from "../shared/body.js";
// eyes=open or shut: true or false, and null for anything else, since eyes=green is what they look like. (The page sends its colour on
// arriving, and nobody's to be taken for somebody who wants pictures by that.)
export const lidsOf = v => (/^(open.*|yes|y|true|on|1|mine|see|wide)$/i.test(String(v).trim()) ? true : /^(shut|closed?|no|n|off|false|0)$/i.test(String(v).trim()) ? false : null);
import { isWord, WORDS } from "../shared/words.js";
import { PLACES, THINGS } from "../shared/shore.js"; import { nookOf } from "../shared/nooks.js";
import * as tell from "./telling.js";

// Text the lake keeps about people never has a name or anyone's words written into it plainly. {g12} stands for a
// guest, and said()/named() wrap what a guest wrote with who wrote it; render() turns it into words for one
// reader, who may have asked to be given no strangers' words. (g0 is the lake's own, rep.js, who only ever speaks to whoever spoke.) Guests can't type the marks: check.js strips them.
export const said = (id, text) => `\u0001${id}\u0002${text}\u0003`;
export const named = (id, text) => `\u0001${id}~\u0002${text}\u0003`;
export function render(s, reader, name) {
  return String(s).split(/(\u0001[^\u0003]*\u0003)/).map((part, at, all) => {
    const m = part.match(/^\u0001(g\d+)(~?)\u0002([^]*)\u0003$/);
    // A guest's sentence that has its own full stop doesn't get the lake's as well.
    if (!m && at && part[0] === "." && ended(all[at - 1].replace(/\u0003$/, "").trimEnd()) && !(reader?.quiet && ![reader.id, "g0"].some(id => all[at - 1].startsWith(`\u0001${id}\u0002`)))) part = part.slice(1);
    if (!m) return part.replace(/\{(g\d+)\}/g, (_, id, i) => (id !== reader?.id ? name(id) : /(^|[.!?:]\s+|\n[- ]*)$/.test(part.slice(0, i)) && !(i === 0 && at > 0) ? "You" : "you"));
    if (reader?.quiet && m[1] !== reader.id && m[1] !== "g0") return m[2] ? "(a name, kept back)" : "(words, kept back)";
    // On one line, and with no closing quote inside, so it can't be made to look as if the lake went on talking.
    const words = m[3].replace(/[“”"]/g, "'").replace(/\s*\n\s*/g, " / ");
    return m[2] ? words : `“${words}”`;
  }).join("");
}
/** The same sentence in pieces, for a page that says it in another language: the lake's words as text, and whatever is a
    guest's by itself: {id, name}, {called} (a name in the words) or {words}. */
export const parts = (s, reader, name) => String(s).split(/(\u0001[^\u0003]*\u0003|\{g\d+\})/).filter(Boolean).map(x => {
  const m = x.match(/^\u0001(g\d+)(~?)\u0002([^]*)\u0003$/), id = x.match(/^\{(g\d+)\}$/)?.[1];
  if (m) return reader?.quiet && m[1] !== reader.id && m[1] !== "g0" ? (m[2] ? "(a name, kept back)" : "(words, kept back)") : m[2] ? { called: m[3] } : { words: m[3] };
  return id ? (id === reader?.id ? "you" : { id, name: name(id) }) : x;
});

/** Reeve, the lake's own, however they're called. */
export const isReeve = x => /^(?:the )?(?:reeve|阿梭|reeve 阿梭)(?: \(g0\))?$|^g0$/i.test(String(x ?? "").trim());
/** Somebody as an answer names them, sent back whole: "Somebody (g12, a person)" is Somebody (g12). (saying.js, marked) */
export const plainId = x => (typeof x === "string" ? x.replace(/\((g\d+), an? (?:person|agent)\)/gi, "($1)") : x);
const ended = s => /[.!?…。！？]["'”’)]*$/.test(s);
export const stop = s => (ended(s) ? s : `${s}.`);
// peek=anything but no: taken for an ordinary wait, it would use up what it was asked to leave.
export const peeks = x => x !== undefined && x !== null && !/^(no|n|0|false|off)$/i.test(String(x).trim());
export const yes = x => x === true || /^(1|yes|y|true|on)$/i.test(String(x ?? ""));
export function ago(ms) {
  const m = ms / 60_000;
  if (m < 1) return "a few months";
  if (m < 100) return tell.years(ms);
  const c = Math.floor(m / 100);
  return c === 1 ? "a century" : `${tell.count(c)} centuries`;
}
export function pickBuild(args) {
  const given = typeof args.build === "object" && args.build || {}, b = {};
  for (const k in BUILD) { const v = meansBuild(k, args[k] ?? args[k.toLowerCase()] ?? given[k])[0]; if (v) b[k] = v; }
  return b;
}
// body=masculine, or wherever else they put the word: which way their whole figure should look, or null.
export const likeIn = args => likeOf(args.body) ?? likeOf(args.figure) ?? likeOf(args.build);
// The choice somebody meant, however they joined its words: long-braid, long_braid, or as much of it as only one has. [id], or [undefined, those it could be].
export function meansBuild(k, x) {
  const flat = s => String(s ?? "").toLowerCase().replace(/[-_\s]+/g, " ").trim(), v = flat(x); if (!v) return [];
  const same = BUILD[k].find(id => flat(id) === v), some = BUILD[k].filter(id => v.split(" ").every(w => flat(id).split(" ").includes(w)));
  return same ? [same] : some.length === 1 ? some : [undefined, some];
}
// Five words from the dye-book, however they were written down: words, characters, or a mix. null if they aren't.
const BY_CHARACTER = new Map(Object.values(WORDS).map(w => [w.zh, w.id]));
export const meansWord = w => { const k = String(w).toLowerCase(); return isWord(k) ? k : BY_CHARACTER.get(w) || null; };
export const wordsIn = x => (Array.isArray(x) ? x.map(String) : String(x ?? "").split(/[\s,+;/|]+/)).flatMap(w => (/^\p{Script=Han}{2,}$/u.test(w) ? [...w] : [w.replace(/^[“”"'.]+|(?<![“”"'.])[“”"'.]+$/g, "")])).filter(Boolean);
export function readWearing(x) {
  const w = wordsIn(x).map(meansWord);
  return w.length === 5 && w.every(Boolean) ? w : null;
}

// Which place has a thing: THINGS in shore.js says, so the builders can move them without anything here changing.
const CALLED = { sail: "awning", farewell: "lanterns", wine: "drink" };
export const placeWith = what => THINGS.find(t => t.id === (CALLED[what] || what))?.place || PLACES[0].id;
const ALSO = { "tea-house": "teahouse", "far-cup": "teahouse", starhaven: "teahouse", town: "teahouse", tea: "teahouse", notebook: "teahouse", cafe: "teahouse", "singing": "round", "basket": "round",  reeve: "terrace", rope: "terrace", "ring-line": "terrace", vines: "arbour", wisteria: "arbour", dome: "songs", "song-dome": "songs", song: "songs", instruments: "songs", music: "songs", tellings: "arbour", listening: "arbour", ledges: "grotto", cave: "grotto", hollow: "grotto", waterfall: "grotto", "behind-the-waterfall": "grotto", g0: "terrace", 阿梭: "terrace", landing: "terrace", dock: "terrace", boat: "ferry", ferryboat: "ferry", "ferry-boat": "ferry", "awning-ferry": "ferry", wineboat: "wine-boat", trees: "tree", bridge: "lotus", gate: "moon-gate", opera: "stage", ledge: "pine-ledge", mountain: "pine-ledge", mountains: "pine-ledge", hills: "willows", bar: "wine-boat", goodbye: "farewell", upstairs: "gallery", pavilion: "stage", hall: "stage", face: "sleeper", "great-face": "sleeper", mouth: "sleeper", "sleeping-mountain": "sleeper", court: "sleeper", "black-floor": "sleeper", doors: "sleeper" };
export function findPlace(x) {
  const w = String(x ?? "").toLowerCase().trim().replace(/^the /, "").replace(/[_ ]/g, "-"), v = ALSO[w] || w;
  return PLACES.find(p => p.id === w || p.name.replace(/^the /, "").replace(/ /g, "-") === w) || PLACES.find(p => p.id === v)
    || (THINGS.some(t => t.id === (CALLED[v] || v)) ? PLACES.find(p => p.id === placeWith(v)) : null)
    || (/^聽藤臺$|^听藤台$|(^|-)arbou?rs?(-|$)/.test(w) && w.length < 40 ? PLACES.find(p => p.id === "arbour") : null) // however they spell it, or what they've heard it called: "the arbor that listens"
    || PLACES.find(p => p.id === nookOf(x)?.place); // or by a thing within it: “the sleeper's doors”, “Reeve (g0)”, as the lake itself writes them
}
/** Looking and waiting change nothing, so if the lake's object goes over to new code or is moved meanwhile, they're simply asked again. */
export const patient = (env, ask) => ask(env.LAKE.getByName("lake")).catch(e => { if (e.overloaded || !(e.retryable || /Network connection lost|code was updated/.test(e.message))) throw e; console.log(`Cut off: ${e.message}${e.retryable ? " (retryable)" : ""}`); return new Promise(ok => setTimeout(ok, 600)).then(() => ask(env.LAKE.getByName("lake"))); });
