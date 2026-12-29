// What has taken root on the sleeper: a pine in the broken corner of the brow, a peony where one would be tucked behind an ear, and
// bushes and grass along the ledges. The leaves are the wood's own (../trees.js); only the flowers are made here. (Claude Opus 5.6.)
import * as THREE from "three";
import { paint, rng } from "../gl.js";
import { FACE } from "./plan.js";

// [kind, which, x, height, how far out of the drawing's nought, size, lean about x and z]; from the face's own foot.
const ROOTED = [["pine", 1, 8.2, 23.9, 2.6, 0.62, [0.42, 0.10]], ["pine", 2, 15.6, 27.6, -6.4, 0.5, [0.25, -0.2]], ["pine", 0, -15.4, 30.2, -7.4, 0.55, [0.2, 0.25]],
  ["shrub", 0, -12.9, 24.2, -1.8, 0.95, [0.45, 0.25]], ["shrub", 0, -13.6, 26.6, -3.0, 0.8, [0.35, 0.3]], ["shrub", 0, 12.4, 15.3, -2.6, 0.55, [0.3, -0.2]], ["shrub", 0, -12.6, 14.2, -1.9, 0.6, [0.3, 0.2]],
  ["shrub", 0, 13.2, 8.8, -2.6, 0.7, [0.2, 0]], ["shrub", 0, -13.6, 7.4, -1.6, 0.75, [0.2, 0]], ["shrub", 0, 11.2, 0.2, 1.4, 0.9, [0, 0]], ["shrub", 0, -11.4, 0.2, 1.8, 0.8, [0, 0]], ["shrub", 0, 14.6, 0.1, 0.2, 1.1, [0, 0]], ["shrub", 0, -15.2, 0.1, 0.4, 1.0, [0, 0]]];
const PEONIES = [[-12.6, 25.0, -0.9, 0.78], [-13.7, 26.9, -2.0, 0.66], [-12.2, 23.6, -0.7, 0.60], [-14.3, 25.3, -2.4, 0.52], [-13.0, 27.9, -2.2, 0.30], [-11.8, 24.6, -0.5, 0.36]];

export function growing(trees) {
  const all = new THREE.Group(), r = rng(5); for (const [kind, n, x, y, z, s, lean] of ROOTED) trees.userData.root(kind, n, FACE.x + x, FACE.y + y, FACE.z + z, s, r() * 6.28, lean);
  const p = [], c = [], ix = []; for (const [X, Y, Z, s] of PEONIES) {
    const at = new THREE.Vector3(FACE.x + X, FACE.y + Y, FACE.z + Z), out = new THREE.Vector3(-0.35 + r() * 0.3, 0.35 + r() * 0.2, 1).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), out);
    for (const [ring, count, up, long, wide] of [[0, 7, 0.10, 1, 0.52], [1, 7, 0.55, 0.92, 0.48], [2, 6, 0.95, 0.72, 0.42], [3, 5, 1.25, 0.46, 0.32]]) for (let i = 0; i < count; i++) {
      const a = (i + ring * 0.5 + r() * 0.3) / count * 6.283, k = p.length / 3, dir = [Math.cos(a), Math.sin(a)], tone = 0.85 + r() * 0.3, base = [.30, .022, .030], tip = [.66 + ring * 0.03, .085 + ring * 0.03, .085 + ring * 0.02];
      [[0, 0], [0.55, -1], [0.55, 1], [1, -0.55], [1, 0.55], [1.06, 0]].forEach(([l, w]) => { const h = Math.sin(up) * l * long + l * l * 0.22, d = Math.cos(up) * l * long, v = new THREE.Vector3(dir[0] * d - dir[1] * w * wide, h + Math.abs(w) * 0.10, dir[1] * d + dir[0] * w * wide).multiplyScalar(s).applyQuaternion(q).add(at); p.push(v.x, v.y, v.z); c.push(...base.map((b, j) => (b + (tip[j] - b) * l) * tone)); }); ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 5, k + 1, k + 5, k + 2, k + 2, k + 5, k + 4);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("aC", new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, vertex: "in vec3 aC; out vec3 vP, vN, vC; void main() { vec3 p = position + vec3(uWind.x, 0., uWind.y) * uWind.z * .05 * sin(uTime * 1.7 + position.x * 2.); vP = p; vN = normal; vC = aC; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1); }",
    fragment: "in vec3 vP, vN, vC; void main() { vec3 N = normalize(vN); if (dot(N, cameraPosition - vP) < 0.) N = -N; vec3 c = mix(vC, vec3(.88, .88, .9), uSnow * .6 * smoothstep(.2, .8, N.y)); vec3 l = lit(c, vP, normalize(N + vec3(0., .5, .5)), .5, 1.1, sunAt(vP, N)); o = vec4(airOver(l, vP, cameraPosition), 1); }" })); m.layers.set(0); m.castShadow = false; all.add(m); return all;
}
