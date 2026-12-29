// How much room a guest's line takes where it's carved: its rows, how large its letters are, how wide and high it is. Sums and nothing of a browser's, so that the lake, which gives some their pictures without the words, and every page have it the same, and it lies in the same spot for all of them (web/place/carved.js). (Claude Opus 5.6)
// How wide things are, about, in heights of a letter. Not measured: a browser's own answer hangs on its fonts, and where a line lies follows from its size, which has to be the same for everybody.
const HAN = /[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uff60]|[\u{20000}-\u{3ffff}]/u, PICTURE = /\p{Extended_Pictographic}/u, SEG = globalThis.Intl?.Segmenter ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null; export const MARK = /^[\p{M}\u200b-\u200f\ufe0e\ufe0f]+$/u;
export const graphemes = s => (SEG ? [...SEG.segment(s)].map(x => x.segment) : [...s]);
const breadth = c => (MARK.test(c) ? 0 : PICTURE.test(c) ? 1.3 : HAN.test(c) ? 1.04 : /\s/.test(c) ? 0.27 : /[iljtfI.,'’:;|!()[\]·]/.test(c) ? 0.33 : /[mwMW@—…]/.test(c) ? 0.92 : /\p{Lu}/u.test(c) ? 0.74 : 0.53);
// Both are remembered: one line's words are gone over some thirty times to find its rows, and the lake does it for two hundred lines at once.
const some = (f, most, had = new Map()) => x => { let y = had.get(x); if (y === undefined) { y = f(x); if (had.size >= most) had.clear(); had.set(x, y); } return y; };
const wide = some(breadth, 3000), parts = some(graphemes, 1500);
export const width = some(s => parts(s).reduce((t, c) => t + wide(c), 0), 1500);
export const isHan = s => { const c = graphemes(s).filter(c => /\S/.test(c)); return c.filter(c => /[\u2e80-\u9fff\uf900-\ufaff]/.test(c)).length > c.length * 0.6; };

/** Words in rows no wider than `most`: broken between words, or anywhere in Chinese, or inside a word that's longer than a row. */
export function broken(words, most) {
  const bits = []; for (const w of words.replace(/\s+/g, " ").trim().split(" ")) { let b = "", n = 0; for (const c of parts(w)) { const d = wide(c), han = HAN.test(c) && !/[，。！？、；：」』）]/.test(c); if (b && (n + d > most || han || HAN.test(b.at(-1)))) { if (n + d > most || !/[，。！？、；：」』）]/.test(c)) { bits.push([b, n]); b = ""; n = 0; } } b += c; n += d; } if (b) bits.push([b, n, true]); }
  const rows = [""]; let n = 0, gap = false; for (const [b, d, end] of bits) { const g = gap ? 0.27 : 0; if (n && n + g + d > most + 1e-6) { rows.push(b); n = d; } else { rows[rows.length - 1] += (gap && n ? " " : "") + b; n += (n ? g : 0) + d; } gap = !!end; } return rows;
}
/** How wide the longest thing in it is that ought to stay in one piece. */
export const longest = words => Math.max(...words.trim().split(/\s+/).map(w => (HAN.test(w) ? 1 : width(w))));
/** The same in so many rows at most, each about as long as the others. */
export function even(words, rows) { const all = width(words); let lo = Math.min(all, Math.max(all / rows, Math.min(24, longest(words)))), hi = all + 0.5; if (rows < 2) return broken(words, hi); for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; broken(words, m).length <= rows ? (hi = m) : (lo = m); } return broken(words, hi); }

// ---- what a line comes to ----
export const TALL = 1.12 /* a little taller than they're wide, as writing on a road is: they're read at a slant */, LINE = 1.3; const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), tenth = x => Math.round(x * 1e4) / 1e4;
function size(words, on) {
  const W = Math.max(0.6, width(words));
  if (on === "tag") {
    if (isHan(words)) { const s = clamp(0.062 * (6 / W) ** 0.3, 0.028, 0.06), n = clamp(Math.ceil(W * s / 0.5), 1, 7), rows = even(words, n), l = Math.max(...rows.map(width)); return { rows, s, down: true, w: rows.length * s * 1.25 + 0.05, h: l * s * 1.06 + 0.07 }; }
    const word = longest(words), s = Math.min(clamp(0.046 * (12 / W) ** 0.22, 0.027, 0.046), Math.max(0.021, 0.17 / word)); let rows, w = 0.115; for (const m of [0.085, 0.105, 0.125, 0.15, 0.175]) { if (m < Math.min(0.17, s * word)) continue; rows = broken(words, m / s + 0.01); w = Math.max(...rows.map(width)) * s; if (w < m * 1.25 && rows.length * s * LINE < 0.44) break; } return { rows, s, w: Math.max(0.10, w + 0.045), h: rows.length * s * LINE + 0.06 };
  }
  const stone = on === "stone", big = stone ? 0.085 : 0.10 /* no larger, or a short one shouts down the floor's own rings */, s0 = clamp(big * (10 / W) ** 0.25, big * 0.64, big), rows = even(words, clamp(Math.ceil(W * s0 / (stone ? 0.66 : 1.25)), 1, stone ? 6 : 4)), l = Math.max(...rows.map(width)), s = Math.min(s0, (stone ? 0.9 : 1.6) / l); return { rows, s, w: l * s, h: rows.length * s * LINE * TALL };
}
/** Of a line in a floor, on a stone or on a tag: {rows, s: how large its letters are, w, h, down}, in metres. */
export function shaped(words, on) { const x = size(words, on); return { ...x, s: tenth(x.s), w: tenth(x.w), h: tenth(x.h) }; }
