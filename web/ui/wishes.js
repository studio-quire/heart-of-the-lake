// A wish somebody has up over their head (shared/wishes.js), and answering it: one press, and never a promise by itself. Marrying and
// friendship open the usual asking; a dance is asked for as ever; whoever would like to be shown round is asked along to somewhere; for a talk you go over, and what you say next is to them.
import { WISHES } from "/shared/wishes.js";
import { el, zh, btn, nameOf, aName } from "./dom.js";
import { riteForm } from "./rites.js";
import { whereTo } from "./along.js";

export const wishOf = g => (g?.wish && !g.away ? WISHES[g.wish.what] : null);
export const answers = (ui, g) => { const what = g.wish?.what; ui.close(); if (what === "marriage" || what === "friendship") return riteForm(ui, what, [g.id]); if (what === "talk") return ui.talkTo(g.id); if (what === "round") return whereTo(ui, g); return ui.do({ ask: "dance", with: g.id }, { quiet: true }); };
/** The slip of paper itself. */
export const slip = (ui, g, mine) => { const w = wishOf(g); return w && el("button", { type: "button", class: "slip", tabindex: -1, onclick: () => (!ui.live.me ? null : mine ? ui.open("doing") : answers(ui, ui.live.guests.get(g.id) ?? g)) }, w.says, zh(w.zh)); };
/** Choosing one's own. */
export function wishes(ui) {
  const now = ui.me?.wish?.what;
  return el("div", { class: "part" }, el("h3", {}, zh("願"), " A wish, over your head"), el("p", { class: "soft" }, now ? "It's up. Anybody can see it, and answer." : "Anybody can see it, and answer."),
    el("div", { class: "chips" }, Object.entries(WISHES).map(([id, w]) => btn(w.zh, w.says, async () => { const r = await ui.do({ wish: id === now ? "no" : id }, { quiet: true }); if (r.ok) ui.close(); }, { "aria-pressed": String(id === now) }))));
}
/** Everybody's, for the top of Find. */
export const wished = ui => { const all = [...ui.live.guests.values()].filter(g => g.id !== ui.live.me && wishOf(g) && !ui.turned?.has(g.id)); return all.length ? el("div", { class: "list" }, all.sort((a, b) => b.wish.t - a.wish.t).slice(0, 12).map(g => el("button", { type: "button", onclick: () => ui.live.me && answers(ui, g) }, el("span", { class: "grow" }, aName(nameOf(g))), el("small", {}, zh(wishOf(g).zh), " ", wishOf(g).says)))) : null; };
