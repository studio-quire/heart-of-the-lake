// The plainest anybody is ever drawn: a robe, two sleeves and a dark head, in their five colours. For when what far figures are made from (figures.js) hasn't come, so that nobody's a name over an empty floor;
// and for everybody far off where the page has no far figures (shared/figures.js), as `doll`.
import * as THREE from "three";
import { WORDS } from "/shared/words.js";
import { Kit, builtMaterial } from "/place/built.js";

let mat; const N = 14, RINGS = [[0, .285, 4], [.10, .275, 4], [.34, .235, 4], [.36, .23, 1], [.62, .185, 1], [.92, .150, 1], [.93, .156, 3], [1.02, .156, 3], [1.03, .150, 1], [1.24, .195, 1], [1.34, .165, 0], [1.44, .075, 0], [1.47, .055, 0]]; // height, how far out, whose colour
export function peg(wearing) {
  mat ??= builtMaterial(); const k = new Kit(3), col = (i) => new THREE.Color(WORDS[wearing?.[i]]?.colour ?? "#d8cbb2").toArray();
  const round = (rows, n, at) => { for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const p = (r, a) => at(r, (a / n) * Math.PI * 2); k.quad(p(rows[j], i), p(rows[j], i + 1), p(rows[j + 1], i + 1), p(rows[j + 1], i), { col: rows[j + 1].col, kind: 4 }); } };
  round(RINGS.map((r) => Object.assign([...r], { col: col(r[2]) })), N, (r, w) => new THREE.Vector3(Math.sin(w) * r[1], r[0], Math.cos(w) * r[1] * .74));
  for (const s of [-1, 1]) k.bar([s * .20, 1.30, 0], [s * .25, .78, .05], .10, .10, { col: col(2), kind: 4 });
  for (const [y0, r0, c] of [[1.585, .098, [.62, .42, .30]], [1.612, .108, [.10, .07, .06]]]) round(Array.from({ length: 8 }, (_, j) => Object.assign([(j / 7) * Math.PI], { col: c })), 10, (h, w) => new THREE.Vector3(Math.sin(w) * Math.sin(h[0]) * r0, y0 - Math.cos(h[0]) * r0 * 1.18, Math.cos(w) * Math.sin(h[0]) * r0));
  const m = new THREE.Mesh(k.geometry(), mat); m.castShadow = true; m.customDepthMaterial = mat.shadow; m.frustumCulled = false; return m;
}
/** Somebody far off, for a page without far figures: just as they were before there were any. */
export function doll(wearing) {
  const g = new THREE.Group(); let m = peg(wearing); g.add(m);
  return { object: g, stand: true, peg: true, play(a) { this.act = a; }, headPosition: () => g.position.clone().add(new THREE.Vector3(0, 1.6, 0)), dispose() { g.removeFromParent(); m.geometry.dispose(); },
    set({ wearing: w }) { if (!w || w.join() === wearing?.join()) return; wearing = w; m.removeFromParent(); m.geometry.dispose(); g.add(m = peg(w)); },
    update(t, { position, heading, speed }) { g.position.copy(position); g.rotation.y = heading; g.position.y += speed > .1 ? Math.abs(Math.sin(t * 7)) * .02 : 0; m.scale.y = { sit: .74, row: .74, round: .58 }[this.act] ?? 1; } };
}
