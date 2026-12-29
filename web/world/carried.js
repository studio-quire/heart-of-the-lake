// What somebody has borrowed from the grotto (g.carries; src/grotto.js), hanging by a cord from their left hand, wherever they go. (Claude Opus 5.6.)
import * as THREE from "three";
import { builtMaterial } from "/place/built.js";
import { TEAHOUSE_OPEN, HOUSE } from "/shared/teahouse.js"; import { onTray } from "/shared/tea.js";
const LONG = 0.17, FAR = 45;
let making = null, material = null;
export class Carried {
  constructor(place, guests) { this.place = place; this.guests = guests; this.all = new Map(); }
  /** What's on the tray by the tea house's stove: what lives there, and any clay that somebody in the house has with them, which hangs from nobody's hand meanwhile. */
  tray(now) {
    if (!TEAHOUSE_OPEN) return []; const eye = this.place.camera.position; if (!this.guests.exact && !this.guests.still && Math.hypot(eye.x - HOUSE.x, eye.z - HOUSE.z) > 60) return []; const all = this.guests.all;
    return onTray(this.guests.live.stove, [...all.values()].map(b => b.g), now, g => (p => (p && Math.abs(p.y - HOUSE.y) < 1.2 ? [p.x, p.z] : null))(all.get(g.id)?.pos));
  }
  tell(now, seconds) {
    const tray = this.tray(now), put = new Set(tray.map(p => p.bearer)); this.drawn = this.place.pets?.(tray, now); const seen = new Set(); for (const b of this.guests.all.values()) {
      const c = b.g.carries; if (!c || c.until <= now || put.has(b.g.id) || b.pos.distanceTo(this.place.camera.position) > FAR) continue; seen.add(b.g.id); let x = this.all.get(b.g.id);
      if (x?.id !== c.id) { x?.mesh.removeFromParent(); x?.mesh.geometry.dispose(); x = { id: c.id, mesh: this.make(c.look) }; if (!x.mesh) { this.all.delete(b.g.id); continue; } this.all.set(b.g.id, x); }
      // It hangs where its bearer does: from the hall, in the hall's numbers, while they're up on it.
      const home = b.aboard ? this.place.hall : this.place.scene, at = b.at ?? b.pos; if (x.mesh.parent !== home) home.add(x.mesh);
      const rig = b.body.rig ?? b.body.mover?.rig ?? b.body.bones, h = rig ? rig.at("handL") : [at.x + Math.cos(b.heading) * 0.3, at.y + 0.8, at.z - Math.sin(b.heading) * 0.3], sway = Math.sin(seconds * 2.1 + b.g.id.length + +b.g.id.slice(1)) * (0.05 + 0.10 * Math.min(1, b.speed ?? 0));
      x.mesh.position.set(h[0], h[1], h[2]); x.mesh.rotation.set(sway, b.heading + 0.25, sway * 0.6); x.mesh.visible = !b.through && b.body.object.visible !== false; x.mesh.updateMatrixWorld();
    }
    for (const [id, x] of this.all) if (!seen.has(id)) { x.mesh.removeFromParent(); x.mesh.geometry.dispose(); this.all.delete(id); }
  }
  /** Everything gone, for a place that's kept when its guests aren't: from one photograph to the next. */
  clear() { for (const x of this.all.values()) { x.mesh.removeFromParent(); x.mesh.geometry.dispose(); } this.all.clear(); }
  make(look) {
    if (!making?.done) { making ??= import("/place/grotto/things.js").then(m => (making = Object.assign(m.thing, { done: true, HUES: m.HUES }))); return null; } material ??= builtMaterial();
    const k = making(look), g = k.geometry(); g.computeBoundingBox(); const { min, max } = g.boundingBox, s = 0.92, m = g.attributes.position; for (let i = 0; i < m.count; i++) m.setXYZ(i, (m.getX(i) - (min.x + max.x) / 2) * s, (m.getY(i) - max.y) * s - LONG, (m.getZ(i) - (min.z + max.z) / 2) * s);
    const cord = new k.constructor(3); cord.cord([[0, 0.01, 0], [0.004, -LONG / 2, 0.002], [0, -LONG - 0.03, 0]], 0.0035, making.HUES.red, { n: 5, sides: 4 }); const c = cord.geometry(), both = new THREE.BufferGeometry(), n = m.count;
    for (const a of ["position", "normal", "uv", "aCol", "aM"]) { const p = g.attributes[a], q = c.attributes[a], all = new Float32Array(p.array.length + q.array.length); all.set(p.array); all.set(q.array, p.array.length); both.setAttribute(a, new THREE.BufferAttribute(all, p.itemSize)); } both.setIndex([...g.index.array, ...[...c.index.array].map(i => i + n)]); both.computeBoundingSphere();
    const mesh = new THREE.Mesh(both, material); mesh.layers.set(1); mesh.layers.enable(3); mesh.castShadow = true; mesh.customDepthMaterial = material.shadow; mesh.name = "carried"; return mesh;
  }
}
/** Loaded before a picture that's drawn only once. */
export const readyToCarry = async () => { const m = await import("/place/grotto/things.js"); making = Object.assign(m.thing, { done: true, HUES: m.HUES }); };
