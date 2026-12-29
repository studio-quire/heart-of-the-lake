// Faces. Each is one person as a painter drew them at about twenty-two and at eighty-five (parts/NAME.bin and .webp), on a
// skin whose points are the same for everybody, so any skin, eyes and feeling go on any of them, and any fullness of flesh (head.js).
//   file: its name in parts/. brother: the same face in heavier bones, for whoever is that heavily built, or bearded.
import { heavy } from "../../people/shape.js";
export { setHead, settle } from "./head.js";

const kind = (name) => ({ file: name, brother: name + "-brother" });
/** Every face that can be chosen (choices.js). */
export const FACES = Object.fromEntries(["oval", "long", "round", "square", "heart", "hawk", "broad", "gentle", "keen", "moon", "craggy", "merry"].map((n) => [n, kind(n)]));

/** How far on its way to its old head a face's form is at twenty (person.js, lifetime): hardly at all. Nobody has a line at twenty but a smile's; those come with the years, and what makes a face grown and not a child's is bone: a longer jaw, brow, nose. Where a head was drawn without enough of it, it's made partly from another's, not given wrinkles. */
const YOUNG = { "broad-brother": 0.22, "moon-brother": 0.24, "heart-brother": 0.20, "oval-brother": 0.18 };
export const atTwenty = (file) => YOUNG[file] ?? 0.04;
/** How much of its cheek a face goes without (head.js). Some were drawn very full, and have a little less, unless their figure's a full one; the long spare ones have a little more, as the hollow under a cheekbone is years. */
export const SPARE = { "broad-brother": 1.5, "moon-brother": 1.1, "heart-brother": 0.3, "oval-brother": 0.3, broad: 0.2, moon: 0.2, oval: -0.45, craggy: -0.75, keen: -0.3, long: -0.3, hawk: -0.2, "keen-brother": -0.2, "craggy-brother": -0.4, "square-brother": -0.2 };
export { heavy };
/** The face as they have it: by today's own sum of how heavy their bones are, so that nobody changes sides. */
export const theirs = (face, build) => (face.brother && heavy(build) > 0.201 ? { ...face, file: face.brother, kin: "brother" } : face);

export const PAINTS = { none: {}, petals: {}, pearl: {}, moon: {}, rouge: {}, opera: {} }; // paint.js, `painted`
/** Skins are a colour on any face; freckles are in paint.js too. */
export const SKINS = {};
