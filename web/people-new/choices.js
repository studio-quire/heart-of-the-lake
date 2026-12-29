// From everything a guest can choose (shared/body.js) and every word they can wear, to what makes it here. Each part keeps its own table, next to what it
// makes, so that nobody shares a file: an entry is made ({ make, file, or whatever that part wants }), made but not good yet ({ ..., rough: why }), or a
// stand-in ({ like: another id, or a function of their build giving one }). Nothing chosen is ever an error: what isn't there falls back to the nearest.
import { CHOICES } from "../../shared/body.js";
import { FACES, PAINTS, SKINS } from "./faces/index.js";
import { STYLES, BEARDS } from "./hair/index.js";
import { ORNAMENTS, JEWELS } from "./jewels/index.js";
import { CUTS, SHOES, BESIDES as WORN } from "./clothes/index.js";
import { HANDS, BESIDES as HELD } from "./hands/index.js";
import { FIGURES, BORDERS, GROUNDS, BESIDES as WEATHER } from "./weave/index.js";

const TABLES = { face: FACES, paint: PAINTS, hair: STYLES, beard: BEARDS, ornament: ORNAMENTS, jewels: JEWELS, cut: CUTS, shoes: SHOES, hands: HANDS };

export const tableOf = (kind) => TABLES[kind];
/** What makes `id`, following stand-ins; `is` is the id it came to. */
export function find(table, id, build = {}) { for (let n = 0; n < 6; n++) { const x = table[id]; if (!x) break; if (!x.like) return { ...x, is: id }; id = typeof x.like === "function" ? x.like(build) : x.like; } const [is, x] = Object.entries(table).find(([, x]) => !x.like); return { ...x, is }; }
/** Everything somebody's made with. as: by other names than a guest can say, for our own pictures ({ hair: "piled", cut: "gown", face: "heart" }). */
export const chosen = (build, as = {}) => Object.fromEntries(Object.entries(TABLES).map(([k, t]) => [k, find(t, as?.[k] ?? build[k], build)]));

/** What's still to make: { part: { kind: { made: [], rough: [[id, why]], left: [] } } }. */
export function left() {
  const say = (table, ids) => { const o = { made: [], rough: [], left: [] }; for (const id of ids) { const x = table?.[id]; if (table && x === undefined) o.left.push(id); else if (x?.like || x?.wants) o.left.push(id); else if (x?.rough) o.rough.push([id, x.rough]); else o.made.push(id); } return o; };
  const by = (kinds) => Object.fromEntries(kinds.map((k) => [k, say(TABLES[k], CHOICES[k].map((c) => c.id))])), all = (t) => say(t, Object.keys(t));
  return {
    faces: { ...by(["face", "paint"]), skin: say({ ...Object.fromEntries(CHOICES.skin.map((c) => [c.id, {}])), ...SKINS }, CHOICES.skin.map((c) => c.id)) },
    hair: by(["hair", "beard", "ornament"]),
    clothes: { ...by(["cut", "shoes"]), besides: all(WORN) },
    silk: { ...by(["hands", "jewels"]), figures: all(FIGURES), borders: all(BORDERS), besides: all({ ...HELD, ...WEATHER, grounds: GROUNDS }) },
  };
}
