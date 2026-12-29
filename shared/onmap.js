// How a spot at the lake is told of, for the map in the tea house: which of the lake's own places it's by, how far and which way; and what's written on the map of all that somebody
// wrote. The lake says it to guests (src/teahouse.js) and the page on the sheet (web/ui/teahouse.js). (Claude Opus 5.6.)
import { place, THINGS } from "./shore.js";

export const WAYS = ["south", "south-east", "east", "north-east", "north", "north-west", "west", "south-west"];
export const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const way = (a, b) => WAYS[((Math.round(Math.atan2(b.x - a.x, b.z - a.z) / (Math.PI / 4)) % 8) + 8) % 8];
/** “62 metres north-west of here”. */
export const whichWay = (from, to) => { const d = far(from, to); return d < 2 ? "right here" : `${Math.round(d)} metres ${way(from, to)} of here`; };
/** “by the stone”, “20 metres east of the willow hills”. spot: {x, z, place}, place being the lake's own that's nearest. */
export function whereabouts(spot) {
  const p = place(spot.place) ?? place("terrace"), near = [p, ...THINGS.filter(t => t.place === p.id && t.x !== undefined && !["stage", "map"].includes(t.id))].sort((a, b) => far(a, spot) - far(b, spot))[0], d = far(near, spot), name = near.name ?? near.what;
  return d < 4 ? `by ${name}` : `${Math.round(d)} metres ${way(near, spot)} of ${name}`;
}
/** What's written on the map: up to the first stop, if that comes soon enough for a name. */
export function called(words) {
  const w = String(words ?? "").replace(/\s+/g, " ").trim(), m = w.match(/^(.{2,40}?)\s*(?:[:;,!?。，：；！？、—–]|\.(?=\s|$)|\s-\s)/u); if (m) return m[1];
  if ([...w].length <= 32) return w; const cut = [...w].slice(0, 30).join(""); return `${cut.includes(" ") ? cut.replace(/\s+\S*$/, "") : cut}…`;
}
