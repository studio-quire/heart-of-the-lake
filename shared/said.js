// Our own English into another language, by the sentence. Each table holds English with holes and the other language's words
// for it, so what goes in a hole can stand wherever that language wants it: "Marry {it}" is 與{it}成婚. What has none yet comes
// back as it was. A language is a folder like shared/chinese/: how.js (how it counts, lists and quotes), its tables, index.js.
//
// Anything that isn't our own text (a guest's name, a guest's words, an element of the page) goes through as one mark, a
// character nobody can type, and comes out untouched. So nothing a guest is called can be mistaken for something of ours.

// Text that isn't ours but went in as text is kept between these, so it isn't put into Simplified with the rest.
const theirs = x => `\uF000${x}\uF001`;
const M = "[\uE000-\uEFFF]", mark = i => String.fromCharCode(0xE000 + i);
const NUMBERS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth", "twentieth"];
const NUM = `(?:\\d+|an?|${NUMBERS.join("|")})`, ONE = `(?:${M}|you|yourself|someone|somebody|(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\\d+) (?:others|people|person|more))`;
const num = s => (/^\d+$/.test(s) ? +s : /^an?$/i.test(s) ? 1 : NUMBERS.indexOf(s.toLowerCase()));
const ANY = "(?:(?![.!?…]\\s).)+?";                                                        // never past the end of a sentence
const plain = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A language. how: {list(xs), others(n, are) (n others, people or more), you, someone, another, number(n), several(n) (before what it
    counts), quote(x), steps(xs) (one thing and then the next), tidy(s)?, script(s, which)?}. Gives {holes, lists, phrases, Said, how}. */
export function language(how) {
const people = s => how.list(s.split(/, | and /).filter(Boolean).map(x => { const n = x.match(/^(\w+) (others|people|person|more)$/i); return n ? how.others(num(n[1]), n[2].toLowerCase()) : /^you(rself)?$/i.test(x) ? how.you : /^some/i.test(x) ? how.someone : /^another$/i.test(x) ? how.another : theirs(x); }));
// What a hole takes, by its name (a digit after it tells two of a kind apart), and how that's said.
const KINDS = {
  it: [M, x => x],                                                                    // one thing that isn't ours
  x: [ANY, theirs], names: [ANY, people],                                          // anything, as it is; anything, as a list of names
  who: [`${ONE}(?:(?:, | and )${ONE})*`, people],                                      // guests
  poem: [M, x => x], url: [M, x => x],                                                  // five words worn, and an address, already lifted out
  title: [M, x => `\uF002${x}`],                                                         // a page's, which may be the lake's own words
  words: [M, how.quote],                                                         // what a guest wrote
  d: ["\\d+", x => x], n: [NUM, x => how.several(num(x))], nth: [`(?:${ORDINALS.join("|")}|\\d+(?:st|nd|rd|th))`, x => how.number(/^\d/.test(x) ? parseInt(x, 10) : ORDINALS.indexOf(x.toLowerCase()) + 1)],
  year: ["\\d+", x => how.number(+x)],
};
/** More kinds of hole: {place: {"the terrace": "臨水臺"}}, each a list of what it can be. */
const holes = lists => { for (const [k, of] of Object.entries(lists)) { const low = Object.fromEntries(Object.entries(of).map(([a, b]) => [a.toLowerCase(), b])); KINDS[k] = [`(?:${Object.keys(of).sort((a, b) => b.length - a.length).map(plain).join("|")})`, x => low[x.toLowerCase()]]; } };
/** A list of phrases, each one of a kind's: {dos: "do"} takes "sit, wave and go to the stage". */
const lists = of => { for (const [k, one] of Object.entries(of)) KINDS[k] = [ANY, s => { const out = s.split(/, | and /).map(x => (new RegExp(`^${KINDS[one][0]}$`, "iu").test(x) ? KINDS[one][1](x) : null)); return out.includes(null) ? null : out.length < 2 ? out[0] : how.steps(out); }]; };
/** Kinds made of other holes: {time: {"{n} minutes": "{n}分鐘"}}. */
const phrases = lists => { for (const [k, of] of Object.entries(lists)) { const T = Object.entries(of).map(compile); KINDS[k] = [`(?:${T.map(t => t.loose).join("|")})`, x => { for (const t of T) { const r = fill(t, x); if (r) return r; } return x; }]; } };

function compile([en, zh]) {
  const names = [], src = en.split(/\{(\w+)\}/).map((s, i) => { if (!(i % 2)) return plain(s); const k = KINDS[s.replace(/\d$/, "")]; if (!k) throw new Error(`no such hole: {${s}} in “${en}”`); names.push(s); return `(${k[0]})`; }).join("");
  // Inside another hole the groups mustn't count. `has` is its longest piece of plain text, looked for before anything dearer.
  const bits = en.toLowerCase().split(/\{\w+\}/); return { en, zh, names, re: null, src, loose: src.replace(/(?<!\\)\((?!\?)/g, "(?:"), still: bits.join("").length, has: bits.reduce((a, b) => (b.length > a.length ? b : a)) };
}
function fill(t, s, low = s.toLowerCase()) {
  if (!low.includes(t.has)) return null; const m = s.match(t.re ??= new RegExp(`^${t.src}$`, "isu")); if (!m) return null;
  const h = {}; for (const [i, n] of t.names.entries()) if ((h[n] = KINDS[n.replace(/\d$/, "")][1](m[i + 1])) === null) return null;
  return typeof t.zh === "function" ? t.zh(h, m) : t.zh.replace(/\{(\w+)\}/g, (_, n) => h[n] ?? "");
}

class Said {
  constructor(...tables) { this.exact = new Map(); this.shapes = []; this.script = null; this.memo = new Map(); for (const t of tables) this.add(t); }
  add(table) {
    for (const x of Object.entries(table)) if (/\{\w+\}/.test(x[0])) this.shapes.push(compile(x)); else { this.exact.set(x[0], x[1]); this.exact.set(x[0].toLowerCase(), this.exact.get(x[0].toLowerCase()) ?? x[1]); }
    this.shapes.sort((a, b) => b.still - a.still); this.memo.clear();
  }
  set(script) { if (script !== this.script) { this.script = script; this.memo.clear(); } }
  /** Our own words in the script being read, where a language has two. Never for a guest's. */
  in(s) { return s.split(/\uF000([^\uF001]*)\uF001/).map((x, i) => (i % 2 || !how.script ? x : how.script(x, this.script))).join(""); }

  one(s) {
    const e = this.exact.get(s) ?? this.exact.get(s.toLowerCase()); if (e !== undefined) return e;
    const low = s.toLowerCase(); for (const t of this.shapes) { const r = fill(t, s, low); if (r !== null) return r; }
    return null;
  }
  /** A string of ours, with marks in it; null if none of it is known. */
  text(s) {
    s = s.replace(/\s+/g, " ").trim(); if (this.memo.has(s)) return this.memo.get(s);
    let out = this.one(s);
    if (out === null) {
      // By its sentences, the longest run of them that's known first.
      const bits = s.split(/(?<=[.!?:…]["”’)]*|[\uE000-\uEFFF])\s+(?=["“(A-Z0-9\uE000-\uEFFF])|(?<=\.\))\s+/); let got = false; out = "";
      for (let i = 0; i < bits.length;) {
        let zh = null, j = bits.length > 1 ? Math.min(bits.length, i + 10) : 0; for (; j > i; j--) if ((zh = this.one(bits.slice(i, j).join(" "))) !== null) break;
        if (zh === null) { zh = bits[i]; j = i + 1; if (/[a-z]{2}/i.test(zh)) this.missed?.(zh); out += (out && !out.endsWith(" ") ? " " : "") + zh + " "; } else { got = true; out += zh; }
        i = j;
      }
      out = got ? out.trim() : null;
    }
    if (out !== null) out = this.in(how.tidy?.(out) ?? out);
    if (this.memo.size > 3000) this.memo.clear(); this.memo.set(s, out); return out;
  }
  /** The same for a run of text and other things: gives them back in the order the language has them, or null. */
  parts(xs) {
    const kept = [], s = xs.map(x => (typeof x === "string" ? x : mark(kept.push(x) - 1))).join(""), out = this.text(s); if (out === null) return null;
    return out.split(/([\uE000-\uEFFF])/).filter(Boolean).map(x => (/^[\uE000-\uEFFF]$/.test(x) ? kept[x.charCodeAt(0) - 0xE000] : x));
  }
}
return { holes, lists, phrases, Said, how };
}

const LINK = /(?:https?:\/\/[^\s\/]+)?\/(?:kept|photo)\/[a-z0-9]+(?:\.jpg)?/g, POEM = /([\u3400-\u9fff]{5}) “[^“”]+”/g;
/** For a page: heard(text, parts) as each thing arrives, and told(text) for it in that language, or null. clean: what drops the parts meant for agents. */
export function answers({ Said, how, lake, titles: named }, clean, missing) {
  const c = new Said(...lake), titles = new Said(named), had = new Map();
  c.missed = s => missing.add(s.replace(/[\uE000-\uEFFF]/g, "…"));
  const say = parts => {
    // Guests' names and words stand as marks, and so do addresses and poems, whose shape would trip the sentences up.
    const kept = [], mark = x => String.fromCharCode(0xE000 + kept.push(x) - 1);
    const s = clean(parts.map(x => (typeof x === "string" ? x.replace(LINK, mark).replace(POEM, (_, z) => mark({ poem: z })) : mark(x))).join("")), out = c.text(s);
    const whole = out?.replace(/\uF002([\uE000-\uEFFF])/g, (_, m) => { const x = kept[m.charCodeAt(0) - 0xE000]; return !x ? "" : typeof x === "string" ? x : how.quote(titles.text(x.words) ?? x.words); }).replace(/[\uE000-\uEFFF]/g, m => { const x = kept[m.charCodeAt(0) - 0xE000]; return !x ? "" /* one that was in somebody's title */ : typeof x === "string" ? x : x.poem ? c.in(x.poem) : x.words !== undefined ? how.inside(x.words).replace(/\s*\n\s*/g, " / ") : x.called ?? x.name; });
    return whole === undefined ? null : how.tidy?.(whole) ?? whole;
  };
  return {
    c, set(script) { c.set(script); titles.set(script); },
    heard(text, parts) { if (had.size > 500) for (const k of [...had.keys()].slice(0, 100)) had.delete(k); had.set(text, parts); },
    told(text) { const p = had.get(text); return say(p ?? [text]); },
  };
}
