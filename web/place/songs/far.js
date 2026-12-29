// The song stage from far off, for everybody who isn't near it: one small thing in the paint the lake's woodwork has, so that nobody waits for a shader or fetches more than this.
// What it tells is whether there's a song, and how much of it: a cloth for every four beats, in its maker's colours, and lit from within after dark. (Claude Opus 5.6.)
import * as THREE from "three";
import { builtMaterial } from "../built.js";
import { family } from "../arbour/index.js";
import { Bench } from "../small/kit.js";
import { STAGE as S, RIBS, TAU, at, rib, hang, STEP } from "/shared/songstage.js";
import { on, band, lean, mix, COLOURS as C } from "./shape.js";

export function far() {
  const mat = builtMaterial(), group = new THREE.Group(); let silk = null; group.name = "the song stage, far off";
  const add = (k, name) => { const m = new THREE.Mesh(k.geometry(), mat); m.name = name; group.add(m); return m; };
  const d = new Bench(4), disc = (q0, q1, y0, y1, col, flat) => d.grid((s, t) => { const [x, z] = at(s * TAU, mix(q0, q1, t)); return [x, mix(y0, y1, t), z]; }, 24, 1, { col, kind: flat ? 1 : 2, round: true, flat, flip: !flat });
  disc(S.wide, S.wide, -1, S.step, C.STONE); disc(S.r, S.wide, S.step, S.step, C.STONE, true); disc(S.r, S.r, S.step, S.y, C.IVORY); disc(0, S.r, S.y, S.y, C.PALE, true);
  for (let i = 0; i < RIBS; i++) { const a = rib(i); band(d, t => [a, t], t => mix(.36, .17, t ** .7), .14, 9, { col: C.ROSE, edge: 1 }); for (const s of [-1, 1]) band(d, t => [a + lean(i, s, t), t * .93], t => (.17 + .06 * Math.sin(t * Math.PI)) * (1 - .3 * t) * Math.min(1, .12 + (1 - t) * 4), .08, 10, { col: s > 0 ? C.JADE : C.TEAL, edge: 1, face: -.06 }); }
  d.ball([S.x, S.y + S.top - .55, S.z], [.25, .25, .25], 7, 4, { col: [.95, .72, .42], kind: 3 }); add(d, "song dome, far off").castShadow = false;
  let was = ""; const one = { group, show(cloths) {
    const key = cloths.map(c => c?.key ?? "").join(); if (key === was) return; was = key; if (silk) { silk.removeFromParent(); silk.geometry.dispose(); silk = null; } if (!cloths.some(Boolean)) return;
    const k = new Bench(5); cloths.forEach((c, i) => { if (!c) return; const f = family(c.wearing); for (const flip of [false, true]) k.grid((s, t) => on(hang(i) + mix(.035, .965, flip ? 1 - s : s) * STEP, mix(.955, .47 + .22 * s * (1 - s), t), -.2 - .3 * 4 * s * (1 - s) * t + (flip ? .015 : 0)), 5, 4, { col: (s, t) => { const q = f[Math.min(4, Math.floor(t * 5))]; return [q.r, q.g, q.b]; }, kind: 7 }); }); silk = add(k, "song silk, far off");
  } }; return one;
}
