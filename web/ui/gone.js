// Something for somebody who isn't here: friends, whoever they're married to, whoever has given them something. Nobody who has gone home has a card to press. So it's under Do, and in the chest, when there's anybody. Never everyone who has ever come.
import { el, aName } from "./dom.js";
import { giveGift } from "./things.js";

const IS = { marriage: "You're married", friendship: "You're friends", kinship: "You're family", gave: "Gave you something" };
/** The way there, as a row in a list: or null, if everybody they know is ashore. go: panels.js's. */
export const forGone = (ui, go, back) => (ui.chest?.gone ? go("贈", "A gift for somebody who's gone home", () => gone(ui, back)) : null);

export async function gone(ui, back) {
  const r = await ui.live.gone(); if (!r) return ui.note("The lake didn't answer."); const all = r.list.filter(x => !ui.turned?.has(x.id));
  ui.show("gone", { zh: "贈", title: "For somebody who's gone home", back, body: [el("p", { class: "soft" }, all.length ? "It's kept for them here." : "There's nobody to choose just now."),
    el("div", { class: "list" }, all.map(x => el("button", { type: "button", onclick: () => giveGift(ui, x, () => gone(ui, back)) }, el("span", { class: "grow" }, aName(x.name)), el("small", {}, IS[x.is]))))] });
}
