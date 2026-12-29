// A pleated skirt tied high under the arms, a little open jacket, wide sleeves of gauze, and a gauze shawl.
import { skirts } from "../skirts.js";
import { jacket } from "../cape.js";
import { sleeves } from "../sleeves.js";
import { shawl } from "../shawl.js";
import { bodiceHigh } from "./gown.js";

export default {
  waist: 1.185, flare: 1.1, high: true, gauze: true, shawl: true, back: 0.040, thick: 0.020, under: 0.002,
  make(T) { skirts(T); T.breast(); bodiceHigh(T); jacket(T); T.sash(0.030); sleeves(T, { gauze: true }); shawl(T); },
};
