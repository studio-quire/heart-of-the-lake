// A crossed robe and pleated skirt under a long robe open in front, short in its own sleeves, with wide gauze ones beneath.
import { skirts } from "../skirts.js";
import { crossed } from "../crossed.js";
import { sleeves } from "../sleeves.js";

export default {
  waist: 1.105, flare: 1.0, gauze: true, back: 0.044, thick: 0.034, under: -0.014,
  make(T) {
    skirts(T, { open: 0.86 }); T.breast(); crossed(T, { beneath: true });
    T.openRobe([[Math.PI, 1.452, 0.020], [2.4, 1.447, 0.020], [1.95, 1.436, 0.021], [1.62, 1.418, 0.022], [1.34, 1.392, 0.023], [1.12, 1.352, 0.024], [0.98, 1.300, 0.025], [0.90, 1.24, 0.026], [0.86, 1.17, 0.027]]);
    T.sash(0.040); sleeves(T, { gauze: true, over: true });
  },
};
