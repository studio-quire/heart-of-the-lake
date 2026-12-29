// A crossed robe with sleeves like bells under a cloak to the ground.
import { skirts } from "../skirts.js";
import { crossed } from "../crossed.js";
import { sleeves } from "../sleeves.js";
import { cloak } from "../cloak.js";

export default {
  waist: 1.105, flare: 0.66, back: 0.074, thick: 0.034, under: -0.014,
  make(T) { skirts(T, { ribbons: [3.6, 3.2] }); T.breast(); crossed(T); T.sash(0.034); sleeves(T, { cut: "bell" }); return { cape: cloak(T) }; },
};
