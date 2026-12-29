// The three things to do with words, as panels: games(ui) puts them in the menu.
import { Verse } from "./verse.js";
import { Sleeves } from "./sleeves.js";
import { Dictionary } from "./dictionary.js";
import { el } from "/ui/dom.js";

export function games(ui) {
  document.head.append(el("link", { rel: "stylesheet", href: "/games/games.css" }));
  ui.panel("verse", { zh: "缺字", en: "A missing word", make: ui => new Verse(ui) });
  ui.panel("sleeves", { zh: "舞袖", en: "Dance a poem back", clear: true, make: ui => new Sleeves(ui) });
  ui.panel("dictionary", { zh: "湖典", en: "The dictionary", make: ui => new Dictionary(ui) });
  // When somebody has said yes to dancing it and you're both standing there, it opens by itself.
  ui.live.addEventListener("sleeves", e => { const x = e.detail; if (x.begun && x.people.length > 1 && x.people.includes(ui.live.me)) ui.unasked(() => ui.open("sleeves")); });
}
