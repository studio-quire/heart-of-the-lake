// Timing: how a move starts, goes and stops. Times in seconds.
import { clamp, lerp } from "../maths.js";

/** One move from 0 to 1, begun at `from` and lasting `takes`: a single hump of speed, fastest a little before the
 *  middle, as people's reaches are. */
export const move = (t, from, takes) => { let u = clamp((t - from) / takes); u = u * (1.14 - 0.14 * u); return u * u * u * (10 + u * (6 * u - 15)); };
/** 0 to 1 and back: up from a over `up`, down from b over `down`. */
export const there = (t, a, up, b, down) => move(t, a, up) * (1 - move(t, b, down));
/** A push the other way before, or a carrying past after: one smooth bump of height 1 between a and b, its top at `top` of the way. */
export const nudge = (t, a, b, top = 0.4) => { const u = (t - a) / (b - a); if (u <= 0 || u >= 1) return 0; const p = Math.log(0.5) / Math.log(top), s = Math.sin(Math.PI * Math.pow(u, p)); return s * s; };
/** What's left ringing after a stop at `from`: goes past and comes back, dying away. */
export const ring = (t, from, period = 0.7, dies = 0.3) => { const u = t - from; return u <= 0 ? 0 : Math.sin((u / period) * Math.PI * 2) * Math.exp(-u / dies); };

/** Values at times, [[t, v], ...]: runs through the ones between without stopping unless it turns round there; still at both ends. */
export function keys(t, rows) {
  const n = rows.length;
  if (t <= rows[0][0]) return rows[0][1];
  if (t >= rows[n - 1][0]) return rows[n - 1][1];
  let i = 0; while (t > rows[i + 1][0]) i++;
  const slope = (j) => {
    if (j === 0 || j === n - 1) return 0;
    const a = (rows[j][1] - rows[j - 1][1]) / (rows[j][0] - rows[j - 1][0]), b = (rows[j + 1][1] - rows[j][1]) / (rows[j + 1][0] - rows[j][0]);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const h = rows[i + 1][0] - rows[i][0], u = (t - rows[i][0]) / h, v = 1 - u;
  return rows[i][1] * v * v * (1 + 2 * u) + slope(i) * h * u * v * v + rows[i + 1][1] * u * u * (3 - 2 * u) - slope(i + 1) * h * u * u * v;
}

/** Chance that's the same whenever it's asked: 0 to 1 for a whole number and somebody's seed. */
export const chance = (i, seed) => { const s = Math.sin((i + seed * 91.7) * 269.5) * 43758.5453; return s - Math.floor(s); };
/** Slow wandering between -1 and 1. */
export const drift = (t, seed) => {
  const at = (i) => chance(i, seed + 0.37) * 2 - 1, i = Math.floor(t), f = t - i;
  return lerp(at(i), at(i + 1), f * f * f * (f * (f * 6 - 15) + 10));
};
/** Something chosen every `every` seconds or so (never on the dot), held, and gone over to in `takes`.
 *  value(i) for the i-th choice. Gives a number that moves only when the choice does. */
export function choices(t, seed, every, takes, value) {
  const x = t / every + seed * 7.3, i = Math.floor(x), at = 0.12 + 0.7 * chance(i, seed + 0.11); // when in this stretch the change comes
  return lerp(value(i - 1), value(i), move((x - i) * every, at * every, takes));
}
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
