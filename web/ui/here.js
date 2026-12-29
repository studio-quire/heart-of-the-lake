// What's round you, in words: where you are as the lake tells it, who's near and which way, and everything there that can be done, the small lights over the lake among it. For whoever can't make it out, or would
// like to read it. It stands still while it's read; "Look again" has it afresh. (Claude Opus 5.6)
import { THINGS } from "/shared/shore.js";
import { el, btn, part } from "./dom.js"; import { placed } from "./plainly.js";
import { SAYS } from "./speaking.js"; import { ENGLISH } from "./listening.js";
import { personPanel } from "./panels.js";
import { TOUCH, whereabouts } from "./touching.js";

const WAYS = ["ahead", "ahead, to the right", "to your right", "behind you, to the right", "behind you", "behind you, to the left", "to your left", "ahead, to the left"], DOES = { dance: "dancing", sit: "sitting", swim: "swimming", kneel: "kneeling", play: "playing" };
/** How far something is and which way, as they're looking: [steps, way]. */
export function whither(ui, x, z) {
  const m = ui.guests.mine, e = ui.place.camera.matrixWorld.elements, [fx, fz] = [-e[8], -e[10]], [dx, dz] = [x - m.x, z - m.z], a = Math.atan2(dz * fx - dx * fz, dx * fx + dz * fz);
  return [Math.round(Math.hypot(dx, dz) / 0.75), WAYS[Math.round(a / (Math.PI / 4) + 8) % 8]];
}
// y: for somebody on another floor, or in the air, or on the hall while it's up: how many steps along the ground is no way to them.
const from = (ui, x, z, y = ui.guests.mine.y) => { const up = y - ui.guests.mine.y; if (Math.abs(up) > 2.2) return up > 0 ? "above you" : "below you"; const [n, way] = whither(ui, x, z); return n < 3 ? "beside you" : `${n} steps ${way}`; };

export async function here(ui, back) {
  const open = ui.sheet?.kind; if (!ui.guests.mine) return; const r = await ui.live.round(), m = ui.guests.mine; if (!m || ui.sheet?.kind !== open /* they've gone on to something else */) return; const L = ui.live, near = [];
  for (const b of ui.guests.all.values()) if (b.g.id !== L.me && !b.g.away && (!b.g.own || b.g.id === "g0") && !ui.turned?.has(b.g.id)) { const d = Math.hypot(b.pos.x - m.x, b.pos.z - m.z); if (d < 26) near.push([d, b]); } near.sort((a, b) => a[0] - b[0]);
  const press = (f, ...what) => el("button", { type: "button", onclick: f }, what), line = (what, small, f, does) => press(f, el("span", { class: "grow" }, what), does && el("small", {}, does), small && el("small", {}, small)), go = f => () => { ui.close(); f(); };
  const people = near.slice(0, 20).map(([, b]) => line([ui.called(b.g), SAYS[b.g.kind] && `, ${SAYS[b.g.kind]}`], from(ui, b.pos.x, b.pos.z, b.pos.y), () => personPanel(ui, b.g, () => here(ui, back)), b.g.act?.ring !== undefined ? DOES.dance : DOES[b.g.act?.name]));
  const reach = (ui.reachable ?? []).filter(o => o[2] && !String(o[3]).match(/^g\d/)).map(([t, what, f]) => line(t, what, go(f)));
  const walks = THINGS.filter(x => x.id !== "stage" && ui.place.within(x.place) && !x.afloat).map(x => [Math.hypot(x.x - m.x, x.z - m.z), x]).filter(([d, x]) => d > x.r && d < 60).sort((a, b) => a[0] - b[0]).map(([, x]) => line(`Walk to ${x.what}`, from(ui, x.x, x.z), go(() => ui.do({ go: x.place }, { quiet: true }))));
  const tame = ui.place.cranes?.userData?.tame, small = TOUCH.filter(t => ui.place.within(t.place) && (t.afloat || !!t.up === (m.y > 2.6 && (Math.hypot(m.x, m.z) < 16 || m.z < -80))) && !(t.place === "moon-gate" && ui.place.bloom?.group.visible)) /* as its light goes (small, ui.js) */.map(t => [t, whereabouts(t, L.now(), tame)]).filter(([, p]) => p && Math.hypot(p.x - m.x, p.z - m.z) < 7.5).map(([t, p]) => line(t.name, from(ui, p.x, p.z), go(() => ui.reach(t))));
  ui.show("here", { title: r?.title ?? "What's round you", back, tall: true, body: [r && ui.lang?.now !== "en" && el("p", { class: "soft" }, ENGLISH), r && el("div", { class: "part", lang: "en" }, r.text.split(/\n{2,}/).map(placed).filter(Boolean).map(t => el("p", {}, t))), people.length ? part("Near you", el("div", { class: "list" }, people)) : el("p", { class: "soft" }, "Nobody's near"), reach.length || walks.length || small.length ? part("What's here", el("div", { class: "list" }, reach, walks, small)) : null, ui.listening.list()], foot: btn(null, "Look again", () => here(ui, back)) });
}
