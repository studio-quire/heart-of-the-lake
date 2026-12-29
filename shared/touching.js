// Things by the lake that answer being touched. What each says is the lake's (src/touch.js); which of its several tellings it is goes
// by the clock, ten years at a time, and the page needs that too, to draw the rope as it lies.
import { YEAR } from "./clock.js";
export const TEN = 10 * YEAR;
export const turnAt = (at, thing, now, of) => { let h = 0; for (const c of at + thing) h = (h * 31 + c.charCodeAt(0)) % 9973; return (Math.floor(now / TEN) + h) % of; };
/** How the rope on the terrace's step lies: drawn tight and jerking, slack, humming, tight, or coiled on the step. */
export const ROPE = ["pulls", "slack", "hums", "tight", "coiled"], ropeLies = now => ROPE[turnAt("terrace", "rope", now, ROPE.length)];
export const RING = { x: 15.05, z: -2.3, y: 0.6 };                                    // the iron ring, let into the terrace's edge
