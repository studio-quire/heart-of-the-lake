// What someone's five words sound like. The five colours and the five tones have gone together in China since before
// there were books about it: 青 blue-green with 角 jue, 赤 red with 徵 zhi, 黃 yellow with 宮 gong, 白 white with 商 shang,
// 黑 black with 羽 yu. So a dye is a note, a dress is five of them, and a poem worn can be heard: two beats, two beats,
// one held, the way a line of five characters is said aloud. The rise or fall of each word in Mandarin bends its note.
// Used by the page (web/sound/) and by anyone who wants to tell a guest what they sound like. (Claude Opus 5.6.)
import { WORDS } from "./words.js";

export const TONES = [
  { id: "gong", zh: "宮", colour: "yellow", step: 0 }, { id: "shang", zh: "商", colour: "white", step: 2 }, { id: "jue", zh: "角", colour: "blue-green", step: 4 },
  { id: "zhi", zh: "徵", colour: "red", step: 7 }, { id: "yu", zh: "羽", colour: "black", step: 9 },
];
export const HOME = 62; // D

// Which of the five a colour belongs to: 0 gong, 1 shang, 2 jue, 3 zhi, 4 yu.
export function toneOfColour(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (hi + lo) / 2, c = hi - lo;
  if (l < 0.27 || (c < 0.16 && l < 0.5)) return 4;
  if (l > 0.86 || c < 0.14) return 1;
  const h = 60 * (hi === r ? ((g - b) / c + 6) % 6 : hi === g ? (b - r) / c + 2 : (r - g) / c + 4);
  return h < 22 || h > 318 ? 3 : h < 66 ? 0 : h < 235 ? 2 : l > 0.62 ? 1 : 4;
}
const MARKS = ["āēīōūǖ", "áéíóúǘ", "ǎěǐǒǔǚ", "àèìòùǜ"];
export const risesOf = pinyin => MARKS.findIndex(m => [...m].some(c => (pinyin ?? "").includes(c))) + 1; // 1 level, 2 rising, 3 dipping, 4 falling, 0 light
export const toneOf = word => toneOfColour(WORDS[word]?.colour ?? "#d8cbb2");

// A dress as notes: [{word, tone 0..4, midi, at, beats, rises}], six beats and the breath after them.
const LINE = [[0, 1], [1, 1], [2, 1], [3, 1], [4, 3]];
export function phraseOf(wearing) {
  let last = null;
  return (wearing ?? []).slice(0, 5).map((word, i) => {
    const tone = toneOf(word), near = [-12, 0, 12].map(o => HOME + TONES[tone].step + o).filter(m => m >= 59 && m <= 78);
    // the nearest place to sing it from where the last note was; a word said twice stays put
    const midi = last === null ? HOME + TONES[tone].step : near.reduce((a, b) => (Math.abs(a - last) <= Math.abs(b - last) ? a : b)); last = midi;
    return { word, tone, midi, at: LINE[i][0], beats: LINE[i][1], rises: risesOf(WORDS[word]?.pinyin) };
  });
}
// The same for someone who reads: "shang jue zhi zhi gong".
export const phraseWords = wearing => phraseOf(wearing).map(n => TONES[n.tone].id).join(" ");
