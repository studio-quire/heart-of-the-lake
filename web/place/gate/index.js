// The great face and the gate in its mouth, across the water to the north: fetched and made after the lake's first picture, so that
// nobody waits for it. `gate(place)` gives a group to add, its lamps, and `tell(S, seconds, dt)` for every frame; `open` (0 to 1) is how
// far the doors stand open, `awake` how far its eyes do. (Claude Opus 5.6.)
import * as THREE from "three";
import { U, paint } from "../gl.js";
import { build } from "./build.js";
import { FACE, WALL, COURT, Z } from "./plan.js";
import { face } from "./face.js";
import { pavilionPaint } from "../pavilion/paint.js";
import { breath, hearth } from "./breath.js";
import { growing } from "./growing.js";
import { moustache } from "./moustache.js"; import * as feet from "./ground.js"; import { supperLight } from "../supper/light.js"; /* whole, since a page open since before there was a way in fetches this and has the old one of that */

const here = u => new URL(u, import.meta.url), ease = k => k * k * (3 - 2 * k);
// The light worked out beforehand (tools/place/bake.mjs gate), or a plain guess.
async function light(d) { try { const r = await fetch(here(`./light-${d}.bin`)); return r.ok ? new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()) : null; } catch { return null; } }
function laid(b, k) {
  const n = b.n, o = new Uint8Array(n * 4), known = k && new DataView(k.buffer).getUint32(0, true) === n; if (k && !known) console.warn("gate: its light is for another building; run tools/place/bake.mjs gate");
  for (let i = 0; i < n; i++) if (known) for (let q = 0; q < 3; q++) o[i * 4 + q] = k[4 + q * n + i]; else { const y = b.P[i * 3 + 1], z = b.P[i * 3 + 2], ny = b.N[i * 4 + 1] / 127, inside = z < Z + 6 && y < 12; o[i * 4] = inside ? 60 : 150 + 90 * Math.max(ny, 0); o[i * 4 + 1] = ny < 0 ? 150 : 70; o[i * 4 + 2] = inside ? 90 : 40; } return o;
}
async function doors(low) {
  const r = await fetch(here(low ? "./doors-low.webp" : "./doors.webp")).catch(() => null); if (!r?.ok) { const t = new THREE.DataTexture(new Uint8Array([150, 30, 18, 90]), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }
  const t = new THREE.Texture(await createImageBitmap(await r.blob(), { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" })); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t;
}

export async function gate({ level, pavilion, trees, eye }) {
  const group = new THREE.Group(), low = level === "low", detail = low ? 1 : 2, [f, k1, k0, panel] = await Promise.all([face(level), light(detail), light(0), doors(low)]), own = { uDoors: { value: panel }, uAjar: { value: 0 }, ...supperLight };
  const m = pavilionPaint({ U, paint }, pavilion?.sheet ?? panel, undefined, { GATE: 1 }, own), leaves = [], hidden = [], fine = [], twins = []; let off = null;
  const make = (d, k, layer, shade) => {
    const b = build(d), A = (a, n, u) => new THREE.BufferAttribute(a.slice(), n, u), at = { position: A(b.P, 3), normal: A(b.N, 4, true), uv: A(b.U, 2), aCol: A(b.C, 4, true), aM: A(b.M, 4), aBake: A(laid(b, k), 4, true) };
    for (const c of b.chunks) {
      if (!c.count) continue; const g = new THREE.BufferGeometry(); for (const q in at) g.setAttribute(q, at[q]); g.setIndex(new THREE.BufferAttribute(b.I.slice(c.start, c.start + c.count), 1)); const box = new THREE.Box3(), v = new THREE.Vector3(); for (let i = c.start; i < c.start + c.count; i++) box.expandByPoint(v.fromArray(b.P, b.I[i] * 3)); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      const q = new THREE.Mesh(g, m); q.name = c.name; q.layers.set(layer); (layer === 1 ? fine : twins).push(q); q.castShadow = shade && !["court", "ring", "hollow"].includes(c.name); q.customDepthMaterial = m.shadow; if (!c.name.startsWith("door")) group.add(q); if (c.name.startsWith("door")) { const e = c.name === "doorW" ? 1 : -1, hinge = new THREE.Group(); hinge.position.set(-e * WALL.door[0], 0, WALL.z + 0.02); q.position.copy(hinge.position).negate(); hinge.add(q); group.add(hinge); leaves.push([hinge, e]); } if (c.name === "hollow") hidden.push(q);
    }
    return b;
  };
  const b = make(detail, k1, 1, false); make(0, k0, 5, true); group.add(f); const air = breath(), fire = hearth(); const beard = moustache(level); group.add(air, fire.group, growing(trees), beard); hidden.push(fire.group);
  const G = { group, face: f, open: 0, awake: 0, one: 0, nod: 0, dreams: 0, wants: { open: 0, awake: 0, one: 0, nod: 0, dreams: 0 }, glow: { at: new THREE.Vector3(0, 3.2, Z + 0.6), reach: 9 }, lamps: b.fires.map(q => ({ at: new THREE.Vector3(...q.at), reach: q.reach })), count: n => fire.count(n), down: fire.down, ajar: feet.ajar, look: x => { G.toward = Math.max(-0.45, Math.min(0.45, x * 0.06)); }, toward: 0,
    tell(S, seconds, dt = 0) {
      dt = Math.abs(dt);                                                       // the years run backward on the way to one that's gone (world/then.js), but his face only ever eases toward what it's to be
      // On a phone the plain twins the water shows are plenty from across it.
      if (low) { const far = Math.hypot(eye.value.x - COURT.x, eye.value.z - COURT.z) > 68; if (far !== off) { off = far; for (const q of fine) q.layers.set(far ? 31 : 1); for (const q of twins) far ? q.layers.enable(1) : q.layers.disable(1); } }
      const to = (k, s) => { const d = G.wants[k] - G[k]; G[k] = dt ? G[k] + Math.sign(d) * Math.min(Math.abs(d), dt / s) : G.wants[k]; }; to("open", 5); if (!G.awake) G.one = G.wants.one; to("awake", 5); to("nod", 1.7); to("dreams", 9); const o = ease(G.open), w = ease(Math.max(0, G.awake * 1.35 - 0.35)); f.userData.own.uSmile.value = Math.max(ease(Math.min(1, G.awake * 1.5)), 0.85 * ease(G.dreams));                // they're smiling before they've quite looked
      beard.userData.own.uSmile.value = f.userData.own.uSmile.value; beard.userData.own.uLight.value = o; const bow = ease(G.nod); f.userData.own.uNod.value = beard.userData.own.uNod.value = bow; f.userData.own.uOne.value = G.one;
      for (const [q, e] of leaves) { q.rotation.y = e * o * 1.35; q.updateMatrixWorld(); } for (const q of hidden) q.visible = G.open > 0; own.uAjar.value = o; f.userData.own.uOpen.value = w * 0.50; { const g = f.userData.own.uGaze.value; g.x += (G.toward - g.x) * (dt ? Math.min(1, dt * 1.2) : 1); g.y += ((G.wants.level ? 0.05 : -0.30) - g.y) * (dt ? Math.min(1, dt * 0.8) : 1); } G.glow.reach = 9 + 11 * o; for (const l of fire.lights) l.reach = l.far * o; f.userData.own.uGlow2.value = o; air.userData.tell(S, o, seconds);
    } };
  G.lamps.push(G.glow, ...fire.lights); return G;
}
