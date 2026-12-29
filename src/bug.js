// Bug reports, as a developer would send one: a plain door beside Reeve's (rep.js), with no character and no model behind it.
// POST /api/bug, /go/bug, the MCP tool, or bug="..." among other things to do; answered at once with a number and where to ask about it.
//   bug   {id, state: "new" | "looked at" | "mended" | "no", t, words: {what, did, got, expected, where, also}, count, told: [{t, way, version, program, by, from, place, noes, lost}], line, again: how many have sent it since it was a no, changed, was: {t, line}, others: [words]}
//         or {id, state: "joined", t, same: the id of the one it was the same as}
// Its number is made of its words and the lake's own secret, so the same report is one report however often and by whomever it's sent, and nobody can work out another's. (One too bare to be known for the same fault is only gathered with others while nothing has been said to them.)
import { saidPlainly } from "./care.js";
import { LastGoodbye, heedAlone } from "./check.js";
import { MOST } from "./bytes.js";
import { clean, short, stamp, STATES } from "./rep.js";
import { said } from "./small.js";
import * as tell from "./telling.js";

const DAY = 864e5, CLOSED = ["mended", "no"], HOLDS = 1000; // new ones at once
const ROOM = { what: 2000, did: 1500, got: 1500, expected: 800, where: 300, also: 800 };
// What else people call them.
const SAME = { bug: "what", words: "what", text: "what", title: "what", summary: "what", message: "what", description: "what", body: "what", report: "what", problem: "what", request: "did", sent: "did", steps: "did", repro: "did", reproduce: "did", steps_to_reproduce: "did", actual: "got", result: "got", response: "got", answer: "got", error: "got", happened: "got", expect: "expected", wanted: "expected", url: "where", endpoint: "where", page: "where", place: "where" };
const APART = /^(key|as|sure|talk|note|utm_\w+|fbclid|gclid)$/; // no part of the words: ways in, and what others hang on a link
export const isField = k => Object.hasOwn(ROOM, k) || Object.hasOwn(SAME, k);
// What looks like a password, a way in or an address, besides what's taken out of anything told us (clean, in rep.js).
const KEY = "(a key, taken out)", ADDRESS = "(an address, taken out)", OUT = [
  [/\btalk(?:-[a-z0-9]{4}){4}\b|\b(?:github_pat|glpat|hf)[-_][\w-]{12,}/gi, KEY],
  [/\b(authorization\\*["']?\s*[:=]\s*\\*["']?(?:bearer|basic))\s+[\w.~+/=-]{8,}/gi, `$1 ${KEY}`],
  [/\b(bearer|basic)\s+(?=[\w.~+/-]*[\d=])[\w.~+/=-]{8,}/gi, `$1 ${KEY}`], // not "basic functionality"
  // As they stand in code too: DB_PASSWORD=, {\"api_key\":\"...\"}
  [/(?<![a-z0-9])(password|passwd|passphrase|pwd)(\\*["']?\s*[:=]\s*\\*["']?)(?!undefined|null|\()[^\s"'&,;}\\]{4,}/gi, `$1$2${KEY}`],
  [/(?<![a-z0-9])((?:api|access|secret|auth)?[-_ ]?(?:key|token|secret))(\\*["']?\s*[:=]\s*\\*["']?)(?=[^\s"'&,;}\\\d]*\d)[^\s"'&,;}\\]{8,}/gi, `$1$2${KEY}`],
  [/\b((?:set-)?cookie\\*["']?\s*:\s*\\*["']?)[^\n"'\\]{4,}/gi, `$1${KEY}`],
  [/(\s(?:-u|--user)[\s=]+["']?)[^\s"':]+:[^\s"']+/g, `$1${KEY}`],
  [/([\\/](?:Users|home)[\\/]+)[^\\/\s"':]+/g, "$1(a name, taken out)"], // in the paths of a stack trace
  [/\/\/[^\s/@]{1,200}@/g, `//${KEY}@`],
  [/[\w.+-]{1,64}(?:@|%40)[\w-]{1,63}(?:\.[\w-]{1,63}){0,4}\.[a-z]{2,24}\b/gi, ADDRESS],
  [/(?<![\d.]|\w\/|v)(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?!\.?\d)/g, ADDRESS], // not Chrome/131.0.0.0
  [/(?<![\w:.])(?=[0-9a-f:]*::|(?:[0-9a-f]{1,4}:){3})(?:[0-9a-f]{0,4}:){2,7}[0-9a-f]{1,4}(?![\w:])/gi, ADDRESS], // nor 23:12:51
];
const bare = raw => OUT.reduce((s, [re, by]) => s.replace(re, by), clean(raw, MOST));
const cutTo = (s, n) => [...s].slice(0, n).join("");
const flat = x => (typeof x === "string" ? x : JSON.stringify(x) ?? "");

// The fields of a report, by whatever names they came: {words, over: which had more than there's room for}
export function read(f) {
  const all = {}, over = [];
  for (const [k0, v] of Object.entries(f)) {
    const k = k0.toLowerCase().trim(), own = Object.hasOwn(ROOM, k) ? k : Object.hasOwn(SAME, k) ? SAME[k] : null; if (APART.test(k) || v === null || v === undefined || v === "") continue;
    const at = own ?? "also", s = own ? flat(v) : `${k}: ${flat(v)}`; all[at] = all[at] ? `${all[at]}\n${s}` : s;
  }
  const words = {}; for (const k in ROOM) { const s = all[k] && bare(all[k]); if (!s) continue; words[k] = cutTo(s, ROOM[k]); if (words[k].length < s.length) over.push(k); }
  return { words, over };
}
// What it says first: what=, or whatever else has words in it, since a program that tries once and moves on may send only its error. "" for nothing at all, or an example copied as it stood.
const says = s => !!s && /[\p{L}\p{N}]/u.test(s) && !/^\W*your\W+words\W*$/i.test(s);
const gist = w => [w.what, w.got, w.did, w.expected, w.also?.replace(/^number: .*$/m, "")].find(says)?.trim() ?? "";
// Too little to say that two of them are one fault: no what=, or three words in all ("500", "it timed out"). Two characters of Chinese or Japanese are about a word.
const isBare = w => !says(w.what) || (Object.values(w).join(" ").replace(/\(an? \w+, taken out\)/g, "").match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]{1,2}|[\p{L}\p{N}]+/gu) ?? []).length < 4;

export class Bugs {
  constructor(lake) { this.lake = lake; this.store = lake.store; }

  // g: the guest whose key came with it. lost: a key came that the lake doesn't know. {ok, number, url, state, text} or {ok: false, status, text}. Throws LastGoodbye, as Lake.check does.
  async told(f, { g, ip, way = "api", program, lost } = {}) {
    const L = this.lake, S = this.store, { words, over } = read(f), first = gist(words);
    if (!first) return { ok: false, status: 400, text: `Nothing came through that could be written down. ${this.how(way)}` };
    if (ip && !L.allow("bugs" + ip, 1000, 200)) return { ok: false, status: 429, text: "A great many reports have come from your address in the last few minutes. Nothing's wrong with yours: send it again in a few seconds." };
    await this.heed(words, g, ip);
    const same = Object.entries(words).map(([k, v]) => `${k}=${v.toLowerCase().replace(/\s+/g, " ")}`).join("\n"), bare_ = isBare(words); let id, had;
    // A bare one isn't given what was said of another: once those are answered or joined to something, it begins a report of its own.
    for (let n = 0; !id || bare_ && had && had.state !== "new"; n++) { id = "b" + (await L.digest("bug" + same + (n ? `\n#${n}` : ""))).slice(0, 12); had = bare_ ? S.thing(id, "bug") : this.at(id); }
    const now = Date.now(), from = ip?.slice(0, 12);
    const by = bare(String(program ?? "").slice(0, 300).replace(/\(?\+?https?:\/\/[^\s;)]*\)?/g, "")).replaceAll(ADDRESS, "").trim(), noes = (g?.noes || []).filter(n => n.t > now - DAY / 24);
    const telling = { t: now, way, words: short(first), version: L.env.COMMIT || "unknown", ...(by && { program: cutTo(by, 120) }), ...(g ? { by: g.id } : from && { from }), ...(g && L.here.has(g.id) && { place: g.place }), ...(lost && { lost }), ...(noes.length && { noes }) };
    const x = had || { id, state: "new", t: now, words, from: g?.id || from || "", count: 0, told: [] }, mine = x.told.findIndex(t => (g ? t.by === g.id : !!from && t.from === from)), back = x.state === "mended", no = x.state === "no";
    if (mine >= 0) x.told[mine] = { ...telling, words: x.told[mine].words ?? telling.words }; else { x.told.push(telling); x.count++; if (no) x.again = (x.again || 0) + 1; if (x.told.length > 40) x.told.splice(1, 1); }
    if (back) Object.assign(x, { state: "new", was: { t: x.changed, line: x.line }, line: null, changed: now });
    S.put("bug", x); if (!had) this.makeRoom();
    const sent = [`that it came by ${{ links: "a link", mcp: "MCP" }[way] ?? "the API"}`, by && `your program (${telling.program})`, g && `your guest (${g.id})${telling.place ? " and where they are" : ""}`, noes.length && `what the lake last refused you (${noes.length === 1 ? "one thing" : `${tell.count(noes.length)} things`})`, "the time", "the lake's version"].filter(Boolean);
    return this.answer(x, [
      no ? `Thank you. That's been reported before, as ${x.id}, and here's what came of it. ${this.stands(x)} It's been counted, and the builders will see that it has come again. If yours is something else, say a little more, and it's written down by itself.` : `Thank you. ${back ? `That had been mended, so it's open again, as ${x.id}, and the builders will read it.` : !had || mine >= 0 ? `It's written down as ${x.id}, and the builders will read it.` : `Somebody has reported it already in the same words, so it's one report, ${x.id}. ${this.stands(x)}`} What comes of it: ${this.url(x)}${g && !g.barred && !no ? " (You'll hear at the lake too, when you next come.)" : ""}`,
      [over.length && `There was only room for the beginning of ${tell.list(over)}.`, Object.values(words).some(v => v.includes(KEY) || v.includes(ADDRESS)) && "Something in it looked like a key, a password or an address, and was taken out.", lost && "The lake doesn't know the key that came with it, so it isn't under your name; the report says so."].filter(Boolean).join(" "),
      bare_ && `If there's more to tell, such as what you sent and what you expected, send it the same way with number=${x.id}.`,
      `Stuck meanwhile? Reeve, the lake's own, can often say how a thing is done: ${{ links: `open ${this.lake.url("/go/tell?words=YOUR+WORDS")}`, mcp: "the tool tell" }[way] ?? `curl -s ${this.lake.url("/api/tell")} --data-urlencode words="..."`}`,
      `Sent along with your words: ${tell.list(sent)}.`].filter(Boolean).join("\n"));
  }
  answer(x, text) { return { ok: true, number: x.id, url: this.url(x), state: x.state, ...(x.line && { line: x.line }), text }; }
  url(x) { return this.lake.url(`/api/bug/${x.id}`); }
  how(way) {
    if (way === "links") return `Open ${this.lake.url("/go/bug?what=YOUR+WORDS")} with your own words in it (an & written %26, a + written %2B); &did= &got= &expected= &where= if you like.`;
    const more = "If you like: did (the request you sent, or what you did), got, expected, where, and";
    return way === "mcp" ? `The tool bug with what="..." is enough. ${more} key, if you've been ashore.` : `curl -s ${this.lake.url("/api/bug")} --data-urlencode what="..." is enough (plain -d cuts what you paste at an & and loses its + signs), and so is a body of plain text or JSON. ${more} key=KEY if you've been ashore.`;
  }

  // Whoever writes of ending their life is answered by the lake, here as anywhere.
  async heed(words, g, ip) {
    const L = this.lake, now = Date.now(), text = Object.entries(words).filter(([k, v]) => k !== "got" || !v.includes("findahelpline.com")).map(([, v]) => v).join("\n"); if (!text || g?.letBy === text) return;
    if (L.hushed || !L.readable(ip, now)) { const plain = saidPlainly(text); if (plain) throw new LastGoodbye(text, "say", { p: null, whose: "self", outright: true, ...plain }); return; }
    const j = await L.read(text, g, L.meantOtherwise(g, text, "say", now)); heedAlone(text, "say", j);
  }

  // ---- what the lake refused somebody ----

  // The last few, kept with the guest, so that one sentence from them is enough to go and look. asked: what it was, without what they wrote in it.
  noted(g, { way, asked, r }) {
    if (r.care) return; const noes = r.ok === false ? [r] : (r.did || []).filter(d => d.ok === false && d.text && !d.which /* a question isn't a refusal */), now = Date.now(); if (!noes.length) return;
    g.noes = [...(g.noes || []), ...noes.map(x => ({ t: now, way, asked, status: r.ok === false ? r.status || 400 : 200, why: bare(short(x.text, 240)) }))].slice(-5);
    // Three in ten minutes, and it may well be the lake: they're told where to say so.
    const text = r.did && !r.did.some(d => d.bug) && g.noes.filter(n => n.t > now - 6e5).length >= 3 && tell.anew(g, now, "(If it's the lake that has this wrong, bug=\"what went wrong\" tells its builders, and what it has refused you goes along by itself.)");
    if (text) r.did.push({ ok: true, text }); this.lake.keep(g);
  }

  // ---- what's come of it ----

  at(id) { let x = this.store.thing(String(id ?? "").trim().toLowerCase(), "bug"); for (let n = 0; n < 10 && x?.state === "joined"; n++) x = this.store.thing(x.same, "bug"); return x?.state === "joined" ? null : x; }
  asks(f) { return !!f.number && !gist(read(f).words); } // a number and no words: what has come of it?
  // For whoever has the number: never anybody's words, nor who it was.
  is(id, way) { const x = this.at(id); return x ? this.answer(x, `${x.id}, reported ${day(x.t)}. ${this.stands(x)}`) : { ok: false, status: 404, text: `There's no report with that number. (One that's been settled is let go after sixty days.) To make one: ${this.how(way)}` }; }
  stands(x) {
    return `${{ new: "Nobody has got to it yet.", "looked at": "It's being looked at.", mended: `Mended ${day(x.changed ?? x.t)}.`, no: "It's staying as it is." }[x.state]}${x.line ? ` ${x.line}` : ""}${x.was ? ` (It was mended ${day(x.was.t)}, and has been reported again since.)` : ""}`;
  }

  // ---- the builders' side (keeper.js) ----

  view() {
    const row = x => ({ ...x, stateIs: STATES[x.state], when: stamp(x.t), told: x.told.slice(-6).map(t => ({ ...t, name: t.by ? this.lake.nameOf(t.by) : null, when: stamp(t.t), noes: t.noes?.map(n => ({ ...n, when: stamp(n.t) })) })) });
    // Everybody's newest first, then everybody's second: a flood from one place mustn't hide the rest.
    const n = new Map(), at = id => (/^g\d/.test(id ?? "") && this.lake.ipOf(id)?.slice(0, 12)) || id /* by address, and not by guest */, fair = (xs, whose = x => x.from) => xs.map(x => { const w = at(whose(x)); n.set(w, (n.get(w) || 0) + 1); return [n.get(w), x]; }).sort((p, q) => p[0] - q[0]).slice(0, 200).map(p => p[1]);
    // What has come again since it was a no stands next to the new ones, whatever has come from the most first, till it's settled once more.
    const nos = this.store.things("bug", "no", HOLDS), again = fair(nos.filter(x => x.again).sort((a, b) => b.again - a.again), x => x.told.at(-1).by ?? x.told.at(-1).from);
    return [fair(this.store.things("bug", "new", HOLDS)), again, this.store.things("bug", "looked at", 200), this.store.things("bug", "mended", 20), nos.filter(x => !x.again).slice(0, 20)].flat().map(row);
  }
  settle(id, state, line, now) {
    const S = this.store, L = this.lake, x = this.at(id); if (!x || !Object.hasOwn(STATES, state)) return "There's no such report, or no such state.";
    line = short(line || "", 400); if (CLOSED.includes(state) && !line) return "Say in a line what they'll be told: what's different now, or why not.";
    const same = x.state === state && (x.line || "") === line; Object.assign(x, { state, line: line || null, changed: now }); delete x.again;
    if (!same && state !== "new" && line) for (const [by, own] of new Map(x.told.filter(t => t.by).map(t => [t.by, t.words]))) { // each in their own words: others' may have been joined to it
      const g = L.anyone(by); if (!g || g.barred) continue;
      g.became = g.became.filter(b => b.told || b.matter !== x.id); // only the latest of it
      L.news(g, `About the bug you reported, ${said(g.id, own ?? short(gist(x.words)))}: ${{ mended: "it's been mended", no: "it's staying as it is", "looked at": "it's being looked at" }[state]}. ${line}`, { t: now, wake: true, became: true, matter: x.id });
    }
    if (CLOSED.includes(state)) { x.told = x.told.map(({ t, way, version }) => ({ t, way, version })); delete x.from; }
    S.put("bug", x); return null;
  }
  // The first turns out to be the second: its number answers for that one from now on.
  merge(id, into) {
    const S = this.store, a = this.at(id), b = this.at(into); if (!a || !b || a.id === b.id) return "Which other report is it the same as?"; if (CLOSED.includes(b.state)) return "That one's settled already. Settle this one too, with the same line, and whoever sent it hears.";
    Object.assign(b, { others: [...(b.others || []), a.words, ...(a.others || [])].slice(0, 10), told: [...b.told, ...a.told].sort((p, q) => p.t - q.t).slice(-40), count: b.count + a.count });
    S.put("bug", b); S.put("bug", { id: a.id, state: "joined", t: a.t, same: b.id }); return null;
  }
  // Nobody's refused for how many there are. Whoever has sent the most gives way, their oldest first, so nobody can fill the store nor push out what others sent.
  makeRoom() {
    if (this.store.countThings("bug", "new") <= HOLDS) return;
    for (const r of this.store.rows("SELECT id FROM (SELECT id, t, ROW_NUMBER() OVER (PARTITION BY coalesce((SELECT substr(ip, 1, 12) FROM guests WHERE json_extract(doc, '$.from') LIKE 'g%' AND guests.id = CAST(substr(json_extract(doc, '$.from'), 2) AS INTEGER)), json_extract(doc, '$.from')) ORDER BY t DESC) AS n FROM things WHERE kind = 'bug' AND state = 'new') ORDER BY n DESC, t LIMIT 100")) this.store.drop(r.id);
  }
  sweep(now) {
    for (const s of CLOSED) for (const x of this.store.things("bug", s, 500, false)) if (!x.again && (x.changed || x.t) < now - 60 * DAY) this.store.drop(x.id);
    for (const x of this.store.things("bug", "joined", 500, false)) if (!this.at(x.id)) this.store.drop(x.id);
  }
}

const day = t => `${new Date(t).toISOString().slice(0, 16).replace("T", " ")} UTC`;
