// What people wear on the body, cut to anybody's measure. A cut is a file in cuts/: how high its waist is (of 1.70 m) and how wide its skirt; whether its
// wide sleeves are gauze; and make(T), which lays it on with the tailor's ways (tailor.js) and the pieces cuts share (skirts, crossed, cape, cloak, shawl, sleeves, legs).
//   back: how far off the body long hair lies, to clear it. thick: how far out hanging cloth keeps, above the breast. under: how far the shared skin of
//   the chest stands off, or in, beneath it. shawl: a gauze shawl on its own net. trousers: they're worn, with boots.
// Five words: bodice (robe and cape), sleeves, trim, ribbon, skirt.
import { tailor } from "./tailor.js";
import { slippers } from "./feet.js";
import { legs } from "./legs.js";
import crossedRobe from "./cuts/crossed-robe.js";
import courtRobe from "./cuts/court-robe.js";
import gown from "./cuts/gown.js";
import straightRobe from "./cuts/straight-robe.js";
import shortRobe from "./cuts/short-robe.js";
import cloudCollar from "./cuts/cloud-collar.js";
import cloak from "./cuts/cloak.js";
import highGown from "./cuts/high-gown.js";
import bareShoulders from "./cuts/bare-shoulders.js";

/** Every cut that can be chosen, and what stands in for it till it's made (choices.js). */
export const CUTS = {
  "crossed robe": crossedRobe, "court robe": courtRobe, "high gown": highGown, "bare shoulders": bareShoulders,
  "straight robe": straightRobe, "cloud collar": cloudCollar, "short robe and trousers": shortRobe, "travelling cloak": cloak,
  gown, // ours, and nobody can choose it by this name: the one the look was found with
};
export const SHOES = { slippers: { make(T, trousers) { if (!trousers) slippers(T); legs(T, { trousers }); } }, bare: { make(T, trousers) { legs(T, { trousers, bare: true }); } } };
/** What isn't chosen but has to be there, and isn't yet. */
export const BESIDES = {};

/** Dressed; gives what the nets need to know (cloth.js), and whether anything of it is seen through. */
export function dress(mesh, m, hand, form, cut, shoes = SHOES.slippers) {
  const T = tailor(mesh, m, form, hand, cut), more = cut.make(T) ?? {}; shoes.make(T, !!cut.trousers); return { skirt: T.skirt, cape: more.cape ?? null, shawl: !!cut.shawl, back: cut.back, gauzy: !!(cut.gauze || cut.shawl) };
}
