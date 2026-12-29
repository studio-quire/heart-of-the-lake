// How fast people go on foot: the lake walks them by it (src/lake.js, src/doings.js), and the map in Find tells how long a way is by it.
import { WALK } from "./shore.js";

/** The old take their time: from twenty-eight on a little slower with every year, to not much over half at ninety-two. */
export function paceAt(age, usual = WALK) { const k = Math.min(1, Math.max(0, (age - 28) / 64)); return usual / (1 + 0.9 * k * k * (3 - 2 * k)); }
/** The longest walks are taken at a stride, so that one wait covers them, and a guest who has only so many requests needn't spend another on the last few steps. long: metres. */
export const stride = long => Math.min(2.35, Math.max(WALK, long / 50));
