// The song stage on the page: what hangs there and what's being played, whose turn it is as it goes round, and the panel a guest makes their four beats in. (Claude Opus 5.6)
import { DOME, SONGS } from "/shared/shore.js";
import { clothOf, hang } from "/shared/songstage.js"; import { FIVE, MOST, openTo } from "/shared/longer.js";
import { clock } from "/shared/clock.js";
import { el, aName, theirWords, part } from "./dom.js";
import { write } from "./things.js"; import { plain, reportIt } from "./grotto.js";

const near = (p, r = 8.5) => p && !(p.y > 9) && Math.hypot(p.x - DOME.x, p.z - DOME.z) < r, there = x => x?.lines.filter(l => !l.gone) ?? [], last = x => x?.lines.findLast(l => !l.gone);
/** Whether it's somebody else's turn: the newest four beats are this guest's, in a song others are in, and they've been there for less than ten minutes (ALONE, src/songs.js). */
const ALONE = 10 * 60_000, rests = (ui, x) => { const l = last(x), me = ui.live.me; return !!l && l.by === me && x.lines.length < MOST && there(x).some(l => l.by !== me) && ui.live.now() - (l.t ?? ui.live.now()) < ALONE; }, takes = (ui, x) => !!last(x) && x.lines.length < MOST && (x.state === "open" || !rests(ui, x)) /* whether they'd go on with this one: with a whole one whose newest is theirs, they'd begin another */;
/** What those who've played in one call it (src/songs.js), as far as whoever's looking may read it: [{id, by, words, name}]. None's the right one, so where there's room for one only it's each in turn. */
export const calledIt = (ui, x) => (ui.quiet ? [] : (x?.names ?? []).filter(n => !ui.turned?.has(n.by))); const quoted = n => theirWords(`“${n.words.replace(/[“”"]/g, "'")}”`), turn = (all, t) => all[Math.floor(t / 1000) % all.length];
const YOU = "You"; /** What it goes by, in a line of its own: what it's called, or whose it is. x: {by: [{id, name}], names}, as the shelf has them, or a song with its lines. */
export const goesBy = (ui, x) => { const all = calledIt(ui, x), by = x.by ?? [...new Map(there(x).map(l => [l.by, l])).values()].map(l => ({ id: l.by, name: l.name })), some = by.map(o => (o.id === ui.live.me ? YOU : ui.quiet || !o.name || ui.turned?.has(o.id) ? null : o.name)), n = some.filter(x => !x).length; return { called: all.map(quoted), by: [...some.filter(x => x === YOU), ...some.filter(x => x && x !== YOU), ...(n && n < some.length ? [n === 1 ? "somebody" : `${n} others`] : [])] }; };
export const people = by => el("span", {}, by.flatMap((x, i) => [i ? " · " : null, x === YOU || x === "somebody" || /^\d+ others$/.test(x) ? el("span", {}, x) : aName(x)]));
const waiting = (ui, x) => x?.state === "open" && rests(ui, x); let sending = false, way = null;                                                  // played already, and still on the way there; and way: they've set off for it, and have nothing in front of them yet ("goes", then "there")

// Follows what the lake says is hanging and being played. Gives what main.js calls each frame.
export function songs(place, live, ui, sound) {
  let queue = [], on = null, round = -1, beat = 0, came = false, tuned = 0, trip = false, hung = null, aloft = false, over_ = 0, stopped = null, wayTill = 0, hushed = false; // hushed: they've pressed Stop, so what's put on isn't heard here till they ask for one themselves, or leave; somebody's own four beats are
  // What hangs there: the lake's own, or for as long as somebody's hearing another, that one, a cloth coming down for each four beats a little before they're heard. n: how many of its lines.
  const shows = (x = live.song ?? null, n = 99) => { hung = x?.id ?? null; aloft = n < 99; place.song(x && { ...x, lines: x.lines.slice(0, n) }); }, hear = (song, p) => { const key = p && `${p.id} ${p.from}`; if (song && p && song.id === p.id && p.until > live.now() && key !== stopped && !(p.put && hushed) && on?.key !== key && !queue.some(q => q.key === key)) queue.push({ key, song: { ...song, lines: song.lines.slice(0, p.n) }, from: p.from, until: p.until, by: p.by, put: !!p.put, turn: !!p.turn, other: p.put && song.id !== live.song?.id, laid_: song.lines.length > FIVE /* its cloths change as it goes */ }); }, heard = () => hear(live.songheard ?? live.song, live.songplay),
    // Worked out, and what does it fetched, only by whoever's near enough to hear it.
    made = q => (q.making ??= import("/shared/" + "playing.js").then(({ perform, ready }) => { const r = ready({ ...q.song, whole: q.song.state === "whole" }, { turn: q.turn }); Object.assign(q, { r, ...perform(r) }); if (q.cut) cuts(q, q.cut); }).catch(e => { q.making = null; console.warn("a song:", e.message); }));
  live.addEventListener("all", () => { if (!aloft) shows(); heard(); }); shows(); heard();
  live.addEventListener("song", e => { const { playing, hush } = e.detail; if (hush) { queue = queue.filter(q => q.song.id !== hush); if (on?.song.id === hush) ends(); } else if (playing) queue = queue.filter(q => q.from <= live.now() || q.until <= playing.from);          /* what was waiting to be played has given way, unless it goes first */ for (const q of queue) if (q.put && playing?.cut > q.from && playing.cut < q.until) cuts(q, playing.cut); /* sounding, for whoever hasn't come near enough yet */ if (on?.put && playing?.cut > on.from && playing.cut < on.until) cuts(on, playing.cut); /* somebody has four beats of their own to be heard, and this one goes on to the end of its part */ else if (on && playing?.from < on.until && `${playing.id} ${playing.from}` !== on.key) ends(); /* whoever put it on has gone on to another; or it hadn't begun, and gave way to somebody's own */ if (!aloft) shows(); heard(); if (playing?.by === live.me && !playing.put) sending = false; });
  const cuts = (on, t) => { on.cut = t; on.until = t + 300; on.notes = on.notes?.filter(n => on.from + n.at * 1000 < t - 40); };
  const ends = () => { on = null; over_ = live.now(); quiet(); };
  hearing.of = () => (near(ui.guests.mine, 30) ? on ?? queue[0] ?? null : null); hearing.stop = () => { run = null; hushed = true; stopped = (on ?? queue.find(q => q.put))?.key ?? stopped; if (on) ends(); over_ = 0; queue = queue.filter(q => !q.put); }; hearing.again = () => { stopped = null; hushed = false; heard(); }; hearing.asks = () => { hushed = false; };
  const quiet = () => { for (let i = 0; i < 6; i++) place.songs?.sound(i, 0, 0); place.songs?.strike(null); }, called = l => (l.by === live.me ? "you" : ui.quiet || ui.turned?.has(l.by) ? null : l.name);
  // Who's playing, said as each comes in: who goes on from whom is what there is to see here, and it can hardly be heard.
  const says = k => {
    const { r, song } = on, l = i => song.lines[r.of[i]], [a, b] = r.rounds[k].slice(-2), back = b === 0, who = x => { const c = called(x); return c === "you" ? "You" : c ? aName(c) : "Somebody"; }, by = x => { const c = called(x); return c === "you" ? "you" : c ? aName(c) : "somebody"; }, ms = 7600, names = b === undefined ? calledIt(ui, live.song?.id === song.id ? live.song : song) : [], n = names.length && turn(names, on.from);
    ui.caption({ en: b === undefined ? [who(l(a)), called(l(a)) === "you" ? " begin" : " begins", n && [" ", quoted(n), ", as ", n.by === live.me ? "you call it" : [aName(n.name), " calls it"]]].flat(2).filter(Boolean) : back ? [k === r.rounds.length - 1 ? "And round again to " : "Back to ", by(l(b))] : l(a).by === l(b).by ? [who(l(b)), called(l(b)) === "you" ? " go on" : " goes on"] : [who(l(b)), called(l(b)) === "you" ? " go on from " : " goes on from ", by(l(a))], told: true, ms });
  };
  return now => {
    const g = live.guests.get(live.me), goes = g?.place === "songs", lands = g?.path.at(-1)[2], here = goes && lands < now - 300, m = ui.guests.mine, ear = ui.cam.mode === "self" && m ? m : place.camera.position;
    // The flight there is theirs to look at, with a button for whoever would rather begin on the way. Once they're there it's played to them, and then the strings come up by themselves, unless they've gone about something else or it's been half a minute: the button's there.
    // (If they came up as whoever it is sets off, they would hide half of the lake.)
    if (goes && lands > now + 5000 && !trip && !g.stepped) { trip = true; way = sending || run || waiting(ui, live.song) ? null : "goes"; } else if (!goes) { sending = trip = hushed = false; way = null; } if (way && g.stepped) way = null; else if (way && here) way = "there";
    if (way === "there" && on?.turn && !on.other && on.until < lands + 66_000) wayTill = on.until + 6000; /* the last stretch of a long one is worth waiting for: it's the four beats they'd go on from */ else if (way !== "there") wayTill = 0; if (way === "there" && now > Math.max(wayTill, lands + 32_000)) way = null; if (way === "there" && now > lands + 3000 && !on && !queue.length) { way = null; if (!run && !ui.sheet && !ui.rite && !ui.aiming && !ui.attending && !ui.asks.size && !ui.talk?.value && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) open(ui); } if (place.songs?.group.visible) place.songs.taken(new Set([...live.guests.values()].filter(o => o.act?.name === "play" && o.act.since < now + 300 && o.act.until > now).map(o => o.act.inst)));
    // Whoever plays is seen from the middle of the floor, with the lake behind them and their silk overhead.
    const plays = g?.act?.name === "play" && g.act.since < now && m; if (plays && tuned !== g.act.since) { tuned = g.act.since; const c = ui.cam; if (c.mode === "self") { place.dissolve(); c.yaw = Math.atan2(DOME.x - m.x, DOME.z - m.z) + .3; c.dist = 6.8; c.pitch = -.19; } }
    if (here !== came) { came = here; if (here && !g.stepped) { const c = ui.cam; if (c.mode === "self") { place.dissolve(); c.yaw = Math.atan2(Math.cos(SONGS.out), Math.sin(SONGS.out)); c.dist = 4.6; c.pitch = .03; } if (live.song && !queue.length && !on && !sending && !run) ui.do({ listen: "songs" }, { quiet: true }); } }
    if (on && now > on.until) ends(); const near_ = near(ear, 70); goesOn(ui, now, on ?? queue[0], here && near(ui.guests.mine, 30), goes); if (aloft && (on ? !on.other && !on.laid_ : queue.length ? !queue[0].other : now > over_ + (run ? 9000 : 1200))) shows(); if (!on && queue.length) { queue = queue.filter(q => q.until > now); const q = queue[0]; if (q && q.from < now + 5000 && near_) { if (!q.notes) made(q); else if (q.from < now + (q.other ? 4000 : 1500)) { on = queue.shift(); round = -1; beat = 0; } } }
    if (on?.other || on?.laid_) { let k = 0; const t = (now + 3400 - on.from) / 1000; while (k + 1 < on.r.rounds.length && on.when((k + 1) * 8) < t) k++; const n = Math.max(on.turn ? on.r.of[on.r.rounds[1]?.[0] ?? 0] : 0 /* as it hung when that part of it began */, ...on.r.rounds.slice(0, k + 1).flat().map(i => on.r.of[i])) + 1; if (on.laid !== n) { on.laid = n; shows(on.song, n); } }
    sound.song = on?.put && (ui.sheet?.classList.contains("strung") || sound.music?.beside(now, ear)) ? null : on; /* whoever's making four beats of their own hears those, and whoever's by a ceremony hears that */ if (!on || now < on.from) { if (!on) ui.cam.roofed_ = null; return; } const t = (now - on.from) / 1000; if (t < on.when(beat)) beat = 0; while (beat < on.r.rounds.length * 8 && on.when(beat + .05) < t) beat += .05;
    const k = Math.min(on.r.rounds.length - 1, Math.floor(beat / 8)), over = beat >= on.r.rounds.length * 8, half = beat % 8 >= 4 ? 1 : 0, pos = (beat % 4) * 12, lit = [0, 0, 0, 0, 0, 0]; if (!over) on.r.rounds[k].forEach((x, i, all) => { const c = clothOf(on.r.of[x], half); lit[c] = Math.max(lit[c], i === all.length - 1 ? 1 : .55); });
    // The seam between the cloth that's kept and the one that's made is where whoever's in front stands in the ring. Their own page has them playing first, for a breath.
    ui.cam.roofed_ = !over && near(m, 6.2) && ui.cam.mode === "self" && !ui.sheet && !ui.rite && t > 2.6 && place.songs?.group.visible && hung === on.song.id ? { a: hang((i => (k && !i ? 6 : !i ? 1 : 2 + (i - 1) % 4))(on.r.of[on.r.rounds[k].at(-1)])) } : null;
    if (place.songs && hung === on.song.id) { for (let i = 0; i < 6; i++) place.songs.sound(i, pos, lit[i]); place.songs.strike(over ? null : on.r.lines[on.r.rounds[k].at(-1)].inst); }
    if (k !== round) { round = k; if (!k) ui.cam.unroofed = false; if (near(ear, 16) && !ui.rite && !over) says(k); }
  };
}

// ---- hearing them one after another ----

// Whoever has put one on hears the next in their list when it's over, for as long as they're there and till they stop: {list, i, asked, begun, tries, more: gives those after the last}. The lake plays one at a time for whoever's there (src/songs.js, putOn), so somebody else's
// comes between if they've asked, and nothing goes on when nobody's listening. The next is asked for while somebody else's sounds, or two would both ask as it ended, and whoever's line is the quicker would have every turn.
let run = null; export const hearing = { of: () => null, stop() {}, again() {}, asks() {} }, listening = () => run, onward = () => !!run && (run.i + 1 < run.list.length || !!run.more);
/** list: as the shelf has them; from the one at i on. */
export function hearFrom(ui, list, i, more = null) { run = { list, i, more, asked: 0, tries: 0, pressed: true }; ui.close(true); ask(ui); }
export function next(ui, pressed = true) { if (!run) return; if (run.i + 1 >= run.list.length && !run.more) return finish(ui); Object.assign(run, { i: run.i + 1, begun: false, asked: 0, tries: 0, pressed }); ask(ui); }
const finish = ui => { const many = run.list.length > 1; run = null; if (many) ui.note("That was the last of them."); };
async function ask(ui) {
  const r = run, x = r.list[r.i], now = ui.live.now(); if (!x) { r.asked = now; const some = await r.more?.(); if (run !== r) return; r.list.push(...(some?.list ?? [])); r.more = some?.more ? r.more : null; return r.list[r.i] ? ask(ui) : finish(ui); }
  r.asked = now; r.tries++; hearing.asks(); /* before it's answered, since somebody's own may have come after it by then */ const a = await ui.do({ listen: x.id }, { quiet: true }); if (run !== r || r.list[r.i] !== x) return; if (!a.ok) { const gone = /isn't here any more/.test(a.text ?? ""); r.tries += gone ? 4 : 2; if (gone) r.asked = 0; return; } const d = a.did?.find(d => d.heard); if (!d) return; hearing.again(); if (d.waits) r.tries = 0; else if (d.from) r.asked = Math.max(r.asked, d.from); /* it's coming, unless it gives way */ if (r.pressed && (d.waits || d.from > ui.live.now() + 8000)) ui.note("Another comes first, and then yours."); r.pressed = false;
}
function goesOn(ui, now, on, here, goes) {
  const r = run; if (!r) return; const x = r.list[r.i]; if (on && on.song.id === x?.id) { if (now >= on.from) r.begun = true; return; } if (r.begun) return next(ui, false);
  if (!here) { if (!goes && now > r.asked + 12_000) run = null; return; } if (document.hidden || ui.rite || ui.sheet?.classList.contains("strung")) return; const lands = ui.me?.path.at(-1)[2] ?? 0; if (now < Math.max(r.asked, lands) + 5000) return; r.tries > 3 ? next(ui, false) : ask(ui);
}
/** What's sounding, with a way on to the next and a way to stop: under the year, and out of the way while anything's open. */
export class Hearing {
  constructor(ui) { this.ui = ui; this.is = ""; const b = (cls, words, f) => el("button", { type: "button", class: `btn ${cls}`, onclick: f }, words); this.words = b("what", "", () => shelf(ui)); this.next = b("next", "Next", () => next(ui)); this.stop = b("stop", "Stop", () => { hearing.stop(); ui.heardOnly("Stopped."); this.tell(); }); this.e = el("div", { class: "hearing", role: "group", "aria-label": "The song that's playing", hidden: true }, this.words, this.next, this.stop); }
  tell() {
    const { ui } = this, on = hearing.of(), x = on?.song ?? run?.list[run.i], m = ui.guests?.mine, shows = !!x && near(m, 30) && !ui.sheet && !ui.rite && !ui.aiming; if (this.e.hidden === shows) { this.e.hidden = !shows; if (!shows) ui.held(); } if (!shows) return;
    this.next.hidden = !onward(); const { called, by } = goesBy(ui, ui.live.song?.id === x.id ? ui.live.song : x), is = `${x.id} ${called.map(e => e.textContent)} ${by}`; if (is === this.is) return; this.is = is; this.words.replaceChildren(...(called.length ? [turn(called, on?.from ?? 0)] : by.length ? [people(by.length > 3 ? [...by.slice(0, 2), `${by.length - 2} others`] : by)] : ["A song made here"]));
  }
}
export const shelf = async (ui, how) => (await import("/ui/" + "shelf.js")).shelf(ui, how);

let sheet = null;
/** The panel: whose tune it is, and nine strings. */
export async function open(ui, { of = null, fresh = false } = {}) {
  way = null; const live = ui.live, me = live.me, x = fresh ? null : of ?? (takes(ui, live.song) ? live.song : null); /* of: another, with its lines, from the shelf; fresh: they'd sooner begin one */ if (!me) return; if (rests(ui, x)) return waits(ui, x);
  if (!document.getElementById("strip-css")) await new Promise(ok => document.head.append(el("link", { id: "strip-css", rel: "stylesheet", href: "/song/strip.css", onload: ok, onerror: ok })));
  const [{ strip }, { INSTRUMENTS, write, SEASONS }] = await Promise.all([import("/song/" + "strip.js"), import("/shared/" + "lines.js")]), hides = l => ui.quiet || ui.turned?.has(l.by), l = last(x), name = l && (l.by === me ? null : hides(l) ? null : l.name), num = parseInt(me.slice(1), 10) || 0, all = openTo(x?.lines ?? [], Object.keys(INSTRUMENTS)), free = all.map((_, i) => all[(i + num) % all.length]);
  const scale = x?.scale ?? SEASONS[clock(live.now()).season];                    // a season's a quarter of a minute: whoever begins has their song in the scale they heard it in, and the lake's told which
  const s = strip({ sound: ui.sound, free, say: (...x) => ui.listening.here(...x), song: { scale, lines: (x?.lines ?? []).map(l => (l.gone ? l : { inst: l.inst, notes: l.notes, name: hides(l) ? null : l.name, ...(l.by === me && { name: null, you: false, own: true }) })) }, give: async ({ inst, notes, half }) => {
    const w = write(notes), r = await ui.do({ play: half === null ? w : w.split(" / ")[half], on: inst, of: x ? x.id : `new ${scale}`, after: x ? l.id : "0" }, { quiet: true }); if (!r.ok) { if (!of && l && last(live.song)?.id !== l.id) { ui.close(true); open(ui); } /* what they were going on from has been taken back */ return false; }
    sending = true; ui.close(true); const g = live.guests.get(me), said = r.did?.map(d => d.text).filter(Boolean).at(-1); if (g?.place !== "songs" || g.path.at(-1)[2] > live.now() + 500) ui.note("You'll play it as soon as you're there."); else if (said) ui.note(said); return true;
  } });
  const title = !x ? "Begin a song" : l.by === me ? "Go on with your own tune" : name ? there(x).length > 1 ? [aName(name), " left this tune. Carry it on."] : [aName(name), " began a song. Carry it on."] : "Somebody left this tune. Carry it on.";
  if (x?.state === "whole") s.body.prepend(el("p", { class: "whole" }, el("span", {}, "It's whole. "), plain("Begin another instead", () => { s.stop(); open(ui, { fresh: true }); })));
  sheet = ui.show("songs", { title, body: s.body, foot: s.foot, clear: true, onclose: () => { s.stop(); sheet = null; } }); sheet.classList.add("strung");
}
// What it's called, by whom, and a way for whoever has played in it to say what they'd call it. x: {id, names}, the song that's hanging, or one from their chest.
export function named(ui, x, back) {
  const me = ui.live.me, all = calledIt(ui, x), mine = all.find(n => n.by === me), drop = async n => { if ((await ui.do({ takeback: n.id })).ok) { x.names = x.names.filter(y => y !== n); back(); } };
  return part("What this song's called", all.map(n => el("div", { class: "said" }, quoted(n), el("small", {}, n.by === me ? "You call it that" : [aName(n.name), " calls it that"]), n.by === me ? plain("Take it off", () => drop(n)) : plain("Report", () => reportIt(ui, n.id, back)))), el("div", {}, plain(mine ? "Call it something else" : "Give it a name", () => rename(ui, x, back))));
}
export function rename(ui, x, back) {
  const me = ui.live.me, mine = x.names?.some(n => n.by === me);
  write(ui, "songname" + x.id, { zh: "曲", title: mine ? "Call it something else" : "Give it a name", note: "Whoever meets the song reads it, with your name. Whoever else played in it can call it something else, and both stand.", placeholder: "What you call it", max: 48, rows: 1, button: "Call it that", back,
    send: async v => { const r = await ui.do({ songname: v, of: x.id }); if (r.ok) { ui.live.news(); /* the chest has it */ x.names = [...(x.names ?? []).filter(n => n.by !== me), { id: r.did?.find(d => d.named)?.named, by: me, words: v, name: ui.me?.name }]; } return r; } });
}
const waits = (ui, x = ui.live.song) => ui.show("songs", { title: "Yours is the newest", body: [el("p", {}, "Whoever comes next goes on from the four beats you left. You'll hear of it when they have, here or when you're next back. If nobody has in ten years, you can go on from them yourself."), named(ui, x, () => waits(ui, x))], foot: el("button", { type: "button", class: "btn", onclick: async () => { const r = await ui.do({ takeback: x.id }); if (r.ok) ui.close(); } }, "Take it back") });

// For whoever has played in what's hanging, gone on from or not.
const yours = ui => ui.show("songs", { title: "You've played in this one", body: [named(ui, ui.live.song, () => yours(ui)), el("p", {}, plain("Hear others made here", () => shelf(ui, { back: () => yours(ui) }))), el("p", {}, "You can take yours back: your notes come out of the song, and your name with them. Whoever went on from you keeps the four beats they kept, as theirs. This can't be undone.")], foot: [el("button", { type: "button", class: "btn", onclick: async () => { const r = await ui.do({ takeback: ui.live.song?.id ?? "" }); if (r.ok) ui.close(); } }, "Take mine back"), el("button", { type: "button", class: "main", onclick: () => { ui.close(); through(ui); } }, "Hear it through")] });
const through = async ui => { run = null; const r = await ui.do({ listen: ui.live.song?.id ?? "songs" }, { quiet: true }); if (r.ok) hearing.again(); };

/** What there is to do here, for the buttons at the side. */
export function besideSongs(ui, m) {
  if (way === "goes" && !ui.sheet) { const x = ui.live.song; return [[x?.state === "open" ? "The song isn't finished" : "The song stage", "Begin on the way", () => open(ui)]]; }
  if (!near(m) || ui.sheet?.classList.contains("strung")) return []; const h = hearing.of(), x = ui.live.song, me = ui.live.me;
  // While another's heard there, that one, if they can go on with it; or the stage would have nothing for whoever comes, for as long as somebody goes through them all.
  const waits_ = x?.state === "open" && !waiting(ui, x) && ["Another isn't finished", "Add four beats", () => open(ui), "another"];
  if (h?.other) return takes(ui, h.song) && !rests(ui, h.song) ? [h.song.state !== "open" && waits_ /* somebody's waiting for that, and a phone has room for one */, [h.song.state === "open" ? "This one isn't finished" : "This one can go on", "Add four beats", () => open(ui, { of: h.song })]].filter(Boolean) : waiting(ui, x) ? [] : [waits_ || ["The song stage", "Begin a song", () => open(ui, { fresh: true })]];
  const open_ = takes(ui, x), out = [], names = calledIt(ui, x), n = names.length && turn(names, x.t), tune = n ? quoted(n) : "The tune", key = `tune ${n ? n.words : ""}`;
  out.push(waiting(ui, x) ? [tune, "Yours is the newest", () => waits(ui), key] : [x?.state === "open" ? "The song isn't finished" : x ? open_ ? "This one can go on" : "This song's whole" : "The song stage", open_ ? "Add four beats" : x ? "Begin another" : "Begin a song", () => open(ui)]); if (there(x).some(l => l.by === me) && !waiting(ui, x)) out.push([tune, n ? "Hear it, or see to yours" : "Hear it, or give it a name", () => yours(ui), key]); else if (x) out.push(["Songs made here", "Hear them", () => shelf(ui), "songs made"]); return out;
}
