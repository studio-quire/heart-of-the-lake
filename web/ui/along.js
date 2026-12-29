// Going somewhere with somebody, hand in hand: where to, asked of whoever's card it is; "Go there together" under what they've said to you, when it names a place; and whose hand you're in. (Claude Opus 5.6.)
import { PLACES } from "/shared/shore.js"; import { NOOKS, nookAt, nookOf } from "/shared/nooks.js";
import { placeSaid } from "/shared/along.js";
import { placeZh } from "/shared/zh.js";
import { row as spotRow, shown as spots, quoted } from "./spots.js";
import { called as nameOn, whereabouts } from "/shared/onmap.js";
import { el, zh, btn, fold, fullName, aName } from "./dom.js";
import { FOR, FIRST, REST, called } from "./panels.js";

const LATELY = 180_000, WITH = ["walk", "fly", "hands", "lift", "swim", "row"];
const ask = (ui, g, place) => { ui.close(); return ui.do({ ask: "walk", with: g.id, ...(place && { place }) }, { quiet: true }); };
const lines = (ui, id) => ui.log.filter(x => x.kind === "said" && x.t > ui.live.now() - LATELY && (x.id === id ? !x.to || x.to === ui.live.me : x.id === ui.live.me && (!x.to || x.to === id)));
const line = (c, en, f, small) => el("button", { type: "button", onclick: f }, zh(c, "zh"), el("span", { class: "grow" }, en), small && el("small", {}, small));

/** Where to? Whatever either of them has just named is first. */
export function whereTo(ui, g, back) {
  const all = new Map(PLACES.filter(p => p.id !== "round" && !(p.id === g.place && p.id === ui.me?.place)).map(p => [p.id, p])), said = [...new Set(lines(ui, g.id).map(x => placeSaid(x.words)).reverse())].filter(id => all.has(id)).slice(0, 2), go = id => () => ask(ui, g, id), of = id => all.get(id);
  const others = [...ui.live.guests.values()].filter(o => o.id !== g.id && o.id !== ui.live.me && o.id !== "g0" && !o.away && !o.still && o.place !== "ferry" && !ui.turned?.has(o.id)).slice(0, 40);
  ui.show("whereto", { zh: "同行", title: ["Where to, with ", aName(g.name), "?"], back, body: [
    el("p", { class: "soft" }, "They're asked first. You go hand in hand, and either of you can let go."),
    el("div", { class: "list goes" }, [...said, ...FIRST.filter(id => !said.includes(id))].filter(of).map(id => line(placeZh(of(id)), called(of(id)), go(id), FOR[id])), line("行", "Nowhere in particular", go(null))),
    fold("More places", () => el("div", { class: "chips" }, REST.filter(id => of(id) && !said.includes(id)).map(id => btn(placeZh(of(id)), called(of(id)), go(id))), NOOKS.map(n => btn(n.zh, called(n), go(n.id))))),
    spots(ui).length ? fold("What guests call spots here", () => el("div", { class: "list" }, spots(ui).slice(0, 40).map(m => spotRow(m, go(m.id))))) : null,
    others.length ? fold("To somebody", () => el("div", { class: "list" }, others.map(o => el("button", { type: "button", onclick: go(o.id) }, el("span", { class: "grow" }, fullName(o)), el("small", {}, called(all.get(o.place) ?? { name: "" })))))) : null,
  ] });
}

/** Brought to one of those, they see it: the camera would come round to the hall behind them, which hides whoever stands before it, so that whoever was led to Reeve would see a name and nobody under it. Not if they're looking about for themselves. Straight ahead of them, and not by the map, since the hall may be flying. */
export function shownTo(ui, m) {
  const n = nookAt(ui.me), stood = ui.live.now() - ui.me.path.at(-1)[2]; if (!n || stood < 300 || stood > 5500 /* glance waits six seconds for whoever has just turned it */ || m.speed > .05 || ui.cam.glances || ui.cam.mode !== "self" || ui.rite) return;
  const f = m.facing ?? n.facing; ui.cam.glance(m.x + Math.sin(f) * 1.3, m.z + Math.cos(f) * 1.3);
}

/** Whoever they're hand in hand with, on the way somewhere or standing: {ids, to: a place's id or null, nook: what within it, by name, if it's that}. */
export function hand(ui) {
  const a = ui.me?.act, now = ui.live.now(); if (!a?.with?.length || a.ring !== undefined || !WITH.includes(a.name) || a.since > now && a.name !== "row" && a.on !== "crane" || a.until && a.until < now || ui.rite) return null;
  return { ids: a.with, to: ["walk", "fly"].includes(a.name) && ui.me.path.at(-1)[2] > now ? ui.me.place : null, nook: nookOf(a.nook)?.name, afloat: a.name === "row", ...(a.on === "crane" && { flown: true, to: null, down: comesDown(ui.live) }), waits: a.since > now /* the boat isn't in yet, or they're on the way down to it */ };
}

/** What a press on that does, in a word. */
/** Whether the crane's on its way down with whoever's on it: asked to, or nearly there (down, src/riding.js). */
export const comesDown = live => (r => !!r && (!!r.down || r.lands - live.now() < 9000))(live.floor?.ride);
export const lets = h => (h.flown ? (h.waits ? "Stay down" : h.down ? "Coming down" : "Come down") : h.waits ? "Turn back" : h.afloat ? "Get out" : "Let go");
const near = (ui, g, m) => { const b = ui.guests.all.get(g.id)?.pos; return !!b && Math.hypot(b.x - m.x, b.z - m.z) < 6; };
/** The place that what somebody has said to them is about, if the two could go there; once for each place and person. x: theirs in toyou.js. */
export function goesTo(ui, x) {
  if (x.about) return null;
  if (x.read !== x.said.length) { x.read = x.said.length; const p = [...lines(ui, x.by).filter(l => l.id === x.by), ...x.said].map(l => placeSaid(l.words)).filter(Boolean).at(-1), key = `${x.by} ${p}`, had = (ui.along ??= new Map()); if (p && p !== x.goes) x.goes = had.has(key) && had.get(key) !== x ? null : (had.set(key, x), x.at = null, p);
    // No place of the lake's in it, but perhaps a spot that some guest has named: the lake knows them all, and is asked once for each line.
    const n = x.said.at(-1)?.n; if (!p && n && ui.live.me) ui.live.named(n).then(m => { const key = `${x.by} ${m?.id}`; if (!m || had.has(key) && had.get(key) !== x) return; had.set(key, x); x.goes = m.id; x.at = m; ui.toyou.draw(); }); }
  const g = ui.live.guests.get(x.by); return x.goes && !x.asked && g && !g.away && !(x.at ? near(ui, g, x.at) : g.place === x.goes) && g.place !== "ferry" && !hand(ui) ? x.goes : null;
}
/** What the button for it says: a spot some guest has named might be anywhere, and be called anything, so it says which and where. */
export const togetherTo = x => (x.at ? ["Go together to ", quoted(nameOn(x.at.words)), `, ${whereabouts(x.at)}`] : "Go there together");
export const together = async (ui, x) => { x.asked = true; const r = await ask(ui, { id: x.by }, x.goes); if (r.ok) ui.toyou.done(x.by); /* that's their answer */ else x.asked = false; };
