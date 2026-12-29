// The flowers in the moon gate: for the one minute of year 22, a thin ring stands in it with a flower for each person in every promise kept
// since the last time. When it's there and how far along it is follows from the clock, so the Worker, the page and a photograph agree.
import { EPOCH, YEAR, CENTURY } from "./clock.js";

export const IN_YEAR = 22;
const CLIMB = 4_000, MEET = 47_000, CLOSE = 55_500;

/** The minute it's there: this century's, whether it's coming, on or gone. {on, from, until, since (when the time before it ended), k: 0 to 1 through it, null while it isn't there} */
export function gateAt(now) {
  const from = EPOCH + Math.floor((now - EPOCH) / CENTURY) * CENTURY + IN_YEAR * YEAR, until = from + YEAR, on = now >= from && now < until;
  return { on, from, until, since: until - CENTURY, k: on ? (now - from) / YEAR : null };
}
/** How far up the ring the two lights are, 0 at the foot to 1 where they meet at the top. */
export const climbed = ms => Math.min(1, Math.max(0, (ms - CLIMB) / (MEET - CLIMB)));
/** When they come to a place on it, in ms from the start. */
export const comesTo = up => CLIMB + (MEET - CLIMB) * up;
export const MEETS = MEET, CLOSES = CLOSE;
/** How far up it a promise is, by when it was made: the oldest at the foot. One made while it's there is at the very top. */
export const heightOf = (t, gate) => Math.min(1, Math.max(0, (t - gate.since) / (gate.from - gate.since)));
/** As many promises as it has room for; past that, the latest. */
export const ROOM = 40;
