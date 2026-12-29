// Supper, under the sleeper's east stair (shared/supper.js has when and where). Every evening the small door there opens on a kitchen with nobody in it, and
// the low table's been laid. Nobody fills their own bowl: whoever's there fills another's, by one word or one press; and for whoever's alone, or has been left with an empty one, it's been done while they looked away.
// Nothing's kept of it but a line on their card. Who's at it is on themselves: act {name: "sit", table: which cushion, supper: which evening, cup: since when their bowl's been full}. To a page from
// before this that's somebody sitting with a cup of tea, which will do. The door goes by the clock, so there's nothing to open here: "supper" (due) only tells whoever's there.
import { NAMED, supperAt, SEATS, SUPPER_OPEN, HELPING, TABLE as TABLE_, atTable, full, wayTo } from "../shared/supper.js";
import { dishOf } from "../shared/dishes.js";
import { YEAR, DAY, sky, weather } from "../shared/clock.js";
import { timed, SLEEPER } from "../shared/shore.js";
import { TWO } from "./small.js";
import * as tell from "./telling.js";

export const OPEN = SUPPER_OPEN && SLEEPER;
const LOOKS_AWAY = 6500, LEFT = 20_000, LAST = 9000, NEAR = ["sleeper", "balcony"], DOOR = "sleeper:little door";
const ashore = L => [...L.here.values()].filter(o => !o.leaving), at = L => ashore(L).filter(atTable);
/** For lake.can (doings.js): whether it's on, and whether this one's sitting at it. */
export const on = t => OPEN && supperAt(t).on, sitting = atTable, dines = (g, t) => on(t) && atTable(g) && g.act.supper !== undefined;
const stirring = (L, t) => { const still = L.stillness(t); return o => !o.away && !still(o); };
/** Whoever else is at the table, as this one may be told of them. */
const others = (L, g) => at(L).filter(o => o.id !== g.id && !L.hides(g, o.id)), names = xs => tell.some(xs.map(o => `{${o.id}}`));
const empty = (o, t) => !full(o, t) && !(o.act.cup > t);

// ---- the hour ----

/** How long it is till then, by the peg on the wall; or, while it's on, how much of it is left. */
export function hour(t, g) {
  const s = supperAt(t); if (s.on) return `It goes on for ${tell.lasting(s.until - t)} more.`;
  const k = sky(t), w = weather(t), shows = k.sun > .06 && w.cloud < .7 && w.rain + w.snow < .2, wait = tell.lasting(s.from - t);
  const peg = "Round the corner there's a peg driven into the plaster, and where its shadow comes to in the evening somebody has scratched a bowl with a nail.";
  return `${g ? tell.anew(g, t, peg) || "Round the corner there's the peg, and the scratched bowl." : peg} ${shows ? s.from - t < 100_000 ? `It's nearly there: ${wait}.` : `The shadow has about ${wait} to go.` : `${k.sun > .06 ? "There's no sun just now to throw one" : "It's too dark now for a shadow"}, but it would be about ${wait} from there.`}`;
}
const short = t => `By the shadow of the peg round the corner, it has about ${tell.lasting(supperAt(t).from - t)} to go.`;           // for the page, where the rest is before their eyes, and all of it goes in one caption
// touch="little door"
function door(L, g, t) {
  const s = supperAt(t), warm = t - supperAt(t - 100_000).until, wait = s.from - t;
  if (s.on && L.attached(g)) return `There's a kitchen in there no bigger than a cupboard. The towel on the sill is wringing wet, and the curtain at the back is swinging, and there's nobody there. ${hour(t, g)}`;
  if (s.on) return `The small square door's standing open, against the wall. Behind it there's a kitchen no bigger than a cupboard: a lamp, a black pot with steam coming off it, ladles, a towel over the sill, wringing wet. The curtain at the back is swinging, and there's nobody there. ${place(L, g, t)} ${hour(t, g)} (eat=supper)`;
  const sign = warm >= 0 && warm < 100_000 ? "The brass is still warm." : wait > 300_000 ? "You put an ear to it. There's nothing. It's cold, and smells of washing-up." : wait > 120_000 ? "You put an ear to it. Something's been left on a low heat in there, and ticks." : "It's warm, and smells of onions, and in there the lid of a pot has begun to rattle.";
  if (L.attached(g)) return `The brass plate says SUPPER. ${sign} ${short(t)}`;
  return `Halfway up the wall there's a small square door, shut, with a brass plate on it that says SUPPER. ${sign} ${hour(t, g)}`;
}
const place = (L, g, t) => { const xs = others(L, g); return `Before it there's a low table, laid for six${xs.length ? `, and ${names(xs)} ${xs.length > 1 ? "are" : "is"} at it` : ""}. Somebody has eaten already.`; };
/** touch=…: the small door, or the peg. */
export function touch(L, g, thing, t) {
  const first = !(g.hands?.[`sleeper:${thing}`] > t - 10 * YEAR); (g.hands ||= {})[`sleeper:${thing}`] = t; L.touch(g); expect(L, t);
  const text = thing === "peg" ? supperAt(t).on ? "The shadow's come to the bowl and gone on past it. Round the corner the small door's open. (eat=supper)" : hour(t, g) : door(L, g, t);
  return { text, first };
}

// ---- at the table ----

const TABLE = (g, t) => { return tell.anew(g, t, `It's been used for everything, by the look of it, and it's laid for six, with bowls from six different sets; and somebody has eaten already, and left the bowl scraped clean, and the napkin as it fell. That cushion's been pushed back, and it's still warm.`) || "It's laid for six, and somebody has eaten already."; };
const AWAY = "You look away for a moment, across the court, at nothing much, and when you look back your bowl's full.";
const card = (L, g, n, t, itself) => { if (g.ate === n) return; g.ate = n; const xs = others(L, g), had = `You had supper under the sleeper's east stair${xs.length ? ` with ${names(xs)}` : ""}: `; if (g.saw.at(-1)?.text.startsWith(had)) g.saw.pop(); /* nothing else done since the last: the latest will do */ L.saw(g, `${had}${dishOf(n).short}.`, t, itself); };
const fills = (L, o, from, t) => { const { waits, ...act } = o.act; L.change(o, { act: { ...act, supper: supperAt(t).n, cup: from, key: from } }, t); };

/** On to a cushion: they're on one already, or go over to one. false if there's none. */
function sits(L, g, t) {
  if (atTable(g)) return true; const taken = new Set(at(L).filter(o => o !== g).map(o => o.act.table)), i = SEATS.findIndex((_, i) => !taken.has(i)); if (i < 0) return false;
  const p = L.at(g, t), path = timed(wayTo(p.x, p.z, i, p.y), t, L.pace(g, t)); g.spot = `supper:${i}`;
  L.change(g, { path, place: "sleeper", facing: SEATS[i][2], act: { name: "sit", with: [], since: path.at(-1)[2], until: null, seat: 0.1, table: i } }, t); return true;
}
/** eat=supper: down at the table, whatever the hour. */
export function eat(L, g, t, just) {
  expect(L, t); const hand = L.rites.held(g), with_ = hand ? L.rites.all(hand).map(id => L.here.get(id)).filter(o => o && o !== g && o.engaged === g.engaged && o.place === "sleeper" && !o.away) : []; if (hand) L.rites.leaveOff(g, t); if (g.engaged) return { ok: false, text: "You're in the middle of something with somebody. Supper will wait a little." };
  const was = !just && atTable(g) && !L.walking(g, t); if (!(just || sits(L, g, t))) return stands(L, g, t);
  for (const o of with_) if (!o.engaged) sits(L, o, t);          // who came there hand in hand both sit down
  if (with_.length) { const r = begin(L, g, t); for (const o of with_) if (atTable(o)) { const x = eat(L, o, t, true); L.news(o, x.text, { t, wake: true }); } return r; }
  return begin(L, g, t, was);
}
function begin(L, g, t, was = false) {
  const s = supperAt(t), page = L.attached(g);
  const from = g.act.since, down = was ? "" : "You sit down on one of the cushions, at the low table under the stair. ";
  if (!s.on || s.until - from < LAST) return { ok: true, until: Math.max(t, from) + 500, text: `${was ? "" : "You sit down on the stone, at the low table under the stair. "}There's nothing on it but the rings that bowls have left, and the small door behind it's shut. ${s.on ? "Supper's just over." : page ? short(t) : hour(t, g)}` };
  if (g.act.waits > t) return { ok: true, text: "Your bowl's empty, and somebody will see to it. Nobody fills their own here: one fills another's." };
  if (full(g, t)) return { ok: true, text: `Your bowl's full. ${dishOf(s.n).says}` }; if (g.act.cup > t) return { ok: true, until: g.act.cup + 1000, text: "Your bowl's empty. Look somewhere else for a moment." };
  const near = others(L, g), awake = near.filter(stirring(L, t)), wants = awake.filter(o => empty(o, t) && !L.turned(g, o.id)), tell_ = was ? "" : TABLE(g, t) + " ";
  if (!awake.length) {
    const cup = Math.max(t, from) + LOOKS_AWAY; L.change(g, { act: { ...g.act, supper: s.n, cup, key: cup } }, t); card(L, g, s.n, t);
    if (page) L.store.later(cup, "supper", { id: g.id, of: cup, is: "full" });
    return { ok: true, until: cup + 800, text: `${down}${tell_}${was ? "There's more in the pot. " : ""}${page ? "Your bowl's empty." : `${AWAY} ${dishOf(s.n).says}`}${near.length ? ` ({${near[0].id}} is at the table too, but hasn't stirred for a while.)` : ""}` };
  }
  L.change(g, { act: { ...g.act, supper: s.n, cup: undefined, waits: Math.max(t, from) + LEFT } }, t); L.store.later(Math.max(t, from) + LEFT, "supper", { id: g.id, of: from, is: "left" }); for (const o of awake) L.doings.meet(g, o);
  L.see(awake.map(o => o.id), { line: was ? `{${g.id}}'s bowl is empty again. (fill=${g.id})` : `{${g.id}} sits down to supper with you. Their bowl's empty. (fill=${g.id})`, by: g.id }, Math.max(t, from), true);
  return { ok: true, until: Math.max(t, from) + 800, text: `${down}${tell_}${was ? "" : `${names(near)} ${near.length > 1 ? "are" : "is"} at it with you. `}Your bowl's empty, and nobody fills their own here: one fills another's. ${wants.length ? `{${wants[0].id}}'s is empty too. (fill=${wants[0].id} fills it.)` : "Somebody will see to yours."}` };
}
// No cushion left: a bowl all the same, by the wall.
function stands(L, g, t) {
  const s = supperAt(t); if (!s.on) return { ok: true, text: `There's somebody on every side of the table already. ${hour(t, g)}` };
  L.change(g, { act: { name: "drink", with: [], since: Math.max(t, g.path.at(-1)[2]), until: Math.max(t, g.path.at(-1)[2]) + 5500 } }, t); card(L, g, s.n, t);
  const o = others(L, g).filter(o => !L.turned(g, o.id)).filter(stirring(L, t))[0]; return { ok: true, text: `There's somebody on every cushion. ${o ? `{${o.id}} passes you a bowl over their shoulder, full,` : "There's a full bowl on the sill,"} and you have it standing. ${dishOf(s.n).says}` };
}
/** fill=ID: what one does for another there. */
export function fill(L, g, s, t) {
  const now = supperAt(t); if (/^(me|mine|myself|my bowl|yes|true|1)$/i.test(String(s.arg)) || s.arg === true || s.arg === g.id) { const o = others(L, g).filter(stirring(L, t)).find(o => empty(o, t) && !L.turned(g, o.id)); if (!o || s.arg === g.id || /^(me|mine|my)/i.test(String(s.arg))) return { ok: false, text: `Nobody fills their own here.${o ? ` {${o.id}}'s is empty. (fill=${o.id})` : " Somebody will see to it. (eat=supper sits you down.)"}` }; s = { ...s, arg: o.id }; }
  if (!now.on) return { ok: false, text: `There's nothing to fill it with. The small door's shut. ${hour(t, g)}` };
  if (now.until - t < LAST) return { ok: false, text: "The pot's been scraped, and the lamp's burning low. Supper's nearly over." };
  const r = L.doings.find(g, s.arg), o = r.guest; if (!o) return { ok: false, text: r.why }; if (!atTable(o) || L.hides(g, o.id)) return { ok: false, text: `{${o.id}} isn't at the table.` };
  if (!empty(o, t) || L.turned(g, o.id)) return { ok: true, text: `There's no filling {${o.id}}'s bowl just now.` };
  const sat = atTable(g) ? null : eat(L, g, t); if (sat && !sat.ok) return sat; const when = Math.max(t, g.act?.since ?? t, o.act.since + 1500) + 1200; L.doings.meet(g, o); fills(L, o, when, t); if (o.act.supper !== g.act?.supper && atTable(g)) L.change(g, { act: { ...g.act, supper: now.n } }, t);
  card(L, o, now.n, t); card(L, g, now.n, t); const back = atTable(g) && empty(g, t);
  L.news(o, `{${g.id}} takes your bowl over to the small door, fills it from the pot, and sets it down before you. ${dishOf(now.n).says}${back ? ` Theirs is empty. (fill=${g.id})` : ""}`, { t: when, by: g.id, wake: true });
  L.see(at(L).filter(x => x !== g && x !== o).map(x => x.id), { line: `{${g.id}} fills {${o.id}}'s bowl.`, by: g.id }, when);
  return { ok: true, until: when + 600, text: `${sat && !L.attached(g) ? `${sat.text.replace(/ Your bowl's empty, and nobody.*$/s, "")} ` : ""}You take {${o.id}}'s bowl over to the small door, fill it from the pot, and set it down before them.${back ? " Yours is empty still, and that's for somebody else to see to." : ""}` };
}

// ---- what the clock does ----

/** While there's anybody ashore, the next time the door opens is on the lake's list. */
export function expect(L, t) { if (OPEN && L.here.size && !L.store.hasDue("supper-on") && !L.store.hasDue("supper-off")) { const s = supperAt(t); L.store.later(s.on ? s.until : s.from, s.on ? "supper-off" : "supper-on"); } }
/** The door has opened. Nobody's told but whoever's there. */
export function opens(L, t) {
  const s = supperAt(t + 500); if (!OPEN || !s.on) return; L.store.later(s.until, "supper-off"); const down = at(L), awake = down.filter(stirring(L, t));
  for (const g of down) {
    if (g.away) continue; const alone = !awake.some(o => o !== g && !L.hides(g, o.id)), cup = t + LOOKS_AWAY + 2000; L.change(g, { act: { ...g.act, supper: s.n, ...(alone ? { cup, key: cup } : { cup: undefined, waits: t + LEFT }) } }, t); L.store.later(alone ? cup : t + LEFT, "supper", { id: g.id, of: alone ? cup : g.act.since, is: alone ? "full" : "left" }); if (alone) card(L, g, s.n, t, !stirring(L, t)(g));
    const o = !alone && awake.find(o => o !== g && !L.turned(g, o.id));
    L.news(g, L.attached(g) ? "The shadow's come to the bowl. The small door swings open by itself, and there's nobody there." : `The shadow's come to the bowl. The small door swings open by itself, with a lamp behind it and steam, and there's nobody there. When you look down, the table's been laid: you couldn't say when. ${TABLE(g, t)}${o ? ` Your bowl's empty, and so is {${o.id}}'s. Nobody fills their own here: one fills another's. (fill=${o.id})` : " Your bowl's empty so far."}`, { t, wake: true });
  }
  const rest = ashore(L).filter(o => !atTable(o) && NEAR.includes(o.place) && !L.walking(o, t) && !o.away && !L.rites.riteOf(o)); L.see(rest.map(o => o.id), { line: "Under the east stair the small square door has come open, with a lamp behind it, and there's a smell of supper. (eat=supper)" }, t); for (const o of rest) if (o.hands?.[DOOR] > t - 15 * YEAR) L.wake(o.id);
  // And whoever tried it while it was shut, wherever they've got to: once, that evening, so that nobody has to come back and try. (By requests it's among what they could do: can.)
  for (const o of ashore(L)) if (L.attached(o) && !NEAR.includes(o.place) && !o.away && !L.rites.riteOf(o) && o.hands?.[DOOR] > t - 13 * YEAR && !(o.ate >= s.n - 1)) L.news(o, "It's evening. Across the water, under the sleeper's stair, the small square door has come open.", { t });
}
export function shuts(L, t) {
  for (const g of at(L)) {
    if (g.act.supper === undefined) continue; const { supper, cup, key, waits, ...act } = g.act, idle = L.attached(g) ? Math.max(g.did || 0, g.stirred || 0, g.arrived) : g.seen;
    // Whoever hasn't stirred for a whole day of the sun gets up as the table's cleared, and has their cushion for somebody else.
    if (g.away || t - idle > DAY) { const to = L.freeSpot("sleeper", 2); g.spot = to.key; L.change(g, { path: timed([...wayTo(TABLE_.x - 1.9, TABLE_.z + 2.6, g.act.table).reverse(), to.at], t, L.pace(g, t)), facing: to.facing, act: null }, t); if (!g.away) L.news(g, "The lamp over the table's gone out, and the small door's shut. You've been sitting there since yesterday, so you get up, and leave the cushion for somebody else.", { t }); continue; }
    L.change(g, { act }, t);
    L.news(g, "A long warm breath comes down from somewhere over your head, and the lamp goes out. When you can see again the table's been cleared, and wiped, and there's no cushion under you. The small door's shut." + (g.supperBy ? "" : ` ${NAMED}`), { t, wake: true }); g.supperBy = true; L.touch(g); // whose idea it was, after the first of anybody's
  }
  expect(L, t + 1000);
}
/** What was coming to one of them. */
export function due(L, g, d, t) {
  const s = supperAt(t); if (!g || g.leaving || !atTable(g) || !s.on) return;
  if (d.is === "full") { if (g.act.cup === d.of && L.attached(g)) L.news(g, `${AWAY} ${dishOf(s.n).says}`, { t, wake: true }); if (g.act.cup === d.of) L.store.later(t + 28_000, "supper", { id: g.id, of: d.of, is: "hum" }); return; }
  if (d.is === "hum") { if (g.act.cup === d.of && s.until - t > 15_000 && !others(L, g).length) L.news(g, tell.anew(g, t, "Behind the curtain somebody's washing up, and putting the bowls away, one in another.") || "Behind the curtain somebody's washing up.", { t }); return; }
  if (g.act.cup !== undefined || g.act.since !== d.of) return; fills(L, g, t, t); card(L, g, s.n, t, !stirring(L, t)(g)); L.news(g, `${AWAY} Nobody's owning to it. ${dishOf(s.n).says}`, { t, wake: true });
}

// ---- what's said of it ----

/** For whoever's there, while it's on. */
export function line(L, g, t) {
  if (!OPEN) return ""; const s = supperAt(t); if (!s.on || s.until - t < 20_000) return ""; if (atTable(g)) return "";
  if (NEAR.includes(g.place)) return tell.anew(g, t, `Under the east stair the small square door's open, with a lamp behind it, and there's a smell of supper. ${place(L, g, t)} There's room for you. (eat=supper)`, `supper${s.n}`);
  return "";
}
/** look at=supper */
export const look = (L, g, t) => ({ title: "Under the east stair", text: L.render(supperAt(t).on ? door(L, g, t) : `There's a low table under the sleeper's east stair, with nothing on it, and a pile of flat cushions against the wall. ${door(L, g, t)}`, g) + `\n\n${NAMED}` });
/** What they could do: [{say, send}] */
export function can(L, g, t) {
  if (!OPEN) return []; const s = supperAt(t); if (!s.on || s.until - t < 20_000) return []; const out = [];
  if (g.offeredSupper !== s.n) { g.offeredSupper = s.n; for (const k of Object.keys(g.suggested ?? {})) if (/^(eat|fill)=/.test(k)) delete g.suggested[k]; }           // nothing's offered more than twice, but another evening is another supper
  if (atTable(g)) { const near = others(L, g).filter(stirring(L, t)), o = near.find(o => empty(o, t)); if (o) out.push({ say: `Fill ${L.nameFor(g, o.id)}'s bowl, which is empty. Nobody fills their own here`, send: { fill: o.id } }); if (empty(g, t) && !o) out.push({ say: g.act.cup ? "Have some more" : "Supper's on the table before you. Have some", send: { eat: "supper" } }); return out; }
  if (NEAR.includes(g.place)) out.push({ say: "Sit down to supper under the east stair, where the small door's come open", send: { eat: "supper" } });
  else if (g.hands?.[DOOR] > t - 15 * YEAR && g.ate !== s.n && s.until - t > 2 * TWO) out.push({ say: "Go back to the small door under the sleeper's east stair. It's evening, and it's open", send: { eat: "supper" }, once: true });
  return out;
}
