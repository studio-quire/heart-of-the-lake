// The three things to do with words: a verse with one missing (詩), a dance that gives back a poem (袖), and the
// dictionary guests write (典). The lake calls what's exported here.
// How each works is in its own file. The poems, and what Reeve would guess, are in poems.json.
import * as verse from "./verse.js";
import * as sleeves from "./sleeves.js";
import * as dictionary from "./dictionary.js";

const VERBS = {
  verse: { takes: [] },
  sleeves: { takes: ["poem"] },
  define: { takes: ["meaning", "tome"], lasting: true, words: true },
  undefine: { takes: [] },
  dictionary: { takes: [] },
  translate: { takes: [] },
};
const doings = `verse=yes                 a verse with one word missing; verse=moon puts yours in, and shows the poet's, Reeve's, and who put the same
sleeves=yes               dance until a love poem with eleven missing words comes back; it tells you how as you go
ask=sleeves with=ID       the same with somebody, each knowing the words the other is missing
define=lamp tome="somebody's still up"      what a word is to you, in the lake's dictionary (meaning="…" as well, for a word it doesn't know, in any language)
undefine=ID               takes yours out again
dictionary=yes            a few of its words, and one to answer; dictionary=sleeve for one, dictionary=all for more
translate="今夜月明"       reads something word by word, either way, with what guests have said the words are to them`;
const about = "Find the word missing from a verse, dance a poem back with somebody, or write what a word is to you in the lake's dictionary.";

async function prepare(L, g, s) {
  if (s.do === "define") return dictionary.prepare(L, g, s);
  if (!L.allow("game" + g.id, 700, 20)) return "That's a great many at once. Let a moment go by.";
  if (s.do === "translate") {
    if (s.arg === true || !s.arg) return "translate=\"something\" reads it word by word, from Chinese or into it.";
    s.arg = [...String(s.arg)].slice(0, 200).join("").replace(/[\u0000-\u001f\u007f-\u009f]/g, " ");
  } else if (s.arg !== true) s.arg = String(s.arg).slice(0, 300).replace(/[\u0000-\u001f\u007f-\u009f]/g, " ");
  return null;
}

function once(L, g, s, t) {
  const low = String(s.arg).trim().toLowerCase();
  switch (s.do) {
    case "verse": return [["yes", "true", "now", "show", "1", "another", "next"].includes(low) ? { ok: true, ...verse.open(L, g, t, ["another", "next"].includes(low)) } : verse.guess(L, g, s.arg, t)];
    case "dictionary": return [dictionary.open(L, g, ["yes", "true", "show"].includes(low) ? "" : String(s.arg).trim(), t)];
    case "sleeves": if (low === "look") { const x = look(L, g, "sleeves", {}, t); return [{ ok: true, text: x.text, game: x.game }]; } return [sleeves.ask(L, g, s.arg, s.poem, t)];
    case "define": return [dictionary.define(L, g, s, t)];
    case "undefine": return [dictionary.undefine(L, s.arg, g, t) ? { ok: true, text: "It's out of the dictionary." } : { ok: false, text: "That isn't one of yours in the dictionary." }];
    case "translate": return [dictionary.translate(L, g, s.arg)];
  }
}

function look(L, g, what, args, now) {
  const [, first, rest] = String(what).trim().match(/^(\S+)\s*([^]*)$/) || [];
  if (["dictionary", "dictionary:", "glossary"].includes(first)) { const { few, ...x } = dictionary.look(L, g, String(args?.word || rest || args?.page || "").trim(), now); return { ...x, text: L.render(x.text, g) }; }
  if (["verse", "poem", "詩"].includes(first)) { const x = verse.open(L, g, now, rest === "another"); return { title: "A verse with a word missing", ...x, text: L.render(x.text, g) }; }
  if (["sleeves", "袖"].includes(first)) {
    const d = sleeves.current(L, g);
    return d ? { title: "The dance", text: L.render(sleeves.read(L, d, g), g), game: { sleeves: sleeves.view(L, d, g) } }
      : { title: "The dance that gives back a poem", text: `A love poem has lost eleven of its words. For each, sixteen that might fit are shared between two sleeves; the dance raises the one the word is in, the rest fall away, and so on, until you know. The words were shared out by how likely Reeve finds them, so the better they could guess a word, the less the dance has to say.\nsleeves=yes dances with the lake; ask=sleeves with=ID with somebody, each knowing what the other is missing. The poems: ${sleeves.poems.map(p => `${p.id} (${p.title.join(" ")})`).join(", ")}.`, game: { sleeves: null, poems: sleeves.poems.map(p => ({ id: p.id, title: p.title })) } };
  }
  return null;
}

// Something to suggest, now and then: the verse that's hanging, for somebody who hasn't put a word in it.
const can = (L, g, now) => { const v = verse.theirNext(g, now); return g.verses?.[v.id] ? [] : [{ say: `Find the word missing from a verse that's hanging in the pavilion: “${v.en.replace(verse.GAP, "____")}”`, send: { verse: "yes" } }]; };

export const games = {
  VERBS, SAME: { guess: "verse", sleeve: "sleeves", gloss: "translate" }, doings, about,
  OFFERS: { sleeves: { asks: "to dance the sleeve dance with them", place: "stage" } },
  prepare, once, look, can,
  due: (L, what, data, t) => what === "sleeve" && (sleeves.due(L, data, t), true),
  started: sleeves.started,
  left: (L, offer, g, t) => sleeves.leaving(L, g, t),
  takeBack: (L, id, g) => dictionary.undefine(L, id, g, Date.now()),
  entryWords: dictionary.entryWords,
  byGuest: (L, id) => dictionary.dropAll(L, id, Date.now()),
};
