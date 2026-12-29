// Among the lamps behind the sleeper's doors, at the page: a hand up for whichever comes down, or for one of one's own, by whose name is on it beside one's own. (Claude Opus 5.6)
import { el, aName } from "./dom.js";

const small = () => innerWidth <= 760, up = (ui, f) => ui.do({ touch: "lamps", ...f });
/** What there is to press in there. ui.ownLamps: theirs, as the lake last told them (src/sleeper.js); a phone has room for one button, which then asks which. */
export function besideLamps(ui) {
  const any = () => up(ui), one = () => choose(ui), own = ui.ownLamps?.length > 0;
  return !own ? [["The lamps", "Put up a hand for one", any]] : small() ? [["The lamps", "Put up a hand", one]] : [["The lamps", "Put up a hand for one", any], ["Your own lamps", "Bring one down", one]];
}
function choose(ui) {
  const press = f => () => { ui.close(); up(ui, f); };
  ui.show("lamps", { zh: "燈", title: "Among the lamps", clear: true, body: [el("div", { class: "list" }, ui.ownLamps.map(x => el("button", { type: "button", onclick: press({ with: x.id }) }, el("span", { class: "grow" }, "The one you lit with ", aName(x.name)))))], foot: el("button", { type: "button", class: "main", onclick: press() }, "Whichever comes down") });
}
