// Everything that stands still, as one list of vertices with its chunks marked, and every fire's light.
import { Kit } from "./kit.js";
import { bracketSet, corbel, spandrel, railBay, railPost, leaf, sconce, hanging, bell, candelabrum, C } from "./joinery.js";
import { HALL, BLOSSOM } from "./plan.js";
import { carps } from "./carp.js";
import { greatRoof } from "./roof.js";
import { hall, fires } from "./hall.js";
import { terrace, dish, columns, furnish, homes } from "./terrace.js";
import { stones } from "./stele.js";
import { walks, boats, blossomBoats, awningBoat, farPavilion, huts, BOAT_AWNING } from "./water.js";

export function parts(k) {
  k.part("setA", q => bracketSet(q, C.blue, C.green)); k.part("setB", q => bracketSet(q, C.green, C.blue)); k.part("corner", q => bracketSet(q, C.blue, C.green, true));
  for (const [n, reach] of [["L", 1.02], ["M", 0.66], ["S", 0.42]]) { k.part("corbelA" + n, q => corbel(q, C.blue, C.green, reach)); k.part("corbelB" + n, q => corbel(q, C.green, C.blue, reach)); }
  k.part("spandrel", spandrel); k.part("rail", railBay); k.part("post", railPost); k.part("leaf", q => leaf(q, (4.2 - HALL.r * 2) / 4, HALL.beam - 0.38 - 0.76 - 0.055)); k.part("sconce", sconce); k.part("candelabrum", candelabrum); k.part("hanging", hanging); k.part("bell", bell);
}
// A piece at a time, for a page that has other things to do (web/place/pieces.js).
export function* building(detail = 2) {
  fires.length = 0; const k = new Kit(11, detail); for (const make of [parts, terrace, columns, hall, k => { k.chunk("roof"); greatRoof(k); }, furnish, stones, dish, carps, walks, boats, blossomBoats, farPavilion, huts, awningBoat]) { make(k); yield; } homes.awning = BOAT_AWNING; homes.blossom = BLOSSOM.tree;
  return { ...k.done(), fires, bells: k.bells, homes };
}
export function build(detail) { const g = building(detail); for (;;) { const r = g.next(); if (r.done) return r.value; } }
