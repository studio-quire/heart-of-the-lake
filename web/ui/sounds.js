// How loud the music is and how loud everything else, each by itself (a guest's wish, 27 December 2026). One press, heard at once, and kept on this device.
import { el } from "./dom.js";
import { menu } from "./panels.js"; import { USUAL } from "./comers.js";

const KINDS = [["music", "The music", "The dance, the opera, ceremonies, the song stage, and what's played at sunset."], ["rest", "Everything else", "Water, wind and birds, footsteps, bells, and the string that sounds when somebody speaks to you."]], STEPS = [[0, "None"], [0.35, "Softer"], [1, "As it is"]];
// Whose coming ashore is heard (comers.js).
const COMES = [["none", "None"], ["family", "Family"], ["all", "Friends too"]];
const at = (ui, kind) => ui.sound.own[kind] ?? (kind === "comes" ? USUAL : 1);
/** For the menu's own line; nothing when both are as they are. */
export const soundsAs = ui => (KINDS.every(([k]) => at(ui, k) === 1) && at(ui, "comes") === USUAL ? null : at(ui, "music") === 0 ? "No music" : "As you've set it");
export function sounds(ui) {
  const parts = [...KINDS.map(k => [...k, STEPS]), ["comes", "Your people coming", "The five words they're wearing, played on strings as they come ashore. Not every time: somebody who's often in and out is only heard now and then. It can be heard behind another page too, though not on a phone, and the page's title says who. Family is whom you've married, and your kin.", COMES]].map(([kind, name, says, choices]) => {
    const id = "sound" + kind, steps = choices.map(([v, words]) => el("button", { type: "button", class: "btn", "aria-pressed": String(at(ui, kind) === v), onclick: () => { ui.sound.level(kind, v); steps.forEach((b, i) => b.setAttribute("aria-pressed", String(choices[i][0] === v))); } }, words));
    return el("div", { class: "row faces", role: "group", "aria-label": name, "aria-describedby": id }, el("span", { "aria-hidden": "true" }, name), ...steps, el("small", { class: "soft", id }, says));
  });
  ui.show("sounds", { zh: "聲", title: "How the lake sounds", back: () => menu(ui), body: [...parts, el("p", { class: "soft" }, "The loudspeaker at the top turns all of it on and off. It's kept on this device.")] });
}
