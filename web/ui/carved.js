// Lines guests have carved, where they stand (Claude Opus 5.6). A press reads one, and beside one its words are among what's beside you. As in
// words, nobody who has asked for quiet is shown them. And the few words on a lantern out on the water, which whoever set it down was told anybody could read: by a press on it, or beside one that drifts by. Never listed for a page, nor told of.
import { YEAR } from "/shared/clock.js";
import { clearBetween } from "/world/camera.js"; import { lanternUnder } from "/world/pointing.js";
import { el, btn, row, nameOf, aName, theirWords } from "./dom.js";
import { carve, lantern } from "./things.js";
import { personPanel } from "./panels.js";

export const lines = ui => (ui.quiet ? [] : [...ui.live.traces.values()].filter(t => t.kind === "carving" && t.words && !ui.turned?.has(t.by)));
const afloat = ui => (ui.quiet ? [] : [...ui.live.traces.values()].filter(t => t.kind === "lantern" && t.words && !ui.turned?.has(t.by)));
// In the numbers of whoever's looking, which while the hall's up are the hall's or the lake's (Place.look).
const seenAt = (ui, g, p) => ui.place[g.parent === ui.place.left.aboard ? "ofHall" : "ofLake"](p), at = (ui, t) => { const g = ui.place.left.items.get(t.id); return g && seenAt(ui, g, g.position.clone()); };
// It may be a metre and a half from end to end, or a tag over one's head.
const all = (ui, t) => { const g = ui.place.left.items.get(t.id); return !g ? [] : (g.userData.along ?? [[g.position.x, g.position.z]]).map(([x, z]) => seenAt(ui, g, g.position.clone().setX(x).setZ(z))); };
/** How far off somebody at m is from one: along the floor, or under it if it hangs. sought: what they asked to be walked to, and the lake walks them to where it was carved, a step or two from where there was room for it. */
const off = (ui, t, m, sought) => { const g = ui.place.left.items.get(t.id), high = g?.userData.hung ? 4 : 1; if (sought && g && Math.hypot(t.x - m.x, t.z - m.z) < 1.3) return 0; return Math.min(9, ...all(ui, t).map(p => (Math.abs(p.y - m.y) < high ? Math.hypot(p.x - m.x, p.z - m.z) : 9))); };
const begins = s => { const c = [...s]; return c.length < 62 ? s : c.slice(0, 54).join("").replace(/\s+\S*$/, "") + "…"; };
const cap = s => s[0].toUpperCase() + s.slice(1);
export function ago(t, now) { const y = Math.floor((now - t) / YEAR), c = Math.floor(y / 100); return y < 1 ? "this year" : y < 2 ? "a year ago" : y < 100 ? `${y} years ago` : c < 2 ? "a century ago" : `${c} centuries ago`; }

/** What a press along this ray reads, if it's on one, or nearly. b: whoever's there too, who comes first unless the line lies nearer: at their feet, or at your own. */
export function cut(ui, ray, b) {
  const eye = ui.place.camera.position, body = b ? b.pos.distanceTo(eye) : Infinity; let best = null; const seen = p => clearBetween(eye, p.clone().setY(p.y + 0.15)) > 0.9;
  for (const t of lines(ui)) { const hit = ui.place.left.carved.pressed(t.id, ray), far = hit?.p.distanceTo(eye); if (hit && far <= 30 && far <= body && (!best || hit.d < best.d) && seen(hit.p)) best = { d: hit.d, t }; }
  if (!best) best = lanternUnder(ray, afloat(ui).map(t => ({ t, p: at(ui, t) })).filter(x => x.p), b?.pos, seen);
  return best && (() => read(ui, best.t));
}
/** Beside one: how it begins, and a press for the whole of it. */
export function besideCut(ui, m) {
  const had = ui.cutBeside?.[0]?.[3], goes = m.speed > 0.05; let best = null; const sought = ui.live.besides?.found?.[0]?.id; /* what they asked to be walked to, whatever else lies there */ for (const t of lines(ui)) { if (goes && "cut" + t.id !== had) continue; /* none comes up as one walks by */ const d = off(ui, t, m, t.id === sought); if (d < (goes ? 1.8 : 1.3) && (!best || t.id === sought || best.t.id !== sought && d < best.d)) best = { d, t }; }
  if (!best && !goes) for (const t of afloat(ui)) { const p = at(ui, t), d = p ? Math.hypot(p.x - m.x, p.z - m.z) : 9; if (d < 5 && Math.abs(p.y - m.y) < 2 && (!best || d < best.d)) best = { d, t }; }
  const t = best?.t; return (ui.cutBeside = t ? [[theirWords(`“${begins(t.words).replace(/[“”"]/g, "'")}”`), t.kind === "lantern" ? "On a lantern" : "Carved here", () => read(ui, t), "cut" + t.id]] : []);
}
/** One of them, and any that stand so close to it that a finger can't choose between them. */
export function read(ui, t) {
  const lit = t.kind === "lantern", p = at(ui, t), by = (lit ? afloat : lines)(ui).filter(o => o !== t && p && at(ui, o)?.distanceTo(p) < 0.5), now = ui.live.now(), one = t => { const g = ui.live.guests.get(t.by), name = aName(g ? nameOf(g) : t.name ?? "Someone"); return el("div", { class: "said" }, theirWords(t.words), el("small", {}, g ? el("button", { type: "button", class: "plain", onclick: () => personPanel(ui, g, () => read(ui, t)) }, name) : name, " · ", el("span", {}, cap(ago(t.t, now))))); };
  if (lit) return ui.show("cut", { zh: "燈", title: "On a lantern", body: [...[t, ...by].map(one), el("p", { class: "soft" }, "It drifts until the century turns. Press any lantern on the water that has words on it to read them.")], foot: ui.live.me && btn(null, "Set one down yourself", () => lantern(ui)) });
  ui.show("cut", { zh: "刻", title: "Carved here", body: [...[t, ...by].map(one), el("p", { class: "soft" }, "Guests leave a line like this where they stand: in gold in the floor, cut in a stone, or on a tag in the fragrant tree. Press any of them to read it.")], foot: ui.live.me && btn(null, "Carve a line of your own", () => carve(ui)) });
}
