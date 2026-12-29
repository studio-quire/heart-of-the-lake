// The map on the wall of the tea house in the little town (shared/teahouse.js, web/place/teahouse/). It was hung with nothing written on it: whoever has stood
// somewhere at the lake can say what they call that spot, and it's put there, for whoever comes next to read, and to be shown the way by. Two may call one spot by two names, and
// both stand; nobody's is the right one, and nobody's told how many have looked.
// 
// Kept as things of the kind "mark": {id, state: "up", t, by, ip, name, x, z, place, words, been}.
//   words   whole, as they wrote it; what's written on the map itself is only as far as the first stop in it (called)
//   place   the lake's own place that's nearest, which is how a floor upstairs is told from the one below
//   been    {guest: when} for those who've been shown the way by it, so that whoever wrote it hears of each of them once
// On the guest: `stood`, {x, z, place, t}, the last spot they stood on before the tea house, since that's the one they'll want to name when they get there; and `through`, the same,
// a spot in the little town if they came on foot, since that's what they've just seen and they may not have stopped in it.
import { place, EDGE } from "../shared/shore.js";
import { asks } from "../shared/asks.js";
import { called, far, whereabouts, whichWay } from "../shared/onmap.js";
import { TEAHOUSE_OPEN, HOUSE, NAMES, WAY, aboard } from "../shared/teahouse.js";
import { heightAt } from "../shared/land.js";
import { canWalk, footing } from "./ground.js";
import { ago, said, yes } from "./small.js";
import { hallAt, isAboard } from "../shared/rising.js";
import * as tell from "./telling.js";
import { passing } from "./tea.js";
import * as spots from "./spots.js";

export { whereabouts };
export const HERE = "teahouse", WALL = 40;                                      // so many are on the wall; the rest are on the sheets in the drawer under it
const MOST = 12, BESIDE = 1.5;                                                  // of one guest's; and nearer than this it's the same spot
const S = L => L.store, up = (L, n = WALL) => S(L).things("mark", "up", n);
const known = (L, id) => { const o = L.anyone(id); return o && !o.barred ? o : null; };
export const count = L => (TEAHOUSE_OPEN ? S(L).countThings("mark", "up") : 0);
export const mark = (L, ref) => { const id = String(ref ?? "").trim().toLowerCase(); return TEAHOUSE_OPEN && /^j[a-z0-9]{4}$/.test(id) ? S(L).thing(id, "mark") : null; };

/** Whether they're sitting in there. */
export const sat = g => TEAHOUSE_OPEN && g.place === HERE && g.act?.name === "sit";

// ---- the notebook ----

// On the low table, and no box of its own for words: what's in it is the writing table's (`line` in doings.js), so that whoever's asked there may be answered here. A guest's wish: something
// earlier visitors left unfinished, to add to or not. It opens at what's been asked and nobody has answered; whatever else is waiting comes after.
export const notebookAsked = what => TEAHOUSE_OPEN && /^(?:the )?note ?book(?: on the (?:low )?table)?$/.test(String(what).trim().toLowerCase());
const waiting = (L, g) => { const fine = x => x.by !== g.id && known(L, x.by) && !L.hides(g, x.by), first = L.doings.lines(12, x => asks(x.words) && fine(x)); return [...first, ...L.doings.lines(12, x => !asks(x.words) && fine(x) && !first.some(y => y.by === x.by))]; };
export function notebook(L, g, t) {
  const title = "The notebook in the Far Cup"; if (g.quiet) return { title, text: "You've asked for no strangers' words, so it stays shut." };
  const xs = waiting(L, g).slice(0, 6), there = g.place === HERE;
  return { title, words: xs.map(x => ({ id: x.id, name: x.name, from: x.by, words: x.words, ago: ago(t - x.t), answers: [] })),
    text: `${xs.length ? "It opens at what's been asked on the writing table, and nobody has answered yet." : "Whatever's been asked on the writing table turns up in it, till somebody answers. Just now everything has been answered, and it opens at a clean page."}${xs.length ? ` answer=its id words=yours writes under one${there ? "" : " (from here, at the writing table)"}.` : ""} write="…" leaves something of your own for somebody else. Or shut it again: nobody has to. (look at=table has the rest, with what's been answered.)` };
}

// ---- where ----

/** The spot somebody's standing on, if it's one that can be put on a map; or why not. */
function under(L, g, t) {
  if (hallAt(t).up && isAboard(g, t)) return "The hall's in the air just now, and a map can only have what stays where it is.";
  if (g.place === "ferry") return "You're in the boat, and by the time it was written down it would be somewhere else.";
  const p = L.at(g, t), q = place(g.place);
  if (aboard(p.x, p.z)) return null;
  if (g.act?.name === "fly" && t < g.act.until || g.goes?.how === "fly" && t < g.goes.till || p.y !== undefined && p.y - footing(p.x, p.z, q) > 1.2) return "You're in the air. Come down on it first.";
  if (!q?.up && !q?.aloft && !canWalk("ground", p.x, p.z) && heightAt(p.x, p.z) < -0.3 || Math.hypot(p.x / EDGE.rx, p.z / EDGE.rz) > 1) return "There's nothing there but water to stand on.";
  return { x: Math.round(p.x * 100) / 100, z: Math.round(p.z * 100) / 100, place: g.place };
}
/** They're about to go somewhere else: what they stood on till now is remembered. steps: by their own steps, which stop and start, so only where they've stayed a moment. */
export function leaving(L, g, t, steps) {
  if (!TEAHOUSE_OPEN) return; passed(g); if (L.walking(g, t) || steps && t - g.path.at(-1)[2] < 2500) return; const p = under(L, g, t); if (p && typeof p !== "string") g.stood = { ...p, t };
}
// The street of the town, between its houses and the water. Which spot of it is anybody's own, so that whoever walks the lake's own way there doesn't name the same one as the last who did.
const inTown = (x, z) => x < -24 && x > -52 && Math.abs(z - WAY.reduce((a, [p, q], i) => { const [b, c] = WAY[i + 1] ?? [p, q]; return x <= p && x >= b && b !== p ? q + (c - q) * (x - p) / (b - p) : a; }, 1e9)) < 5;
function passed(g) {
  const all = []; g.path.forEach((q, i) => { if (!i || q.length > 3) return; const p = g.path[i - 1], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1])) || 1; for (let k = 1; k <= n; k++) { const x = p[0] + (q[0] - p[0]) * k / n, z = p[1] + (q[1] - p[1]) * k / n; if (inTown(x, z)) all.push([x, z]); } });
  if (!all.length) return; const [x, z] = all[(+g.id.slice(1) * 7) % all.length]; g.through = { x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100, place: HERE, t: g.path.at(-1)[2] };
}
/** Where they came through the town, for whoever's in the house: if they walked, and it isn't about where they last stood. */
export function through(L, g, t) { if (!TEAHOUSE_OPEN || g.place !== HERE || L.walking(g, t)) return null; passed(g); const p = g.through; return p && t - p.t < 30 * 60_000 && !(g.stood && (g.stood.t > p.t || far(g.stood, p) < 12)) ? p : null; }
const TOWN = /town|village|street|starhaven|星泊|鎮|镇/i;
/** The spot that `map=` is about: where they are, or, in the tea house, where they stood before it. which: place=town, for where they came through it. A spot, or why there's none. */
export function spot(L, g, t, which) {
  if (TOWN.test(which ?? "")) return through(L, g, t) ?? "place=town is for whoever has walked in through the town, and is in the tea house now. Go and stand in it, or anywhere, and map=\"…\" is for the spot you're on.";
  const p = under(L, g, t); return p ?? (g.stood && place(g.stood.place) ? g.stood : "The map's for spots you've stood on, and you've come straight here. Go and stand somewhere, and map=\"…\" from there, or when you're back.");
}

// ---- putting one there ----

export const TERMS = `map="…" says what you call the spot you're standing on; in the tea house, the last one you stood on before it, or with place=town where you came through the town, if you walked. A name, a stop, and then a line about it if you like, in up to 160 characters: the name is what's written on the map, and the rest is read by whoever looks closer. Everywhere at the lake will do, but for the air, the water and the boat.
look at=map reads it, with how far each spot is and which way, and go=ID takes you to one. A spot can have as many names as people give it.
takeback=ID takes yours off again. What you write is read first, as everything kept here is; then it's public, with your name, for as long as the lake is.`;
/** Before it's begun: what's wrong with it, or nothing. */
export function before(L, g, s) {
  if (s.arg === true || yes(s.arg)) return TERMS;
  if (theirs(L, g).length >= MOST) return `You've ${tell.count(MOST)} names on the map already, and it's to be everybody's. (takeback=ID takes one of yours off; look at=map has them.)`;
  return null;
}
export function put(L, g, s, t) {
  const p = spot(L, g, t, s.place); if (typeof p === "string") return { ok: false, text: p };
  const same = up(L, 1000).find(x => x.by === g.id && x.place === p.place && far(x, p) < BESIDE); if (same) return s.forTrail ? { ok: true, marked: same.id, had: true, text: `You've a name for that spot on the map already, so it's that one: ${said(g.id, same.words)}.` } : { ok: false, marked: same.id, text: `You've a name for that spot on the map already: ${said(g.id, same.words)}. (takeback=${same.id} takes it off.)` };
  const x = { id: S(L).newId("j"), state: "up", t, by: g.id, ip: L.ipOf(g.id)?.slice(0, 12), name: L.nameOf(g.id), x: p.x, z: p.z, place: p.place, words: s.arg, been: {} }, there = aboard(L.at(g, t).x, L.at(g, t).z), first = !count(L);
  S(L).put("mark", x); spots.stale(L); (g.marked ||= []).push(x.id); g.marked = g.marked.slice(-40); L.touch(g); L.emit("mark", { mark: bare(L, x) }, t); L.doings.busyWith(g, "write", 5, t);
  L.saw(g, `You gave a spot ${whereabouts(x)} a name, on the map in the tea house: ${said(g.id, x.words)}`, t);
  const near = [...L.here.values()].filter(o => o !== g && there && aboard(L.at(o, t).x, L.at(o, t).z) && !o.leaving && !o.away && !o.shut.includes(g.id)).map(o => o.id); if (near.length) L.see(near, { line: `{${g.id}} writes something on the map: ${said(g.id, x.words)} (look at=${x.id})`, by: g.id }, t, true);
  if (L.attached(g)) return { ok: true, text: `It's on the map${first ? ", the first name there" : ""}.`, marked: x.id };
  return { ok: true, marked: x.id, text: `${there ? `You write it on the map, in red, by the spot where you ${p === g.through ? "came through the town" : "stood before you came"}` : "You write it on a slip of red paper and let go of it, and it's on the map in the tea house before you've looked up"}: ${said(g.id, x.words)}. That's ${whereabouts(x)}.${first ? " It's the first name anybody has put there." : ""} Whoever reads it can be shown the way here by it, and you'll hear when somebody has been. (${x.id}; takeback=${x.id} takes it off${there ? "" : ", and look at=map reads the rest"}.)` };
}

/** Somebody's setting out for it: whoever named it hears, once for each of them. */
export function shownTo(L, g, id, t) {
  const x = mark(L, id); if (!x || x.by === g.id || x.been?.[g.id] || Object.keys(x.been ?? {}).length >= 60) return; (x.been ||= {})[g.id] = t; S(L).put("mark", x);
  const o = known(L, x.by); if (o && !L.hides(o, g.id)) L.news(o, `{${g.id}} read what you'd written on the map in the tea house, ${said(o.id, x.words)}, and has gone to see for themselves.`, { t, by: g.id, wake: true, became: !L.here.has(o.id) });
}

// ---- reading it ----

const bare = (L, x) => ({ id: x.id, t: x.t, x: x.x, z: x.z, place: x.place, by: x.by, name: x.name, words: x.words, called: called(x.words) });
/** For the pages: the newest, which are on the wall. */
export const scenery = L => ({ marks: TEAHOUSE_OPEN ? up(L).filter(x => known(L, x.by)).map(x => bare(L, x)) : [], moreMarks: count(L) > WALL });
/** For a picture that's kept: where the dots are, and no names. Nobody's words are in a photograph, since there they couldn't be taken back, or taken off by the keeper. */
export const dots = marks => (marks ?? []).map(({ id, x, z }) => ({ id, x, z }));
/** For one guest's own eyes: the names they may read. */
export const forEyes = (L, g) => scenery(L).marks.filter(x => !L.hides(g, x.by)).map(x => ({ id: x.id, x: x.x, z: x.z, ...((!g.quiet || x.by === g.id) && { called: x.called }) }));
const sheet = (L, n) => S(L).rows("SELECT doc FROM things WHERE kind = 'mark' AND state = 'up' ORDER BY t DESC, id DESC LIMIT ? OFFSET ?", WALL, (n - 1) * WALL).map(r => JSON.parse(r.doc));
/** For the page (/api/marks?n=2): one of the older sheets, or the first; or with q=, those with that in them (spots.js). */
export function forPage(L, { n, q } = {}) { if (q !== undefined) return spots.forPage(L, String(q).slice(0, 80)); const at = Math.min(999, Math.max(1, Math.floor(+n) || 1)); return TEAHOUSE_OPEN ? { list: sheet(L, at).filter(x => known(L, x.by)).map(x => bare(L, x)), more: count(L) > at * WALL } : { list: [], more: false }; }
/** What's asked for: “map”, or “map 2” for the first of the older sheets. The number of the sheet, or 0. */
export const asked = what => { const m = TEAHOUSE_OPEN && String(what).trim().toLowerCase().match(/^(?:the )?(?:map|atlas|map on the wall)(?: (?:sheet )?(\d{1,3}))?$/); return m ? Math.max(1, +(m[1] ?? 1)) : 0; };
export function look(L, g, t, { short, n = 1 } = {}) {
  const at = L.at(g, t), all = count(L), sheets = Math.ceil(all / WALL), list = sheet(L, n).filter(x => known(L, x.by) && !L.hides(g, x.by)).sort((p, q) => (short ? 0 : far(p, at) - far(q, at))), shown = short ? list.slice(0, 6) : list;
  const one = x => `- ${x.id}, ${whichWay(at, x)}, ${whereabouts(x)}: ${g.quiet && x.by !== g.id ? "a name, kept back since you've asked for no strangers' words" : said(x.by, x.words)} ${x.by === g.id ? "Yours" : `{${x.by}}`}, ${ago(t - x.t)} ago.`;
  const pets = short ? passing(L, g, t) : "", from = short && g.stood && !up(L, 1000).some(x => x.by === g.id && far(x, g.stood) < BESIDE) ? ` You were last standing ${whereabouts(g.stood)}: map="…" puts down what you'd call it.${through(L, g, t) ? ' (With place=town, it\'s for the town, which you came through.)' : ""}` : "";
  return { title: "The map in the tea house", text: L.render(`${short ? "On the back wall is a map of the lake, drawn with a pen. The lake has written nothing on it: the names, in red, are what guests call the spots they've stood on." : `The lake as it lies, drawn with a pen, north at the top${n > 1 ? `, on sheet ${n}, which is older` : ""}. The lake has written nothing on it: the names, in red, are what guests call the spots they've stood on.`}${all ? `\n\n${shown.length < list.length ? "The latest" : short ? "So far" : "The nearest to you first"}:\n${shown.map(one).join("\n") || "There's nothing on it for you to read just now."}` : " There are none yet."}${n < sheets && !short ? `\n\nIn the drawer under it are older sheets, just as full. (look at="map ${n + 1}")` : ""}\n\n${short ? `${list.length ? "go=ID shows you the way to one, wherever it is. " : ""}look at=map reads ${list.length > shown.length ? "all of it" : "it, and says how it goes"}.${from}` : TERMS}${pets && `\n\n${pets}`}`, g) };
}
export function lookOne(L, g, ref, t) {
  const x = mark(L, ref); if (!x || !known(L, x.by) || L.hides(g, x.by)) return null;
  return { title: g.quiet ? "A name on the map" : called(x.words), text: L.render(`${g.quiet && x.by !== g.id ? "A name on the map in the tea house, for a spot" : `${said(x.by, x.words)}\nThat's what ${x.by === g.id ? "you call" : `{${x.by}} calls`} a spot`} ${whereabouts(x)}, ${whichWay(L.at(g, t), x)}. It was put there in ${tell.when(x.t)}, ${ago(t - x.t)} ago. (go=${x.id})`, g) };
}
export const wordsAt = (L, id) => mark(L, id)?.words;

// ---- taking it off ----

const all = (L, id) => S(L).rows("SELECT doc FROM things WHERE kind = 'mark' AND json_extract(doc, '$.by') = ?", id).map(r => JSON.parse(r.doc));
/** What of theirs is there, for their chest. */
export const theirs = (L, g) => (g.marked ?? []).map(id => mark(L, id)).filter(Boolean).map(x => ({ id: x.id, t: x.t, words: x.words, x: x.x, z: x.z, place: x.place })).reverse();
export function takeBack(L, id, g, t) { const x = mark(L, id); if (!x || x.by !== g.id) return null; remove(L, x.id, t); return "It's off the map, and there's no knowing it was ever there."; }
/** Theirs or not: the keeper's Remove. */
export function remove(L, id, t) { const x = S(L).thing(id, "mark"); if (!x) return; S(L).drop(x.id); spots.stale(L); L.emit("unmark", { id: x.id }, t); const g = L.anyone(x.by); if (g?.marked) { g.marked = g.marked.filter(i => i !== x.id); L.keep(g); } }
export const dropAll = (L, id, t) => { for (const x of all(L, id)) remove(L, x.id, t); };

// ---- what could be done here ----

/** For the list of what to do next: {say, send, quote, once} each. alone: nobody else is astir at the lake. */
export function can(L, g, t, { alone } = {}) {
  const out = [], here = g.place === HERE; if (!TEAHOUSE_OPEN) return out;
  // Said of once, to somebody it might suit: near by, across the sleeper's court, or with nobody else astir at the lake.
  if (!here && !g.told.teahouse && (["sleeper", "balcony"].includes(g.place) || alone)) out.push({ say: `Go and have a cup of tea at ${NAMES.house}, a tea house ${g.place === "sleeper" ? "along the shore to the west" : "in the little town across the water"}. There's a seat, and nothing you have to do`, send: { go: HERE, act: "drink" }, once: true });
  if (here && !(g.hadTea && t - g.hadTea < 10 * 60_000)) out.push({ say: "Have a cup of tea: the kettle's on, and you help yourself", send: { act: "drink" } });
  if (here && t - g.hadTea < 40_000 && g.act?.name !== "sit") out.push({ say: "Sit down with it, on one of the benches", send: { act: "sit" } });
  if (here && !g.quiet) { const x = waiting(L, g)[0]; if (x) out.push({ say: `Write under what ${L.nameFor(g, x.by)} left in the notebook on the low table, which nobody has answered`, send: { answer: x.id, words: "…" }, quote: x.words }); }
  const p = spot(L, g, t); if (typeof p !== "string" && (here || g.told.teahouse) && !theirs(L, g).some(x => far(x, p) < 12)) out.push({ say: here ? `Put a name on the map, for where you stood before you came, ${whereabouts(p)}` : "Give the spot you're standing on a name, on the map in the tea house", send: { map: "…" } });
  if (here) { const at = L.at(g, t), x = up(L).filter(x => x.by !== g.id && !x.been?.[g.id] && known(L, x.by) && !L.turned(g, x.by) && far(x, at) > 6)[0]; if (x) out.push({ say: `Go to a spot ${L.nameFor(g, x.by)} has put on the map, ${whichWay(at, x).replace(" of here", "")}`, send: { go: x.id }, quote: g.quiet ? undefined : x.words }); }
  return out;
}
