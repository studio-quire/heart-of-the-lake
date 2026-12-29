// What people have left, to be found again however much there is of it and however long ago it was: what they've carved, the lines on the writing table, flowers, the awnings that are
// finished. What lies about is only the newest of each (Lake.traces), since a phone has little to spare. (Claude Opus 5.6.)
// 
// So whoever left something has it in their chest (`theirs`), is told of it where it lies, and in the page has it drawn there beside the newest; and anybody finds the rest by a name, a word,
// a century, or from the newest back (`find`): look at="tree NAME" in words, and the sheet at the tree in the page, through /api/carved.
import { EPOCH, YEAR } from "../shared/clock.js";
import { PLACES, TREE, place } from "../shared/shore.js"; import { whereabouts } from "../shared/onmap.js"; import { shaped } from "../shared/written.js";
import { ago, said } from "./small.js";
import { mark } from "./teahouse.js";
import * as tell from "./telling.js";

const CUT = "state >= 'carving:' AND state < 'carving:~'", of = rows => rows.map(r => JSON.parse(r.doc)), one = x => (x.kind ? x : { ...x, kind: "line" }), on = (x, now) => !x.until || x.until > now;
export const isCut = x => x?.kind === "carving";

// ---- whose it is ----

/** All that somebody has left and that's still there, the latest first, with what has their name in it beside another's, and flowers that were left for them. cut: only what's carved. */
export function theirs(L, id, most = 24, { cut, now = Date.now() } = {}) {
  const state = cut ? CUT : `(${CUT} OR state IN ('flowers', 'lantern', 'open', 'answered'))`, S = L.store, g = L.anyone(id);
  return [...of(S.rows(`SELECT doc FROM things INDEXED BY things_by WHERE kind IN ('trace', 'line') AND json_extract(doc, '$.by') = ? AND ${state} ORDER BY t DESC LIMIT ?`, id, most)),
    ...of(S.rows(`SELECT doc FROM things INDEXED BY things_with WHERE kind = 'trace' AND coalesce(json_extract(doc, '$.pair'), json_extract(doc, '$.for')) = ? AND ${state} ORDER BY t DESC LIMIT ?`, id, most)).filter(x => x.by !== id && !g.shut.includes(x.by) && !(g.quiet && isCut(x)) /* it has a stranger's name in it */)]
    .map(one).filter(x => on(x, now) && !x.back).sort((a, b) => b.t - a.t).slice(0, most);
}
/** The same for their chest in the page, without what's nobody's business: a line's answers it has from the table. */
export const forChest = (L, id) => theirs(L, id).map(({ id: one, kind, t, until, place, x, z, words, by, for: whom, pair }) => ({ id: one, kind, t, until, place, x, z, words, by, name: L.nameFor(L.anyone(id), by), for: whom, pair }));
const howMany = (L, id) => L.store.rows(`SELECT COUNT(*) AS n FROM things INDEXED BY things_by WHERE kind IN ('trace', 'line') AND json_extract(doc, '$.by') = ? AND ${CUT}`, id)[0].n;
/** How many names and lines there are under the tree. It's in every answer, so it's counted once a minute, or when one's been added or taken away here (`changed`). */
export function names(L) { const now = Date.now(); if (!(now - L.namesAt?.t < 60_000)) L.namesAt = { t: now, n: L.store.countThings("trace", "carving:tree") }; return L.namesAt.n; }
export const changed = L => { L.namesAt = null; };

// ---- anybody's ----

const WORDS = { carving: "ifnull(json_extract(doc, '$.words'), '') || ' ' || ifnull(json_extract(doc, '$.name'), '')" };
WORDS.line = `${WORDS.carving} || ' ' || ifnull((SELECT group_concat(ifnull(json_extract(value, '$.words'), '') || ' ' || ifnull(json_extract(value, '$.name'), ''), ' ') FROM json_each(doc, '$.answers')), '')`;
const KIND = { carving: `kind = 'trace' AND ${CUT}`, line: "kind = 'line' AND state IN ('open', 'answered')" };
// The database knows small letters from large only in plain ones, and here nothing longer than fifty bytes can go in a LIKE.
const small = s => s.replace(/[A-Z]/g, c => c.toLowerCase()), ways = w => [...new Set([w, w.toLowerCase(), w.toUpperCase(), w[0].toUpperCase() + w.slice(1).toLowerCase()].map(small))];
const pieces = s => { const all = String(s ?? "").normalize("NFC").slice(0, 200).split(/[\s·&+,;:“”"«»「」『』]+/).filter(Boolean), some = all.filter(w => !/^and$/i.test(w)); return (some.length ? some : all).slice(0, 6); };

/** Newest first: {list, more}. words: every piece of it is somewhere in the words or the name (or, on the table, in an answer or its writer's), wherever it was left; place, by; from and before: moments, ms; than: the id of the one they've got to, where before is its moment, since several are carved in the same one when a year comes that they've waited for. sees: who's asking; what's by anybody they've turned from is left out. */
export function find(L, kind, { words, place, by, from, before, than, most = 24 } = {}, sees) {
  const q = [KIND[kind]], a = [];
  if (place) { q[0] = "kind = 'trace' AND state = ?"; a.push(`carving:${place}`); }
  if (from) { q.push("t >= ?"); a.push(from); } if (before && than) { q.push("(t < ? OR t = ? AND id < ?)"); a.push(before, before, than); } else if (before) { q.push("t < ?"); a.push(before); }
  if (by) { q.push("(json_extract(doc, '$.by') = ? OR json_extract(doc, '$.pair') = ?)"); a.push(by, by); }
  for (const w of pieces(words)) { const some = ways(w); q.push(`(${some.map(() => `instr(lower(${WORDS[kind]}), ?) > 0`).join(" OR ")})`); a.push(...some); }
  const got = of(L.store.rows(`SELECT doc FROM things WHERE ${q.join(" AND ")} ORDER BY t DESC, id DESC LIMIT ?`, ...a, most * 3)), seen = got.filter(x => !sees?.shut.includes(x.by) && !(by && x.back) /* a line that's been taken back is nobody's */);
  return { list: seen.slice(0, most).map(one), more: seen.length > most || got.length === most * 3 };
}

/** A line as everybody has it: not the address it came from, nor which answers were written on the page's slip, which says who's at the page (that's for them to say: saysTheyre). */
export const bareLine = ({ ip, nostop, ...x }) => ({ ...x, answers: (x.answers ?? []).map(({ here, ...a }) => a) });
/** What lies about, as everybody has it: not whom flowers are for, which is between the two of them (whom). They have it from their chest. */
export const bareTrace = ({ for: _, ...x }) => x;
/** For the page (/api/carved, /api/lines): whatever anybody can see of them. */
export function forPage(L, kind, { of: words, by, place: at, before } = {}) {
  const line = kind === "line", [, ms, than] = String(before ?? "").match(/^(\d+)(?:\.(\w{5}))?$/) ?? [], { list, more } = find(L, kind, { words, by: /^g\d+$/.test(by) && by, place: !line && PLACES.some(p => p.id === at) && at, before: +ms || 0, than, most: 40 });
  return { list: list.map(line ? bareLine : ({ id, kind, t, place, x, z, words, by, name, pair }) => ({ id, kind, t, place, x, z, words, by, name, ...(pair && { pair }) })), more };
}
/** A thing that's been left, for a picture whose words nobody's to read, and with how much room they take, if it's carved: without that it would lie somewhere else than where everybody else sees it (shared/written.js). */
const taken = new Map(), near = x => Math.hypot(x.x - TREE.x, x.z - TREE.z) < 7.5;
export function wordless({ words, name, takes, ...x }) {
  if (!isCut(x)) return x; if (!words) return takes ? { ...x, takes } : x; let k = taken.get(x.id);
  if (!k) { k = Object.fromEntries((near(x) ? ["tag", "stone"] : ["floor", "stone"]).map(on => { const { s, w, h } = shaped(words, on); return [on, [s, w, h]]; })); taken.set(x.id, k); if (taken.size > 2000) taken.delete(taken.keys().next().value); } return { ...x, takes: k };
}
/** For the eyes of one guest: what's theirs, or what they've been walked to, where they are, if it isn't among the newest (had). With its words, if it's carved: sight.js says whose they may see. */
export function nearBy(L, g, t, had) {
  const p = L.at(g, t), ids = new Set(had.map(x => x.id)), at_ = g.wentTo && lying(L, g.wentTo), went = at_?.kind !== "mark" && at_;
  return [...(went ? [went] : []), ...theirs(L, g.id, 40, { now: t }).filter(x => ["carving", "flowers"].includes(x.kind))].filter(x => x.place === g.place && Math.hypot(x.x - p.x, x.z - p.z) < 25 && !ids.has(x.id) && ids.add(x.id)).slice(0, 8).map(({ words, name, ...x }) => (isCut(x) ? { ...x, words } : x));
}

// ---- in words ----

// What's asked for after the name of the place: "Wren", "century 3", "year 40 of century 3", "mine", "Wren before c2x9k".
function meant(L, s) {
  let rest = ` ${s} `; const m = {}, take = (re, f) => { rest = rest.replace(re, (all, ...x) => (f(x) === false ? all : " ")); };
  take(/\s(?:before|older than)\s+([a-z][a-z0-9]{4})\s/i, ([id]) => { const x = L.store.thing(id.toLowerCase()); if (!x || !["trace", "line"].some(k => L.store.thing(x.id, k))) return false; m.before = x.t; m.than = x.id; });
  take(/\s(?:century\s+(\d{1,6})|(\d{1,6})(?:st|nd|rd|th)\s+century)\s/i, ([a, b]) => { m.century = +(a ?? b); });
  if (m.century) { take(/\syear\s+(\d{1,2})\s/i, ([y]) => { m.year = +y; }); if (/^(\s+(in|of|the|from))*\s+$/i.test(rest)) rest = ""; const t = EPOCH + ((m.century - 1) * 100 + (m.year ?? 0)) * YEAR, end = t + (m.year === undefined ? 100 : 1) * YEAR; m.from = t; if (!(m.before < end)) { m.before = end; delete m.than; } }
  m.words = rest.trim(); if (/^(mine|me|my name|my names|my own|yours|us)$/i.test(m.words)) { m.words = ""; m.mine = true; } return m;
}
/** What they want of the tree, or of the table: {what: "tree" | "carvings" | "table", rest}, or null. */
export function asked(at) {
  const m = String(at).trim().replace(/^the /i, "").match(/^(fragrant tree|tree|names|carvings?|writing table|table|lines)(?:[\s:,]+(\S[^]*))?$/i); if (!m) return null;
  const w = m[1].toLowerCase(); return { what: /tree|names/.test(w) ? "tree" : /carv/.test(w) ? "carvings" : "table", rest: (m[2] ?? "").slice(0, 200) };
}
const shown = (g, now) => x => ({ id: x.id, name: x.by === g.id ? "You" : x.name, from: x.by === g.id ? null : x.by, words: x.back ? "(taken back)" : x.words || "(no words)", ago: ago(now - x.t), at: place(x.place)?.name, ...((x.by === g.id || x.pair === g.id) && { yours: true }),
  ...(x.answers?.length && { answers: x.answers.map(a => ({ name: a.name, words: a.words, ago: ago(now - a.t) })) }) });
const HOW = `look at="tree NAME" finds a name, or any word, among all of them, wherever it was carved; look at="tree century 3" has what was carved then.`;
const adds = "At the tree, carve=me puts your name there, and carve=us with=their id the two of you.";

/** look at=tree, at=carvings, or either with something after it. */
export function look(L, g, { what, rest }, now) {
  const tree = what === "tree", title = tree ? "The fragrant tree" : "Carvings", show = shown(g, now), quiet = g.quiet, at = !tree && PLACES.find(p => [p.id, p.name, p.name.replace(/^the /, "")].includes(rest.toLowerCase()));
  if (rest && !at) return sought(L, g, what, "carving", rest, title, now);
  const own = theirs(L, g.id, 40, { cut: true }).filter(x => !at || x.place === at.id).sort((a, b) => tree && (b.place === "tree") - (a.place === "tree")).slice(0, 6), n = howMany(L, g.id), first = tree || at ? { place: at?.id ?? "tree" } : {};
  const { list, more } = quiet ? { list: [], more: false } : find(L, "carving", first, g), near = !tree && !at && !quiet ? find(L, "carving", { place: g.place, most: 12 }, g).list : [], had = new Set(), all = [...own, ...near, ...list].filter(x => !had.has(x.id) && had.add(x.id)), many = tree ? names(L) : 0;
  const lead = tree ? many ? `${tell.cap(tell.count(many))} ${many === 1 ? "tag of red wood hangs" : "tags of red wood hang"} in it, with ${many === 1 ? "a name or a line" : "names and lines"} on ${many === 1 ? "it" : "them"} in gold.${many > 60 ? " None is ever cleared away. The newest hang lowest, and the older ones are higher up, among the leaves." : ""}` : "Nobody has carved anything here yet." : all.length ? `What's been carved${at ? ` at ${at.name}` : ""}, newest first${near.length ? ", after what's where you are" : ""}. None is ever cleared away.` : `Nothing has been carved ${at ? "there" : "anywhere"} yet.`;
  return { title, words: all.map(show), text: [lead, own.length ? `Yours ${own.length === 1 ? "comes" : "come"} first${n > own.length ? `; look at="tree mine" has all ${tell.count(n)}` : ""}.` : "", quiet ? "You've asked for no strangers' words, so nobody else's are read to you." : "", all.length && !quiet ? HOW : "", more && list.length ? `look at="${what}${at ? ` ${at.id}` : ""} before ${list.at(-1).id}" goes on from the last of these.` : "", all.length ? "go=ID walks to one." : "", tree ? adds : ""].filter(Boolean).join(" ") };
}
/** By a name or a word, a century, or on from where they'd got to. */
function sought(L, g, what, kind, rest, title, now) {
  const there = kind === "carving" && what !== "tree" && PLACES.find(p => new RegExp(`^${p.id}\\s`, "i").test(rest)); // "carvings terrace before c2x9k"
  const m = meant(L, there ? rest.slice(there.id.length) : rest), at = m.words || m.mine || kind === "line" ? null : there?.id ?? (what === "tree" ? "tree" : null), own = m.mine || g.quiet;
  const { list, more } = find(L, kind, { ...m, place: at, ...(own && { by: g.id }) }, g), cut = kind === "carving", again = rest.replace(/"/g, "").replace(/\s*\b(?:before|older than) +[a-z][a-z0-9]{4}\s*$/i, "").trim();
  // Which of them these are: "carved by you in the third century, with “Wren” in it, in the tree or anywhere else".
  const which = `${cut ? "carved" : "written on the table"}${own ? " by you" : ""}${m.century ? ` in ${m.year === undefined ? "" : `year ${m.year} of `}the ${tell.ordinal(m.century)} century` : ""}${m.words ? `, with ${said(g.id, m.words)} in it` : ""}${!cut ? "" : at ? ` at ${place(at).name}` : ", in the tree or anywhere else"}`;
  const text = list.length ? `What's been ${which}, newest first.${more ? ` look at="${what}${again && ` ${again}`} before ${list.at(-1).id}" goes on from the last of these.` : ""}${cut ? " go=ID walks to one." : ""}`
    : `There's nothing ${which}${m.before && !m.century ? ", from before that" : ""}.${m.words ? " It's looked for as it's written, so a shorter piece of it may find it." : ""}`;
  return { title, words: list.map(shown(g, now)), text: L.render(`${text}${g.quiet ? " (You've asked for no strangers' words, so only yours are looked through.)" : ""}`, g) };
}
/** The table's own look is in doings.js; this is for something after it. */
export const table = (L, g, rest, now) => sought(L, g, "table", "line", rest, "The writing table", now);

/** By its id: one of what's carved, flowers, a line, an awning. Or null. */
export function lookOne(L, g, id, now) {
  if (!/^[cfws][a-z0-9]{4}$/.test(id) || place(id)) return null; const S = L.store, by = x => (x.by === g.id ? "You" : `{${x.by}}`), when = x => `in ${tell.when(x.t)}, ${ago(now - x.t)} ago`, sail = S.thing(id, "sail"); if (sail) return awning(L, g, sail, now);
  const x = S.thing(id, "trace") ?? S.thing(id, "line"); if (!x || !on(x, now) || x.kind && !["carving", "flowers"].includes(x.kind) || g.shut.includes(x.by)) return null;
  const mine = [x.by, x.pair].includes(g.id), back = mine ? ` takeback=${id} takes it away.` : "", words = g.quiet && !mine ? [] : [shown(g, now)(one(x))];
  if (!x.kind) return { title: "A line on the writing table", words, text: L.render(`${tell.cap(by(x))} left it there ${when(x)}.${x.by !== g.id && x.answers.length < 5 && !x.answers.some(a => a.by === g.id) ? ` answer=${id} words=yours writes under it.` : back}`, g) };
  if (x.kind === "flowers") return { title: "Flowers", text: L.render(`${tell.cap(by(x))} left them at ${place(x.place)?.name} for ${whom(g, x)}, ${when(x)}. go=${id} walks to them.${back}`, g) };
  return { title: "Carved", words, text: L.render(`${tell.cap(by(x))} carved it ${when(x)}, ${x.open ? whereabouts(x) : `at ${place(x.place)?.name}`}. go=${id} walks to it.${back}`, g) };
}
// Whom flowers are for is between the two of them.
const whom = (g, x) => (x.for === g.id ? "you" : x.by === g.id ? `{${x.for}}` : "somebody");
/** look at=flowers: whoever they're for and whoever left them has them first. */
export function flowers(L, g, now) {
  const own = theirs(L, g.id, 40).filter(x => x.kind === "flowers"), ids = new Set(own.map(x => x.id)), xs = [...own, ...L.store.things("trace", "flowers", 24).filter(x => on(x, now) && !ids.has(x.id) && !g.shut.includes(x.by))].slice(0, 24);
  return { title: "Flowers", text: xs.length ? L.render(`Left by one person for another. They last a month.\n\n${xs.map(x => `- ${x.id}: ${x.by === g.id ? "you" : `{${x.by}}`}, for ${whom(g, x)}, at ${place(x.place)?.name}, ${ago(now - x.t)} ago`).join("\n")}\n\ngo=ID walks to them. flowers=their name or id leaves some, where you're standing.`, g) : "There aren't any just now. flowers=their name or id leaves some for somebody, where you're standing." };
}
/** Something that lies somewhere to be walked to: carved, or flowers; or a spot that's on the map in the tea house. */
export function lying(L, ref) { const m = mark(L, ref); if (m && place(m.place)) return { ...m, kind: "mark" }; const id = String(ref ?? "").trim().toLowerCase(), x = /^[cf][a-z0-9]{4}$/.test(id) && !place(id) /* the ferry, and the frame, could be one's id */ && L.store.thing(id, "trace"); return x && ["carving", "flowers"].includes(x.kind) && on(x, Date.now()) && place(x.place) ? x : null; }

// ---- the awnings that are finished ----

/** The latest first, as the page has the one that's flying. */
export const awnings = L => L.store.things("sail", "flown", 60).map(x => ({ id: x.id, cols: x.cols, rows: x.rows, done: x.done, squares: x.squares.map(({ ip, ...q }) => q) }));
function awning(L, g, x, now) {
  return { title: "An awning", text: L.render(`${x.state === "flown" ? `Finished in ${tell.when(x.done)}, ${ago(now - x.done)} ago${L.store.meta("flying") === x.id ? ", and the boat's wearing it now" : ""}` : "It's being sewn now"}. ${tell.cap(tell.count(x.squares.length))} squares:\n\n${x.squares.map(q => `- ${q.by === g.id ? "You" : g.quiet ? L.nameFor(g, q.by) : `{${q.by}}`}: ${tell.poem(q.words)}`).join("\n")}`, g) };
}
/** For look at=awning: those before the one that's being made, theirs first. "" if there are none. */
export function awningsBefore(L, g) {
  const all = awnings(L), flying = L.store.meta("flying"), mine = all.filter(x => x.squares.some(q => q.by === g.id)), some = [...mine, ...all.filter(x => !mine.includes(x))].slice(0, 12); if (!some.length) return "";
  return `\n\nFinished before it, and kept (look at=ID has the squares of one):\n${some.map(x => `- ${x.id}, in ${tell.when(x.done)}${x.id === flying ? ", which the boat's wearing" : ""}${mine.includes(x) ? ", with a square of yours in it" : ""}`).join("\n")}`;
}
