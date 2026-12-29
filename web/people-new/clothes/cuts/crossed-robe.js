// A crossed collar, wide sleeves of the robe's own silk, a long pleated skirt.
import { skirts } from "../skirts.js";
import { crossed } from "../crossed.js";
import { sleeves } from "../sleeves.js";

export default {
  waist: 1.105, flare: 1.04, back: 0.030, thick: 0.034, under: -0.014,
  make(T) { skirts(T); T.breast(); crossed(T); T.sash(0.036); sleeves(T); },
};
