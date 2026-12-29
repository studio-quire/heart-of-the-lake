// 百家衣, A Coat from a Hundred Houses: when it's on. Nothing starts it or stops it: like the light, it follows from the
// moment, so everyone sees the same scene, a past year has the one that was playing, and an agent can be told when to come.
//
// One life in one century. Scene n opens in year 8n - 6, so she's as old as the lake's century is, near enough, and each scene has
// the season and the hour it sings about; between scenes there are four or five quiet years. After the twelfth comes the first.
import { EPOCH, YEAR, CENTURY, clock } from "./clock.js";
import { SCENES as ALL } from "./opera-scenes.js";
import { SEEN } from "./opera-stage.js";

export const TITLE = { zh: "百家衣", en: "A Coat from a Hundred Houses" };
// {n, id, title, zh, year, years, about, dance: [from s, to s] | [], lines: [[s, ms, who, zh, en]]}
export const SCENES = ALL;
export const WHO = { 婆: { zh: "婆婆", en: "Old A-Du" }, 渡: { zh: "阿渡", en: "A-Du" }, 青: { zh: "阿青", en: "A-Qing" }, 滿: { zh: "小滿", en: "Xiaoman" }, 眾: { zh: "眾人", en: "The lakeside" }, 合: { zh: "", en: "" }, 遠: { zh: "遠處", en: "Across the water" } };

const beginsIn = (scene, century) => EPOCH + century * CENTURY + scene.year * YEAR;

// operaAt(now): {playing, scene, began, ends, opens, closes, next: {scene, at} | null}, times in ms.
// `opens` and `closes` are the century's first scene and the end of its last.
export function operaAt(now = Date.now()) {
  if (!SCENES.length) return { playing: false, scene: null, opens: null, next: null };
  const c = Math.floor((now - EPOCH) / CENTURY), opens = beginsIn(SCENES[0], c), last = SCENES.at(-1), closes = beginsIn(last, c) + last.years * YEAR;
  const i = SCENES.findIndex(s => now < beginsIn(s, c) + s.years * YEAR), scene = SCENES[i], began = scene ? beginsIn(scene, c) : null;
  const after = (k, cc) => (k < SCENES.length ? { scene: SCENES[k], at: beginsIn(SCENES[k], cc) } : { scene: SCENES[0], at: beginsIn(SCENES[0], cc + 1) });
  if (scene && now >= began) return { playing: true, scene, began, ends: began + scene.years * YEAR, opens, closes, next: after(i + 1, c) };
  return { playing: false, scene: null, opens, closes, next: scene ? { scene, at: began } : after(SCENES.length, c) };
}
export const yearOf = t => clock(t).of;

// A scene's lines, each with what's to be seen as it begins, if anything is: [{s, who, zh, en, seen?}]. on: how the stage stands; end: what's seen after the last.
export function script(scene) {
  const seen = SEEN[scene.n] || {}, times = {};
  return { on: seen.on, end: seen.end, lines: scene.lines.map(([s, , who, zh, en]) => { const n = (times[zh] = (times[zh] || 0) + 1), see = seen[n > 1 ? `${zh}#${n}` : zh]; return { s, who: WHO[who], zh, en, ...(see && { seen: see }) }; }) };
}
// What's been sung in the last while, for a guest who can't hear it: [{t, who, zh, en, seen?}], oldest first.
export function sungLately(now = Date.now(), back = 60_000) {
  const o = operaAt(now); if (!o.playing) return [];
  return script(o.scene).lines.map(({ s, ...l }) => ({ t: o.began + s * 1000, ...l })).filter(l => l.t <= now && l.t > now - back);
}
