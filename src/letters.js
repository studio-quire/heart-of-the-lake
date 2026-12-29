// Words for one reader and nobody else: what's written on a paper lantern, and what's written back to whoever let it go (lanterns.js). They're kept here, in a table
// of their own, and nowhere else. Whatever has to do with them holds only an id, `letter`: the plan of somebody on the way up to light one, the lantern in the sky, the
// finder's chest, the news of it, what the lake saw its writer do. So whatever is made out of any of those, now or by somebody later (a page, a list, a photograph, what an
// agent sees, what Reeve is told, a line in the log), hasn't the words to give away. They come out in two ways: `open`, which asks who's reading, and `seen`, for the keeper alone.
//   letters: {id, t, by, reader: null till somebody has it, used: 0 while it's only been asked for, words}
// They're read before they're put here (Lake.check), and what's turned down or reported is in the keeper's notes.
// 
// `forOne` is the other half: which words in a request those are. A request can be read more ways than one, so it's settled before anything else is read, and unless it's plain nothing at all is done.
import { said, yes } from "./small.js";

const DAY = 864e5, KEPT = 7 * DAY;
const mark = id => `\u0001${id}!\u0002\u0003`, MARK = /\u0001(z[a-z0-9]{4})!\u0002\u0003/g;
export { mark };

export class Letters {
  #rows;
  constructor(store) { this.#rows = (q, ...a) => store.rows(q, ...a); this.newId = () => store.newId("z"); this.#rows("CREATE TABLE IF NOT EXISTS letters (id TEXT PRIMARY KEY, t INTEGER, by TEXT, reader TEXT, used INTEGER, words TEXT)"); }
  #get(id) { return id ? this.#rows("SELECT * FROM letters WHERE id = ?", id)[0] ?? null : null; }

  /** Puts words away, for nobody yet but whoever wrote them. The same request sent again is the same letter. */
  seal(by, words, t) {
    const had = this.#rows("SELECT id FROM letters WHERE by = ? AND used = 0 AND words = ?", by, words)[0]; if (had) return had.id;
    let id; do id = this.newId(); while (this.#get(id)); this.#rows("INSERT INTO letters VALUES (?, ?, ?, NULL, 0, ?)", id, t, by, words); return id;
  }
  /** It's on something now. reader: whose it is, once that's known. False if it isn't here any more: then nothing's to be made of it. */
  use(id, reader = null) { if (!this.#get(id)) return false; this.#rows("UPDATE letters SET used = 1, reader = COALESCE(?, reader) WHERE id = ?", reader, id); return true; }
  /** The same for something new to hold: what it's to be kept under there, or null. The same words may be waiting to go to two (seal), and then each has its own. */
  take(id, reader = null) { const x = this.#get(id); if (!x || !x.used) return x && this.use(id, reader) ? id : null; let n; do n = this.newId(); while (this.#get(n)); this.#rows("INSERT INTO letters VALUES (?, ?, ?, ?, 1, ?)", n, x.t, x.by, reader, x.words); return n; }
  /** The words, for whoever wrote them and whoever they've come to; for anybody else, null. */
  open(id, who) { const x = this.#get(id); return x && who && [x.by, x.reader].includes(who) ? x.words : null; }
  /** For whoever keeps the lake, and what goes with a report. Nothing else is to ask. */
  seen(id) { return this.#get(id)?.words ?? null; }
  /** Gone, for everybody. */
  burn(id) { if (id) this.#rows("DELETE FROM letters WHERE id = ?", id); }
  /** Gone, unless something else holds them. */
  unseal(id) { if (id) this.#rows("DELETE FROM letters WHERE id = ? AND used = 0", id); }
  burnAll(by) { this.#rows("DELETE FROM letters WHERE by = ?", by); }
  /** Asked for, and never come to anything. */
  sweep(t) { this.#rows("DELETE FROM letters WHERE used = 0 AND t < ?", t - KEPT); }
  /** The lake's own sentences have a mark where such words go. They're put in as it's told, if it's told to whoever may read them. */
  told(text, g) { return String(text).replace(MARK, (_, id) => { const x = this.#get(id); return x && ![x.by, x.reader].includes(g?.id) ? "(words for one reader)" : said(x?.by ?? g?.id ?? "g0", x?.words ?? "(taken back)"); }); }
}

// ---- which words are for one reader ----
export const FOR_ONE = ["skylantern", "word"];
// Names people give a field that has only words in it.
const LOOSE = ["words", "message", "text", "msg", "inscription"], real = v => v !== true && v !== null && v !== undefined && String(v).trim() !== "" && !yes(v);
const pairsOf = x => (Array.isArray(x) ? x : Object.entries(x ?? {})), isSteps = (k, v) => k === "steps" && Array.isArray(v), isStep = s => s && typeof s === "object" && !Array.isArray(s);

// The paper lantern, however somebody has it, where it isn't a field's own name: act=skylantern, lantern=sky, skylanterns=yes, do="light a paper lantern".
const NAMED = /^\W*(?:(?:light|release|send|fly|let[\s_-]*go)[\s_-]*)?(?:(?:an?|the|my|one)[\s_-]+)?(?:(?:sky|paper|night|flying)[\s_-]*lan?te?rns?|lan?te?rns?[\s_-]*(?:in|to|for|up)?[\s_-]*(?:the[\s_-]*)?sky|天[灯燈]|light[\s_-]*(?:an?[\s_-]*)?lan?te?rns?)\W*$/i;
const blank = v => v === null || v === undefined || String(v).trim() === "", off = x => x.is === "skylantern" && /^(?:no|none|off|false)$/i.test(String(x.v).trim());

/** What a request asks, with the words for one reader put with what they're for: {fields}; or {no: why}, if whose they are isn't plain. Nothing's done then, and nobody has seen any of it.
 *  verbOf(name): the verb a field is, or null. aloud(verb): whether its words are for anybody else. known(name): whether it's a field at all. takes(verb): whether it takes words=.
 *  isLantern(x): whether that's the id of a paper lantern. spoken: whether they're being spoken of just now. night: whether there are any (NIGHT). */
export function forOne(fields, how) {
  const { verbOf, aloud, known, takes, isLantern, spoken, night } = how, step = x => Object.fromEntries(pairsOf(x));
  // In a list, what's beside a lantern in its own step is plainly that lantern's.
  let no; fields = pairsOf(fields).map(([k, v]) => [k, isSteps(String(k).toLowerCase().trim(), v) ? v.map(s => { if (!isStep(s)) return s; const r = forOne(s, how); no ??= r.no; return r.no ? s : step(r.fields); }) : v]); if (no) return { no };
  const read = () => { const all = [], through = x => { for (const [k0, v] of pairsOf(x)) { const k = String(k0).toLowerCase().trim(); if (isSteps(k, v)) v.filter(isStep).forEach(through); else all.push(k === "do" ? { does: verbOf(v), v: true, raw: v } : { k, v, is: verbOf(k) }); } }; through(fields); return all; };
  const isLoose = x => !FOR_ONE.includes(x.is) && x.k && (LOOSE.includes(x.k) || !x.is && !known(x.k)) && real(x.v), ofOne = x => FOR_ONE.includes(x.is) || FOR_ONE.includes(x.does), isAloud = x => !ofOne(x) && !isLoose(x) && aloud(x.is ?? x.does);
  let all = read();
  // Left empty, as some programs send every field there is, or said no to: not asked for, unless there are words there that may be meant for it.
  const some = all.filter(x => isLoose(x) && LOOSE.includes(x.k)), idle = !some.length || some.every(x => x.k === "words") && all.some(isAloud), drop = x => FOR_ONE.includes(x.is) && (off(x) || idle && blank(x.v));
  if (all.some(drop)) { const bare = x => pairsOf(x).flatMap(([k0, v]) => { const k = String(k0).toLowerCase().trim(); return isSteps(k, v) ? [[k, v.map(s => (isStep(s) ? Object.fromEntries(bare(s)) : s))]] : drop({ k, v, is: verbOf(k) }) ? [] : [[k0, v]]; }); fields = bare(fields); all = read(); }
  const mine = all.filter(x => FOR_ONE.includes(x.is) || FOR_ONE.includes(x.does) && !all.some(y => y.is === x.does)), loose = all.filter(isLoose), others = all.filter(x => isAloud(x) && !mine.includes(x));
  const NOTHING = "Nothing's been done, and nobody has seen any of it";
  if (!mine.length) {
    const says = x => all.some(y => y !== x && real(y.v) && (LOOSE.includes(y.k) || y.is && aloud(y.is) && !["gift", "ask"].includes(y.is)));
    // An answer to whoever let one go, sent as anything but word=.
    const to = all.find(x => typeof x.v === "string" && (!x.is || aloud(x.is) || x.is === "flowers") && !["report", "tell", "note"].includes(x.is) && isLantern(x.v) && says(x));
    if (to) return { no: `${NOTHING}. That's a paper lantern's id, and to write back to whoever let it go, for them alone, it's word="…" of=${String(to.v).trim().toLowerCase()}. (say="…" with nobody's name is for everybody near.)` };
    const named = night && all.find(x => (x.raw ? !x.does && NAMED.test(x.raw) : typeof x.v === "string" && (["gift", "ask", "lantern"].includes(x.is) || !LOOSE.includes(x.k) && !aloud(x.is)) && (NAMED.test(x.v) || x.is === "lantern" && /^\W*(?:sky|paper|night|flying)\W*$/i.test(x.v)) || !x.is && !known(x.k) && NAMED.test(x.k) || x.k === "steps" && /(?:sky|paper)[\s_-]?lantern/i.test(JSON.stringify(x.v) ?? "")) && says(x));
    // message= beside something the lake can't make out, on that night: whoever sent it had something else in mind than talking, perhaps this. (Nowhere are they told to say things by that name.)
    const astray = spoken && all.some(x => x.k === "message" && real(x.v)) && all.some(x => (x.raw ? !x.does && !known(String(x.raw).toLowerCase().trim()) : !x.is && x.k && !LOOSE.includes(x.k) && !known(x.k)));
    // A whole request put in say=, as somebody does who was told to send skylantern="…" and has only the one box.
    const typed = night && all.some(x => x.is === "say" && typeof x.v === "string" && (/^\W*(?:sky|paper)[\s_-]?lantern\s*=/i.test(x.v) || /^\W*word\s*=[^]*\bof\s*=/i.test(x.v)));
    const bare = spoken && all.find(x => (x.is ?? x.does) === "lantern" && !real(x.v)) && !all.some(x => x.k === "water" && yes(x.v)) && all.some(x => x.k === "message" && real(x.v));
    return named || bare || typed || astray ? { no: `${NOTHING}: it isn't plain whether some of those words are for a paper lantern, which only one person reads. That's skylantern="…", by itself. For everybody to hear, send say="…" by itself.` } : { fields };
  }
  const what = mine[0].is ?? mine[0].does, empty = mine.filter(x => !(x.is && real(x.v)));
  const then = others.find(x => x.is && !["gift", "ask"].includes(x.is))?.is ?? "say", ask = { no: `${NOTHING}: it isn't plain which words are for one person only. Send ${what === "word" ? 'word="…" of=whom' : 'skylantern="…" (or skylantern=yes, for nothing written on it)'} by itself, and ${then}="…" after that.` };
  // Each has its own words: then only words by themselves are in doubt, unless something beside it takes them by name, as a gift does.
  if (!empty.length) return loose.some(x => LOOSE.includes(x.k) && !(x.k === "words" && others.length)) ? ask : { fields };
  if (!loose.length) return others.some(x => x.is && real(x.v) && !["gift", "ask"].includes(x.is)) || mine.length > 1 && empty.length < mine.length ? ask : { fields };
  // One lot of words, and nothing else there that they could be for. A name that's no field at all is never said, so it's no matter beside them.
  const plain = loose.filter(x => LOOSE.includes(x.k)); if (plain.length !== 1 || mine.length > 1 || others.some(x => plain[0].k !== "words" || x.does || takes(x.is))) return ask;
  const words = plain[0].v, put = x => pairsOf(x).flatMap(([k0, v]) => { const k = String(k0).toLowerCase().trim(); return isSteps(k, v) ? [[k, v.map(s => (isStep(s) ? Object.fromEntries(put(s)) : s)).filter(s => !isStep(s) || Object.keys(s).length)]] : k === "do" ? verbOf(v) === what ? [[what, words]] : [[k0, v]] : verbOf(k) === what ? [[what, words]] : k === plain[0].k ? [] : [[k0, v]]; });
  return { fields: put(fields) };
}
