// What the sleeper across the water is doing, worked out from what the lake says and what people are doing, so every page and every
// photograph has it the same: their doors, open while the lake says so, and their eyes. Whoever bows there, dances or makes a promise is
// looked at, and a bow is bowed back to. For a wave, or a cheer, one eye.
import { hallAt, ABOARD } from "/shared/rising.js";
import { SUPPER_OPEN, supperAt } from "/shared/supper.js"; import { tellSupper } from "./supper.js";
const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const WAKES = new Set(["bow", "dance", "vow", "kneel", "kiss", "ring"]), PEEKS = new Set(["wave", "clap", "cheer", "jump"]), THERE = new Set(["sleeper", "balcony"]), LINGER = 6500;
/** live: {guests: Map, gate}. Call before the place is told the moment. */
export function tellSleeper(place, live, now) {
  tellSupper(place, live, now);
  const G = place.gate, s = live.gate; if (!G) return; G.wants.open = s && now >= s.t && now < s.until ? 1 : 0; G.ajar(!!s?.inside && now > s.t + 1500 && now < s.until - 5000); if (G.lit !== (s?.lamps ?? 0)) G.count((G.lit = s?.lamps ?? 0));
  // A lamp that's come down on its string to somebody's hand, for everybody there to see: up to four at once.
  const down = []; for (const g of live.guests.values()) { const a = g.act, p = g.path?.at(-1); if (a?.name === "lamp" && p && now > a.since && now < a.until && down.length < 4) down.push({ i: a.lamp, own: a.own, x: p[0] + Math.sin(g.facing) * 0.52, z: p[1] + Math.cos(g.facing) * 0.52, k: smooth(0, 2.4, (now - a.since) / 1000) * (1 - smooth(-2, 0, (now - a.until) / 1000)) }); } G.down(down);
  let both = false, one = false, nod = false, x = 0, n = 0;
  for (const g of live.guests.values()) {
    const a = g.act; if (!THERE.has(g.place) || !a || !(WAKES.has(a.name) || PEEKS.has(a.name)) || now < a.since + 900 || a.until && now > a.until + LINGER) continue;
    if (WAKES.has(a.name)) both = true; else one = true; if (["bow", "vow"].includes(a.name) && now > a.since + 5200 && now < a.since + 8000) nod = true; const p = g.path?.at(-1); if (p) { x += p[0]; n++; }
  }
  // The hall comes up level with him once in a flight: he wakes for it, slowly, and looks whoever's on it in the face; nods; and lets one eye close as it turns for home.
  const up = hallAt(now).flight, f = up?.id === "turn" ? null : up, met = f ? (now - f.face) / 1000 : -1, last = f ? (now - f.leaves) / 1000 : 1; G.wants.level = met > -1 && last < 5; if (G.wants.level) { both = last < 0; one = last >= 0; nod = met > 15 && met < 18.5 || [...live.guests.values()].some(g => g.act?.name === "bow" && ABOARD.has(g.place) && now > g.act.since + 2600 && now < g.act.since + 5400); x = 0; n = 1; }
  // By night it only goes by, and he sleeps on, for all that anybody does: but as the lamplight comes to his face there's a smile in it, and it's gone again after.
  const by = up?.id === "turn" && now > up.face - 6000 && now < up.leaves + 4000; G.wants.dreams = by || SUPPER_OPEN && live.supper !== false && supperAt(now).on ? 1 : 0; /* whatever it is they're having under the stair, he can smell it */ if (by) both = one = nod = false;
  G.wants.awake = both || one ? 1 : 0; if (both || one) G.wants.one = both ? 0 : 1; if (both && G.one) G.one = 0; G.wants.nod = nod ? 1 : 0; if (n) G.look(x / n);
}
