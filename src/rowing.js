// Going out in the rowing boat together (ask=row): where they meet for it, which way they're taken and when, clear of whoever else is on the water, and what's told of on the way to whoever has it in words. The ways are in shared/rowing.js. (Claude Opus 5.6)
import { WAYS, HOLDS, COMES, GOES, lasts, boatAt, hullAt, passes, pathOf } from "../shared/rowing.js";
import { ferryAt, along, timed, walkLine } from "../shared/shore.js"; import { clock, sky } from "../shared/clock.js";
import { heightAt } from "../shared/land.js"; import { wayTo, canWalk } from "./ground.js"; import { beside } from "./ways.js"; import { anew } from "./telling.js"; import * as rising from "./rising.js";
export { HOLDS };

// Whose water a place is by, for those that have none of their own; and where they come together for it, if it isn't where they are.
const BY = { stage: "terrace", "moon-gate": "terrace", table: "terrace", frame: "terrace", gallery: "terrace", stone: "terrace", lotus: "terrace", round: "terrace", ferry: "terrace", tree: "willows", grotto: "far-pavilion", "pine-ledge": "far-pavilion", balcony: "sleeper", teahouse: "sleeper", songs: "arbour" }, THERE = ["stage", "stone", "tree"];
const LONGEST = 200_000; // to come together, go out and be back
/** Where they come together to go out from a place. Not from the hall if it's in the air, or will be before they're back. */
export function meetsAt(at, t) { const p = WATERS.has(at) || THERE.includes(at) ? at : BY[at] ?? "terrace"; return rising.ABOARD.has(p) && (rising.up(t) || rising.up(t + LONGEST)) ? "far-pavilion" : p; }
const WATERS = new Set(Object.values(WAYS).map(w => w.from));

const built = ([x, z]) => heightAt(x, z) < -0.36; // deeper than one wades, so there are boards or stone over it
const CLEAR = 6, GAP = 2000, MOST = 50_000; // m between the middles of two boats; ms: how much later is tried each time, and how much at the most
/** gs set off from o.place together: {way, since: when they step in, until: when they step out, paths: one each}. The way neither of them went last, if there's another and it's clear. */
export function setsOut(L, gs, at, t, abreast, pace) {
  const water = BY[at] ?? at, ways = Object.keys(WAYS).filter(w => WAYS[w].from === water), last = w => Math.max(...gs.map(g => (g.rowed?.way === w ? g.rowed.t : 0))), here = L.at(gs[0], t), q = L.at(gs[1] ?? gs[0], t), mid = [(here.x + q.x) / 2, (here.z + q.z) / 2];
  const order = ways.map((way, i) => ({ way, i })).sort((a, b) => last(a.way) - last(b.way) || (a.i - b.i) * (clock(t).y % 2 < 1 ? 1 : -1)).map(x => x.way);
  const walks = way => { const line = wayTo(mid, "ground", WAYS[way].step, "ground") ?? walkLine(mid, at, water, WAYS[way].step); return line.map(p => p.slice(0, 2)); };
  // The other boats, from when each comes in till it has gone off again, with anybody still in it or not; and whoever the lake has swimming.
  const boats = [...new Map([...L.here.values()].map(x => x.rowed).filter(r => r?.until + GOES > t).map(r => [r.way + r.since, r])).values()], swims = [...L.here.values()].filter(x => !gs.includes(x) && x.act?.name === "swim" && x.path.at(-1)[2] > t); let best = null;
  for (const way of order) {
    const line = walks(way), there = timed(line, t, pace).at(-1)[2] + 400;
    for (let late = 0; late <= MOST; late += GAP) {
      const since = there + late; let near = Infinity; for (let ms = -COMES; ms < lasts(way) + GOES && near > 1; ms += 700) { const now = since + ms, p = hullAt(way, since, since + lasts(way), now), far = x => Math.hypot(x.x - p.x, x.z - p.z); near = Math.min(near, far(ferryAt(now)) + 2.7 /* its line is near some of theirs, and it never leaves it */, ...boats.map(r => hullAt(r.way, r.since, r.until, now)).filter(Boolean).map(far), ...swims.filter(x => now < x.path.at(-1)[2]).map(x => far(along(x.path, now)) + 2.5)); }
      if (!best || Math.min(near, CLEAR) > Math.min(best.near, CLEAR)) best = { way, line, since, late, near }; if (near >= CLEAR) break;
    }
    if (best.near >= CLEAR) break;
  }
  const { way, line, since, late } = best, until = since + Math.round(lasts(way)), out = pathOf(way, since), step = WAYS[way].step, end = out.at(-1), off = Math.hypot(step[0] - end[0], step[1] - end[1]) || 1, n = [(step[0] - end[0]) / off, (step[1] - end[1]) / off];
  const paths = gs.map((g, i) => { const side = (i % 2 ? 1 : -1) * 0.45 * (1 + Math.floor(i / 2)), own = abreast(line, side, t, pace), p = L.at(g, t); own[0] = [p.x, p.z, t]; own.push([...own.at(-1).slice(0, 2), since]); const land = [step[0] - n[1] * side, step[1] + n[0] * side], up = heightAt(...step) < -0.05 && !built(step) ? [1.4, 2, 2.6].map(d => land.map((v, j) => v + n[j] * d)).filter(p => canWalk("ground", ...p)).at(-1) : null /* where it's in the shallows they got in, they come up out of the water */; return [...own, ...out, ...[[land, until], ...(up ? [[up, until + 1900]] : [])].map(([p, ms]) => [...p.map(v => Math.round(v * 100) / 100), ms])]; });
  for (const g of gs) g.rowed = { way, t, since, until }; return { way, since, until, late, ends: Math.max(...paths.map(p => p.at(-1)[2])), paths, facing: Math.atan2(-n[0], -n[1]) };
}

/** Whether the lake has them out in it, or on the way down to it; and whether they're in it. */
export const out = (g, t) => g.act?.name === "row" && !!g.act.way && t < g.act.until;
export const aboard = (g, t) => out(g, t) && t >= g.act.since;
/** Over the side, and in to where the boat lies, by the water it goes over: back the way it came, or on beside it if that's a good deal shorter. A line, from the boat to dry ground. */
export function swimsIn(g, t) {
  const { way, since, until } = g.act, ms = t - since, all = until - since, back = ms < (all - ms) * 1.6, n = Math.max(2, Math.ceil((back ? ms : all - ms) / 1500)), L = Array.from({ length: n + 1 }, (_, i) => { const p = boatAt(way, back ? ms * (1 - i / n) : ms + (all - ms) * i / n); return [p.x, p.z]; });
  const by = back ? L : beside(L, 1.8).map((p, i) => (i && i < n - 3 ? p : L[i])); return [[...L[0], 0.1], ...by.slice(1).map(p => [...p, Math.max(-0.9, heightAt(...p))]), g.path.at(-1).slice(0, 2)];
}

// What's told of on the way, twice at the most, and nothing they've had lately: they're out there to talk with each other. It has to be what's drawn. All of it begins alike, which is how a page knows to read it out to whoever's listening and not to show it (SEEN, ui.js).
const LOTUS = { spring: "From the boat you can put a hand on the first lotus leaves, lying flat on the water on both sides.", summer: "From the boat the lotus is at your elbow on both sides, leaves and flowers.", autumn: "From the boat you can hear the lotus on both sides: it's over, and the seed-heads rattle.", winter: "From the boat there's nothing to see of the lotus but stalks, each bent its own way." };
const WORDS = {
  falls: lit => `From the boat you can see the waterfall behind the far pavilion, thin enough for the wind to move, and ${lit ? "a little lamplight behind it, where the grotto is" : "the dark behind it, where the grotto is"}.`,
  hall: lit => `From the boat you have the whole hall in front of you across the water, its red floor open to the lake${lit ? ", and every lantern has another hanging under it" : ""}.`,
  face: () => "From the boat you can see all of the sleeper's face, at the end of the lake: a mountain, fast asleep, and smiling a little.",
  gate: lit => `From the boat you see the hall from behind: the round moon gate, and the walk for goodbyes coming out of it over the water${lit ? ", with its lamps lit" : ""}.`,
  town: lit => `From the boat you can see the little town on the north-west shore, under a crag that leans out over it${lit ? ", with lamps in its windows" : ""}.`,
  bridge: lit => `From the boat you can see how low the crooked bridge goes over the lotus, and how often it turns${lit ? ", with a lamp at every corner" : ""}.`,
  wine: lit => `From the boat you could nearly reach the wine boat, with its jars and its two awnings${lit ? ", and a lamp swinging" : ""}.`,
  lilies: (_, season) => LOTUS[season],
};
export const said = (what, t) => (rising.up(t) && ["hall", "gate", "face"].includes(what) ? "" : WORDS[what](sky(t).night > 0.35, clock(t).season));
/** What's to come is put down as they set out, and told if they're in that boat still. */
export function tellsOf(L, g, { way, since, until }) { for (const [i, what] of Object.entries(WAYS[way].tells)) L.store.later(Math.round(since + passes(way, +i)), "passing", { id: g.id, until, sight: what }); }
export function passing(L, g, { until, sight }, t) { if (g.act?.name !== "row" || g.act.until !== until || !L.here.has(g.id)) return; const x = said(sight, t), y = x && anew(g, t, x); if (y) L.news(g, y, { t, wake: true }); }
