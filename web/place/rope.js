// The iron ring let into the terrace's edge, and the rope on it that goes down into the lake. It lies as the lake says it does just
// then (shared/touching.js): slack, or drawn tight and now and again pulled, or hauled in and coiled on the step.
import * as THREE from "three";
import { Kit, builtMaterial } from "./built.js";
import { RING, ropeLies } from "/shared/touching.js";
import { heightAt } from "/shared/land.js";

const HEMP = [0.42, 0.33, 0.21], IRON = [0.085, 0.075, 0.07], r0 = Math.hypot(RING.x, RING.z), OUT = [RING.x / r0, RING.z / r0], ASIDE = [-OUT[1], OUT[0]];
const V = (out, y, aside = 0) => new THREE.Vector3(OUT[0] * out + ASIDE[0] * aside, y, OUT[1] * out + ASIDE[1] * aside); // out from the terrace's middle, height, along its edge
function tube(k, curve, n, r, col, kind, sides = 7) {
  const f = curve.computeFrenetFrames(n, curve.closed), L = curve.getLength(), at = k.p.length / 3, p = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { curve.getPointAt(i / n, p); for (let j = 0; j <= sides; j++) { const a = j / sides * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), N = f.normals[i], B = f.binormals[i], nx = N.x * x + B.x * y, ny = N.y * x + B.y * y, nz = N.z * x + B.z * y, lay = kind === 4 ? 1 + 0.10 * Math.sin(a * 3 + i / n * L * 90) : 1; k.p.push(p.x + nx * r * lay, p.y + ny * r * lay, p.z + nz * r * lay); k.n.push(nx, ny, nz); k.u.push(i / n * L, j / sides * r * 6.28); const c = kind === 4 ? 0.82 + 0.3 * Math.max(0, Math.sin(a * 3 + i / n * L * 90)) : 1; k.c.push(col[0] * c, col[1] * c, col[2] * c); k.m.push(kind, 1); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < sides; j++) { const a = at + i * (sides + 1) + j, b = a + sides + 1; k.i.push(a, a + 1, b, b, a + 1, b + 1); }
}
const IN = V(18.4, -0.36);                                     // where it comes to the bed, and is the lake's
const through = points => new THREE.CatmullRomCurve3(points, false, "centripetal");
const SHAPES = {
  tight: () => [V(r0 + 0.10, 0.665), V(r0 + 0.75, 0.50), V(16.83, 0.255), V(17.6, -0.12), IN],
  slack: () => [V(r0 + 0.10, 0.66), V(r0 + 0.16, 0.625, 0.10), V(15.44, 0.60, 0.20), V(15.62, 0.445, 0.26), V(15.95, 0.435, 0.02), V(16.15, 0.36, -0.10), V(16.4, 0.245, -0.12), V(16.72, 0.245, 0.10), V(16.92, 0.10, 0.12), V(17.05, 0.02, 0.10), V(17.5, -0.2, 0.1), IN],
  coiled: () => { const all = [V(r0 + 0.10, 0.66), V(15.36, 0.62, 0.05), V(15.50, 0.47, 0.12)]; for (let i = 0; i <= 44; i++) { const a = i / 44 * Math.PI * 2 * 4.5 + 2.6, r = 0.245 - 0.022 * Math.sin(i * 0.9); all.push(V(15.76 + Math.cos(a) * r, 0.438 + 0.020 * i / 44 * 4.5, 0.34 + Math.sin(a) * r)); } all.push(V(15.66, 0.53, 0.30)); return all; },
};
/** The rest of it, in the lake: over the shelf and its lip and down into the trough, where nobody can follow it. It's in the lake's numbers, and has no part in the hall's going up. */
export function ropeInLake() {
  const g = new THREE.Group(), mat = builtMaterial(), T = [39.4, 5.6], lay = (from, y0, wander) => { const L = Math.hypot(T[0] - from[0], T[1] - from[1]), n = Math.round(L / 0.8), side = [-(T[1] - from[1]) / L, (T[0] - from[0]) / L]; return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, w = wander * Math.sin(t * 9.4 + 0.6) * Math.min(1, t * 6) * (0.5 + 0.5 * Math.cos(t * 23)), x = from[0] + (T[0] - from[0]) * t + side[0] * w, z = from[1] + (T[1] - from[1]) * t + side[1] * w; return new THREE.Vector3(x, i ? heightAt(x, z) + 0.12 : y0, z); }); };
  // Drawn tight it's straight as a string over whatever stands highest under it: the shelf's lip, and from there down through the water.
  const taut = points => { const up = []; const far = p => Math.hypot(p.x - points[0].x, p.z - points[0].z); for (const p of points) { while (up.length > 1) { const [a, b] = up.slice(-2); if ((b.y - a.y) * (far(p) - far(a)) > (p.y - a.y) * (far(b) - far(a))) break; up.pop(); } up.push(p); } return points.map(p => { const i = Math.max(1, up.findIndex(q => far(q) >= far(p))), a = up[i - 1], b = up[i], k = (far(p) - far(a)) / Math.max(1e-6, far(b) - far(a)); return new THREE.Vector3(p.x, a.y + (b.y - a.y) * k, p.z); }); };
  const make = points => { const k = new Kit(9); tube(k, through(points), points.length * 5, 0.030, HEMP, 4, 6); const m = new THREE.Mesh(k.geometry(), mat); m.layers.set(1); g.add(m); return m; }, near = { tight: make(taut(lay([IN.x, IN.z], IN.y, 0))), slack: make(lay([IN.x, IN.z], IN.y, 0.7)) };
  g.userData.near = near; g.userData.tell = (now, up) => { const how = ropeLies(now); near.tight.visible = !up && !["slack", "coiled"].includes(how); near.slack.visible = !up && how === "slack"; }; return g;
}
export function rope() {
  const g = new THREE.Group(), mat = builtMaterial(), mesh = make => { const k = new Kit(9); make(k); const m = new THREE.Mesh(k.geometry(), mat); m.castShadow = true; m.customDepthMaterial = mat.shadow; g.add(m); return m; };
  mesh(k => { // a plate with a staple in it, and the ring lying over toward the water
    k.box(V(r0 - 0.02, 0.608), new THREE.Vector3(OUT[0] * 0.09, 0, OUT[1] * 0.09), new THREE.Vector3(0, 0.012, 0), new THREE.Vector3(ASIDE[0] * 0.06, 0, ASIDE[1] * 0.06), { col: IRON, kind: 1 });
    tube(k, through([V(r0 - 0.02, 0.60, -0.035), V(r0 - 0.02, 0.66, -0.030), V(r0 - 0.02, 0.675, 0), V(r0 - 0.02, 0.66, 0.030), V(r0 - 0.02, 0.60, 0.035)]), 14, 0.011, IRON, 1);
    const ring = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return V(r0 + 0.045 + Math.cos(a) * 0.082, 0.650 - Math.cos(a) * 0.018, Math.sin(a) * 0.082); }); tube(k, new THREE.CatmullRomCurve3(ring, true), 32, 0.012, IRON, 1);
  });
  const lies = Object.fromEntries(Object.entries(SHAPES).map(([n, points]) => [n, mesh(k => { tube(k, through(points()), n === "coiled" ? 260 : 90, 0.021, HEMP, 4); const knot = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2; return V(r0 + 0.125, 0.655 + Math.sin(a) * 0.026, Math.cos(a) * 0.026); }); tube(k, new THREE.CatmullRomCurve3(knot, true), 18, 0.017, HEMP, 4); })]));
  g.userData.tell = now => {
    const how = ropeLies(now), tight = !["slack", "coiled"].includes(how), t = (now / 1000) % 9; for (const n in lies) lies[n].visible = n === (tight ? "tight" : how);
    const jerk = u => (u > 0 && u < 0.7 ? Math.sin(Math.min(1, u / 0.12) * Math.PI / 2) * Math.exp(-Math.max(0, u - 0.12) * 7) : 0), pull = how === "pulls" ? jerk(t - 1) + jerk(t - 1.8) : how === "hums" ? jerk(t - 1) : 0;       // drawn out through the ring, and let come back
    lies.tight.position.set(OUT[0] * pull * 0.05, how === "hums" ? 0.0035 * Math.sin(now * 0.09) : -0.01 * pull, OUT[1] * pull * 0.05);
  };
  return g;
}
