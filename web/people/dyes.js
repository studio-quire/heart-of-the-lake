// What colours five words come out as, on silk.
import * as THREE from "../vendor/three/three.module.min.js";
import { WORDS } from "../../shared/words.js";

export const colour = (hex) => new THREE.Color(hex);
export const light = (c) => 0.3 * c.r + 0.55 * c.g + 0.15 * c.b;

/** The dyes as cloth takes them, and for each a thread to weave its figure in: one of the other words worn, if it shows up, so five words hold together as one dress. */
export function dyes(wearing) {
  const dye = wearing.map((id) => { const c = colour(WORDS[id]?.colour ?? "#b9b2a4"), g = light(c); return c.lerp(new THREE.Color(g * 1.06, g, g * 0.92), 0.07).multiplyScalar(0.92).addScalar(0.004); });
  const cream = colour("#ecdcc0"), dark = colour("#4a2f38"), gold = new THREE.Color(0.70, 0.46, 0.15), silver = new THREE.Color(0.62, 0.63, 0.66), umber = new THREE.Color(0.26, 0.13, 0.05);
  const thread = dye.map((d, i) => {
    const L = Math.cbrt(light(d)); let best = null, most = -1;
    for (const c of [...dye.filter((_, j) => j !== i), cream, dark]) {
      const gap = Math.abs(Math.cbrt(light(c)) - L), score = Math.min(gap, 0.26) - (c === dark ? 0.12 : 0) - (c === cream ? 0.01 : 0) - Math.max(0, gap - 0.34) * 0.45 - (light(c) < 0.06 ? 0.06 : 0);
      if (score > most) { most = score; best = c; }
    }
    return best.clone().lerp(d, 0.22);
  });
  // Gold draws the figures, silver on the cool and pale, and on cloth as bright as gold a dark thread.
  const metal = dye.map((d) => { const g = light(d), cool = d.b > d.r * 1.15; return g > 0.52 ? umber.clone().lerp(gold, 0.45) : cool && g > 0.12 ? silver : gold; });
  return { dye, thread, metal };
}
