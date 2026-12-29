// A small picture of one found thing by itself, for the panels: drawn once each on the page's own graphics, and kept. (Claude Opus 5.6.)
import * as THREE from "three";
import { thing } from "./things.js";
const N = 220, kept = new Map(); let set = null;
function studio() {
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: "in vec3 aCol; out vec3 vN, vC; void main() { vN = normal; vC = aCol; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }",
    fragmentShader: "precision highp float; in vec3 vN, vC; out vec4 o; void main() { vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float d = max(0., dot(N, normalize(vec3(-.45, .75, .6)))), w = max(0., dot(N, normalize(vec3(.8, .1, .35)))); vec3 c = vC * (vec3(.52, .56, .60) + d * vec3(1.02, .98, .90) + w * vec3(.42, .24, .10)); o = vec4(mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c)), 1.); }" });
  const scene = new THREE.Scene(), mesh = new THREE.Mesh(new THREE.BufferGeometry(), m); mesh.frustumCulled = false; scene.add(mesh); return { scene, mesh, camera: new THREE.PerspectiveCamera(20, 1, 0.05, 10), sheet: new THREE.WebGLRenderTarget(N, N, { samples: 4 }), px: new Uint8Array(N * N * 4) };
}
/** look: {form, hue, seed}. Gives an address for an <img>. */
export function picture(renderer, look) {
  const key = `${look.as ?? look.form} ${look.hue} ${look.seed}`; if (kept.has(key)) return kept.get(key); const S = (set ??= studio()), g = thing(look).geometry(); g.computeBoundingSphere(); const { center: c, radius: r } = g.boundingSphere, far = r / Math.sin(10.5 * Math.PI / 180);
  S.mesh.geometry.dispose(); S.mesh.geometry = g; S.camera.position.set(c.x + far * 0.10, c.y + far * 0.30, c.z + far * 0.95); S.camera.lookAt(c); S.camera.updateMatrixWorld();
  const was = renderer.getRenderTarget(), clear = renderer.getClearColor(new THREE.Color()).clone(), alpha = renderer.getClearAlpha(); renderer.setRenderTarget(S.sheet); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(S.scene, S.camera); renderer.readRenderTargetPixels(S.sheet, 0, 0, N, N, S.px); renderer.setRenderTarget(was); renderer.setClearColor(clear, alpha);
  const a = document.createElement("canvas"); a.width = a.height = N; const x = a.getContext("2d"), d = x.createImageData(N, N); for (let j = 0; j < N; j++) d.data.set(S.px.subarray((N - 1 - j) * N * 4, (N - j) * N * 4), j * N * 4); x.putImageData(d, 0, 0);
  const at = a.toDataURL("image/png"); if (kept.size > 120) kept.delete(kept.keys().next().value); kept.set(key, at); return at;
}
