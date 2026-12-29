// How finely the lake is drawn, for whoever would rather say so themselves (world/pace.js, which sees to it otherwise). Each says what one gets, not what's done; it's there at once, and kept on this device.
import { el, zh } from "./dom.js";
import { menu } from "./panels.js";

const SAYS = { own: ["隨宜", "As suits this device", "The lake sees for itself how it's going, and changes when it needs to."], fine: ["精", "Finest", "Every leaf and edge. An older computer may be slow with it, and run warm."], light: ["輕", "Lighter", "Moves more easily. Shadows and far-off leaves are simpler."], still: ["靜", "Quiet", "An even thirty pictures a second, so that a fan can rest and a battery lasts."] };
/** What's been chosen, for the menu's own line; nothing when nothing has. */
export const drawnAs = ui => (ui.pace.way === "own" ? null : SAYS[ui.pace.way][1]);
export function drawn(ui) {
  const { pace } = ui, box = el("div", { class: "list ways", role: "group", "aria-label": "How the lake is drawn" }), fill = () => box.replaceChildren(...pace.ways.map(w => { const [c, name, says] = SAYS[w]; return el("button", { type: "button", "aria-pressed": String(w === pace.way), onclick: () => { pace.choose(w); fill(); box.querySelector("[aria-pressed=true]")?.focus({ preventScroll: true }); } }, zh(c, "zh"), el("span", { class: "grow" }, el("span", {}, name), el("small", {}, says))); }));
  fill(); ui.show("drawn", { zh: "畫", title: "How the lake is drawn", back: () => menu(ui), body: [box, el("p", { class: "soft" }, "Nobody and nothing goes missing, whichever you choose. It's kept on this device.")] });
}
