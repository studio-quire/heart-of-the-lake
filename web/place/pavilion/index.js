// The built place, for whoever draws the lake: `buildPavilion({U, paint, quality})` gives a group to add to the scene, the
// lamps to light people and water by, and `tell(S, seconds)` to call every frame. (Claude Opus 5.6.)
//
// It's made two or three ways (Kit's `detail`): in full or lighter to be looked at, on layer 1, and a plain twin on layer 5
// that only the water's mirror and the shadow maps draw.
import * as THREE from "three";
import { building } from "./build.js";
import { paintSheet } from "./sheet.js";
import { pavilionPaint } from "./paint.js";
import { Stone, Slate } from "./stone.js";
import { clock } from "../../../shared/clock.js";
import { ask, within } from "../../people/sure.js";
export * from "./plan.js";

// The light worked out beforehand by tools/place/bake.mjs: how much sky, how much lit floor and how much lamp each vertex
// has. Without it, or if the building has changed since, a plain guess.
const here = u => new URL(u, import.meta.url), bakes = {}, got = {};
const bake = d => (bakes[d] ??= ask(here(`./light-${d}.bin`), async file => { got[d] = new Uint8Array(await new Response(file.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()); }).catch(() => {}));
function light(b, d) {
  const n = b.n, o = new Uint8Array(n * 4), k = got[d]; if (k && new DataView(k.buffer).getUint32(0, true) === n) { for (let i = 0; i < n; i++) { o[i * 4] = k[4 + i]; o[i * 4 + 1] = k[4 + n + i]; o[i * 4 + 2] = k[4 + 2 * n + i]; } return o; }
  if (k) console.warn(`pavilion: light-${d}.bin is for another building; run tools/place/bake.mjs`);
  for (let i = 0; i < n; i++) { const x = b.P[i * 3], y = b.P[i * 3 + 1], z = b.P[i * 3 + 2], ny = b.N[i * 4 + 1] / 127, inside = x > -10.5 && x < -3.5 && Math.abs(z) < 10.8 && y < 7.6; o[i * 4] = inside ? 110 : 160 + 90 * Math.max(ny, 0); o[i * 4 + 1] = ny < 0 ? 150 : 60; o[i * 4 + 2] = inside ? 60 : 30; } return o;
}
const Q = globalThis.location ? new URLSearchParams(location.search).get("level") : null, small = globalThis.matchMedia?.("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 900, madeFor = q => (q === "low" ? 1 : 2);
const lines = fetch(here("../../../shared/lines.json")).then(r => r.json()).catch(() => null);
// The three characters on its signs. A letter's file can be a long time coming with everything else in, and there'd be no picture till it came: so it isn't waited for past the rest by more than three seconds,
// and what was painted without them is painted again when they're here.
let lettered = !globalThis.document?.fonts; const characters = document.fonts?.load('100px "Lake Kai"', "湖心酒").then(() => { lettered = true; }, () => {});
/** What it can't be made without: asked for at once, and waited for by whoever makes it. */
export const ready = Promise.all([bake(0), bake(madeFor(Q ?? (small ? "low" : "mid")))]).then(() => within(Promise.resolve(characters), 3));
const letters = Promise.all([['600 40px "Baskervville"', "Seventeen"], ['italic 600 40px "Baskervville"', "sleeve"]].map(f => document.fonts?.load(...f).catch(() => {})));

const LOW = new Set(["walks", "bridge", "wineboat", "blossom", "far", "huts"]);                         // what stays on the water whatever happens
export function* buildPavilion({ U, paint, quality = "high" }) {
  const group = new THREE.Group(), raised = new THREE.Group(), boat = new THREE.Group(), hall = { value: new THREE.Matrix4() }, detail = madeFor(quality); group.add(raised, boat);
  const fine = quality === "low" ? 0.5 : 1, s = paintSheet(fine), sheet = new THREE.DataTexture(s.data, s.width, s.height, THREE.RGBAFormat); sheet.colorSpace = THREE.SRGBColorSpace; sheet.magFilter = THREE.LinearFilter; sheet.minFilter = THREE.LinearMipmapLinearFilter; sheet.generateMipmaps = true; sheet.anisotropy = 8; sheet.needsUpdate = true; if (!lettered) characters?.then(() => { if (lettered) { s.data.set(paintSheet(fine).data); sheet.needsUpdate = true; } }); yield;
  const mat = pavilionPaint({ U, paint }, sheet, hall), slate = new Slate(), stone = new Stone(), other = { face: pavilionPaint({ U, paint }, stone.texture, hall), slate: pavilionPaint({ U, paint }, slate.texture, hall) };
  const make = function* (d, layer, shadows) {
    const b = yield* building(d), parts = {}, A = (a, n, u) => new THREE.BufferAttribute(a.slice(), n, u), at = { position: A(b.P, 3), normal: A(b.N, 4, true), uv: A(b.U, 2), aCol: A(b.C, 4, true), aM: A(b.M, 4), aBake: A(light(b, d), 4, true) }; if (!got[d]) bake(d).then(() => { if (got[d]) { at.aBake.array.set(light(b, d)); at.aBake.needsUpdate = true; } });
    for (const c of b.chunks) {
      if (!c.count) continue; yield; const g = new THREE.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(new THREE.BufferAttribute(b.I.slice(c.start, c.start + c.count), 1));
      const box = new THREE.Box3(), v = new THREE.Vector3(); for (let i = c.start; i < c.start + c.count; i++) box.expandByPoint(v.fromArray(b.P, b.I[i] * 3)); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      const own = other[c.name] ?? mat, m = new THREE.Mesh(g, own); m.name = c.name; m.layers.set(layer); m.castShadow = shadows; m.customDepthMaterial = own.shadow; parts[c.name] = m; (c.name === "boat" ? boat : LOW.has(c.name) ? group : raised).add(m);
    }
    if (parts.dish) parts.dish.visible = false; return { b, parts };
  };
  const { b, parts } = yield* make(detail, 1, false), twin = (yield* make(0, 5, true)).parts; for (const n of ["floor", "ceilings", "huts", "face", "slate"]) if (twin[n]) twin[n].castShadow = false;      // flat on what they'd shade, or out of the way
  // Far off, a part gives way to its plain twin; never for a still, and later on machines with room to spare. three's LOD
  // looks at whichever camera is drawing, and only the eye's own camera sees layer 1.
  const spare = { low: 1, mid: 1.7, high: 2.4 }[quality], NEAR = { brackets: 38, candles: 38, roof: 46, gallery: 46, rails: 42, screens: 46, hall: 50, upper: 50, things: 34, carp: 34, wineboat: 34, blossom: 34, far: 34, huts: 34, bridge: 34, walks: 34 }, lods = {};
  if (spare) for (const n in NEAR) {
    const m = parts[n]; if (!m) continue; const c = n === "bridge" ? new THREE.Vector3(3, 0.5, 30) : m.geometry.boundingSphere.center, home = m.parent, L = new THREE.LOD(), plain = twin[n] ? new THREE.Mesh(twin[n].geometry, m.material) : new THREE.Object3D();
    L.name = n; L.layers.set(1); plain.layers.set(1); L.position.copy(c); for (const [q, d] of [[m, 0], [plain, NEAR[n] * spare]]) { q.position.copy(c).negate(); L.addLevel(q, d, 0.06); } home.add(L); lods[n] = L;
  }
  // Puts the terrace, and all that's built on it, where hallAt (shared/rising.js) says.
  const carry = h => {
    const up = h.y > 0.5; raised.position.set(h.x, h.y, h.z); raised.rotation.y = h.turn; raised.updateMatrix(); hall.value.copy(raised.matrix);
    if (parts.dish) parts.dish.visible = up; for (const p of [parts, twin]) p.skirt.visible = !up;
  };
  const aboard = f => f.at[1] > 1 && Math.hypot(f.at[0], f.at[2]) < 15.5;           // the fires that go up with it
  let century = 0, cut = false;
  const small = on => { for (const m of [lods.carp ?? parts.carp, twin.carp]) if (m) m.visible = on; };      // the carp that lie by the rim, while the great ones are out
  return { group, sheet, raised, carry, small, /** The words on the two stones, which take a while and are read from close by: bare till then. */ *inscribe() { yield Promise.race([letters, new Promise(ok => setTimeout(ok, 8000))]); yield* stone.write(); cut = true; }, parts, twin, boat, stone: true, material: mat, lamps: b.fires.map(f => ({ at: new THREE.Vector3(...f.at), reach: f.reach, ...(aboard(f) && { home: new THREE.Vector3(...f.at) }) })), bells: b.bells, ...b.homes,
    tell(S) { if (!cut) return; const c = S?.now ? clock(S.now).century : 1; if (c !== century) { century = c; lines.then(d => { const n = d?.lines.length; if (n) slate.write(d.lines[(((c - 1) % n) + n) % n]); }); } } };
}
