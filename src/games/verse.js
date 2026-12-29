// 詩 A verse with a word missing. Reeve's guesses were worked out ahead (poems.json), and how well they'd
// have guessed decides what the right word is given: where they'd have said it too, a flower; where they'd only have
// wondered, the word on silk; and a word they'd never have thought of is one you've taught them, so they give a line.
import DATA from "./poems.json" with { type: "json" };
import { clock, YEAR } from "../../shared/clock.js";
import { WORDS } from "../../shared/words.js";
import { ago, said } from "../small.js";
import { show, written, meant, shuffled, give } from "./words.js";

const VERSES = DATA.verses.map(v => ({ ...v, words: shuffled(v.words.map(([zh, en, share]) => ({ ...show(zh, en), share })), v.id) }));
const BY_ID = new Map(VERSES.map(v => [v.id, v])), ORDER = shuffled(VERSES, "the lattice");
export const GAP = "＿", HANGS = 5 * YEAR;
const FLOWERS = { spring: ["梨花", "a spray of pear blossom"], summer: ["荷花", "a lotus flower"], autumn: ["桂花", "a sprig of osmanthus"], winter: ["梅花", "a branch of plum blossom"] };
const SURE = 0.25, WONDERED = 0.055;
export const tierOf = v => { const s = v.words.find(w => w.zh === v.word).share ?? 0; return s >= SURE ? "flower" : s >= WONDERED ? "silk" : "taught"; };
const fill = (v, w) => ({ zh: v.zh.replace(GAP, w.zh), en: v.en.replace(GAP, w.en) });

// The same verse hangs for everyone for five years, so whoever is here now is at the same one.
export const hanging = now => ORDER[Math.floor(now / HANGS) % ORDER.length];
const mineOf = g => (g.verses ||= {});
// The one they'd be given now, kept for them, so that one they've been told of is the one they get.
export function theirNext(g, now) { const v = (g.verse && !mineOf(g)[g.verse] && BY_ID.get(g.verse)) || nextFor(g, now); g.verse = v.id; return v; }
function nextFor(g, now, not) {
  const from = ORDER.indexOf(hanging(now)), mine = mineOf(g);
  for (let i = 0; i < ORDER.length; i++) { const v = ORDER[(from + i) % ORDER.length]; if (!mine[v.id] && v.id !== not) return v; }
  return not ? ORDER[(ORDER.indexOf(BY_ID.get(not)) + 1) % ORDER.length] : hanging(now);
}

const asked = v => ({ id: v.id, zh: v.zh, en: v.en, words: v.words.map(({ zh, pinyin, en }) => ({ zh, pinyin, en })) });
const askedText = v => `${v.zh}\n${v.en.replace(GAP, "____")}\n\nOne word is missing, in both. It was one of these: ${v.words.map(written).join(", ")}.\nverse=${v.words[0].zh} (or verse="${v.words[0].en}") puts that one in.`;

export function open(L, g, now, another) {
  const v = another ? nextFor(g, now, g.verse) : theirNext(g, now), seen = !!mineOf(g)[v.id];
  g.verse = v.id; L.touch(g);
  return { text: `${seen ? "You've put a word in every verse there is, so here's one again.\n\n" : ""}${askedText(v)}`, game: { verse: asked(v) } };
}

export function guess(L, g, word, t) {
  // The verse they were last shown, unless they've done that one: then the one that's been offered since.
  const shown = BY_ID.get(g.verse), could = [shown && !mineOf(g)[shown.id] && shown, nextFor(g, t), shown].filter(Boolean), v = could.find(x => meant(word, x.words)) || could[0], w = meant(word, v.words);
  if (!w) return { ok: false, text: `The lake was sent ${said(g.id, String(word).slice(0, 24))}, and that isn't one of the words it could be. ${askedText(v)}`, game: { verse: asked(v) } };
  const poet = v.words.find(x => x.zh === v.word), right = w === poet, again = !!mineOf(g)[v.id], tier = tierOf(v);
  const reeves = v.words.reduce((a, b) => ((b.share ?? -1) > (a.share ?? -1) ? b : a)), theirs = fill(v, poet);
  // Who else put this word here.
  const tally = L.store.meta(`verse:${v.id}`) || { n: {}, last: {} }, before = tally.last[w.zh], others = (tally.n[w.zh] || 0) - (mineOf(g)[v.id] === w.zh ? 1 : 0);
  if (!again) { tally.n[w.zh] = (tally.n[w.zh] || 0) + 1; tally.last[w.zh] = [g.id, t]; L.store.setMeta(`verse:${v.id}`, tally); mineOf(g)[v.id] = w.zh; }

  const out = [`You put in ${written(w)}. ${right ? "So did the poet" : "The poet put"}${right ? "" : ` ${written(poet)}`}: ${theirs.zh} “${theirs.en}” (${v.by})`];
  if (v.after) out.push(v.after);
  out.push(sayTheirs(v, reeves, w, poet));
  const met = before && before[0] !== g.id && L.anyone(before[0]) && !L.hides(g, before[0]) ? before : null;
  if (met) {
    out.push(`${others > 1 ? `${others} others have put ${w.zh} here. The last was` : `Someone else has put ${w.zh} here:`} {${met[0]}}, ${ago(t - met[1])} ago.`);
    if (!right && !again) L.news(L.anyone(met[0]), `{${g.id}} came to the verse “${v.en.replace(GAP, "____")}” and put in ${written(w)}, the word you put there. The poet hadn't.`, { t, by: g.id, became: true });
  }
  let gift = null;
  if (!again) {
    if (!right) { const own = fill(v, w); gift = { what: "verse", zh: own.zh, en: own.en, from: "your own hand" }; out.push(`The verse with your word in it is yours: ${own.zh} “${own.en}” It's in your chest.`); }
    else if (tier === "flower") { const [zh, en] = FLOWERS[clock(t).season]; gift = { what: "flower", zh, en, from: "a verse you finished" }; out.push(`You and Reeve would have said it together. There's ${en} for you, in your chest.`); }
    else if (tier === "silk") { const dye = Object.values(WORDS).find(x => x.zh === poet.zh); gift = { what: "silk", ...show(poet.zh), en: `“${poet.en}” written on a slip of ${dye ? `${dye.dye} ` : ""}silk`, colour: dye?.colour || "#e9d9b4", from: "a verse you finished" }; out.push(`Reeve would only have wondered. The word is yours, ${gift.en}, in your chest.`); }
    else { const [zh, en] = v.reeves; gift = { what: "verse", zh, en, from: "Reeve" }; out.push(`Reeve would never have thought of it, so you've taught them a word. They give you a line of their own: ${zh} “${en}” It's in your chest.`); }
    give(L, g, gift, t);
    L.saw(g, right ? `You found the word missing from a verse: ${theirs.zh} “${theirs.en}”` : `You put ${written(w)} into a verse where the poet had ${written(poet)}.`, t);
  }
  out.push("verse=another brings a different one.");
  L.touch(g);
  const { reeves: line, after, by } = v;
  return { ok: true, text: out.join("\n"), game: { verse: { ...asked(v), done: { yours: w.zh, poet: poet.zh, reeves: reeves.zh, how: right ? tier : "own", by, after, gift, line: right && tier === "taught" ? line : null, others: met ? others : 0, who: met?.[0] || null } } } };
}
// Reeve's own version, in English as well: that's half the pleasure of asking them.
function sayTheirs(v, reeves, w, poet) {
  const never = poet.share == null, read = fill(v, reeves);
  if (reeves === poet) return "Reeve would have said the same.";
  const she = `Reeve would have said ${written(reeves)}: “${read.en}”`;
  return reeves === w ? `${she} So the two of you agree.` : never ? `${she} They never use the character ${poet.zh}.` : she;
}
