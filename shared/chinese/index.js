// Chinese, whole, as web/ui/said.js wants a language: what's said on the page, by the lake, in titles and of bodies.
import { Said, how } from "./how.js";
import { PAGE, TITLES, LOOK, FOLDS, PLACE } from "./page.js";
import { VERSES } from "./verses.js";
import { PAGES } from "./pages.js";
import { LAKE } from "./lake.js";
import { TOUCH } from "./touch.js";
import { SLEEPER, SLEEPS } from "./sleeper.js";
import { FLYING, FLIGHT } from "./rising.js";
import { ARBOUR, VINES } from "./arbour.js";
import { GROTTO, LEDGES } from "./grotto.js";
import { TEAHOUSE, MAP } from "./teahouse.js";
import { TEA, TRAY } from "./tea.js";
import { TRAIL, WAY } from "./trail.js";
import { MADE, DANCES } from "./made.js";
import { SUPPER, TABLE } from "./supper.js";
import { BELL, CORDS } from "./bell.js";
import { STAGE, TUNES } from "./songs.js";
import { THEN } from "./then.js";
import { CHART } from "./chart.js";
import { PAINTING, FLOWERS } from "./painting.js";
import { ROUND, RING } from "./round.js";

export default {
  Said, how, page: [CHART, LEDGES, MAP, TRAY, WAY, DANCES, TABLE, CORDS, TUNES, PAGE, VERSES, PAGES, SLEEPS, VINES, FLYING, THEN, RING, FLOWERS],     /* the later has it where two say one thing: what people find has everyday names, and comes before ours */ lake: [LAKE, MADE, TOUCH, SLEEPER, ARBOUR, GROTTO, TEAHOUSE, TEA, TRAIL, SUPPER, BELL, STAGE, FLIGHT, THEN, ROUND, PAINTING], titles: TITLES, looks: LOOK, folds: FOLDS, places: PLACE, css: "/ui/zh.css",
  within: { do: { Answer: "回一句" } },                   // by the class of what they're in
  own: /^zh/,                                       // what's on the page in this language already, beside the English: enough by itself
  named: ([en, zh], c) => [c.in(zh), en],              // the names offered to somebody new
};
