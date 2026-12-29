// The grotto behind the far pavilion's waterfall: what guests have found and can't explain, on three ledges in the rock, each
// with the strip of paper that people have written their guesses on, longer the more there are; and a slip where something's out on loan. The
// hollow itself is carved with the crag (web/place/fall/). Each place on the ledges is a mesh of its own, made again only when what's on it changes. (Claude Opus 5.6.)
import * as THREE from "three";
import { paint } from "../gl.js";
import { V } from "../small/kit.js";
import { builtMaterial } from "../built.js";
import { GROTTO_OPEN } from "/shared/shore.js";
import { PLACES, G, hollow } from "./plan.js";
import { CAVE, LAMPS } from "./light.js";
import { Maker, thing, HUES } from "./things.js";

const PAPER = [.80, .74, .60], INK = [.10, .07, .06];
const material = () => paint({ side: THREE.DoubleSide,
  vertex: `in vec3 aCol; in vec2 aM; out vec3 vP, vN, vC; out vec2 vU, vM; void main() { vP = position; vN = normal; vC = aCol; vU = uv; vM = aM; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1); }`,
  fragment: CAVE + /* glsl */`in vec3 vP, vN, vC; in vec2 vU, vM; void main() { vec3 st; Dab b = dabOn(vU, vP, .10, st); vec3 N = normalize(vN) * (gl_FrontFacing ? 1. : -1.), c = vC;
    if (vM.x > 2.5 && vM.x < 3.5) { o = vec4(c * (2.2 + .5 * noise(vec2(uTime * 3., vP.x * 9.)).r), 1); return; }
    c *= .84 + .32 * b.id; vec3 v = normalize(cameraPosition - vP); vec3 l = caveLit(c * 1.25, vP, normalize(N + wob(b.id) * .12), sunAt(vP, N), .85, vM.x > .5 && vM.x < 1.5 ? .30 : .0) + c * uShade * .20; if (vM.x > .5 && vM.x < 1.5) l += (uShade * .5 + uSunC * .06) * pow(1. - max(0., dot(N, v)), 3.) * .5;      // paint and metal catch the light of the mouth
    o = vec4(airOver(l, vP, cameraPosition), 1); }` });
// Where something stands, and turned a little its own way, as whoever put it down left it.
const frameAt = (i, seed) => { const p = PLACES[i], a = p.facing + ((seed * 7919) % 100 / 100 - 0.5) * 0.5, s = p.big ?? 1; return [V(p.x, p.y - 0.014, p.z), V(Math.cos(a), 0, -Math.sin(a)).multiplyScalar(s), V(Math.sin(a), 0, Math.cos(a)).multiplyScalar(s), s]; };
// The strip that hangs from the ledge in front of it: a hand's length for the first guess, and longer with each.
function strip(k, i, n) {
  const p = PLACES[i], r = p.lip, out = V(Math.cos(p.a), 0, Math.sin(p.a)), side = V(-out.z, 0, out.x), top = V(G.x, p.y, G.z).addScaledVector(out, r + 0.02), long = Math.min(0.50, 0.08 + 0.034 * n), w = 0.055, o = top.clone().addScaledVector(side, 0.27);
  // Lifted, and then held out, by as much as keeps all of it clear of the rock, which bulges differently at every place.
  let up = 0, off = 0; const at = (u, v) => { const over = Math.min(1, v / 0.12), d = Math.max(0, v - 0.12); return o.clone().addScaledVector(side, u).addScaledVector(out, 0.10 * (1 - over) - 0.035 - off * over - 0.012 * Math.sin(d * 22)).add(V(0, 0.006 + up - d, 0)); };
  const clear = (v0, v1) => { let least = 9; for (let i = 0; i <= 12; i++) for (const u of [-w, 0, w]) { const q = at(u, v0 + (v1 - v0) * i / 12); least = Math.min(least, hollow(q.x, q.y, q.z)); } return least; };
  let best = [clear(0.04, 0.12), 0]; while (up < 0.08 && best[0] < 0.012) { up += 0.008; const c = clear(0.04, 0.12); if (c > best[0]) best = [c, up]; } up = best[1]; // where a ledge ends beside it, it's the wall that's in the way, and lifted it only hung in the air over the ledge
  while (off < 0.25 && clear(0.125, 0.12 + long) < 0.012) off += 0.01;
  const m = 14, L = 0.12 + long; for (const s of [1, -1]) k.grid((a, b) => at((a - 0.5) * 2 * w * s, b * L).addScaledVector(out, -0.0015 * s).add(V(0, -0.0015 * s, 0)) /* down as well as out, or where it lies flat its two faces are one and flicker */, 1, m, { col: PAPER, kind: 4 });
  for (let j = 0; j < Math.min(n, 12); j++) { const v = 0.135 + j * 0.034; if (v > L - 0.01) break; const e = 0.4 + 0.5 * k.r(); k.cord([at(-w * 0.8, v).addScaledVector(out, -0.004), at(-w * 0.8 + w * 1.6 * e * 0.5, v + 0.002).addScaledVector(out, -0.004), at(-w * 0.8 + w * 1.6 * e, v).addScaledVector(out, -0.004)], 0.0024, INK, { n: 3, sides: 3, kind: 4 }); }
}
// And where it's been borrowed: a folded slip standing on the bare ledge.
function slip(k) { for (const v of [k.x, k.y, k.z]) v.multiplyScalar(0.8); for (const e of [-1, 1]) k.box(k.w(0, 0.052, e * 0.022), k.x.clone().multiplyScalar(0.062), k.y.clone().multiplyScalar(0.052).addScaledVector(k.z, -e * 0.022), k.z.clone().multiplyScalar(0.0015), { col: PAPER, kind: 4 }); for (let i = 0; i < 3; i++) k.cord([k.w(-0.045, 0.078 - i * 0.022, 0.018 + i * 0.010), k.w(0.045 - 0.03 * k.r(), 0.078 - i * 0.022, 0.018 + i * 0.010)], 0.0024, INK, { n: 2, sides: 3, kind: 4 }); }
function lamp(k, [x, y, z]) { k.turned([x, y - 0.13, z], [[0, 0.002], [0.036, 0.002], [0.040, 0.012], [0.020, 0.030], [0.062, 0.062], [0.070, 0.082], [0.060, 0.080], [0, 0.066]], 14, { col: HUES.bronze, kind: 1 }); k.ball([x, y - 0.018, z], [0.013, 0.034, 0.013], 8, 7, { col: [1, .56, .18], kind: 3 }); }

// By the way in, an upright stone: what the place is called, and whose asking it was (or only that it was a guest's).
function stone(k) { const o = V(71.55, 1.47, 17.05), a = -2.35, c = Math.cos(a), s = Math.sin(a), W = 0.36, H = 0.98, r = k.r; k.frame(o, V(c, 0, -s), V(s, 0, c)); k.y.set(0, 1, 0); const n = 28, wob = i => 1 + 0.035 * Math.sin(i * 2.7) + 0.03 * Math.sin(i * 1.3 + 2), rim = Array.from({ length: n }, (_, i) => { const t = i / n * 6.2832, x = Math.cos(t), y = Math.sin(t), q = 1 / (Math.abs(x) ** 3.4 + Math.abs(y) ** 3.4) ** (1 / 3.4); return [x * q * W * wob(i), H / 2 + y * q * H / 2 * wob(i + 5)]; }); k.plane(0.10, 0); k.cut(rim, 0.17, [.36, .37, .35], { kind: 2 }); return (u, v) => k.at(u, v, 0.089); }
// As wide for its height as the face it goes on, 0.66 by 0.94.
const FACE = '"Baskervville", "Lake Kai", serif', carved = by => { const c = document.createElement("canvas"); c.width = 720; c.height = 1024; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.textAlign = "center"; x.font = '214px "Lake Kai", serif'; [..."拾遺洞"].forEach((s, i) => x.fillText(s, 360, 252 + i * 212)); let size = 62; const said = by ? `${by} asked for it` : "a guest asked for it"; do x.font = `600 ${size}px ${FACE}`; while (x.measureText(said).width > 580 && (size -= 2) > 20); x.fillText(said, 360, 806); x.font = `600 48px ${FACE}`; x.fillText("things found,", 360, 888); x.fillText("and not understood", 360, 942); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };

export function grotto({ level }) {
  const group = new THREE.Group(), mat = material(), made = new Map(); group.name = "grotto";
  // key: what's there now, so that somebody's guess remakes one strip and not fifteen things, on every page there is.
  const put = (i, key, make) => { const was = made.get(i); if (was?.key === key) return; if (!key) { if (was) { was.mesh.removeFromParent(); was.mesh.geometry.dispose(); made.delete(i); } return; } const k = new Maker(5); make(k); const g = k.geometry(); g.computeBoundingSphere(); if (was) { was.mesh.geometry.dispose(); was.mesh.geometry = g; was.key = key; return; } const mesh = new THREE.Mesh(g, mat); mesh.layers.set(1); group.add(mesh); mesh.updateMatrixWorld(true); made.set(i, { key, mesh }); };
  put("lamps", "lit", k => LAMPS.forEach(p => lamp(k, p)));
  // the stone, with its words let into it
  const k0 = new Maker(9), on = stone(k0), slab = new THREE.Mesh(k0.geometry(), builtMaterial()), face = new THREE.BufferGeometry(), q = [on(-0.33, 0.02), on(0.33, 0.02), on(0.33, 0.96), on(-0.33, 0.96)], tex = { tWords: { value: null } }; slab.layers.set(1); slab.layers.enable(3); slab.castShadow = true; slab.customDepthMaterial = slab.material.shadow; slab.name = "the grotto's stone";
  face.setAttribute("position", new THREE.Float32BufferAttribute(q.flatMap(p => p.toArray()), 3)); face.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); face.setIndex([0, 1, 2, 0, 2, 3]); const words = new THREE.Mesh(face, paint({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: tex, vertex: "out vec3 vP; out vec2 vU; void main() { vP = position; vU = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1); }", fragment: "in vec3 vP; in vec2 vU; uniform sampler2D tWords; void main() { float a = texture(tWords, vU).a; if (a < .02) discard; vec3 N = normalize(vec3(-.7, .1, -.7)); o = vec4(airOver(lit(vec3(.36, .055, .035), vP, N, 0., .9, sunAt(vP, N)), vP, cameraPosition), a * .92); }" })); words.layers.set(1); words.renderOrder = 28; slab.visible = words.visible = GROTTO_OPEN; group.add(slab, words);
  return { group, at: i => (PLACES[i] ? V(PLACES[i].x, PLACES[i].y + 0.17, PLACES[i].z) : null), lamps: LAMPS.map(([x, y, z]) => ({ at: V(x, y, z), reach: 0 })),
    /** What's on the ledges: [{ledge, look: {form, hue, seed}, n: how many guesses, out: whether it's on loan}]; more.kept: a place kept for somebody, with a slip on it */
    show(list, more) {
      const by = more?.founder?.name ?? null; if (by !== this.by || !tex.tWords.value) { this.by = by; tex.tWords.value?.dispose(); tex.tWords.value = carved(by); Promise.all([document.fonts?.load('214px "Lake Kai"', "拾遺洞"), document.fonts?.load('600 62px "Baskervville"')]).then(() => { if (this.by === by) { tex.tWords.value.dispose(); tex.tWords.value = carved(by); } }).catch(() => {}); }
      const at = new Map(list.map(x => [x.ledge, x])); PLACES.forEach((_, i) => { const x = at.get(i), waits = !x && more?.kept === i;
        put(i, x ? JSON.stringify([x.look, x.n, !!x.out]) : waits ? "kept" : null, k => { k.stand(...frameAt(i, x?.look.seed ?? 31)); if (waits || x.out) slip(k); else thing(x.look, k); if (x?.n) strip(k, i, x.n); }); });
    } };
}
