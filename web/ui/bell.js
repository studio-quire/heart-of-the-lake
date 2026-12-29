// The Tuesday Bell on the page. Whoever pulls a cord hears it, sees the knots tremble, and has the cord before them near enough to read: the call's four places, and under them the answer's. Where an answer
// could be tied the places are to be pressed: each press is a knot, and sounds as it would, for them alone, and nothing's on the cord till they tie it. So it can be found out with no words read. (Claude Opus 5.6.)
import { BELL_OPEN, BEAT, ENDS, LASTS, TAG, across, isEnd, score } from "/shared/bell.js";
import { el, btn, tongue } from "./dom.js";

const REACH = 2.4, NAMED = 900, TAIL = 1300; // TAIL: how long the last stroke has to itself before anything's said. NAMED: for whoever goes by the keyboard, and may be listening, the first stroke waits till the panel's name has been read out, about, in ms
const sounds = ({ sound }) => (sound?.on && sound.desk?.c.state === "running" ? sound.desk : null);
const endBy = (ui, m) => Object.keys(ENDS).find(at => ui.place.within(at) && Math.hypot(ENDS[at].x - m.x, ENDS[at].z - m.z) < REACH && Math.abs(m.y - ENDS[at].floor) < 1.2);
/** Follows the knots for the cords, and rings what the lake says has been rung for whoever's here, however they asked. */
export function bells(place, live, ui, sound) {
  if (!BELL_OPEN) return; const show = () => place.knots(live.bell); for (const t of ["all", "bell"]) live.addEventListener(t, show);
  live.addEventListener("mine", ({ detail: r }) => { const d = r.type === "did" && r.did?.findLast(d => d.rung); if (!d) return; const at = isEnd(ui.me?.place) ? ui.me.place : "terrace"; if (d.rung.tried) return void play(ui, at, d.rung.halves);
    // Something was still kept for them as they tied a new call: that first, by itself, and then what they've tied.
    if (!d.rung.owed) return void cord(ui, at, d); cord(ui, at, { ...d, rung: { halves: d.rung.owed, kept: true }, more: true }); const p = ui.sheet; setTimeout(() => ui.sheet === p && cord(ui, at, d), LASTS + 900 + (ui.handed ? 0 : NAMED)); });
  ui.ringer = { sound, place };
}
/** Over the speakers if the sound's on, and on the cord in any case. Gives when the first beat is, by performance.now(), once it's known: the sound's reckoned first. */
async function play(ui, at, halves, strokes = score(halves), lasts = LASTS, after = 0) {
  const { place } = ui.ringer, d = sounds(ui.ringer), begins = performance.now() + after, heard = d && await import("/sound/" + "bell.js").then(async m => [await m.reckon(d, strokes, { at, lasts }), m.LEAD]).catch(e => console.warn("the bell:", e.message));
  const from = Math.max(begins, performance.now() + (heard?.[1] ?? 70)); place.small?.bell?.pulled(at, halves, strokes, from, lasts); heard?.[0](from); return from;
}
export const pull = ui => ui.do({ pull: "bell" }, { quiet: true });
export function besideBell(ui, m) { return BELL_OPEN && ui.live.bell && endBy(ui, m) ? [["The small bell", TAG, () => pull(ui)]] : []; }
/** Pressed on a cord, or the bell: that pulls it. ray: from the eye, in the lake's numbers. */
export function pressed(ui, ray) {
  const m = ui.guests.mine, at = BELL_OPEN && ui.live.bell && m && endBy(ui, m); if (!at || at === "terrace" && ui.place.hallNow?.up /* its numbers are the hall's, and the eye's the lake's: there's the button */) return null; const e = ENDS[at], o = ray.origin, d = ray.direction, k = ((e.x - o.x) * d.x + (e.z - o.z) * d.z) / (d.x * d.x + d.z * d.z), y = o.y + d.y * k - e.floor;
  return k > 0 && Math.hypot(o.x + d.x * k - e.x, o.z + d.z * k - e.z) < 0.17 && y > 0.95 && y < 2.3 ? () => pull(ui) : null;
}

const NAMES = { terrace: "The landing's bell", "far-pavilion": "The far bell" }, ORD = ["The first beat", "The second beat", "The third beat", "The fourth beat"];
const icon = at => { const e = document.createElementNS("http://www.w3.org/2000/svg", "svg"); e.setAttribute("viewBox", "0 0 32 32"); e.setAttribute("aria-hidden", "true"); e.innerHTML = '<path d="M16 3v3M8 23c2-2 2-5 2.4-9C10.8 9.5 12.5 6.5 16 6.5s5.2 3 5.6 7.5C22 18 22 21 24 23zM13.5 26a2.6 2.6 0 0 0 5 0" />'; e.setAttribute("class", `bellmark ${at === "terrace" ? "bright" : "woody"}`); return e; };
const HOW = "Press the empty places: each is a knot, and nobody else hears it. One to three."; let told = false; // told: said aloud once, and they know
const spoken = (n, tied) => `${ORD[n - 1]}, ${tied ? "tied" : "bare"}`;
/** The cord, near: what was rung, and room for one's own where one could be tied. d: the lake's answer. */
function cord(ui, at, d) {
  const { halves, bare, kept } = d.rung, own = d.answers || bare, mine = new Set(), other = across(at), rows = [...halves.map(h => ({ ...h })), ...(own ? [{ at, own }] : halves.length === 1 ? [{ at: across(halves[0].at), beats: [] }] : [])]; let timers = [], turn = 0;
  const places = rows.map(r => [1, 2, 3, 4].map(n => el(r.own ? "button" : "span", { class: `beat${r.beats?.includes(n) ? " knot" : ""}`, "aria-label": spoken(n, r.beats?.includes(n)), ...(r.own ? { type: "button", onclick: () => press(n) } : { role: "img" }) }, el("i"))));
  const dark = () => { for (const t of timers) clearTimeout(t); timers = []; for (const p of places.flat()) p.classList.remove("on"); }, stop = () => { turn++; dark(); };
  // Each beat lights as it goes by, the bare ones faintly, so the quiet can be seen too.
  const light = async (rung, list) => { const n = ++turn, from = await rung; if (n !== turn) return; dark(); list.forEach((row, half) => { if (row) [0, 1, 2, 3].forEach(i => { const w = from + (half * 4 + i) * BEAT - performance.now(); timers.push(setTimeout(() => row[i].classList.add("on"), w), setTimeout(() => row[i].classList.remove("on"), w + BEAT * 0.8)); }); }); };
  const beats = () => [...mine].sort(), row = places[rows.findIndex(r => r.own)], call = own && !bare ? halves.at(-1) : null, asked = places[halves.length - 1];
  const press = n => { const had = mine.has(n); had ? mine.delete(n) : mine.size < 3 && mine.add(n); ui.listening.here(had ? "Bare" : mine.has(n) ? "Tied" : "Three at the most"); row.forEach((b, i) => { b.classList.toggle("knot", mine.has(i + 1)); b.setAttribute("aria-label", tongue.say(spoken(i + 1, mine.has(i + 1)))); }); both.disabled = tie.disabled = !mine.size; stop(); if (mine.has(n)) play(ui, at, [...(call ? [call] : []), { at, beats: beats() }], [{ t: 0, end: at, beat: n, half: 0 }], 900); };
  const together = () => light(play(ui, at, [...(call ? [call] : []), { at, beats: beats() }]), call ? [asked, row] : [row]);
  const send = async () => { const p = ui.sheet; p.tying = document.activeElement === tie; tie.disabled = true; stop(); const r = await ui.do({ tie: beats().join(",") }, { quiet: true, unless: () => true }); if (!r.did?.some(d => d.rung)) { tie.disabled = false; if (p.tying && ui.sheet === p) ui.moves(tie); p.tying = false; if (!r.ok) ui.note(r.text); } };
  const both = btn(null, call ? "Hear them together" : "Hear it", together, { disabled: true }), tie = el("button", { type: "button", class: "main", disabled: true, onclick: send }, "Tie it"), again = btn(null, "Pull again", () => pull(ui));
  const by = !ui.handed && !!ui.sheet && (ui.sheet.tying || ui.sheet.again === document.activeElement);
  ui.show("bell", { zh: "鐘", title: "The Tuesday Bell", clear: true, onclose: stop, body: [
    el("div", { class: `cords${own ? " mine" : ""}`, role: "group", "aria-label": "The cord" }, rows.map((r, i) => el("div", { class: `cord${r.at === "terrace" ? "" : " far"}` }, icon(r.at), el("small", {}, NAMES[r.at]), el("div", { class: "beats" }, places[i])))),
    el("p", {}, ui.linked(d.text)), own && el("p", { class: "soft" }, HOW), el("p", { class: "soft by" }, "Designed by a guest of heartofthelake.love.")],
    foot: own ? [both, tie] : [again, !kept && halves.at(-1)?.at === at && !d.tied && btn(null, at === "terrace" ? "Go over to the far pavilion" : "Go over to the landing", () => { ui.close(); ui.do({ go: other }, { quiet: true }); }), d.rung.yours && btn(null, "Untie yours", async () => { const r = await ui.do({ takeback: d.rung.yours }); if (r.ok) ui.close(); })] });
  const p = ui.sheet; p.again = again; if (by) ui.moves(again); // they've pulled again, and are on it still, or tied, and that button has gone
  // What was rung just now; and in words, for whoever's listening, when it has died away and not over it: how long somebody took to answer is there to be heard.
  const after = ui.handed ? 0 : NAMED, rang = bare ? play(ui, at, [], [{ t: 0, end: at, beat: 0, half: 0 }], 1200, after) : play(ui, at, halves, undefined, LASTS, after); if (!bare) light(rang, places.slice(0, halves.length));
  if (!d.more) rang.then(from => setTimeout(() => { if (ui.sheet !== p) return; ui.listening.say(ui.linked(d.text)); if (own && !told) { told = true; ui.listening.say(HOW); } }, sounds(ui.ringer) ? from + (bare ? 0 : LASTS) + TAIL - performance.now() : 0));
}
