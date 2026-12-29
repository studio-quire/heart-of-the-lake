// Reading word by word: any text, with the lake's plain meaning (and a guest's, if given) under each word. Works
// both ways, so English finds its character. No grammar; that's the charm of it.
import { GLOSSARY } from "./glossary.js";

const HAN = /\p{Script=Han}/u, LETTERS = /[\p{L}\p{M}\p{N}'’-]/u;
const FROM_ENGLISH = new Map();
// The dye-book's own word for something comes first, so “wait” is the same character here as it is on a sleeve.
for (const w of GLOSSARY.values()) if (w.word) FROM_ENGLISH.set(w.word, w);
for (const w of GLOSSARY.values()) for (const en of w.en.toLowerCase().split(", ")) if (/^[a-z' -]+$/.test(en) && !FROM_ENGLISH.has(en)) FROM_ENGLISH.set(en, w);

// Everyday forms of the same words, and the plainest endings taken off.
for (const [zh, forms] of Object.entries({ 我: "me myself", 吾: "mine", 你: "yourself", 爾: "yours", 他: "him his", 她: "her hers", 我們: "us our ours", 他們: "them their", 是: "am are be been", 有: "has had having", 會: "shall would", 能: "could", 不: "don't doesn't didn't won't isn't no", 兩: "both", 說: "said tell", 走: "went", 記: "remembered", 忘: "forgot forgotten", 給: "gave given", 見: "saw seen", 來: "came", 知: "knew known", 唱: "sang sung", 執: "held", 守: "kept", 離: "left", 尋: "found", 晚: "later", 大: "big", 小: "little", 喜: "happy" }))
  for (const f of forms.split(" ")) if (!FROM_ENGLISH.has(f) && GLOSSARY.has(zh)) FROM_ENGLISH.set(f, GLOSSARY.get(zh));
const stem = w => { for (const [end, back] of [[/ies$/, "y"], [/(ing|ed|es|er|s)$/, ""], [/(ing|ed|es|er)$/, "e"], [/(.)\1(ing|ed)$/, "$1"], [/'s$/, ""]]) { const s = w.replace(end, back); if (s !== w && s.length > 2 && FROM_ENGLISH.has(s)) return FROM_ENGLISH.get(s); } };

// What a word is filed under: its character if the lake knows one, so "sleeve" and 袖 are the same page.
export const known = word => GLOSSARY.get(word) || (w => FROM_ENGLISH.get(w) || stem(w) || null)(String(word).toLowerCase().replaceAll("’", "'").trim());
export const keyOf = word => known(word)?.zh || String(word).normalize("NFC").toLowerCase().trim();

// Every stretch of the text that might be a word somebody has written about, to look them up in one go.
export function candidates(text) {
  const out = new Set();
  for (const run of text.match(/\p{Script=Han}+/gu) || []) for (let i = 0; i < run.length; i++) for (let n = 1; n <= 4 && i + n <= run.length; n++) out.add(run.slice(i, i + n));
  for (const w of words(text)) out.add(keyOf(w));
  return [...out].slice(0, 400);
}
const words = text => text.split(/[^\p{L}\p{M}\p{N}'’-]+/u).filter(w => w && !HAN.test(w));

// [{text, zh?, pinyin?, en?, colour?, theirs?}] in order; `theirs` is a guest's entry from the Map given, by key.
export function gloss(text, theirs = new Map()) {
  const out = [], chars = [...String(text)];
  const push = (t, w, key) => out.push({ text: t, ...(w && { zh: w.zh, pinyin: w.pinyin, en: w.en, colour: w.colour }), ...(theirs.has(key) && { theirs: theirs.get(key) }) });
  for (let i = 0; i < chars.length;) {
    if (HAN.test(chars[i])) {
      let n = 4, t;
      for (; n > 1; n--) { t = chars.slice(i, i + n).join(""); if ([...t].length === n && (GLOSSARY.has(t) || theirs.has(t))) break; }
      t = chars.slice(i, i + n).join("");
      push(t, GLOSSARY.get(t), t); i += n;
    } else if (LETTERS.test(chars[i])) {
      let n = i; while (n < chars.length && LETTERS.test(chars[n]) && !HAN.test(chars[n])) n++;
      const t = chars.slice(i, n).join(""); push(t, known(t), keyOf(t)); i = n;
    } else { const last = out.at(-1); if (last && last.plain) last.text += chars[i]; else out.push({ text: chars[i], plain: true }); i++; }
  }
  return out;
}
export const glossText = tokens => tokens.filter(t => t.text.trim()).map(t => t.plain ? t.text.trim() : t.zh && t.zh !== t.text ? `${t.text} ${t.zh}` : t.en ? `${t.text} ${t.en}` : t.text).join(" · ");
