// What Reeve would guess for each gap in the poems of the word games (src/games/poems.json), worked out again and written back: node tools/games/weigh.mjs
// Reeve goes by the lake's own Chinese (shared/chinese/): how often it has a character at all, and more than that, beside the one before the gap or the one after it. One it never uses has no share (null).
// For the dance the same shares make a Huffman tree of the sixteen words, so that what Reeve would guess takes few steps to find, and what they wouldn't takes many. (Claude Opus 5.6)
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const root = new URL("../../", import.meta.url), file = new URL("src/games/poems.json", root), data = JSON.parse(readFileSync(file, "utf8")), { lines } = JSON.parse(readFileSync(new URL("shared/lines.json", root), "utf8"));
const text = readdirSync(new URL("shared/chinese/", root)).filter(f => !/simplified|mainland/.test(f)).map(f => readFileSync(new URL("shared/chinese/" + f, root), "utf8")).join("\n"), times = s => text.split(s).length - 1, han = c => /\p{Script=Han}/u.test(c ?? "");
const likes = (before, w, after) => { const n = times(w); return n && Math.sqrt(n) * (1 + 6 * (han(before) ? times(before + w) : 0) + 6 * (han(after) ? times(w + after) : 0)); }, round = x => Math.round(x * 1e4) / 1e4;
const shares = (before, ws, after) => { const xs = ws.map(w => likes(before, w, after)), all = xs.reduce((a, b) => a + b, 0); return xs.map(x => (x ? round(x / all) : null)); };
const leaves = t => (typeof t === "string" ? [t] : t.flatMap(leaves));
function tree(ws, share) { let all = ws.map((w, i) => ({ t: w, s: Math.sqrt((share[i] ?? 0) + 0.003), i })); while (all.length > 1) { all.sort((a, b) => a.s - b.s || a.i - b.i); const [a, b] = all.splice(0, 2); all.push({ t: b.i % 2 ? [a.t, b.t] : [b.t, a.t], s: a.s + b.s, i: Math.min(a.i, b.i) }); } return all[0].t; }
const deep = (t, w, n = 0) => (typeof t === "string" ? (t === w ? n : 0) : Math.max(...t.map(x => deep(x, w, n + 1))));

data.verses.forEach((v, i) => { const [a, b] = v.zh.split("＿"), s = shares(a.at(-1), v.words.map(w => w[0]), b[0]); v.words = v.words.map(([zh, en], k) => [zh, en, s[k]]); delete v.hers; v.reeves = lines[i * 7 % lines.length]; });
for (const d of data.dances) {
  const all = d.zh.join("\n"), at = [...all.matchAll(/\[(.)\]/g)]; const plain = i => all.slice(0, i).replace(/[[\]]/g, "").at(-1), next = i => all.slice(i).replace(/[[\]]/g, "")[0];
  d.gaps = d.gaps.map((g, k) => { const m = at[k], ws = leaves(g.sleeves).sort(), s = shares(plain(m.index), ws, next(m.index + 3)); return { word: g.word, share: s[ws.indexOf(g.word)], sleeves: tree(ws, s) }; });
  d.steps = d.gaps.reduce((n, g) => n + deep(g.sleeves, g.word), 0);
}
writeFileSync(file, JSON.stringify(data));
console.log(data.verses.map(v => `${v.zh.replace("＿", `[${v.words[0][0]}]`)} ${v.words[0][2] ?? "never"}, theirs ${[...v.words].sort((a, b) => (b[2] ?? 0) - (a[2] ?? 0))[0][0]}`).join("\n")); console.log(data.dances.map(d => `${d.id}: ${d.steps} steps`).join(", "));
