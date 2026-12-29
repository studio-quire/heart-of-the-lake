// A crossed robe to the knee, its cuffs bound, over trousers gathered into boots: for work, and for the road.
import { skirts } from "../skirts.js";
import { crossed } from "../crossed.js";
import { sleeves } from "../sleeves.js";

export default {
  waist: 1.075, flare: 0.62, long: 0.56, back: 0.030, thick: 0.030, under: -0.014, trousers: true,
  make(T) { skirts(T, { ribbons: [3.9, 3.3], pendant: false, linen: 1.4 }); T.breast(); crossed(T); T.sash(0.030); sleeves(T, { cut: "narrow" }); },
};
