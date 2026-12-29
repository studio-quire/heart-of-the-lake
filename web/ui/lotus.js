// The great lotus's ribbon, for whoever's under it at the page. (Claude Opus 5.6)
// It hangs over the terrace for one minute in four. So it's offered from when it can be seen coming, and somebody who presses then goes and stands where it'll be, and takes hold as it comes: the lake does the waiting (hang, src/doings.js), and any step of their own ends it.
import { lotusAt, WALK } from "/shared/shore.js";

const UNDER = [7.4, -3.6], SEEN = 44_000, LEAST = 17_000, MOST = 3; // where they stand to take hold; ms: how long before it's there it's in sight; the lake lets nobody take hold with less than fifteen seconds left; how many it carries

/** What's offered of it: "now", "soon", "waits" (they've asked, and stand there), "holds", or null. m: where they are; me: as the lake has them; others: everybody ashore; waits: when it comes that they've asked to wait for. */
export function ribbon(m, me, others, now, waits) {
  const l = lotusAt(now), a = me.act; if (a?.name === "hang") return a.since <= now && now < a.until ? "holds" : null; if (waits && now < waits + 2500) return "waits";
  const way = Math.hypot(m.x - UNDER[0], m.z - UNDER[1]) / WALK * 1000, there = now + way, on = others.filter(g => g.id !== me.id && g.act?.name === "hang" && g.act.until > there).length;
  return l.here ? (l.goes - there > LEAST && on < MOST ? "now" : null) : l.comes - now < SEEN ? "soon" : null;
}

/** What marks the way out of it, which comes before anything else beside them: a phone may have room for one. */
export const OUT = "lotus out";
export function besideLotus(ui, m) {
  const me = ui.me, now = ui.live.now(), W = ui.lotus ??= {}, on = !ui.easy && !ui.place.apart && m.y > -0.5 && m.y < 2.6 && Math.hypot(m.x, m.z) < 17 /* the terrace, and the red floor */ && !["hands", "opera"].includes(me?.act?.name) /* it would let go of whoever they're hand in hand with, or take them off the stage */;
  if (W.comes && now > W.since + 1500 /* the lake's word of where they are comes a moment after its answer */ && (!me || me.stepped || me.act && me.act.name !== "hang")) W.comes = 0; // they've gone off by themselves, or begun something else, and the lake has let it go
  const is = me && ribbon(m, me, [...ui.live.guests.values()], now, W.comes); if (!on && is !== "holds" && is !== "waits") return []; if (is === "holds") W.comes = 0;
  const take = async () => { const l = lotusAt(now), r = await ui.do({ act: "hang" }); if (r.ok && is === "soon") Object.assign(W, { comes: l.comes, since: ui.live.now() }); };
  return is === "now" ? [["The great lotus", "Take hold of the ribbon", take]] : is === "soon" ? [["The great lotus is coming", "Take hold when it's here", take]]
    : is === "waits" ? [["The great lotus is coming", "Don't wait for it", () => { W.comes = 0; ui.do({ drop: "yes" }, { quiet: true }); }, OUT]] : is === "holds" ? [["The ribbon", "Let go", () => ui.do({ act: "stand" }, { quiet: true }), OUT]] : [];
}
