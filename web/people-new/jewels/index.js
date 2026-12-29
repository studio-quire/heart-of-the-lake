// What's worn in the hair, in the ears, at the throat. Each a file: a function given the jeweller's ways (smith.js), which know where things sit in the hair they
// have (S.seat, seat.js), and { form }, the shape of the body (form.js). Rings go with the hands (hands/).
import { smith } from "./smith.js";
import { seats } from "./seat.js";
import pins from "./pins.js";
import crown from "./crown.js";
import jadePin from "./jade-pin.js";
import flowers from "./flowers.js";
import plumTwigs from "./plum-twigs.js";
import ribbons from "./ribbons.js";
import veil from "./veil.js";
import earrings from "./earrings.js";
import necklace from "./necklace.js";

/** veil: it hangs on the hair's net, so there has to be one. */
export const ORNAMENTS = {
  none: { make() {} }, "gold pins": { make: pins }, crown: { make: crown }, "jade pin": { make: jadePin }, flowers: { make: flowers }, "plum twigs": { make: plumTwigs }, ribbons: { make: ribbons }, veil: { make: veil, veil: true },
};
export const JEWELS = { none: { make() {} }, earrings: { make: earrings }, necklace: { make: necklace }, both: { make: (S, about) => { earrings(S, about); necklace(S, about); } } };

export function setJewels(mesh, m, hand, ornament, jewels, about, seed) { const S = smith(mesh, m, hand, seed, about.L, ornament.is === "none" ? null : seats(mesh, about.L)); ornament.make(S, about); jewels.make(S, about); }
