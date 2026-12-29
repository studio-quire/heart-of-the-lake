// The paper lanterns let go from the flying hall as a century turns. Each is lit by somebody up there, waits on a thread at the rim, goes up with all the others,
// hangs over the lake among the stars, and comes down in some later year to whoever's ashore: only they are given what was written on it.
//   {id, kind: "sky", t: lit, goes: let go, x, z: where on the rim, in the hall's own numbers, falls?: {t, until, x, z, y?, side: "hall" | "lake", to, back?}, from: [x, y, z] whose hands it was lit in}   times in ms
// Where one is follows from that and the moment, so that everybody has them all in the same places.
import { hallAt, out, flightAt, nextFlight } from "./rising.js";
import { YEAR } from "./clock.js";

const TAU = Math.PI * 2, clamp = x => Math.min(1, Math.max(0, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const RIM = 15.5, SPOTS = 72;                                                  // how far out they're tied, and to how many places round it
export const spotAt = i => { const a = (i + 0.5) / SPOTS * TAU; return [Math.round(Math.cos(a) * RIM * 100) / 100, Math.round(Math.sin(a) * RIM * 100) / 100]; };
/** The free place nearest to somebody on the hall. taken: [[x, z], ...] */
export function freeSpot(x, z, taken) { let best = null, least = 1e9; for (let i = 0; i < SPOTS; i++) { const p = spotAt(i), d = Math.hypot(p[0] - x, p[1] - z) + (taken.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.6) ? 1000 : 0); if (d < least) { least = d; best = p; } } return best; }

/** While paper lanterns are being spoken of, from two years before the hall lifts by night till three after it's down: "a lantern" may mean either kind, so whoever asks for one
 *  on the water, with words, has to say so (`water`). For anything with words in it that's for one person has to be asked for by a name of its own, skylantern: nothing else
 *  makes one, and it never makes anything else. */
export const spoken = t => { const f = [flightAt(t), flightAt(t - 3 * YEAR), nextFlight(t)].find(f => f?.id === "turn"); return !!f && t > f.lifts - 2 * YEAR && t < f.lands + 3 * YEAR; };

const seedOf = id => { let h = 7; for (const c of String(id)) h = (h * 33 + c.charCodeAt(0)) | 0; return n => { let q = Math.imul(h ^ (n * 0x9e3779b9), 0x85ebca6b); q ^= q >>> 13; q = Math.imul(q, 0xc2b2ae35); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; }; };
// They don't all let go in the same breath.
const late = r => 2600 * r(1) ** 1.5;
const tied = (x, z, r, now) => { const s = now / 1000, up = 1.75 + 0.9 * r(2); return [x + 0.16 * Math.sin(s * 0.7 + r(3) * TAU), 0.6 + up + 0.05 * Math.sin(s * 1.1 + r(4) * TAU), z + 0.16 * Math.cos(s * 0.6 + r(5) * TAU)]; };
/** finds(q): where it's coming down to, for a page, which knows where people are and how high the ground is.  {at: [x, y, z], side: whose numbers those are, tied, k: 0 to 1, how far up it's got, or null when it isn't anywhere} */
export function lanternAt(q, now, finds = q => [q.falls.x, q.falls.y ?? 0.6, q.falls.z]) {
  const r = seedOf(q.id), goes = q.goes + late(r); if (now < goes) { const p = tied(q.x, q.z, r, now), e = q.from ? ease((now - q.t - 1500) / 9000) : 1; return { at: e < 1 ? p.map((v, i) => q.from[i] + (v - q.from[i]) * e + (i === 1 ? 0.9 * Math.sin(e * Math.PI) : 0)) : p, side: "hall", tied: e > 0.97, k: 0 }; }          // out of somebody's hands, to the rim
  // One that's down is told of at once. If nothing has been, for twenty seconds, something went wrong at the lake (it went back a version, say) and nobody was given it: up it goes again.
  let f = q.falls; if (f && !f.back && q.state === "sky" && now > f.until + 20_000) f = { ...f, back: f.until + 20_000 };
  if (f && now >= f.until && !f.back) return { at: finds(q), side: f.side, k: 0, down: true };
  // Straight up and quick at first, with the rest; then slower, wider and wider apart, going round over the lake.
  const free = t => {
    const s = Math.max(0, t - goes) / 1000, q0 = tied(q.x, q.z, r, goes), p = out(hallAt(goes), q0), k = 1 - Math.exp(-(s - 1.6 * (1 - Math.exp(-s / 1.6))) / (130 + 70 * r(6)));
    const wide = 1 - Math.exp(-s / 420), a = Math.atan2(p[2], p[0]) + (r(7) - 0.5) * 1.4 * wide + s * 0.0016 * (0.6 + r(8)) * k, far = Math.hypot(p[0], p[2]) * (1 + 0.15 * k) + (10 + 80 * r(9)) * wide;
    return { at: [Math.cos(a) * far + 0.5 * Math.sin(s * 0.31) * k, p[1] + (62 + 60 * r(11)) * k, Math.sin(a) * far + 0.5 * Math.sin(s * 0.27) * k], k };
  };
  const there = free(now); if (!f || now < f.t || f.side === "hall" && hallAt(now).up) return { ...there, side: "lake" };
  const e = f.back ? ease((f.back - f.t) / (f.until - f.t)) * (1 - ease((now - f.back) / 45_000)) : ease((now - f.t) / (f.until - f.t)), p = finds(q), to = f.side === "hall" ? out(hallAt(now), p) : p; return { at: there.at.map((v, i) => v + (to[i] - v) * (i === 1 ? e : ease(e * 1.15))), side: "lake", k: there.k * (1 - e) };
}
