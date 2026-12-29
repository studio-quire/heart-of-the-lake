// What there is to press at the low table under the sleeper's stair: sit down to supper; fill whoever's bowl is empty; have some more. And what's written small over an empty bowl, so that whoever looks
// into theirs sees that it's another's to fill. (src/supper.js; Claude Opus 5.6.)
import { SUPPER_OPEN, TABLE, HATCH, WALL, SEATS, supperAt, atTable, full } from "/shared/supper.js";
import { el } from "./dom.js";

const empty = (g, now) => atTable(g) && g.path.at(-1)[2] < now && !full(g, now) && !(g.act.cup > now), over = i => { const [x, z] = SEATS[i], d = Math.hypot(x - TABLE.x, z - TABLE.z); return [TABLE.x + (x - TABLE.x) / d * .42, WALL.y + TABLE.h + .13, TABLE.z + (z - TABLE.z) / d * .42]; };
const others = (ui, now) => [...ui.live.guests.values()].filter(g => g.id !== ui.live.me && atTable(g) && !g.away && !g.still && !ui.turned?.has(g.id) && g.path.at(-1)[2] < now), fill = (ui, id) => ui.do({ fill: id }, { quiet: true });
const LAID = "The table's been laid for six, with bowls from six different sets. Somebody has eaten already, and left the bowl scraped clean, and the napkin as it fell.";
const HERE = "Under the east stair the small square door's open, with a lamp behind it, and there's a smell of supper.";

/** The buttons beside whoever's there. While it's on they're for anybody on the court: it's three minutes in twelve, and the table's at the edge of what one sees on coming, or past it. */
export function besideSupper(ui, m) {
  if (!SUPPER_OPEN || !ui.live.supper || m.y > 2.6 || !ui.place.within("sleeper")) return []; const now = ui.live.now(), s = supperAt(now), on = s.on && s.until - now > 9000, me = ui.me, far = Math.min(Math.hypot(m.x - TABLE.x, m.z - TABLE.z), Math.hypot(m.x - WALL.x + 1, m.z - HATCH.z)), eat = quiet => () => ui.do({ eat: "supper" }, { quiet });
  if (atTable(me)) {
    if (on && me.path.at(-1)[2] < now && now - s.from > 2500 && ui.laidSaid !== s.n) { ui.heardOnly(ui.laidSaid === undefined ? LAID : "It's laid for six, and somebody has eaten already."); ui.laidSaid = s.n; }          // whoever sees has it before them
    if (!on || me.path.at(-1)[2] > now) return []; const whose = others(ui, now).filter(g => empty(g, now)).sort((a, b) => a.act.since - b.act.since)[0];
    return whose ? [[[ui.called(whose), " has an empty bowl"], "Fill it for them", () => fill(ui, whose.id), "fill" + whose.id]] : !empty(me, now) || me.act.waits > now ? [] : me.act.cup ? [["There's more in the pot", "Have another bowl", eat(true)]] : me.act.supper === undefined ? [["Supper's on the table", "Have some", eat(true)]] : [];
  }
  if (on && me.place === "sleeper") comeUpon(ui, m, s, now);
  return on ? me.place === "sleeper" ? [["Supper's on the table", "Sit down to it", eat(true)]] : [] : far < 2.6 ? [["The low table", "Sit down", eat(false) /* and be told how long it'll be */]] : [];
}
// Whoever's standing about on the court is turned to it once, unless they're looking about for themselves; and told, if they've come since it opened (whoever was there then has heard: src/supper.js, opens).
function comeUpon(ui, m, s, now) {
  const came = ui.me.path.at(-1)[2], stood = now - Math.max(came, s.from), up = ui.me.path.length > 6 && came > s.from; // they're looking up at the sleeper first (Camera.lookUp), and are turned round meanwhile
  if (ui.supperSeen === s.n || ui.me.act || m.speed > .05 || ui.cam.mode !== "self" || ui.sheet || ui.rite || ui.attending || stood < (up ? 3200 : 1200)) return;
  if (ui.supperTurned !== s.n) { ui.supperTurned = s.n; ui.cam.glance(TABLE.x + .7, TABLE.z - .3); } if (up && stood < 7600) return;
  ui.supperSeen = s.n; if (came > s.from + 500) ui.caption({ en: HERE, told: true, ms: 5000 });
}
/** Over the bowls, for whoever's sitting there: a press on another's empty one fills it, and over one's own is whose it is to fill. root: what the lights over things are in. Every frame. */
export function bowls(ui) {
  const now = ui.live.now(), me = ui.me, sits = SUPPER_OPEN && ui.live.supper && ui.cam.mode === "self" && !ui.sheet && !ui.rite && me && atTable(me) && me.path.at(-1)[2] < now && supperAt(now).on && supperAt(now).until - now > 9000; const tags = (ui.bowls_ ??= new Map());
  const all = sits ? others(ui, now) : [], want = new Map(all.filter(g => empty(g, now)).map(g => [g.id, [g.act.table, ["Fill ", ui.called(g), "'s bowl"], () => fill(ui, g.id)]])); if (sits && all.length && empty(me, now) && me.act.waits > now) want.set(me.id, [me.act.table, all.length > 1 ? ["Yours, for one of the others to fill"] : ["Yours, for ", ui.called(all[0]), " to fill"], null]);
  for (const [id, o] of tags) if (!want.has(id) || want.get(id)[0] !== o.i || !!want.get(id)[2] !== o.does || o.n !== all.length) { ui.keeps ? ui.keeps(ui.bowlsIn, () => o.e.remove()) : o.e.remove(); tags.delete(id); }
  if (want.size && !ui.bowlsIn) ui.around0.after((ui.bowlsIn = el("div", { class: "sparks" })));
  let first = true;                                                         // the others' lights say whose they are under the pointer, or it's all words and no table
  for (const [id, [i, words, does]] of want) {
    let o = tags.get(id); if (!o) { const e = does ? el("button", { type: "button", class: "spark mote bowl", onclick: does }, el("span", {}, ...words)) : el("div", { class: "spark mote by bowl theirs", "aria-hidden": "true" }, el("span", {}, ...words)); ui.bowlsIn.append(e); tags.set(id, (o = { e, i, does: !!does, n: all.length })); if (!does) ui.heardOnly("Your bowl's empty. Nobody fills their own here: one fills another's."); }
    if (does) { o.e.classList.toggle("by", first); first = false; }
    const c = ui.place.camera, q = c.position.clone().set(...over(i)).project(c), shown = q.z < 1 && Math.abs(q.x) < .97 && Math.abs(q.y) < .9; o.e.hidden = !shown; if (shown) o.e.style.transform = `translate(${((q.x * .5 + .5) * innerWidth).toFixed(1)}px, ${((.5 - q.y * .5) * innerHeight).toFixed(1)}px) translate(-50%, -50%)`;
  }
}
