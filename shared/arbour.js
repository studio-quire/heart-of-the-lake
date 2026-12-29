// How a telling goes at the listening arbour: line by line, each for as long as it takes to say. The Worker times the teller by this, and
// the page lights the vine and shows the words by it.
const wide = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/gu;
const lasts = s => { const n = (s.match(wide) || []).length; return Math.round(Math.min(7500, Math.max(2200, 1000 + 240 * n + 58 * ([...s].length - n)))); };
/** [{text, ms}]: the teller's own lines, and a long one at its full stops, or failing those its commas. */
export function linesOf(words) {
  const cut = (s, at, most) => { const out = []; for (const x of s.split(at)) if (x && out.length && [...out.at(-1), ...x].length <= most) out.at(-1) !== undefined && (out[out.length - 1] += x); else if (x) out.push(x); return out; }, short = s => [...s].length <= (wide.test(s) ? 44 : 110);
  return String(words).split("\n").map(s => s.trim()).filter(Boolean).flatMap(s => { wide.lastIndex = 0; if (short(s)) return [s]; const most = (s.match(wide) || []).length > 10 ? 40 : 105; return cut(s, /(?<=[.!?…]["'”’)]*\s)|(?<=[。！？…][」』”]?)/u, most).flatMap(x => [...x].length <= most * 1.4 ? [x] : cut(x, /(?<=[,;:—]\s)|(?<=[，、；：])/u, most)); }).map(s => ({ text: s.trim(), ms: lasts(s.trim()) }));
}
export const lengthOf = lines => lines.reduce((s, l) => s + l.ms, 0);
