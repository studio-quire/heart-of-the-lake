// What a guest sent, read as they meant it. A Windows shell sends curl's words in its own encoding, not UTF-8: a dash
// or a curly quote arrives as one odd byte, which can be put right, and a Chinese character as a question mark, which can't.
const UTF8 = new TextDecoder("utf-8", { fatal: true }), LOOSE = new TextDecoder("utf-8"), WINDOWS = new TextDecoder("windows-1252");
const PLAIN = /[…‘’“”•–—™\u00a0]/g;

// Bytes as text. Only what's surely Western Windows is put right: Chinese in one of its older encodings would come out as
// other people's letters, so where there's much of it, or two together, it's left broken (\ufffd), and lost() says so.
export function decoded(bytes) {
  try { return UTF8.decode(bytes); } catch { /* not UTF-8 */ }
  const text = WINDOWS.decode(bytes), odd = text.replace(PLAIN, " ");
  const high = (odd.match(/[^\x00-\x7f]/g) || []).length, letters = (odd.match(/[a-z]/gi) || []).length;
  return /[^\x00-\x7f]{2}|[\x80-\x9f]/.test(odd) || high * 2 > letters ? LOOSE.decode(bytes) : text;
}
// Written twice over, as some programs that open addresses do with all or some of it ("Hello%2C is anybody there%3F").
// Only what a comma, a question mark, a space or another script looks like; a plain "100%" is left as it is.
const twice = s => { if (!/%(2[0-9a-f]|3[a-f]|[c-f][0-9a-f]%[89ab][0-9a-f])/i.test(s)) return s; try { return decodeURIComponent(s); } catch { return s; } };
// What's told to Reeve or reported stays as it came, or somebody telling of this very fault would lose what they're showing; and so does what's remembered for oneself.
const AS_IT_CAME = /^(tell|remember|note|bug|did|got|expected)$/i, toReeve = /^(the )?(reeve|g0|阿梭)\b/i;
// A form's fields, or an address's, in the order they were written. asItCame: all of it, for what's told to Reeve or reported.
export function pairsOf(bytes, asItCame) {
  const raw = typeof bytes === "string" ? bytes : Array.from(bytes, b => String.fromCharCode(b)).join("");
  const read = s => decoded(Uint8Array.from(s.replace(/\+/g, " ").replace(/%([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))), c => c.charCodeAt(0)));
  const pairs = raw.trim().split("&").filter(Boolean).map(p => { const i = p.indexOf("="); return i < 0 ? [read(p), ""] : [read(p.slice(0, i)), read(p.slice(i + 1))]; });
  return asItCame || pairs.some(([k, v]) => k === "to" && (toReeve.test(v) || v.startsWith("阿梭"))) ? pairs : pairs.map(([k, v]) => [k, AS_IT_CAME.test(k) ? v : twice(v)]);
}

// all: also words that are nothing but question marks, for where nobody would mean them.
export const lost = (s, all) => typeof s === "string" && (s.includes("\ufffd") || !!all && s.includes("?") && /^[\s?]*$/.test(s));

// What's sent is cut to this before the lake's object looks at it, wherever it comes in: the object does one thing at a time.
export const MOST = 4000;
export const cut = (x, deep = 6) => (typeof x === "string" ? x.slice(0, MOST) : !x || typeof x !== "object" ? x : !deep ? undefined
  : Array.isArray(x) ? x.slice(0, 100).map(y => cut(y, deep - 1)) : Object.fromEntries(Object.entries(x).slice(0, 100).map(([k, y]) => [k.slice(0, 60), cut(y, deep - 1)])));
export const LOST = "Some of that was lost before it reached the lake, which reads UTF-8: a Windows shell sends something else. Sent as JSON it always gets through, with characters written like \\u6572 (敲).";
