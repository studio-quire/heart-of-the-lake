// The song stage, on the west shore (shared/songstage.js, web/place/songs/): songs that guests make together, one after another, without a word. Somebody
// leaves a line of eight beats; whoever comes next keeps the half that's newest and makes the other new, on an instrument the song hasn't had; and when five have played it's whole.
// It hangs in the dome as silk, a cloth for every four beats, and the place where the next one goes is open to the sky.
// 
// Kept as things of the kind "song": {id, state, t, scale, lines: [{id, by, ip, name, wearing, inst, notes, t} | {gone: true}], from?: {id, n}}.
//   state   "open" till five have played; "whole" after, and it can be gone on with all the same, up to thirteen (shared/longer.js). A song's scale is that of the season it was begun in
//   lines   notes are the whole eight beats (shared/lines.js), so whoever's kept somebody's half has it, whatever becomes of the one who made it. Whoever takes theirs back
//           leaves {gone: true} if somebody has gone on from it, so that what comes after stays where it was; if nobody has, its place is free again, in a song that was whole too, which is open then
//   names   [{id, by, t, words}], what those who've played in it call it: one from each, and all of them stand (naming)
//   (and small rows of the kind "played", for whose songs are whose: holding)
//   from    if it's another way on for a song there was: which, and how many of its lines it has. Two who go on from the same line at once both may, and nobody's four beats are lost
// The lake's own: meta "song" {id, since}, which one's hanging; meta "songplay" {id, n, from, until, by, clear, put?, turn?, cut?, was?}, the last time one was played, or is being (clear: when what was sounding before it is over; put: `by` only asked to hear it, and it
//   may be another than the one that's hanging, which then hangs in the page for as long as it sounds: hear; turn: a long one that somebody has just gone on with, or that's played to a person as they come, only from where its first line last came back; cut: when what was put on gives way to it; was: what's sounding meanwhile, for one that waits). Silent otherwise.
// On the guest: songSeen {id, line, t}, the last line of the song they were told of, lately, so that what they send is taken for going on with that, and not with what somebody has made of it meanwhile.
import { place, timed, SONGS_OPEN } from "../shared/shore.js";
import { clock } from "../shared/clock.js";
import { read, write, INSTRUMENTS, SCALES, SEASONS } from "../shared/lines.js";
import { perform, ready } from "../shared/playing.js";
import { STANDS } from "../shared/songstage.js"; import { FIVE, MOST, openTo } from "../shared/longer.js";
import { phraseOf } from "../shared/tones.js";
import { ago, findPlace, said, yes } from "./small.js";
import * as tell from "./telling.js";

export const HERE = "songs", HALF = 48;
const HALVES = ["beginning", "ending"], RESTS = 4 * 60_000, ALONE = 10 * 60_000;                       // how long a whole song hangs before one that's waiting takes its place; and how long somebody waits to be gone on from before they may do it themselves
const S = L => L.store, get = (L, id) => S(L).thing(String(id ?? "").trim().toLowerCase(), "song"), keep = (L, x) => (S(L).put("song", x), L.songbook?.set(x.id, brief(x)), x), lose = (L, id) => { S(L).drop(id); L.songbook?.delete(id); }, there = x => x.lines.filter(l => !l.gone), last = x => x.lines.findLast(l => !l.gone);
/** How many guests are in it, which in a long one is fewer than its lines. */
const madeBy = x => { const n = new Set(there(x).map(l => l.by)).size; return `${tell.count(n)} guest${n === 1 ? "" : "s"}`; };
export const isSong = (L, id) => /^b[a-z0-9]{4}$/i.test(String(id ?? "").trim()) && !!get(L, id);
/** The id of a song that has been taken back since they were given it: from a page, or with a figure in it, since it may be a word. (listen= would take them off to the arbour to be told something.) */
export const lost = (L, g, id) => SONGS_OPEN && /^b[a-z0-9]{4}$/i.test(String(id ?? "").trim()) && (L.attached(g) || /\d/.test(id)) && !get(L, id);
/** Which half whoever comes next makes: 0 the beginning, 1 the ending. */
const due = n => (n % 2 ? 0 : 1);
const who = (L, g, l) => (l.by === g.id ? "you" : L.hides(g, l.by) ? "somebody" : `{${l.by}}`), near = (L, g, t) => [...L.here.values()].filter(o => o !== g && o.place === HERE && !o.leaving && !o.away && !L.faring(o, t)), unnamed = (text, g) => text.replaceAll(`{${g.id}}`, "somebody").replace(/(^|\. )somebody/g, "$1Somebody");
// What somebody's called now, and not when they played: a name may have been taken off them since. saw: what a guest has been told of, for whatever they send next.
const called = (L, l) => { const o = L.anyone(l.by); return o && !o.barred ? L.nameOf(l.by) : "Someone"; }, saw = (g, x, t) => { g.songSeen = x ? { id: x.id, line: x.lines.at(-1)?.id, t } : null; }, SEEN = 10 * 60_000;

// A song that was whole, and whose last line has been taken back, is opened as the lake wakes, so that somebody can go on with it. It's looked for each time, since an older version may have been put back meanwhile.
const reopened = L => { if (L.songsReady) return; L.songsReady = true; for (const r of S(L).rows(`SELECT doc FROM things WHERE kind = 'song' AND state = 'whole' AND doc LIKE '%{"gone":true}]%'`)) { const x = JSON.parse(r.doc); if (x.lines.at(-1)?.gone && there(x).length) keep(L, shortened(x)); } };
/** Without the places at the end that nobody has, and open if that's fewer than five. */
function shortened(x) { while (x.lines.at(-1)?.gone) x.lines.pop(); if (x.state === "whole" && x.lines.length < FIVE) { x.state = "open"; delete x.whole; } return x; }
/** The one that's hanging there now, or null; a whole one gives way after a while to one that's still waiting. */
export function hanging(L, t) {
  reopened(L);
  const h = S(L).meta("song"), x = h && get(L, h.id); if (x?.state === "open") return x;
  const p = S(L).meta("songplay"); if (!x || t > Math.max(h.since ?? 0, p?.id === x.id ? p.until : 0) + RESTS) { const w = S(L).things("song", "open", 1, false)[0]; if (w) { hang(L, w, t); return w; } }
  return x ?? null;
}
function hang(L, x, t) { S(L).setMeta("song", { id: x.id, since: t }); L.emit("song", { song: bare(L, x) }, t); }
const named = (L, names) => names.map(({ id, by, words }) => ({ id, by, words, name: called(L, { by }) }));
const bare = (L, { id, state, scale, lines, t, names }) => ({ id, state, scale, t, ...(names?.length && { names: named(L, standing(L, { names, lines })) }), lines: lines.map(l => (l.gone ? { gone: true } : { id: l.id, by: l.by, name: called(L, l), wearing: l.wearing, inst: l.inst, notes: l.notes, t: l.t })) });
export const playing = (L, t) => { const p = S(L).meta("songplay"); return p && p.until > t ? p : null; };
/** The one that's hanging, if it isn't finished: how many more it takes, whose the newest four beats are and since when, and who's in it. */
export function waiting(L, t) { const x = hanging(L, t), l = x?.state === "open" && last(x); return l ? { id: x.id, n: FIVE - x.lines.length, by: l.by, t: l.t, in: there(x).map(l => l.by) } : null; }
/** For the pages. */
export function scenery(L, now) { if (!SONGS_OPEN) return {}; const x = hanging(L, now), p = playing(L, now), y = p && p.id !== x?.id && get(L, p.id); return { song: x && bare(L, x), songplay: p, ...(y && { songheard: bare(L, y) }) }; }

// ---- what somebody sends ----

// Dealt out afresh for everybody, since an example composes: shown one, guests write another like it.
const dealt = (seed, l) => { let x = [...String(seed)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261); return l.map(v => { x = Math.imul(x ^ x >>> 13, 1274126177) >>> 0; return [x, v]; }).sort((a, b) => a[0] - b[0]).map(v => v[1]); };
const ways = seed => { const [a, b, c, d, e, f] = dealt(seed, [1, 2, 3, 4, 5, 6, 7, 8, 9]); return `A beat is a second, with a space after it. In it goes 1 (low) to 9 (high) for a note, - to hold the one before, or . for silence; two, three or four together share it (${a}${b}, or ${c}${d}${e}${f}). ~ after a note bends it, ! plays it strongly. Any of the nine goes with any other.`; };
const free = (x, seed) => dealt(seed, openTo(x?.lines ?? [], Object.keys(INSTRUMENTS)));
const offered = (x, seed) => tell.list(free(x, seed).map(k => `${k} (${INSTRUMENTS[k].is})`));
const beats = (notes, half) => write(notes).split(" / ")[half];

// Whether the newest four beats are this guest's, in a song others are in, and nobody has had long enough to go on from them.
const rests = (g, y, t) => { const l = last(y); return l?.by === g.id && there(y).some(l => l.by !== g.id) && l.t > t - ALONE; };
// The song somebody's going on with, as far as they know it, or that there's none and they begin one: {x, n} | {x: null}, or {no}. eight: they've sent a whole line, so where the song's whole they mean to begin another.
function base(L, g, s, t, eight = false) {
  if (/^new/i.test(s.of ?? "") && String(s.after) === "0") return { x: null, n: 0 };          // from the page, which had no song to show when they began: it's theirs, whatever's been begun meanwhile
  const now = hanging(L, t), named = s.of && !yes(s.of) && !/^new/i.test(s.of) ? get(L, s.of) : null, seen = g.songSeen?.t > t - SEEN ? g.songSeen : null, x = named ?? (/^new/i.test(s.of ?? "") ? null : seen && get(L, seen.id) || now);
  if (s.of && !named && !/^new/i.test(s.of)) return { no: "There's no song by that name here. look at=songs has what there is." };
  // after: the line they were shown, by its id; or the last they were told of. It may have been taken back since, and then what they've made was made for something that isn't there.
  const after = !x ? null : s.after || (seen?.id === x.id ? seen.line : null), i = after ? x.lines.findIndex(l => l.id === after) : -1; if (after && i < 0 && x.lines.length) { saw(g, now, t); return { no: `The four beats you'd go on from have been taken back since you saw them. ${L.attached(g) ? "" : now ? now.state === "open" ? how(L, g, now, t) : "" : how(L, g, null, t)}`.trim() }; }
  let n = !x ? 0 : after ? i + 1 : x.lines.length;
  const mine = y => rests(g, y, t), full = n >= MOST || n >= FIVE && !named && !s.after && (eight || now?.state === "open" && now.id !== x.id && !mine(now)) /* one that's waiting comes before one that's whole */;
  if (x && !s.after && n < x.lines.length && mine({ lines: x.lines.slice(0, n) })) n = x.lines.length;          // somebody has gone on from theirs since they were told of it
  if (!x || full || !there({ lines: x.lines.slice(0, n) }).length) { if (now?.state === "open" && now !== x && now.id !== x?.id && !mine(now) && /^new/i.test(s.of ?? "")) return { no: `There's one waiting to be gone on with, so that comes first: ${short(L, g, now)} (look at=songs)` }; return now?.state === "open" && x && full && now.id !== x.id && !mine(now) ? { x: now, n: now.lines.length, on: last(now).id } /* without it they'd be told that what they'd go on from had been taken back */ : { x: null, n: 0 }; }
  const y = { ...x, lines: x.lines.slice(0, n) }; if (mine(y)) return { no: "The newest four beats in it are yours, and a song with somebody else in it waits for another guest now. You'll hear of it when one has gone on from you; and if nobody has in ten years, you may go on from it yourself. (play= eight beats with of=new begins another.)", mine: true };
  const on = last(y); if (n < x.lines.length && holding(L, g.id).some(z => z.lines.some((l, k) => l.by === g.id && k && z.lines[k - 1].id === on.id))) return { no: "You've gone on from those four beats already. They're for whoever comes next, now. (look at=songs)", mine: true };
  return { x, n, on: on.id };
}
/** What's wrong with it before they set out, or null; and s.tune is what they'll play: {x: the song's id or null, n, inst, notes, said}. */
export function before(L, g, s, t = Date.now()) {
  const b = base(L, g, s, t, read(String(s.arg).replace(/[a-z:]+/gi, " ")).short < 4); if (b.no) return b.no; const x = b.x && { ...b.x, lines: b.x.lines.slice(0, b.n) }, half = x ? due(b.n) : null, seed = g.id + b.n;
  if (s.arg === true || yes(s.arg)) return how(L, g, x, t);
  // "xiao: 3 4 6 -", or on=xiao
  let wrote = String(s.arg), wants = String(s.on ?? "").toLowerCase().trim(); wrote = wrote.replace(/\b(qin|zheng|guzheng|guqin|pipa|xiao|dizi|erhu|sheng)\b\s*:?/gi, w => { wants ||= w.toLowerCase().replace(/\s*:$/, ""); return " "; }).replace(/\bon\b|^\s*:/gi, " "); wants = wants.replace(/^gu/, "");
  if (wants && !INSTRUMENTS[wants]) return `There's no ${wants.replace(/[^\w -]/g, "").slice(0, 20)} here. There's ${tell.list(Object.keys(INSTRUMENTS))}.`;
  const r = read(wrote); if (!r.ok) return `${r.why} ${x ? `(Four beats are wanted, the new ${HALVES[half]}: play="…" with four beats in it.)` : "(A first line has eight beats: play=\"four beats / four beats\".)"}`;
  const n = 8 - r.short, said = [], inst = free(x, seed).includes(wants) ? wants : free(x, seed)[0]; if (wants && inst !== wants) said.push(b.n < FIVE ? `The ${wants} is in the song already, and each guest has another, so you've the ${inst}.` : `The ${wants} is being played near yours in it already, so you've the ${inst}.`);
  let notes = r.notes; const part = (from, to = 0) => r.notes.filter(m => m[0] >= from && m[0] < from + HALF).map(([a, d, ...m]) => [a - from + to, Math.min(d, from + HALF - a), ...m]);
  if (!x) { if (n < 5) return `That's ${tell.count(n)} beat${n === 1 ? "" : "s"}. There's no song to go on with just now, so yours is a first line, and that has eight, in two halves, so that whoever's next has one half to keep and one to make. (play="four beats / four beats")`; if (![0, 1].every(h => part(h * HALF).length)) return `The ${part(0).length ? "second" : "first"} half has nothing in it, and it'll be one of the two that somebody goes on from. Put one note there, at least.`; }
  else {
    if (n > 4 && n < 8) return `That's ${tell.count(n)} beats, and it's four that are wanted: a new ${HALVES[half]}, in place of ${beats(last(x).notes, half)}.`;
    const theirs = last(x).notes.filter(m => (half ? m[0] < HALF : m[0] >= HALF)).map(([a, d, ...m]) => [a, half ? Math.min(d, HALF - a) : d, ...m]), four = part(n > 4 ? half * HALF : 0, half * HALF);
    if (!four.length) return n > 4 ? `The ${HALVES[half]} is the half to make new, and yours has nothing in it. Four beats are enough: play="…".` : "It's silent all through: put one note in it, at least.";
    if (n > 4) said.push(`The ${HALVES[1 - half]} stays as it was left, so of your eight beats it's the ${half ? "last" : "first"} four that are played.`); else if (n < 4) said.push(`That was ${tell.count(n)} beat${n === 1 ? "" : "s"}, so the rest of the four is silence.`);
    notes = [...four, ...theirs].sort((p, q) => p[0] - q[0]);
  }
  if (L.attached(g)) s.seen = true; s.tune = { x: x ? b.x.id : null, on: b.on, inst, notes, said, scale: Object.values(SEASONS).find(k => k === /^new (\w+)$/.exec(s.of ?? "")?.[1]) /* the page's, where they heard it: it may be two seasons on by the time they're there */ }; return null;
}

// play="...", once they're there.
export function play(L, g, s, t) {
  const p = s.tune; if (!p) return { ok: false, text: "The lake has lost your place in the song. Would you send it again?" }; let x = p.x && get(L, p.x), apart = "", passed = null; const n = x ? x.lines.findIndex(l => l.id === p.on) + 1 : 0;
  // Taken back or put away while they were on their way: what they made is still theirs, on what they made it for, as far as that's there.
  if (p.x && !n) return { ok: false, text: "What you were going on from was taken back while you were on the way, so your four beats have nothing to go with, and weren't played. (look at=songs)" };
  const scale = x?.scale ?? p.scale ?? SEASONS[clock(t).season], line = { id: S(L).newId("e"), by: g.id, ip: L.ipOf(g.id)?.slice(0, 12), name: L.nameOf(g.id), wearing: g.wearing, inst: p.inst, notes: p.notes, t }, from = x && x.lines.slice(0, n).findLast(l => !l.gone);
  if (x && x.lines.length > n) { const o = x.lines.slice(n).find(l => !l.gone); if (o) apart = L.attached(g) ? ` ${tell.cap(who(L, g, o))} went on from the same four beats meanwhile. You haven't replaced theirs: both are kept, as two songs.` : ` ${tell.cap(who(L, g, o))} went on from the same four beats while you were making yours. You haven't replaced theirs: there are two songs now with the same beginning, and this one's yours; the other keeps, and its turn comes.`; passed = o && { ...o, song: x.id, open: x.state === "open" }; x = { id: S(L).newId("b"), state: n < FIVE ? "open" : "whole", ...(n >= FIVE && { whole: t }), t, scale, lines: x.lines.slice(0, n), from: { id: x.id, n } }; }
  else if (!x) x = { id: S(L).newId("b"), state: "open", t, scale, lines: [] };
  if (!free(x, g.id).includes(line.inst)) line.inst = free(x, g.id)[0];
  x.lines.push(line); if (x.lines.length >= FIVE) { x.state = "whole"; x.whole ??= t; } keep(L, x); mark(L, x, t); S(L).setMeta("song", { id: x.id, since: t }); saw(g, x, t);
  // over to it, and it's played from the first line to theirs
  const i = place(HERE).spots.length - STANDS.length + STANDS.findIndex(q => q.inst === line.inst), spot = place(HERE).spots[i], at = L.at(g, t), path = timed([[at.x, at.z], spot.slice(0, 2)], t), sounds = begin(L, x, Math.max(t, path.at(-1)[2]) + 700, g.id);
  g.spot = `${HERE}:${i}`; L.change(g, { path, place: HERE, facing: spot[2], act: { name: "play", inst: line.inst, with: [], since: path.at(-1)[2], until: sounds.until, parts: sounds.parts.map(q => q.map(s => Math.round((s + (sounds.from - path.at(-1)[2]) / 1000) * 10) / 10)) } }, t); L.emit("song", { song: bare(L, x), playing: sounds }, t);
  const beside = near(L, g, t), about = beside.filter(o => !L.hides(o, g.id)), whole = x.lines.length === FIVE, longer = x.lines.length > FIVE, full = x.lines.length >= MOST, half = n ? due(n) : null, mine = n ? `${beats(line.notes, half)}` : write(line.notes), secs = tell.lasting(sounds.until - sounds.from);
  for (const o of beside) { const knows = about.includes(o); if (knows) L.doings.meet(g, o); if (o.id !== from?.by && !L.attached(o)) L.news(o, (x => (knows ? x : unnamed(x, g)))(n ? `{${g.id}} goes on with the song, on the ${line.inst}: a new ${HALVES[half]}, ${mine}.${whole ? " That's the fifth, and the song's whole." : longer ? ` The song was whole, and has ${tell.count(x.lines.length)} lines now.` : ""} It's being played${longer ? "" : " from the first line"}.` : `{${g.id}} begins a song, on the ${line.inst}: ${mine}`), { t, ...(knows && { by: g.id }), wake: true }); /* they've seen it when they next look (line), and not before: what they're making meanwhile is for the line they were told of */ }
  // Whoever it was gone on from hears of it now, or first thing when they're back; and when it's whole, so do all of them.
  const told = new Set([g.id]), hears = (l, text, plain) => { const o = L.anyone(l.by); if (o?.way === "page") text = plain; if (!o || o.barred || told.has(l.by)) return; told.add(l.by); /* whoever has turned from them hears of the song and not of them */ const apart_ = L.hides(o, g.id); if (!apart_) L.doings.meet(g, o); saw(o, x, t); const over = !apart_ && L.doings.about(o, g); L.news(o, apart_ ? unnamed(text, g) : text + (over ? ` (They're ashore: say="…" to=${g.id} reaches them, and go=${g.id} goes over.)` : ""), { t, ...(!apart_ && { by: g.id }), over, wake: true, became: !L.here.has(o.id) }); };
  // Whoever had gone on from those four beats first, and sees another song hang where theirs did
  if (passed && passed.by !== g.id && t - passed.t < 15 * 60_000) { const o = L.here.get(passed.by), apart_ = o && L.hides(o, g.id), by = apart_ ? "Somebody" : `{${g.id}}`; if (o && !o.barred) L.news(o, `${by} went on from the same four beats as you. Yours is kept.${passed.open ? " It plays after this one." : ""} (look at=${passed.song})`, { t, ...(!apart_ && { by: g.id }), wake: true }); }
  const page = whole ? ` It has a page of its own now, with everybody's names: your-lake.example/song/${x.id}` : "";
  if (from) hears(from, `You were gone on with. In the song stage {${g.id}} has kept the ${HALVES[1 - half]} you played on the ${from.inst}, ${beats(from.notes, 1 - half)}, and made a new ${HALVES[half]} for it on the ${line.inst}: ${mine}.${whole ? ` That's the fifth, and the song's whole.${page}` : longer ? ` The song has ${tell.count(x.lines.length)} lines now${full ? ", and that's as long as one gets" : ""}.` : " Now somebody else keeps theirs, and changes the rest."} (look at=${x.id})`,
    `{${g.id}} went on with your tune in the song stage. They kept the four beats you made last, and made four new ones to go with them.${whole ? " That was the fifth, so the song's whole." : ""} (look at=${x.id})`);
  if (whole) for (const l of there(x)) hears(l, `A song you played in is whole: {${g.id}} was the fifth, on the ${line.inst}, and it goes round from the last of you to the first.${page}`, `A song you played in is whole: five have played, and it goes round from the last of you to the first. (look at=${x.id})`);
  L.saw(g, n ? `You went on with a song in the song stage, on the ${line.inst}, from ${who(L, g, from) === "you" ? "your own line" : who(L, g, from)}: ${mine}` : `You began a song in the song stage, on the ${line.inst}: ${mine}`, t);
  const seen = beside.filter(o => !L.hides(g, o.id)), heard = seen.length ? ` ${tell.cap(tell.some(seen.map(o => `{${o.id}}`)))} ${seen.length === 1 ? "is" : "are"} there to hear it.` : "";
  // Whoever they went on from, if they're ashore and not here to be seen.
  const before = from && from.by !== g.id && L.here.get(from.by), over = before && !(apart && L.attached(g)) && !beside.includes(before) && L.doings.about(g, before) ? L.doings.wayOver(g, before) : "";
  if (L.attached(g)) return { ok: true, text: [`${p.said.join(" ")}${apart}`.trim(), sounds.from - path.at(-1)[2] > 8000 && "Another comes first, and then yours.", over].filter(Boolean).join(" "), song: x.id, ...(over && { over: from.by }) };
  return { ok: true, text: `${p.said.length ? p.said.join(" ") + " " : ""}You go over to the ${line.inst} and play. ${n ? `Your new ${HALVES[half]}, ${mine}, over the one ${who(L, g, from)} had there, ${beats(from.notes, half)}; and the ${HALVES[1 - half]}, ${beats(line.notes, 1 - half)}, ${from.by === g.id ? "both of them yours, together" : "the two of you together"}.` : `Yours is the first line: ${mine}.`} ${n ? `A length of silk comes down in your five colours, with your notes woven in, ${longer ? "in place of the oldest but the first guest's" : `beside ${from.by === g.id ? "the others" : "theirs"}`}.` : "Two lengths of silk come down in your five colours, one for each half, with your notes woven in, and the rest of the dome is open to the sky."}${apart} ${whole ? `That's five, and the roof is closed: the song's whole, and it's played round, from the first line to yours and into the first again, ${secs} in all.${page}` : longer ? `The song's ${tell.count(x.lines.length)} lines long now${full ? ", and that's as long as one gets" : ""}. ${sounds.from - t > 12_000 ? `It'll be played in ${tell.lasting(sounds.from - t)}, after what's sounding now` : "It's being played"}: its first line, what has come since that was last heard, and at the end the first again, ${secs} in all. (listen=${x.id} plays the whole of it.)` : sounds.from - t > 12_000 ? `It'll be played in ${tell.lasting(sounds.from - t)}, after what's sounding now${n ? `, from the first line to yours, ${secs} in all` : ` (${secs})`}.` : `It's being played ${n ? `from the first line to yours, ${secs} in all` : `now, ${secs}`}.`}${heard}${full ? "" : whole ? " And it can still be gone on with, by whoever comes next." : ` Whoever comes next keeps your ${n ? HALVES[half] : "ending"} and changes the rest, and you'll hear of it, here or when you're next back.`}${over && ` ${over}`} (takeback=${x.id} takes out what you played, and your name.)${tell.anew(g, t, ' (And songname="…" is for what you\'d call it, if you\'d like it to have a name.)')}` };
}
// Sets it sounding, after whatever's sounding now. {id, n, from, until, by}
// parts: the seconds of it in which the last line's heard, for whoever's seen to play it.
function begin(L, x, t, by) { const turn = x.lines.length > FIVE, r = ready({ ...x, whole: x.state === "whole" }, { turn }), P = perform(r), now = playing(L, t), waits = now?.from > t && now, room = !waits || !waits.put /* whoever's only asked to hear one waits for somebody's own */ && waits.id !== x.id && waits.until < t + 90_000, gave = room ? null : waits, put = waits ? waits.was : now, cut = put?.put && put.until > t && (now === put || !room) ? partEnds(L, put, t) : 0, clear = !now ? 0 : cut || (room ? now.until : waits.clear ?? 0) /* What waits to be played gives way to more of the same song, which has it in it; another song's is heard first, unless that would be a long time: five in a row would go on for five minutes, to nobody. */, from = Math.round(Math.max(t, clear + 600)), p = { id: x.id, n: x.lines.length, from, until: Math.round(from + (P.ends + 2.2) * 1000), by, clear, ...(cut && { cut }), ...(turn && { turn }), ...(x.state === "whole" && { whole: true }) }; S(L).setMeta("songplay", p); const parts = who => r.rounds.flatMap((q, k) => (q.includes(who) ? [[P.when(k * 8), P.when(k * 8 + 8)].map(s => Math.round(s * 10) / 10)] : [])); outdone(L, x, gave, p, r, parts, t); return { ...p, parts: parts(r.of.length - 1) }; }
// Where the part of it that's sounding at t ends, for one that was only put on: what somebody has just made is worth more than what somebody asked to hear, so theirs comes in there
function partEnds(L, p, t) { const x = get(L, p.id); if (!x) return p.until; const r = ready({ ...x, lines: x.lines.slice(0, p.n), whole: !!p.whole }, { turn: p.turn }), P = perform(r); for (let k = 1; k <= r.rounds.length; k++) { const e = Math.round(p.from + P.when(k * 8) * 1000); if (e > t) return Math.min(e, p.until); } return p.until; }
// Whoever was about to be heard, and has given way: seen to play when their line comes, or told that it wasn't played.
function outdone(L, x, gave, p, r, parts, t) {
  const o = gave && !gave.put && gave.by !== p.by && L.here.get(gave.by); if (o?.act?.name !== "play") return; const k = r.of.findLastIndex(i => x.lines[i].by === o.id), late = (p.from - o.act.since) / 1000;
  if (gave.id === x.id && k >= 0) return L.change(o, { act: { ...o.act, until: p.until, parts: parts(k).map(q => q.map(s => Math.round((s + late) * 10) / 10)) } }, t);
  L.change(o, { act: null }, t); if (x.from?.id === gave.id && x.lines.length === x.from.n + 1 && get(L, gave.id)?.lines.slice(x.from.n).find(l => !l.gone)?.by === o.id) return; /* it's just been gone on from beside theirs, and they're told so in other words (play) */ L.news(o, `Yours wasn't played just now: others have gone on with another song, and that's what's hanging.${gave.whole ? "" : " Yours keeps, and its turn comes."} (look at=${gave.id})`, { t, wake: true });
}

// ---- hearing it ----

/** listen=songs, or the page's Hear it: what's hanging there; or any song that was ever made here (of=ID, or "next" for the one made before the last they heard). It's played once through, for whoever's there, and one at a time: what somebody has just
    made goes before what's only asked for. A song that isn't the one hanging hangs in its place, in the page, for as long as it sounds. */
export function hear(L, g, ref, t) {
  const attached = L.attached(g), on = /^(?:the )?(next|another|more)\b/i.test(String(ref ?? "")), x = on ? after(L, g, t) : isSong(L, ref) ? get(L, ref) : hanging(L, t);
  if (!x) return { ok: true, text: attached ? "" : on && shelf(L).length ? 'That was the oldest of them. (look at="songs all" has them all, and listen= with an id plays any.)' : `There's no song here yet, and it's quiet. ${how(L, g, null, t)}` };
  const p = putOn(L, x, g, t, attached && !on && !isSong(L, ref) /* a page asks for “songs” as somebody comes, and by its id for the whole of one */); if (hanging(L, t)?.id === x.id || x.state === "open") saw(g, x, t); g.songHeard = x.id; L.touch(g); if (attached) return { ok: true, text: "", heard: x.id, ...(p ? { from: p.from } : { waits: true }) };
  const ends = on || x.state === "whole" && hanging(L, t)?.id !== x.id ? `\n(listen=next goes on to the one made before it, and look at="songs all" has them all.)` : x.state === "open" && hanging(L, t)?.id !== x.id ? `\n(It isn't finished: play="four beats" of=${x.id} goes on with it, and look at=${x.id} says how.)` : "", secs = p && tell.lasting(p.until - Math.max(t, p.from)), soon = p && p.from > t + 6000 ? `It'll be played in ${tell.lasting(p.from - t)}, after what's sounding now, ${secs} in all,` : `It's played through, ${secs},`;
  return { ok: true, text: `${p ? `${soon} by nobody you can see: strings that move, and pipes that sound.` : "Others are hearing something else here just now, so it isn't played. This is how it goes."}${calls(L, g, x, " ")}\n\n${told(L, g, x)}${ends}` };
}
// Sets it sounding for whoever's there, or gives what's sounding if that's it; null if somebody else's is waiting to be heard already. Whoever has put one on may put on another in its place, by a press, and nobody else may.
const SILK = 2600;                                                                // what a song's cloths take to begin to come down, before it sounds
function putOn(L, x, g, t, comes = false) {
  const now = playing(L, t), waits = now?.from > t, theirs = now?.put && now.by === g.id; const part = now?.id === x.id && now.turn && !comes; /* only its last stretch is sounding, for somebody who came, and they've asked for all of it: that's after it, or in its place if it hasn't begun */
  if (now?.id === x.id && !(theirs && !waits && L.attached(g) /* pressed again: from the beginning */) && (!part || waits && !now.put)) return now; if (waits && !theirs && !part) return null;
  const h = hanging(L, t)?.id, cuts = theirs && !waits && (L.attached(g) || !near(L, g, t).some(o => L.attached(o))) /* an agent asks for the next before a person has heard the last */, clear = !now || cuts ? 0 : waits ? now.clear : now.until;
  const turn = comes && x.lines.length > FIVE, P = perform(ready({ ...x, whole: x.state === "whole" }, { turn })), from = Math.round(Math.max(t, clear) + (x.id === h && !now?.put ? 600 : SILK)), p = { id: x.id, n: x.lines.length, from, until: Math.round(from + (P.ends + 2.2) * 1000), by: g.id, clear, put: true, ...(turn && { turn }), ...(clear && { was: waits ? now.was : { id: now.id, n: now.n, from: now.from, until: now.until, put: now.put, turn: now.turn, whole: now.whole } }), ...(x.state === "whole" && { whole: true }) };
  S(L).setMeta("songplay", p); sounding(L, p, t); return p;
}
function sounding(L, p, t) { const h = hanging(L, t), x = p.id !== h?.id && get(L, p.id); L.emit("song", { song: h && bare(L, h), playing: p, ...(x && { heard: bare(L, x) }) }, t); }

// ---- all that have been made here ----

// Kept in memory, lightly, once somebody has asked for them: {id, whole, t: when it was last played in, by: whose lines are in it, names}. In the order they were made, the newest first, and in no other: nothing here says which is the best, or how often one's heard.
const brief = x => ({ id: x.id, whole: x.state === "whole", t: last(x)?.t ?? x.t, by: [...new Set(there(x).map(l => l.by))], names: x.names ?? [] }), book = L => (L.songbook ??= new Map(S(L).rows("SELECT doc FROM things WHERE kind = 'song'").map(r => JSON.parse(r.doc)).map(x => [x.id, brief(x)])));
const shelf = (L, whole = true) => (reopened(L), [...book(L).values()].filter(x => whole === null || x.whole === whole).sort((a, b) => b.t - a.t || (a.id < b.id ? 1 : -1)));
/** Those that go by what's asked, by its words in any order: what a song's called, or who's in it. Not by anybody whom away(id) says; and for whoever's quiet, by nothing. */
function sought(L, g, all, asked, away = by => L.hides(g, by)) {
  const ws = flat(asked).split(" ").filter(Boolean); if (!ws.length) return all; if (g.quiet) return [];
  // What everybody in them is called is kept for a minute, or each letter typed would read some hundreds of guests; whether they may be shown it is asked only of those that are found.
  const had = L.songNames?.till > Date.now() ? L.songNames : (L.songNames = { till: Date.now() + 60_000, of: new Map() }), of = by => { if (!had.of.has(by)) had.of.set(by, flat(called(L, { by }))); return had.of.get(by); };
  const has = (by, names) => { const all = ` ${[...by.map(of), ...names.map(n => flat(n.words))].join(" ")}`; return ws.every(w => all.includes(/\p{Script=Han}/u.test(w) ? w : ` ${w}`)); }, sees = by => !away(by); return all.filter(x => has(x.by, x.names) && has(x.by.filter(sees), stands(L, x).filter(n => sees(n.by))));
}
// The one after the last they heard, on the shelf; the newest, if they've heard none, and it isn't what hangs there.
function after(L, g, t) { const all = shelf(L), i = all.findIndex(x => x.id === g.songHeard), h = hanging(L, t)?.id, next = i < 0 ? all.find(x => x.id !== h) ?? all[0] : all[i + 1]; return next && get(L, next.id); }
/** For the page: twenty of them, from after one on (any: finished or not, for Find); or one, with its lines, by its id. {list: [{id, t, whole, by: [{id, name}], names}], more}. Whoever they've turned from has no name in it, and isn't found. */
export function forShelf(L, g, { q = "", after = "", open = false, any = false, id = "" } = {}) {
  if (!SONGS_OPEN) return { list: [], more: false }; if (id) { const x = isSong(L, id) && get(L, id); return { list: [], more: false, song: x ? bare(L, x) : null }; } const away = by => g.shut.includes(by), all = sought(L, g, shelf(L, any ? null : !open), q, away), i = after ? all.findIndex(x => x.id === after) + 1 : 0, some = after && !i ? [] : all.slice(i, i + 20);
  return { list: some.map(x => ({ id: x.id, t: x.t, whole: x.whole, by: x.by.map(id => ({ id, name: away(id) ? null : called(L, { by: id }) })), names: named(L, stands(L, x).filter(n => !away(n.by))) })), more: all.length > i + 20 };
}
/** look at="songs all", "songs 2" (the next twenty), "songs waiting", or "songs NAME" (and "songs NAME page 2"): what's asked, or null if it isn't that. */
export const askedFor = what => { const q = /^(?:the |all (?:the )?)?songs(?: +(?:by|with|of|from|called))?[ :]+(.+)$/.exec(what)?.[1] ?? (/^(?:all (?:the )?songs|every song)$/.test(what) ? "all" : null); return !q || /^stage$/.test(q) ? null : q; };
export function lookAll(L, g, asked, t) {
  const on = /^(.+) page (\d{1,3})$/.exec(asked) ?? /^(waiting|open|unfinished) (\d{1,3})$/.exec(asked); if (on) asked = on[1]; const open = /^(?:waiting|open|unfinished)$/.test(asked), page = Math.max(1, +(on?.[2] ?? /^(?:page )?(\d{1,3})$/.exec(asked)?.[1] ?? 1)), all = /^all$|^(?:page )?\d{1,3}$/.test(asked) || open, xs = sought(L, g, shelf(L, all ? !open : null), all ? "" : asked), some = xs.slice((page - 1) * 20, page * 20); if (!some.length) return all || page > 1 ? { title: "Songs", text: open && !xs.length ? "None is waiting to be gone on with just now." : "There are no more of them." } : null;
  const line = x => `- ${x.id}${stands(L, x).filter(n => !g.quiet && !L.hides(g, n.by)).map(n => ` ${said(n.by, n.words)}`).join(",")}: ${tell.list(x.by.map(by => (by === g.id ? "you" : L.hides(g, by) ? "somebody" : `{${by}}`)))}, ${ago(t - x.t)} ago${x.whole || open ? "" : ", not finished yet"}`;
  return { title: "Songs made in the song stage", text: L.render(`${open ? "Those that aren't finished, and wait for somebody to go on with them" : all ? "All that have been finished, the newest first" : "Those that go by that, or have somebody in them who does, the newest first"}:\n${some.map(line).join("\n")}\n\n(${open ? 'look at= with an id shows how one goes, and play="four beats" of=ID goes on with it.' : `listen= with an id goes to the song stage and has it played there, and look at= shows how it goes. listen=next, there, goes on from one to the one before it. look at="songs NAME" finds those by what they're called or by who's in them.`}${xs.length > page * 20 ? ` There are more: look at="songs ${all && !open ? "" : `${asked} page `}${page + 1}".` : ""})`, g) };
}

// ---- what's told of it ----

const names = (L, g, x) => there(x).map(l => `${who(L, g, l)} on the ${l.inst}`);
const short = (L, g, x) => { const n = there(x).length; return n === 1 ? `the first line of one, left by ${names(L, g, x)[0]}.` : `one with ${tell.count(n)} lines in it, by ${tell.list(names(L, g, x))}.`; };
/** The whole of a song in its lines, each under the last, with what each kept and made. */
function told(L, g, x) { return x.lines.map((l, i) => (l.gone ? "- (taken back)" : `- ${l.inst.padEnd(5)} ${write(l.notes)}   ${who(L, g, l)}${i ? `, new ${HALVES[due(i)]}` : ", who began it"}`)).join("\n"); }
/** How to go on with it, or to begin one. */
function how(L, g, x, t) {
  const seed = g.id + (x?.lines.length ?? 0), l = x && last(x), half = x && due(x.lines.length);
  if (!x) return `A song here is made by five guests, one after another. You'd begin one: a line of eight beats, on ${offered(null, seed)}.\n${ways(seed)}\nThen whoever comes next keeps your ending and makes it another beginning, and so on till five have played. (play="four beats / four beats" on=an instrument)`;
  if (x.lines.length >= MOST) return `That's as long as a song gets, so the next begins one. ${how(L, g, null, t)}`;
  return `${x.lines.length >= FIVE ? "It can be gone on with all the same, up to thirteen lines, and its first line comes back after every four. " : ""}To go on with it, keep the ${HALVES[1 - half]} ${who(L, g, l)} ${l.by === g.id ? "have" : "has"} there, ${beats(l.notes, 1 - half)}, and make a new ${HALVES[half]}, four beats, in place of ${beats(l.notes, half)}. The two lines sound at once: together in what you keep, and each with its own in the other half, so where one's busy the other can be plain. It's yours to play on ${offered(x, seed)}.\n${ways(seed)}\n(play="four beats" on=an instrument)${x.lines.length === FIVE - 1 ? " Yours is the fifth, and makes it whole." : x.lines.length >= FIVE ? ` (Or begin another: play="four beats / four beats".)` : ""}`;
}
// What there was in it when they were told: and it's something new that they may go on from their own.
const toldOf = (g, x, t) => `${x.id} ${x.lines.length} ${there(x).length}${rests(g, x, t) ? " rests" : ""}`;
/** What somebody who's there is told, whenever there's something new in it. */
export function line(L, g, t) {
  if (!SONGS_OPEN || g.place !== HERE || L.faring(g, t)) return ""; const on = heardHere(L, g, t), hangs = whatHangs(L, g, t); return on && hangs ? `${hangs}\n\n${on}` : hangs || on;
}
function whatHangs(L, g, t) {
  const x = hanging(L, t), key = x ? toldOf(g, x, t) : "none"; if (x && g.songToldOf === key) return "";
  g.songToldOf = key; saw(g, x, t); L.touch(g); if (L.attached(g)) return "";
  if (!x) return `No song's hanging in the dome: it's open to the sky all round. ${how(L, g, null, t)}`; const b = base(L, g, { of: x.id }, t);
  if (x.state === "whole") return `The song that's hanging there is whole, and closes the dome over like a tent: ${madeBy(x)} made it, ${tell.list(names(L, g, x))}.${calls(L, g, x, " ")}\n${told(L, g, x)}\n(listen=songs plays it.) ${b.mine ? b.no : how(L, g, x, t)}`;
  return `There's a song hanging in the dome, and it isn't finished: ${short(L, g, x)}${calls(L, g, x, " ")}\n${told(L, g, x)}\n(listen=songs plays it.) ${b.mine ? b.no : how(L, g, x, t)}`;
}
/** That somebody else there has put on a song from before, once for each: or an agent beside them would have no notion of what it is they're hearing together. */
function heardHere(L, g, t) {
  const p = playing(L, t), k = p && `${p.id} ${p.from}`; if (!p?.put || p.by === g.id || p.id === hanging(L, t)?.id || g.songOn === k || L.attached(g)) return ""; const x = get(L, p.id); if (!x) return ""; g.songOn = k; L.touch(g);
  return `${L.hides(g, p.by) ? "Somebody" : `{${p.by}}`} has put on a song that was made here before, to be heard, and it hangs in the dome while it sounds.${calls(L, g, x, " ")}\n${told(L, g, x)}`;
}
/** look at=songs, or at one by its id. */
export function look(L, g, ref, t) {
  const x = isSong(L, ref) ? get(L, ref) : hanging(L, t); if (x) { saw(g, x, t); if (hanging(L, t)?.id === x.id) g.songToldOf = toldOf(g, x, t); L.touch(g); } const all = S(L).countThings("song", "whole"), rest = S(L).countThings("song", "open") - (x?.state === "open" ? 1 : 0), b = x && base(L, g, { of: x.id }, t);
  return { title: "The song stage", text: L.render(`An open dome on the west shore with seven instruments in it, where guests make songs together, one after another, without a word. ${x ? `${x.state === "whole" ? `This one's whole (${x.id}): ${madeBy(x)} made it.` : `There's one that isn't finished (${x.id}): ${short(L, g, x)}`} It was begun in ${Object.keys(SEASONS).find(k => SEASONS[k] === x.scale)}, ${ago(t - x.t)} ago.${calls(L, g, x, " ")}${may(L, g, x)}\n\n${told(L, g, x)}${x.state === "whole" ? `\nIts page, to be heard and shown: your-lake.example/song/${x.id}` : ""}\n\n${b ? b.mine ? b.no : how(L, g, x, t) : how(L, g, null, t)}` : how(L, g, null, t)}${rest ? `\n\n${tell.cap(tell.count(rest))} more ${rest === 1 ? "is" : "are"} waiting to be gone on with, and will hang there after this one.` : ""}${all ? ` ${tell.cap(tell.count(all))} ${all === 1 ? "has" : "have"} been finished here${all > 1 ? ' (look at="songs all" has them, and listen=next plays them there one after another)' : ""}.` : ""}\n\ngo=songs goes there, play= plays, from wherever you are, and takeback= with a song's id takes out what you played, and your name. Whoever kept your half has it still.`, g) };
}
/** Five words are five notes (shared/tones.js): what somebody's wearing, as four beats, in three ways of playing it. For whoever can only open links they've been shown, and so can't write any. */
export function dressed(g) { const [a, b, c, d, e] = phraseOf(g.wearing).map(n => n.tone + 1 + ((n.midi < 62 || n.midi >= 74) && n.tone < 4 ? 5 : 0)); return e ? [`${a} ${b} ${c}${d} ${e}`, `${a} - ${b}${c} ${d}${e}`, `. ${a}${b} ${c}${d} ${e}`] : []; }
export function can(L, g, t) {
  if (!SONGS_OPEN || g.bound?.light) return []; const x = hanging(L, t), b = base(L, g, {}, t), out = [];
  if (g.place !== HERE) { if (!g.told.songs && x?.state === "open" && !b.no) out.push({ say: `Go to the song stage, on the west shore, where ${there(x).length === 1 ? `${name(L, g, last(x))} has left the first line of a song` : `a song by ${madeBy(x)} is waiting`} for somebody to go on with`, send: { go: HERE } }); return out; }
  if (b.no) return [{ say: "Hear the song through again", send: { listen: HERE } }]; const w = b.x && { ...b.x, lines: b.x.lines.slice(0, b.n) }, l = w && last(w);
  if (g.way === "links") dressed(g).forEach((four, i) => out.push({ say: `${w ? "Go on with the song" : "Begin a song"} in the notes your five colours make${[", as they come", ", with the first held", ", after a breath"][i]}`, send: { play: w ? four : `${four} / ${dressed(g)[(i + 1) % 3]}`, on: free(w, g.id)[i % 2] } }));
  else if (w?.state === "whole") out.push({ say: `Go on with the song: four beats of your own, a new ${HALVES[due(b.n)]} for what ${name(L, g, l)} left`, send: { play: "…" } }, { say: "Begin another: a line of eight beats", send: { play: "… / …" } });
  else out.push({ say: w ? `Go on with the song: four beats of your own, a new ${HALVES[due(b.n)]} for what ${name(L, g, l)} left` : "Begin a song: a line of eight beats, for whoever comes next", send: { play: "…" } });
  if (x) out.push({ say: "Hear the song through", send: { listen: HERE } }); return out;
}
const name = (L, g, l) => (l.by === g.id ? "you" : L.hides(g, l.by) ? "somebody" : L.nameFor(g, l.by));
/** For whoever comes back: that something of theirs is waiting there, and that they may go on from it themselves once nobody has for long enough. Once for each four beats of theirs, so that a song nobody goes on with isn't said every time (told, when it has been). The one that hangs
    first, and then any other. {text, line}, or null. */
export function still(L, g, t) {
  if (!SONGS_OPEN) return null; const h = hanging(L, t), theirs = x => x?.state === "open" && last(x).by === g.id && !g.songsTold?.includes(last(x).id), x = theirs(h) ? h : holding(L, g.id, 12).find(theirs); if (!x) return null;
  const long = t - last(x).t > ALONE, alone = !there(x).some(l => l.by !== g.id);
  return { line: last(x).id, text: `What you played in the song stage is ${x === h ? "hanging" : "kept"} there, waiting for somebody to go on from it. ${long || alone ? `Nobody has${long ? " in ten years and more" : " yet"}, and you may go on from it yourself, if you like. (play="four beats" of=${x.id})` : "You'll hear when they have; and if nobody has in ten years, you may go on from it yourself."}` };
}
export const toldStill = (g, line) => { g.songsTold = [...(g.songsTold ?? []), line].slice(-24); };

// ---- what it's called ----

// Whoever has played in one can say what they call it, and it can have as many names as players: nobody's is the right one, as with the names on the map in the tea house. A name goes with whoever gave it: if they
// take back all they played, it's gone too. (A guest's idea.)
const stands = (L, { names, by }) => (names ?? []).filter(n => { const o = by.includes(n.by) && L.anyone(n.by); return !!o && !o.barred; }), standing = (L, x) => stands(L, { names: x.names, by: there(x).map(l => l.by) });
/** “Rain” is what Moss calls it, for one reader; "" if it has none, or none they may read. */
const calls = (L, g, x, before = "") => { const all = standing(L, x).filter(n => !L.hides(g, n.by)).map(n => (n.by === g.id ? `you call it ${said(n.by, n.words)}` : `{${n.by}} calls it ${said(n.by, n.words)}`)); return all.length ? `${before}${tell.cap(tell.list(all))}.` : ""; };
const played = (x, g) => there(x).some(l => l.by === g.id), may = (L, g, x) => (!played(x, g) ? "" : ` (songname="…" of=${x.id} ${x.names?.some(n => n.by === g.id) ? "changes what you call it" : "says what you'd call it, since you've played in it"}.)`);
/** By a name's own id (y...., since r.... is a trail's): {id, by, t, words, song}, or null. */
export function naming(L, ref) { const id = String(ref ?? "").trim().toLowerCase(); if (!/^y[a-z0-9]{4}$/.test(id)) return null; for (const r of S(L).rows("SELECT doc FROM things WHERE kind = 'song' AND doc LIKE ?", `%"id":"${id}"%`)) { const x = JSON.parse(r.doc), n = x.names?.find(n => n.id === id); if (n) return { ...n, song: x.id }; } return null; }
const shown = (L, x, t) => { if (hanging(L, t)?.id === x.id) L.emit("song", { song: bare(L, x) }, t); };
/** Which one they mean: the one they name, by its id or what it's called; or the one that's hanging, if they've played in it; or the latest they played in. */
const meant = (L, g, of, t) => { if (of && !yes(of)) return isSong(L, of) ? get(L, of) : byName(L, of, g).map(x => get(L, x.id))[0] ?? null; const h = hanging(L, t); return h && played(h, g) ? h : holding(L, g.id, 1)[0] ?? null; };
export function beforeName(L, g, s) {
  const x = meant(L, g, s.of, Date.now()); if (!x) return s.of && !yes(s.of) ? "There's no song by that name here. look at=songs has what there is." : "A song's named by those who've played in it, and you haven't in any that's here. (look at=songs shows how that goes.)";
  if (!played(x, g)) return "A song's named by those who've played in it. Yours isn't among the lines of that one."; if (s.arg === true || yes(s.arg)) return `What do you call it? songname="…" of=${x.id}`; s.of = x.id; return null;
}
export function entitle(L, g, s, t) {
  const x = get(L, s.of); if (!x || !played(x, g)) return { ok: false, text: "What you'd played in it has been taken back, so it wasn't named." };
  const had = x.names?.some(n => n.by === g.id), n = { id: S(L).newId("y"), by: g.id, t, words: s.arg }; x.names = [...(x.names ?? []).filter(n => n.by !== g.id), n]; keep(L, x); shown(L, x, t);
  if (!had) for (const id of new Set(there(x).map(l => l.by))) { const o = id !== g.id && L.anyone(id); if (o && !o.barred) L.news(o, `{${g.id}} has given a song you both played in a name: ${said(g.id, n.words)}. (look at=${x.id})`, { t, by: g.id, became: !L.here.has(id) }); }
  L.saw(g, `You gave a song you'd played in a name: ${said(g.id, n.words)}`, t);
  return { ok: true, named: n.id, text: `You call it ${said(g.id, n.words)} now, and whoever meets the song reads that.${standing(L, x).length > 1 ? " What others call it stands beside that." : ""} (takeback=${n.id} takes the name off again.)` };
}
/** Their own, or the keeper's Remove. */
export function unname(L, id, t) { const n = naming(L, id), x = n && get(L, n.song); if (!x) return; x.names = x.names.filter(y => y.id !== n.id); keep(L, x); shown(L, x, t); }
// Songs by what they're called, or by any words of it: the page's Find, look at= and listen=. Whole names first. sees: whose turning away counts.
/** What listen= means of itself, whatever a song's called: the stage's own words and the arbour's, or the id of a song or a telling. */
export const ownWord = (L, x) => { const w = String(x ?? "").trim().toLowerCase().replace(/^(?:the|an?) /, ""); return !SONGS_OPEN || yes(x) || /^(?:songs?(?: stage)?|tunes?|another(?: one)?|again|more|next|yes|story|stories|tellings?|vines?)$/.test(w) || ["songs", "arbour"].includes(findPlace(w)?.id) || isSong(L, w) || !!S(L).thing(w, "telling"); };
const flat = s => String(s ?? "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export function byName(L, asked, sees) {
  const q = flat(asked); if (!SONGS_OPEN || !q || q.length < 2 && !/\p{Script=Han}/u.test(q)) return [];
  return S(L).rows("SELECT doc FROM things WHERE kind = 'song' AND json_array_length(doc, '$.names') > 0 ORDER BY t DESC").map(r => JSON.parse(r.doc)).flatMap(x => { const all = standing(L, x).filter(n => !(sees && L.hides(sees, n.by))).map(n => flat(n.words)); return all.some(n => n.includes(q)) ? [{ whole: all.includes(q), x }] : []; }).sort((a, b) => b.whole - a.whole).slice(0, 8).map(({ whole, x }) => ({ id: x.id, whole, names: bare(L, x).names }));
}
/** look at= what one's called. */
export function lookNamed(L, g, asked, t) { if (g.quiet) return null; const all = byName(L, asked, g), whole = all.filter(x => x.whole), one = (whole.length ? whole : all).length === 1 && all[0]; return one ? look(L, g, one.id, t) : all.length ? { title: "Songs by that name", text: L.render(all.map(({ id }) => `- ${calls(L, g, get(L, id))} (look at=${id})`).join("\n"), g) } : null; }

// ---- taking back ----

// By small rows (kind "played", {state: whose, of: the song}), so that nobody's asking reads every song there is.
const holding = (L, id, most = 1e9) => S(L).rows("SELECT doc FROM things WHERE kind = 'played' AND state = ? ORDER BY t DESC LIMIT ?", id, most).map(r => get(L, JSON.parse(r.doc).of)).filter(x => x?.lines.some(l => l.by === id)), mark = (L, x, t) => { for (const by of new Set(there(x).map(l => l.by))) if (!S(L).thing(`i${x.id}${by}`)) S(L).put("played", { id: `i${x.id}${by}`, state: by, t, of: x.id }); };
// Theirs goes, line and name; whatever somebody else has kept of it is theirs, since their own line has it.
function without(L, x, gone, t) {
  for (const l of x.lines) if (gone(l)) S(L).drop(`i${x.id}${l.by}`);
  x.lines = x.lines.map(l => (gone(l) ? { gone: true } : l)); shortened(x);
  if (x.names) x.names = x.names.filter(n => there(x).some(l => l.by === n.by));
  if (there(x).length) { keep(L, x); mark(L, x, t); } else lose(L, x.id); const h = S(L).meta("song"), p = playing(L, t); if (p?.id === x.id) S(L).setMeta("songplay", p.from > t && p.clear > t ? { id: "", n: 0, from: t, until: p.clear, by: null, clear: 0 } /* it hadn't begun, and something else is still sounding */ : { ...p, until: t }); if (h?.id !== x.id && p?.id !== x.id && !(p?.from > t) /* it may be sounding still, with that one waiting */) return;
  if (h?.id === x.id && !there(x).length) S(L).setMeta("song", null); const y = hanging(L, t); L.emit("song", { song: y && bare(L, y), hush: x.id }, t);
}
export function takeBack(L, id, g, t) {
  const n = naming(L, id); if (n) { if (n.by !== g.id) return null; unname(L, n.id, t); return "That name's off the song. Whatever anybody else calls it stays."; }
  const x = isSong(L, id) && get(L, id); if (!x) return null; const mine = new Set(x.lines.filter(l => l.by === g.id).map(l => l.id)); if (!mine.size) return null;
  const free = !x.lines.slice(x.lines.findLastIndex(l => mine.has(l.id)) + 1).some(l => !l.gone), others = there(x).some(l => l.by !== g.id);
  for (const y of holding(L, g.id)) if (y.lines.some(l => mine.has(l.id))) without(L, y, l => mine.has(l.id), t); return `What you played is out of the song, and your name with it. ${free && others ? "Your place in it is free again, for whoever comes next." : "Whoever had gone on from you still has the half of it they kept: that's theirs now."}`;
}
export function dropAll(L, id, t) { for (const x of holding(L, id)) without(L, x, l => l.by === id, t); }
/** The keeper's Remove: the whole of it. */
export function remove(L, id, t) { const x = get(L, id); if (x) without(L, x, () => true, t); if (get(L, id)) lose(L, id); }
/** For somebody's page and card: the songs they've played in. */
export const theirs = (L, g) => (SONGS_OPEN ? holding(L, g.id, 20).map(x => ({ id: x.id, whole: x.state === "whole", t: x.t, insts: x.lines.filter(l => l.by === g.id).map(l => l.inst), names: bare(L, x).names })) : undefined);
export const forPage = (L, id) => { const x = isSong(L, id) && get(L, id); return x ? { ...bare(L, x), at: x.whole ?? x.t, told: `A song made in the song stage at Heart of the Lake${x.state === "whole" ? "" : ", not finished yet"} (names are guests' own)${standing(L, x).map(n => `\n${called(L, n)} calls it “${n.words.replace(/[“”"]/g, "'")}”`).join("")}:\n\n${x.lines.map((l, i) => (l.gone ? "- (taken back)" : `- ${l.inst.padEnd(5)} ${write(l.notes)}   ${called(L, l)}${i ? `, new ${HALVES[due(i)]}` : ", who began it"}`)).join("\n")}\n` } : null; };
/** For the keeper's page: the latest, with who played what. */
export const forKeeper = L => { const hangs = S(L).meta("song")?.id; return S(L).lately("song", 60).map(x => ({ id: x.id, when: tell.when(x.t), state: x.state, hangs: x.id === hangs, names: (x.names ?? []).map(n => ({ id: n.id, by: n.by, name: L.trulyNamed(n.by), words: n.words })), lines: x.lines.map(l => (l.gone ? { gone: true } : { by: l.by, name: L.trulyNamed(l.by), inst: l.inst, score: write(l.notes) })) })); };
