// A long robe, plain in its lines and close at the waist: wrapped over, its collar running on down the front in one band to the hem; sleeves like bells.
import { skirts } from "../skirts.js";
import { crossed } from "../crossed.js";
import { sleeves } from "../sleeves.js";

export default {
  waist: 1.075, flare: 0.40, long: 0.965, widths: 2, back: 0.030, thick: 0.030, under: -0.014,
  make(T) { skirts(T, { seam: true, ribbons: [2.9, 2.5], pendant: false, linen: 1 }); T.breast(); crossed(T); T.sash(0.030); sleeves(T, { cut: "bell" }); },
};
