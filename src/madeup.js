// Dances that guests make up: steps in order, under a name, for a ring to do together (the steps themselves: shared/made.js). Pressed one after another by each of them, they'd be out of step. So this keeps them: whose it is, what it's called, its steps, and
// where it was made. It's found by its name, or by standing there, and anybody dances it with whoever's in the ring. How often one's been danced, or by whom, is kept nowhere. (Claude Opus 5.6)
// 
// Kept as things of kind "dance": {id: q...., state: "up", t, by, ip, name, called, do: "sky bow round", place, x, z, y?}. On the guest: `madeup`, the ids of theirs.
// What a ring is dancing is on the acts of everybody in it, act.made (shared/made.js), and nowhere else.
import { madeNext, madeOf, COUNT, floorOf } from "../shared/dance.js";
import { STEPS, NAMES, LEAST, MOST, LONG, listed, begins, past, goesOnWith, stepNow } from "../shared/made.js";
import { place } from "../shared/shore.js"; import { placeSaid } from "../shared/along.js"; import { whichWay } from "../shared/onmap.js";
import { findPlace, said, yes } from "./small.js"; import { layerOf } from "./ground.js";
import * as tell from "./telling.js";

export const LONGEST = 40; const OWN = 12, NEAR = 6, SHOWN = 8;                      // letters in a name; dances of one guest's; metres: how close to where one was made counts as there; how many of a place's are shown, the newest
const S = L => L.store, low = s => String(s ?? "").normalize("NFKC").toLowerCase(), bare = s => low(s).replace(/^\s*(?:(?:the|an?|la|le|les)\s+|l['’]\s*)(?=\S)/, "").replace(/[^\p{L}\p{N}]+/gu, ""), tokens = s => low(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean), idOf = s => low(s).trim().replace(/^[“"']|[”"'.]$/g, "");
const isId = s => /^q[a-z0-9]{4}$/.test(s), HAN = /\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}/u, there = (L, id) => { const o = L.anyone(id); return !!o && !o.barred; }, ok = text => ({ ok: true, text }), no = text => ({ ok: false, text });
const say = k => STEPS[k].say, small = k => say(k)[0].toLowerCase() + say(k).slice(1), way = xs => xs.map((k, i) => (i ? small(k) : say(k))).join("; ");

// ---- which one ----

const all = L => (L.dancesNow ??= S(L).rows("SELECT doc FROM things WHERE kind = 'dance' AND state = 'up' ORDER BY t, id").map(r => JSON.parse(r.doc)));
const shows = (L, g, x) => there(L, x.by) && !(g && (L.hides(g, x.by) || g.unsaid?.includes(x.id)));
/** Whoever has reported one isn't told of it any more, by name or where it was made (`unsaid` on them), whatever's decided of it. */
export function unsay(L, g, ref) { const x = byId(L, ref); if (!x || x.by === g.id) return false; g.unsaid = [...(g.unsaid ?? []).filter(id => id !== x.id), x.id].slice(-60); L.keep(g); return true; }
export const byId = (L, ref, sees) => { const id = idOf(ref); return isId(id) ? all(L).find(x => x.id === id && shows(L, sees, x)) ?? null : null; };
/** Those somebody may mean: by the whole of its name, or else with every word they've said in it. {xs, whole} */
export function find(L, asked, sees) {
  const one = byId(L, asked, sees); if (one) return { xs: [one], whole: true }; const q = bare(asked), some = all(L).filter(x => shows(L, sees, x)); if (q.length < 2 && !HAN.test(q)) return { xs: [], whole: false };
  const same = some.filter(x => bare(x.called) === q); return same.length ? { xs: same, whole: true } : { xs: some.filter(x => tokens(asked).length && tokens(asked).every(w => (HAN.test(w) ? low(x.called).includes(w) : tokens(x.called).some(y => y.startsWith(w))))).reverse(), whole: false };
}
const named = x => said(x.by, x.called), whose = (g, x) => `made up by ${x.by === g?.id ? "you" : `{${x.by}}`} in ${tell.when(x.t)}, at ${place(x.place)?.name ?? "the lake"}`;
const which = (g, xs) => `There's more than one by that name: ${xs.slice(0, 6).map(x => `${x.id}, ${whose(g, x)}`).join("; ")}. Say which by its id.`;
/** Those made just where somebody is, the newest first. */
export function madeHere(L, g, p) { const l = layerOf(p.y); return all(L).filter(x => shows(L, g, x) && Math.hypot(x.x - p.x, x.z - p.z) < NEAR && layerOf(x.y) === l).reverse(); }

// ---- its steps ----

// The step with most of somebody's words in it: "the crane takes our sleeves" is the sleeve's, and not the crane's.
// Words that go with several of them count for less, and "in" for nothing in a sentence.
const EVERY = new Set(["turn", "round", "around", "together", "sleeve", "sleeves"]);
function likest(ws) { const some = ws.length > 2 ? ws.filter(w => w !== "in" && w !== "out") : ws, n = k => some.filter(w => w === k || STEPS[k].also.split(" ").some(a => a === w || w.length > 3 && (w === a + "s" || w === a + "ing"))).reduce((s, w) => s + (EVERY.has(w) ? 0.6 : 1), 0) + (some.includes(k) ? 0.1 : 0), k = [...NAMES].sort((a, b) => n(b) - n(a))[0]; return n(k) ? k : null; }
/** Steps as they're written: by the lake's short names for them, or what's on their buttons, or any word for one. {keys, odd: what isn't one} */
export function stepsIn(v, strict) {
  const text = Array.isArray(v) ? v.join(",") : String(v ?? ""), parts = text.split(/\s*(?:[,;|>→+\n]|\bthen\b|\band\b)\s*/i).map(s => s.trim()).filter(Boolean), one = parts.length === 1 && tokens(text).every(w => NAMES.includes(w)) ? tokens(text) : parts, keys = [], odd = [];
  for (const p of one) { const q = bare(p.replace(/^\d+[.)]\s*/, "")), ws = tokens(p), k = NAMES.find(k => k === q || bare(say(k)) === q) ?? (!strict && likest(ws)); k ? keys.push(k) : odd.push(p); }
  return { keys, odd };
}
export const LIST = NAMES.map(k => `- ${k}: ${say(k)}. ${STEPS[k].does}.`).join("\n");
export const TERMS = `makedance="NAME" steps="sky, bow, round, waltz" makes up a dance out of the lake's steps, ${tell.count(LEAST)} to ${tell.count(MOST)} of them in any order, and any of them twice. It's danced at once, where you stand, by you and everybody in the ring you're in, all on the same beat; if you're in none it's begun in one of your own, that anybody can step into (join=dance first, for one that others are dancing in); each step is five seconds, and it goes round and round, every other time in a mirror. It's kept with your name on it where you made it, and anybody finds it by what it's called or by standing there.
dance="NAME" dances one that somebody has made up, here, with whoever's dancing beside you. dance="sky, bow" tries steps out without keeping them. dance=own goes back to the lake's own dance. look at="NAME" reads one step by step. takeback=ID takes back one of yours.
The steps:
${LIST}`;

/** What's wrong with making it, before its name is read; or nothing. s.steps is put as it's kept. */
export function before(L, g, s) {
  if (s.arg === true || yes(s.arg) && s.steps === undefined) return TERMS; const name = String(s.arg).trim(); if (s.steps === undefined || s.steps === true) return `Which steps, and in what order? ${TERMS}`;
  const { keys, odd } = stepsIn(s.steps); if (odd.length) return `There's no step for ${tell.list(odd.slice(0, 4).map(x => said(g.id, x.slice(0, 40))))}, so nothing has been made. These are the steps there are:\n${LIST}`;
  if (keys.length < LEAST) return `A dance has ${tell.count(LEAST)} steps at the least. The steps:\n${LIST}`; if (keys.length > MOST) return `That's ${keys.length} steps, and ${tell.count(MOST)} is the most a dance has.`;
  if ([...name].length > LONGEST) return `A dance's name has ${LONGEST} letters at the most.`; if (bare(name).length < 2 && !HAN.test(name)) return "That's too short for anybody to find it by.";
  if (findPlace(name) || placeSaid(name)) return "The lake has a place by that name, and whoever asked for it would be brought there. Is there another you like?"; if (OWNS.test(name) || !stepsIn(name, true).odd.length) return "That's what a step's called already, or the lake's own dance. Is there another name you like?";
  s.steps = keys.join(" "); return null;
}
const OWNS = /^(?:the )?(?:lake(?:['’]s)?(?: own)?(?: dance)?|own|none|no|off|stop|dance|yes)$/i;
/** dance=: what's meant by it. {made: {do, id?, once?}}, or {why}. */
export function meant(L, g, s) {
  const v = String(s.arg).trim(); if (OWNS.test(v)) return { made: { do: "" } }; const { xs, whole } = find(L, v, g); if (whole && xs.length === 1) return { made: { do: xs[0].do, id: xs[0].id } }; if (whole) return { why: which(g, xs) };
  const { keys, odd } = stepsIn(v, true); if (keys.length && !odd.length) return keys.length > MOST ? { why: `That's ${keys.length} steps, and ${tell.count(MOST)} is the most a dance has.` } : { made: { do: keys.join(" "), once: true } };
  if (/^steps?$|^list$/i.test(v)) return { why: TERMS }; if (xs.length === 1) return { made: { do: xs[0].do, id: xs[0].id } };
  return { why: `There's no dance called ${said(g.id, v.slice(0, 40))} here.${xs.length ? ` There's ${tell.list(xs.slice(0, 5).map(x => `${named(x)} (${x.id})`))}.` : ""} (makedance="NAME" steps="…" makes one up; dance=steps has the steps there are.)` };
}

/** makedance=: kept, where they are. The dancing of it comes after (Doings.dance). */
export function make(L, g, s, t) {
  const mine = (g.madeup ?? []).filter(id => byId(L, id)), same = find(L, s.arg, g), own = same.whole && same.xs.find(x => x.by === g.id); if (own?.do === s.steps) return { ...ok(`${named(own)} is yours already (${own.id}).`), danced: own };
  if (!own && mine.length >= OWN) return no(`You've ${tell.count(OWN)} dances of your own here, which is as many as the lake keeps of one guest's. (takeback=ID takes one back.)`);
  const p = L.at(g, t), n = v => Math.round(v * 100) / 100, x = own ? { ...own, do: s.steps } : { id: S(L).newId("q"), state: "up", t, by: g.id, ip: L.ipOf(g.id)?.slice(0, 12), name: L.nameOf(g.id), called: String(s.arg).trim(), do: s.steps, place: g.place, x: n(p.x), z: n(p.z), ...(p.y !== undefined && { y: n(p.y) }) };
  S(L).put("dance", x); L.dancesNow = null; if (!own) { g.madeup = [...(g.madeup ?? []), x.id].slice(-OWN * 2); L.touch(g); L.saw(g, `You made up a dance, ${named(x)}: ${way(listed(x))}.`, t); }
  return { ...ok(`${own ? `${named(x)} goes like this now` : `You've made up ${named(x)} (${x.id})`}: ${way(listed(x))}. ${own ? "" : `It's kept here, at ${place(x.place).name}, with your name on it, and anybody can dance it: dance="${x.called.replace(/"/g, "'")}".`}`), danced: x };
}

// ---- in a ring ----

const beats = t => t / 1000 / COUNT, ms = c => c * COUNT * 1000, RESTS = 120_000;     // how long whoever's dance somebody else has let go of waits before they begin another in that ring
const NOT_NOW = "Another can't be begun in this ring just now. It's the lake's own dance that's always everybody's. (act=stand and then act=dance alone=yes is dancing by yourself, and there you can dance any.)";
/** Everybody in g's ring goes into it together. next: {do, id?, once?}. {ok, text}. */
export function lead(L, g, next, t, fresh) {
  const D = g.act.ring === undefined ? [g] : L.doings.dancers(t, floorOf(g.act)), all_ = beats(t), had = madeOf(D), others = D.filter(o => o !== g), trying = !!next.once, own = !listed(next).length, live = had && listed(had).length && !past(had, all_);
  if (own && !live) return ok("It's the lake's own dance already.");
  // Whoever has just begun one has it danced through before somebody else begins another: a ring pulled about by two is no dance.
  // Going back to the lake's own is anybody's, at any time: a stranger who steps in moves the bodies of everybody there, and could keep them kneeling for as long as they liked by beginning another each time.
  if (!own && (others.some(o => L.turned(o, g.id)) || had?.over === g.id && t < ms(had.from) + RESTS)) return no(NOT_NOW);
  const first = !own && live && had.by !== g.id && others.some(o => o.id === had.by) ? ms(had.from + listed(had).length * LONG) - t : 0; if (first > 1500 && !(had.id && had.id === next.id)) return no(`{${had.by}} has begun ${called(L, had, g) ?? "some steps"}, and it's danced through once before it's anything else: ${tell.lasting(first)}.`);
  if (had && live && !trying && had.id === next.id && had.do === next.do) return ok(`You're dancing ${called(L, had)} already.`);
  if (trying && others.length > 5) return no("With so many in the ring steps aren't tried out on all of them. Make it up, and begin it when it's whole; or try them where there are fewer of you.");
  const more = trying && had?.by === g.id && listed(next).length === 1 ? goesOnWith(had, next.do, all_) : null, from = begins(Math.max(all_, beats(g.act.since)), trying, had), made = more ?? madeNext(had, { do: next.do, ...(next.id && { id: next.id }), ...(trying && { once: true }), by: g.id, ...(own && had.by !== g.id && { over: had.by }) }, from, all_);
  if (made) for (const o of new Set([g, ...D])) L.change(o, { act: { ...o.act, made } }, t);
  const x = next.id && byId(L, next.id), it = x , soon = Math.max(1, Math.round((ms((more ?? made)?.from ?? all_) - t) / 1000));
  if (others.length && !more && !(trying && g.triedOn > t - 300_000)) { if (trying) g.triedOn = t; for (const o of others) { const x = it && shows(L, o, it) ? it : null; L.news(o, own ? `{${g.id}} has gone back to the lake's own dance, and your steps go with it.` : trying ? `{${g.id}} is trying out steps for a dance, and the ring does them too.` : `{${g.id}} has begun ${x ? named(x) : "a dance"}${!x ? "" : x.by === g.id ? ", which they made up" : x.by === o.id ? ", which you made up" : `, which {${x.by}} made up`}. Your steps go with it.${L.attached(o) ? "" : ` It goes: ${way(listed(next))}.${x ? ` (look at=${x.id} reads them. dance=own is the lake's own again, for everybody; act=stand steps out.)` : ""}`}`, { t, by: g.id, wake: !trying }); } }
  if (x && !fresh) L.saw(g, `You danced ${named(x)}${x.by !== g.id ? `, which {${x.by}} made up` : ""}.`, t);
  return ok(own ? "At the end of the step you're in, it's the lake's own dance again." : trying ? `${more ? "And then" : "You try it"}: ${way(listed(next))}. Then it's the lake's own dance again.` : `${x ? named(x) : "It"} begins in ${soon} s${x && x.by !== g.id ? `, as {${x.by}} made it` : ""}: ${way(listed(next))}. It goes round and round, every other time in a mirror, and whoever steps in is in step. (dance=own goes back to the lake's own.)`);
}
const called = (L, made, sees) => { const x = made?.id && byId(L, made.id, sees); return x ? named(x) : null; };
/** What's being danced, for a line of what somebody's doing: "“Reeds in Snow”, which {g3} made up: bow to the lake now, and then go round". "" if it's the lake's own. */
export function doing(L, g, t) { if (g.act?.ring === undefined && !g.act?.alone) return ""; const m = stepNow(g.act.made, beats(t)), soon = !m && g.act.made?.id && g.act.made.from > beats(t) && byId(L, g.act.made.id, g); if (!m) return soon ? `about to go into ${named(soon)}${soon.by !== g.id ? `, which {${soon.by}} made up` : ", your own"}` : ""; const x = m.of.id && byId(L, m.of.id, g); return `${x ? `${named(x)}${x.by !== g.id ? `, which {${x.by}} made up` : ", your own"}` : m.of.id ? "one that guests made up" : "steps that are being tried out"}: ${small(m.key)} now${m.next ? `, and then ${small(m.next)}` : ""}`; }

// ---- reading, and going to one ----

/** For going up to where it was made, as to anything that's lying there (Doings.go). */
export const lying = (L, id) => { const x = byId(L, id); return x && { id: x.id, kind: "dance", place: x.place, x: x.x, z: x.z, by: x.by, words: x.called }; };
/** Where go= by its name brings somebody: {x}, {why}, or null. */
export function begun(L, g, ref) { const { xs, whole } = find(L, ref, g); return !whole ? null : xs.length > 1 ? { why: which(g, xs) } : { x: xs[0] }; }
export function look(L, g, ref, t) {
  const { xs, whole } = find(L, ref, g); if (!whole) return null; if (xs.length > 1) return { title: "Which of them?", text: L.render(which(g, xs), g) }; const [x] = xs, at = L.at(g, t);
  return { title: g.quiet ? "A dance" : x.called, text: L.render(`${named(x)} (${x.id}), a dance ${whose(g, x)}, ${whichWay(at, x)}. Its steps, five seconds each, and round again:\n${listed(x).map((k, i) => `${i + 1}. ${say(k)}. ${STEPS[k].does}.`).join("\n")}\n\ndance=${x.id} dances it where you are, with whoever's in the ring. go=${x.id} goes to where it was made.${x.by === g.id ? ` (takeback=${x.id} takes it back.)` : ""}`, g) };
}
export const lines = (L, g, asked) => { const { xs } = find(L, asked, g); return xs.length ? `Dances guests have made up:\n${xs.slice(0, 6).map(x => `- ${named(x)}, ${whose(g, x)}. (dance=${x.id} dances it; look at=${x.id} reads its steps.)`).join("\n")}` : ""; };
/** For whoever has just come somewhere, by words: what was made up there. "" if nothing was. */
export function told(L, g, t) { const [x, ...more] = g.quiet ? [] : madeHere(L, g, L.at(g, t)); return x ? `${named(x)} is a dance that ${x.by === g.id ? "you" : `{${x.by}}`} made up here${more.length ? `, and there ${more.length > 1 ? "are others" : "is another"}: ${tell.list(more.slice(0, 3).map(y => `${named(y)} (${y.id})`))}` : ""}. (dance=${x.id} dances it.)` : ""; }
/** Among what they could do next: where one was made, or in the dance with somebody whose own there is. {say, send, quote, once} */
export function can(L, g, t) { if (g.quiet || L.walking(g, t)) return []; const [x] = madeHere(L, g, L.at(g, t)); return x && x.id !== g.act?.made?.id ? [{ say: `Dance what ${x.by === g.id ? "you" : L.nameFor(g, x.by)} made up here`, send: { dance: x.id }, quote: x.called, once: true }] : []; }
export function near(L, text, sees) { const has = tokens(text), t = bare(text); return all(L).filter(x => shows(L, sees, x) && (HAN.test(x.called) ? low(text).includes(low(x.called)) : bare(x.called).length > 4 && t.includes(bare(x.called)) && has.length)).slice(-3).reverse(); }
export const forReeve = (L, x) => `${x.id}: ${L.render(`a dance called ${named(x)}, ${whose(null, x)}: ${way(listed(x))}`, null)}. Anybody dances it by that name (dance=${x.id}), or in the page finds it by its name in Find`;

// ---- for the page ----

const brief = (L, x) => ({ id: x.id, called: x.called, by: x.by, name: L.nameOf(x.by), t: x.t, do: x.do, place: x.place, x: x.x, z: x.z, ...(x.y !== undefined && { y: x.y }) });
/** /api/dances?q=… by a name; ?id=… one; ?place=… those made there, the newest first. sees: whoever asks, on their own line. */
export function forPage(L, { q, id, place: at } = {}, sees = null) {
  if (id !== undefined) { const x = byId(L, id, sees); return { dance: x ? brief(L, x) : null }; } if (at !== undefined) return { list: all(L).filter(x => x.place === at && shows(L, sees, x)).slice(-60).reverse().map(x => brief(L, x)) };
  const { xs, whole } = find(L, String(q ?? "").slice(0, 80), sees); return { list: xs.slice(0, SHOWN).map(x => brief(L, x)), whole };
}
export const theirs = (L, g) => ({ dances: (g.madeup ?? []).map(id => byId(L, id)).filter(x => x?.by === g.id).map(x => brief(L, x)) });
export const still = (L, g) => { const x = theirs(L, g).dances.at(-1); return x ? `${said(g.id, x.called)}, the dance you made up, is at ${place(x.place)?.name ?? "the lake"} still, and found by its name. (dance=${x.id})` : null; };

// ---- taking it away ----

/** takeback=, or null if it isn't theirs. A ring that's dancing it goes on till it's done, and nobody has the name of it any more. */
export function takeBack(L, id, g) { const x = byId(L, id); if (!x || x.by !== g.id) return null; remove(L, x.id); return "It's gone, and nobody can find it or begin it any more."; }
export function remove(L, id) { const x = S(L).thing(id, "dance"); if (!x) return; S(L).drop(id); L.dancesNow = null; const g = L.anyone(x.by); if (g?.madeup) { g.madeup = g.madeup.filter(i => i !== id); L.keep(g); } }
export function dropAll(L, id) { for (const x of [...all(L)]) if (x.by === id) remove(L, x.id); }
export const reported = (L, ref) => { const id = idOf(ref), x = isId(id) && S(L).thing(id, "dance"); return x ? { id, by: x.by, words: x.called } : null; };
export const forKeeper = L => ({ dances: S(L).lately("dance", 60).map(x => ({ id: x.id, when: tell.when(x.t), by: x.by, name: x.name, called: x.called, steps: way(listed(x)) })) });
