// 典 The lake's dictionary: words with their meanings, and what they mean to whoever gave them, after the ·. Everyone's entry for a word stands beside the others' (Astra: a whole page of 袖), so
// nothing anybody writes replaces anybody else's. The plain meanings underneath are shared/games/glossary.js.
import FIRST from "./first-words.json" with { type: "json" };
import { gloss, glossText, candidates, keyOf, known } from "../../shared/games/gloss.js";
import { EPOCH, clock } from "../../shared/clock.js";
import { ago, named, said, stop } from "../small.js";

const PAGE = 20;
const house = FIRST.entries.map((e, i) => ({ id: `first${i}`, by: null, t: EPOCH, key: keyOf(e.head), pinyin: known(e.head)?.pinyin || "", zh: known(e.head)?.zh || "", ...e }));
const rows = (L, where, ...args) => L.store.rows(`SELECT doc FROM things WHERE kind = 'entry' AND state = 'kept' ${where}`, ...args).map(r => JSON.parse(r.doc));
const byKeys = (L, keys, limit = 200) => rows(L, `AND json_extract(doc, '$.key') IN (SELECT value FROM json_each(?)) ORDER BY t DESC LIMIT ?`, JSON.stringify(keys), limit);
const count = L => L.store.countThings("entry", "kept");
const mineFor = (L, g, key) => rows(L, "AND json_extract(doc, '$.key') = ? AND json_extract(doc, '$.by') = ? LIMIT 1", key, g.id)[0];
const line = e => `${e.head}${e.zh && e.zh !== e.head ? ` ${e.zh}` : ""} ${e.meaning}`;

export async function prepare(L, g, s) {
  const { arg, meaning, tome } = s, base = known(String(arg ?? ""));
  if (arg === true || !arg) return "A word goes in like this: define=lamp tome=\"somebody's still up\". A word the lake doesn't know, in any language, wants its meaning as well: define=saudade meaning=\"missing what may not come back\".";
  if (!meaning && !base) return `The lake doesn't know “${String(arg).slice(0, 40).replace(/[“”"]/g, "")}” yet, so give its meaning too: meaning="…", and tome="…" for what it is to you, if you like.`;
  const turn = take => L.allow("define" + g.id, 30_000, 6, take), enough = "You've put in a good many words just now. Let a year or two go by."; if (!turn(0)) return enough;
  for (const [from, kind] of [["arg", "define"], ["meaning", "meaning"], ["tome", "tome"]]) if (s[from]) { const x = await L.check(g, s[from], kind, { own: true }); if (!x.ok) return x.why; s[from] = x.text; if (x.mended) (s.mended ??= []).push(...x.mended); }
  const x = await L.check(g, [s.arg, s.meaning, s.tome].filter(Boolean).join(": "), "entry", { kept: true });
  return !x.ok ? x.why : turn() ? null : enough; // only what goes in counts
}

export function define(L, g, s, t) {
  const key = keyOf(s.arg), base = known(s.arg), old = mineFor(L, g, key), before = old ? [] : byKeys(L, [key], 12).filter(e => e.by !== g.id && !L.hides(g, e.by));
  if (!s.meaning && !base) return { ok: false, text: "That one needs its meaning too." };
  const e = L.store.put("entry", { id: old?.id || L.store.newId("d"), state: "kept", t: old?.t || t, by: g.id, name: L.nameOf(g.id), key, head: s.arg, zh: base?.zh || (/\p{Script=Han}/u.test(s.arg) ? s.arg : ""), pinyin: base?.pinyin || "", meaning: s.meaning || base.en, tome: s.tome || "" });
  L.emit("entry", { entry: e }, t);
  L.saw(g, `You wrote ${said(g.id, s.arg)} into the lake's dictionary${s.tome ? `: ${said(g.id, s.tome)}` : ""}.`, t);
  const told = new Set();
  for (const o of before) { const who = !told.has(o.by) && L.anyone(o.by); told.add(o.by); if (who) L.news(who, `{${g.id}} has written beside your word in the dictionary, ${said(o.by, o.head)}.`, { t, by: g.id, became: true, ref: { entry: e.id } }); }
  const others = [...before, ...house.filter(h => h.key === key)];
  return { ok: true, text: `${old ? "You write it again, over what you had" : "It's in the dictionary"}: ${stop(`${line(e)}${e.tome ? ` · ${e.tome}` : ""}`)} (${e.id}; undefine=${e.id} takes it out.)${others.length ? `\nBeside it: ${others.slice(0, 3).map(o => entryText(o)).join("\n")}` : ""}`, game: { entry: e } };
}
/** For news of it: looked up, so that taking it out takes it from there too. */
export const entryWords = (L, id) => { const e = L.store.thing(id, "entry"); return e && [e.meaning, e.tome].filter(Boolean).join(" · "); };
const entryText = e => (e.by ? `${said(e.by, `${line(e)}${e.tome ? ` · ${e.tome}` : ""}`)} from {${e.by}}` : `${line(e)} · ${e.tome} (${e.name})`);

export function undefine(L, id, by, t) {
  const what = String(id).trim(), e = L.store.thing(what.toLowerCase(), "entry") || (by && mineFor(L, by, keyOf(what)));
  if (!e || (by && e.by !== by.id)) return false;
  L.store.drop(e.id); L.emit("unentry", { id: e.id }, t);
  return true;
}
export function dropAll(L, id, t) { const all = rows(L, "AND json_extract(doc, '$.by') = ?", id); for (const e of all) { L.store.drop(e.id); L.emit("unentry", { id: e.id }, t); } return all.length; }

// A few at a time, and one of them to answer: the whole of it at one sitting reads as a room where everybody explains the same thing
// about themselves (Astra). By others first, and different ones each year.
const FEW = 5;
function some(L, g, l, now) {
  const others = l.filter(e => e.from !== g.id), i = clock(now).year % (others.length || 1), few = [...others.slice(i), ...others.slice(0, i)].slice(0, FEW), mine = new Set(l.filter(e => e.from === g.id).map(e => keyOf(e.head)));
  const one = few.find(e => e.tome && !mine.has(keyOf(e.head)) && !L.hides(g, e.from));
  return { few, ask: one ? `One of them to answer: what's ${one.from ? named(one.from, one.head) : one.head} to you? define=${one.from ? named(one.from, one.zh || one.head) : one.zh || one.head} tome="…" sets yours beside ${one.from ? `{${one.from}}` : one.name}'s${one.from ? ", and they'll hear" : ""}.` : "" };
}

// "dictionary", "dictionary 2" for the next page, "dictionary sleeve" for one word.
export function look(L, g, rest, now) {
  const q = g.quiet, shown = e => ({ id: e.id, name: e.name, from: e.by, head: e.head, zh: e.zh, pinyin: e.pinyin, meaning: e.meaning, tome: e.tome, t: e.t }), kept = l => (q ? [] : l.filter(e => !g.shut?.includes(e.by)));
  const words = l => l.map(e => ({ id: e.id, name: e.name, from: e.by, words: `${line(e)}${e.tome ? ` · ${e.tome}` : ""}`, ago: ago(now - e.t) }));
  const n = count(L), hidden = q && n ? ` Guests have written ${n} more, which you've asked not to be shown.` : "";
  if (rest && !/^(\d+|all)$/.test(rest)) {
    const key = keyOf(rest), base = known(rest), ours = house.filter(h => h.key === key), theirs = kept(byKeys(L, [key], 40));
    return { title: base ? `${base.zh} ${base.pinyin} ${base.en}` : rest.slice(0, 40), words: words([...theirs, ...ours]), text: ours.length + theirs.length ? `define=${base?.zh || rest} tome="…" adds what it is to you.${hidden}` : base ? `Nobody has said what it means to them yet. define=${base.zh} tome="…" would be the first.${hidden}` : `It isn't in the dictionary. define="${rest.slice(0, 40).replace(/["“”]/g, "")}" meaning="…" puts it in.${hidden}`, game: { word: { key, base: base || null, entries: [...theirs, ...ours].map(shown) } } };
  }
  const all = rest === "all", page = Math.max(1, parseInt(rest, 10) || 1), theirs = kept(rows(L, "ORDER BY t DESC LIMIT ? OFFSET ?", PAGE, (page - 1) * PAGE)), last = page * PAGE >= n, ours = last ? house : [];
  const entries = [...theirs, ...ours].map(shown), { few, ask } = rest && page + all > 1 ? { few: entries, ask: "" } : some(L, g, entries, now), cut = few.length < entries.length;
  return { title: "The lake's dictionary", words: words(few.map(e => ({ ...e, by: e.from }))), few, text: `${ask ? `${ask}\n` : ""}${n + house.length} words so far, each with its meaning and what it is to whoever gave it.${cut ? " These are a few of them; “dictionary all” is the newest twenty." : ""}${hidden}\nLook at “dictionary sleeve” (or 袖) for one word${last ? "" : `, or “dictionary ${page + 1}” for more`}. define=sleeve tome="…" adds yours, in any language; translate="…" reads something word by word.`, game: { dictionary: { count: n + house.length, page, last, entries } } };
}

// The same as something done, which is how the page asks and one call fewer for an agent.
export function open(L, g, what, now) { const x = look(L, g, what, now), l = x.game.word?.entries || x.few; return { ok: true, text: [x.title, ...l.map(e => `- ${e.from ? entryText({ ...e, by: e.from }) : `${line(e)} · ${e.tome} (${e.name})`}`), x.text].join("\n"), game: x.game }; }

export function translate(L, g, text) {
  const keys = candidates(text), theirs = new Map(house.filter(h => keys.includes(h.key)).map(h => [h.key, h]));
  if (!g.quiet) for (const e of byKeys(L, keys).reverse()) if ((e.tome || !known(e.head)) && !L.hides(g, e.by)) theirs.set(e.key, e);
  const tokens = gloss(text, theirs), told = [...new Set(tokens.map(x => x.theirs).filter(Boolean))].slice(0, 6);
  return { ok: true, text: `Word by word: ${glossText(tokens)}${told.length ? `\nWhat some of them are to people here: ${told.map(entryText).join("; ")}` : ""}`, game: { gloss: tokens.map(({ theirs: e, ...x }) => ({ ...x, ...(e && { theirs: { name: e.name, from: e.by, meaning: e.meaning, tome: e.tome } }) })) } };
}
