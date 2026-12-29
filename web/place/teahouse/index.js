// The tea house in the town across the water. Nobody who's far off pays for it: till somebody comes near, what stands there is the painted house that always did (town.js), and none of this
// is fetched, on any machine that's slow or small (Place.toTea). It wears the hall's own paint, so nothing has to be built for it but the map's and the cloth's. (Claude Opus 5.6.)
import * as THREE from "three";
import { U, paint } from "../gl.js";
import { pavilionPaint } from "../pavilion/paint.js";
import { HOUSE, ROOM, PORCH, STOVE, LAMP, MAP, POLE, into, out } from "/shared/teahouse.js";
import { build } from "./build.js";
import { draw, SIZE } from "./map.js";
import { smoke } from "../life.js";

const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const MID = { z: (ROOM.back + ROOM.front) / 2, d: (ROOM.front - ROOM.back) / 2 + .62 };
const FIRE = [STOVE.x, 0.55, STOVE.z];
// What light reaches each point: how much sky, how much off the boards, and the lamp and the stove. One room with one side open can be reckoned, and needs no light traced beforehand.
function lit(b) {
  const o = new Uint8Array(b.n * 4), from = [[LAMP, .6, 5], [FIRE, .22, 2.0]], c = Math.cos(HOUSE.facing), s = Math.sin(HOUSE.facing);
  for (let i = 0; i < b.n; i++) { const [x, z] = into(b.P[i * 3], b.P[i * 3 + 2]), y = b.P[i * 3 + 1] - HOUSE.y, n = [0, 1, 2].map(q => b.N[i * 4 + q] / 127), N = [n[0] * c - n[2] * s, n[1], n[0] * s + n[2] * c];
    const t = clamp(Math.min((MID.d - Math.abs(z - MID.z)) / MID.d, (ROOM.w + .62 - Math.abs(x)) / 1.75)), tiles = y + N[1] * .06 > ROOM.h - .145 + 1.45 * t * (.72 + .28 * t);          // the outside of the roof (build.js), which no lamp in there lights
    const inside = !tiles && Math.abs(x + N[0] * .06) < ROOM.w + .02 && z + N[2] * .06 > ROOM.back - .02 && y + N[1] * .06 < ROOM.h + .9 && z < ROOM.front + .6 && y > -.02, deep = clamp((ROOM.front + .4 - z) / 3.6), under = y > 2 && N[1] < 0 || y < -.02;
    o[i * 4] = 255 * (inside ? mix(.62, .16, deep) * (.6 + .4 * N[2]) + .04 : under ? .22 : .62 + .38 * Math.max(0, N[1])); o[i * 4 + 1] = 255 * (inside ? mix(.42, .16, deep) * (.7 - .3 * N[1]) : under ? .5 : .3);
    let l = 0; for (const [p, power, reach] of from) { const d = [p[0] - x, p[1] - y, p[2] - z], q = Math.hypot(...d) || 1; l += power * (inside ? 1 : z > ROOM.front ? .5 : 0) * Math.max(.12, (d[0] * N[0] + d[1] * N[1] + d[2] * N[2]) / q) / (1 + q * q * .55) * (1 - smooth(reach * .6, reach, q)); } o[i * 4 + 2] = 255 * Math.sqrt(clamp(l * .42)); }
  return o;
}
// The map and the cloth, on one sheet: the map above, and under it, lying on its side, what hangs by the steps: tea, in one character.
class Sheet {
  constructor(low) { this.k = low ? 0.75 : 1; this.canvas = document.createElement("canvas"); this.canvas.width = this.canvas.height = 1024 * this.k; this.g = this.canvas.getContext("2d"); this.tex = new THREE.CanvasTexture(this.canvas); this.tex.anisotropy = 4; this.tex.colorSpace = THREE.SRGBColorSpace; }
  show(marks) {
    const g = this.g, H = SIZE[1]; g.setTransform(this.k, 0, 0, this.k, 0, 0); draw(g, marks); g.fillStyle = "#27365f"; g.fillRect(0, H, 1024, 1024 - H);
    g.save(); g.translate(560, 836); g.rotate(-Math.PI / 2); g.fillStyle = "#eadfc4"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = '250px "Lake Kai", serif'; g.fillText("茶", 0, 0); g.restore(); this.tex.needsUpdate = true;
  }
}
function hung(tex) {
  const P = [], UV = [], A = [], I = [], L = out(LAMP[0], LAMP[2]), put = ([x, y, z], u, v, sway) => { const p = out(x, z); P.push(p[0], HOUSE.y + y, p[1]); UV.push(u, v); A.push(sway); return P.length / 3 - 1; }, foot = 1 - SIZE[1] / 1024;
  { const { x, y, z, w, h } = MAP, q = [[-w, -h, 0, 0], [w, -h, 1, 0], [w, h, 1, 1], [-w, h, 0, 1]].map(([a, b, u, v]) => put([x + a, y + b, z], u, mix(foot + .002, 1, v), 0)); I.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
  { const n = 10, rows = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [0, .5, 1].map(e => put([POLE[0] + .10 + e * .56, 3.10 - t * 1.55, POLE[1]], t, mix(.02, foot - .02, e), t * t + 1e-3)); }); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const [a, b, c, d] = [rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]]; I.push(a, d, c, a, c, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(UV, 2)); g.setAttribute("aS", new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I); g.computeBoundingSphere(); g.boundingSphere.radius += 1;
  return new THREE.Mesh(g, paint({ side: THREE.DoubleSide, uniforms: { tMap: { value: tex }, uAt: { value: new THREE.Vector3(L[0], HOUSE.y + LAMP[1], L[1]) }, uWall: { value: new THREE.Vector3(Math.sin(HOUSE.facing), 0, Math.cos(HOUSE.facing)) } },
    vertex: "in float aS; out vec3 vP; out vec2 vU; out float vS; void main() { vP = position; vU = uv; vS = aS; if (aS > 0.) { float t = uTime * 1.3 - dot(vP.xz, uWind.xy) * .8 - aS * 2.; vP += vec3(uWind.x, .25, uWind.y) * aS * (.10 + .45 * uWind.z) * (1. + .5 * sin(t) + .3 * sin(t * 2.3)); } gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1); }",
    fragment: "in vec3 vP; in vec2 vU; in float vS; uniform sampler2D tMap; uniform vec3 uAt, uWall; void main() { vec3 c = texture(tMap, vU).rgb, d = uAt - vP; float q = dot(d, d); vec3 N = uWall; if (dot(N, cameraPosition - vP) < 0.) N = -N; bool cloth = vS > 0.; vec3 l = lit(c, vP, N, cloth ? .8 : .75, cloth ? 1. : .9, cloth ? sunAt(vP, N) : 0.); l += c * uLampC * (.25 + .75 * uLampOn) * (cloth ? .12 : 1.4 * max(0., dot(normalize(d), uWall))) / (1. + q * (cloth ? .02 : .55)); o = vec4(airOver(l, vP, cameraPosition), 1); }" }));
}

export async function teahouse({ level, pavilion }) {
  const group = new THREE.Group(), low = level === "low", m = pavilionPaint({ U, paint }, pavilion?.sheet), L = out(LAMP[0], LAMP[2]), F = out(FIRE[0], FIRE[2]), sheet = new Sheet(low); group.name = "the tea house";
  const make = (d, layer, shade) => { const b = build(d), A = (a, n, u) => new THREE.BufferAttribute(a.slice(), n, u), g = new THREE.BufferGeometry(), all = { position: A(b.P, 3), normal: A(b.N, 4, true), uv: A(b.U, 2), aCol: A(b.C, 4, true), aM: A(b.M, 4), aBake: A(lit(b), 4, true) }; for (const q in all) g.setAttribute(q, all[q]); g.setIndex(new THREE.BufferAttribute(b.I.slice(), 1)); g.computeBoundingSphere(); const q = new THREE.Mesh(g, m); q.layers.set(layer); q.castShadow = shade; q.customDepthMaterial = m.shadow; group.add(q); return q; };
  make(low ? 1 : 2, 1, false); make(0, 5, true); await Promise.all([document.fonts?.load('250px "Lake Kai"', "茶"), document.fonts?.load('italic 600 25px "Baskervville"')]).catch(() => {}); sheet.show([]); const wall = hung(sheet.tex); wall.layers.set(1); const S = out(STOVE.x + 0.31, STOVE.z); group.add(wall, smoke([{ x: S[0], y: HOUSE.y + 0.77, z: S[1] }], { big: 0.11, always: 0.5 }));
  const middle = out(MAP.x, MAP.z); let was = "[]", tray = null, coming = null;
  return { group, at: new THREE.Vector3(middle[0], HOUSE.y + MAP.y, middle[1]), lamps: [{ at: new THREE.Vector3(L[0], HOUSE.y + LAMP[1], L[1]), reach: 6 }, { at: new THREE.Vector3(F[0], HOUSE.y + .5, F[1]), reach: 2.5 }],
    /** What guests have called the spots they've stood on: [{id, x, z, called}], the newest first. */
    show(marks) { const key = JSON.stringify(marks.map(m => [m.id, m.called])); if (key === was) return; was = key; sheet.show(marks); },
    /** What stands on the tray by the stove (shared/tea.js, onTray), at a moment. at once: a promise that's kept when it's drawn. */
    pets(list, now) { if (tray) return void tray.show(list, now); if (list.length) return (coming ??= import("/place/teahouse/" + "pets.js").then(m => { tray = m.pets(); group.add(tray.group); tray.group.updateMatrixWorld(true); this.pets(list, now); }).catch(e => { coming = null; console.warn("tea pets:", e.message); })); },
    /** Off the card, till it's drawn again. */
    rest() { tray?.rest(); sheet.tex.dispose(); for (const q of group.children) q.geometry?.dispose(); } };
}
