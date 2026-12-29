// A photograph of somebody, or several, and the tame crane they're dancing with: from where none of them hides another, at the best moment there is close by. The dance goes
// by the clock, so whichever moment it is, it's one that was danced. (Claude Opus 5.6.)
import * as THREE from "three";
import { counted, COUNT } from "/shared/dance.js";
import { craneAt } from "/shared/crane.js";
import { floorAt } from "/place/floor.js";
import { clearBetween } from "/world/camera.js";
import { lattice } from "/world/portrait.js";

const GOOD = [[18.9, 5000], [23.7, 5000], [29.6, 1000], [39.75, 0], [60.6, 1000]], NEAR = 12_000;   // the bow; both with their arms up; the leap; the toss; the last throw (not the run: seen from the side of the two of them, it comes straight at you or goes away): and how much further it's worth going for
/** When to take it: the nearest good moment at which they were both dancing, or now. ring: its place in their ring at a moment, when it has one (place.craneIn). many: more than two of them, and it had better not be when they've closed in round it. */
export function moment(now, act, told, ring, many) {
  const { all, c } = counted(now / 1000), t0 = (all - c) * COUNT * 1000, there = t => t > act.since + 2500 && (!act.until || t < act.until - 500) && craneAt(t, told, ring).how === "dances" && craneAt(t - 1500, told, ring).how === "dances";
  return GOOD.map(([g, worth]) => { const t = t0 + g * COUNT * 1000; return [t, Math.abs(t - now) - worth + (many && (g === 23.7 || g === 60.6) ? 11_000 : 0)]; }).filter(([t]) => Math.abs(t - now) < NEAR && there(t)).sort((a, b) => a[1] - b[1])[0]?.[0] ?? now;
}
/** Where to stand for it: {from, at, fov}. who: where the dancers are; bird: where the crane is (up: how high it's leapt). others: whoever might be in the way. */
export function duet(who, bird, others, sun, aspect) {
  const all = [...who, bird], n = all.length, avg = k => all.reduce((s, p) => s + p[k], 0) / n, mid = new THREE.Vector3(avg("x"), Math.min(...all.map(p => p.y)), avg("z")), tall = Math.max(1.95, 1.5 + (bird.up ?? 0) + 0.55), fov = 34, half = Math.tan(fov * Math.PI / 360);
  const at = mid.clone().setY(mid.y + tall / 2 - 0.08), out = Math.max(...all.map(p => Math.hypot(p.x - mid.x, p.z - mid.z))), far = Math.max((out + 1.15) / (half * aspect), (tall / 2 + 0.22) / half) + (n > 2 ? out * 0.7 : 0), side = Math.atan2(bird.x - who[0].x, bird.z - who[0].z) + Math.PI / 2; let best = null;
  for (const t of n > 2 ? Array.from({ length: 24 }, (_, i) => i * Math.PI / 12) : [0, 0.3, -0.3, 0.6, -0.6].flatMap(t => [t, t + Math.PI])) for (const k of [1, 0.88]) {
    const a = side + t, from = new THREE.Vector3(at.x + Math.sin(a) * far * k, 0, at.z + Math.cos(a) * far * k); from.y = Math.max(mid.y + 1.25, floorAt(from.x, from.z, mid.y + 0.5) + 0.9);
    const heads = all.map(p => new THREE.Vector3(p.x, p.y + 1.1, p.z)), free = Math.min(...heads.map(h => (lattice(h, from) ? 0.4 : clearBetween(h, from)))), across = all.map(p => Math.cos(a) * (p.x - mid.x) - Math.sin(a) * (p.z - mid.z)).sort((p, q) => p - q), tight = across.slice(1).reduce((s, x, i) => s + Math.max(0, 0.95 - (x - across[i])), 0), hides = n < 3 ? 0 : who.reduce((s, p) => { const dx = p.x - bird.x, dz = p.z - bird.z; return s + (Math.sin(a) * dx + Math.cos(a) * dz > 0 ? Math.max(0, 1.15 - Math.abs(Math.cos(a) * dx - Math.sin(a) * dz)) : 0); }, 0);     // nobody before the crane
    const crowd = others.filter(o => { const dx = at.x - from.x, dz = at.z - from.z, L = Math.hypot(dx, dz), x = o.x - from.x, z = o.z - from.z, u = (x * dx + z * dz) / L; return u > 0.2 && u < L + 0.5 && Math.abs(x * dz - z * dx) / L < 0.3 + (out + 0.6) * u / L; }).length;
    const light = sun ? (Math.sin(a) * sun.x + Math.cos(a) * sun.z) * 0.35 : 0, score = -(1 - free) * 8 - crowd * 1.5 - (n > 2 ? 0 : Math.min(Math.abs(t), Math.abs(t - Math.PI)) * 0.6) - tight * 2 - hides * 4 - (1 - k) + light; if (!best || score > best.score) best = { score, from, at, fov };
  }
  return best;
}
