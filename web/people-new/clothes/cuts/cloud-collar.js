// A crossed robe with wide sleeves, an apron over the skirt, and lying on the shoulders a collar cut like clouds, all of the third word.
import { skirts } from "../skirts.js";
import { crossed } from "../crossed.js";
import { cape } from "../cape.js";
import { sleeves } from "../sleeves.js";
import { KIND } from "../../kinds.js";

export default {
  waist: 1.105, flare: 1.04, back: 0.056, thick: 0.034, under: -0.014,
  make(T) { skirts(T, { apron: 0.68, ribbons: [3.4, 3.0] }); T.breast(); const line = crossed(T); cape(T, line, KIND.clouds); T.sash(0.036); sleeves(T, { begins: -0.03 /* the collar hides where they're sewn in, and any nearer the neck they came through it */ }); },
};
