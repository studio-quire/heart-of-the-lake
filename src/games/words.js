// What the three games share: a word to show, finding which word somebody meant, and something for the chest.
import { GLOSSARY } from "../../shared/games/glossary.js";

export const show = (zh, en) => { const w = GLOSSARY.get(zh); return { zh, pinyin: w?.pinyin || "", en: en || w?.en || "" }; };
export const written = w => `${w.zh} ${w.en}`; // for agents, who can read either half
const plain = s => String(s).toLowerCase().normalize("NFC").replace(/^to[- ]/, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
// The one of these words somebody meant, by its character, its English or its pinyin.
export function meant(said, words) {
  const s = plain(said); if (!s) return null;
  return words.find(w => s.includes(w.zh) && [...s].length < 4) || words.find(w => w.also?.some(a => plain(a) === s)) || words.find(w => plain(w.en) === s) || words.find(w => plain(w.pinyin) === s) || null;
}
// The same order for everybody and every time, that says nothing about which one is the poet's.
export const shuffled = (list, seed) => { let h = 7; for (const c of seed) h = (h * 31 + c.codePointAt(0)) >>> 0; return list.map((x, i) => [((h ^ (i * 2654435761)) * 16807) >>> 0, x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); };
// What the games give, without ever crowding out what people have given.
export function give(L, g, x, t) {
  const ours = g.gifts.filter(y => y.game);
  if (ours.length >= 24) g.gifts = g.gifts.filter(y => y !== ours[0]);
  L.doings.putAway(g, { game: true, ...x }, t);
}
