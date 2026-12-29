// The sleeper's moustache: long hanks of old man's beard, the grey-green lichen that hangs in wet woods, from under the nose, over where a mouth would be and down both sides of
// the gate, which stands beneath it as one might beneath a willow. It lifts when they smile, and moves a little with their breath. (Claude Opus 5.6.)
import * as THREE from "three";
import { paint, rng } from "../gl.js";
import { FACE } from "./plan.js";
import { faceFront } from "./ground.js";

export function moustache(level) {
  const low = level === "low", r = rng(63), pos = [], nor = [], dat = [], ix = [], SEG = low ? 9 : 14, SIDE = low ? 5 : 7, V = THREE.Vector3, up = new V(0, 1, 0);
  const vert = (p, n, along, kind, a = 0, b = 0, id = 0) => { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); dat.push(along, kind + id * 0.9, a, b); return pos.length / 3 - 1; };
  // One hank: out from the middle and then down, clear of the rock, thickest a third of the way along. from: 0 beside the middle, 1 the furthest out.
  const hank = (s, u, back) => {
    const x0 = 0.05 + u * 4.4 + (r() - 0.5) * 0.3, x1 = 0.9 + u * 10.2 + (r() - 0.5) * 0.9, y0 = 14.7 - u * 0.5 - back * 0.5, y1 = (u < 0.3 ? 9.6 - u * 4 : 8.4 - (u - 0.3) * 9.6) + (r() - 0.5) * 1.6, fat = 0.30 + 0.17 * r(), turn = r() * 6.28, pts = [];
    for (let i = 0; i <= SEG; i++) { const t = i / SEG, x = x0 + (x1 - x0) * Math.sin(t * 1.5) ** 0.75, y = y0 + 0.9 * u * Math.sin(t * 2.6) * (1 - t) - (y0 - y1) * t ** 1.45, rock = faceFront(x, y + FACE.y) - FACE.z, z = Math.max(rock, x < 8 && y < 13 ? 8.3 - 0.080 * x * x : -9) + 0.30 + (1 - back) * 0.40 + 0.20 * Math.sin(t * 5.1 + turn); pts.push(new V(FACE.x + s * x, FACE.y + y, FACE.z + z)); }
    for (let i = 1; i < pts.length - 1; i++) pts[i].z = (pts[i - 1].z + pts[i].z * 2 + pts[i + 1].z) / 4;
    const base = pos.length / 3, id = r(); for (let i = 0; i <= SEG; i++) { const t = i / SEG, d = pts[Math.min(SEG, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(), a = d.clone().cross(new V(0, 0, 1)).normalize(), b = a.clone().cross(d), w = fat * (0.45 + 1.1 * Math.sin(Math.min(1, t * 1.5) * 1.9)) * (1 - t ** 3 * 0.92) * (1 + 0.10 * Math.sin(t * 13 + turn)); for (let j = 0; j <= SIDE; j++) { const q = j / SIDE * Math.PI * 2, n = a.clone().multiplyScalar(Math.cos(q)).addScaledVector(b, Math.sin(q)); vert(pts[i].clone().addScaledVector(n, w), n, t, 0, j / SIDE, u, id); } }
    for (let i = 0; i < SEG; i++) for (let j = 0; j < SIDE; j++) { const a = base + i * (SIDE + 1) + j, b = a + SIDE + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    // threads standing out of it all the way down, so that it's nothing smooth
    for (let k = 0; k < (low ? 20 : 58); k++) { const t = r() ** 0.8, i = Math.min(SEG - 1, Math.floor(t * SEG)), f = t * SEG - i, p = pts[i].clone().lerp(pts[i + 1], f), q = r() * Math.PI * 1.25 - 0.12 * Math.PI, n = new V(Math.cos(q) * 0.8, 0.15, Math.abs(Math.sin(q)) + 0.25).normalize(), w = fat * (0.45 + 1.1 * Math.sin(Math.min(1, t * 1.5) * 1.9)) * (1 - t ** 3 * 0.92); leaf(p.addScaledVector(n, w * 0.94), n, t, u, 0.42 + 0.5 * r()); }
    for (let k = 0; k < (low ? 3 : 7); k++) { const a = r() * 6.28, n = new V(Math.cos(a), 0.1, Math.abs(Math.sin(a))).normalize(); leaf(pts[SEG].clone().addScaledVector(n, 0.05).add(new V(0, 0.25 * r(), 0)), n, 1, u, 0.55 + 0.7 * r()); }      // and its end frayed
  };
  const leaf = (p, n, t, u, size) => { const down = new V((r() - 0.5) * 0.55, -1, 0.08 + r() * 0.22).normalize(), side = down.clone().cross(n).normalize(), id = r(), k = pos.length / 3; for (const [a, b] of [[0, 0], [0.42, -0.085], [0.42, 0.085], [1, 0]]) vert(p.clone().addScaledVector(down, a * size).addScaledVector(side, b * size).addScaledVector(n, 0.09 * size * Math.sin(a * 3)), n, t, 1, a, u, id); ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); };
  for (const s of [-1, 1]) { const N = low ? 14 : 25; for (let i = 0; i < N; i++) hank(s, (i + r() * 0.5) / N, 0); for (let i = 0; i < 3; i++) hank(s, -0.07 + i * 0.02, i % 2); for (let i = 0; i < N - 7; i++) hank(s, (i + 0.5) / (N - 7), 1);
    // thin vines let down from it, singly
    for (let i = 0; i < (low ? 14 : 34); i++) { const u = r(), x = 1.2 + u * 8.4, y = 12.6 - u * 3.4, long = 1.4 + r() * (u > 0.62 ? 4.2 : 1.6), rock = faceFront(x, y + FACE.y) - FACE.z, z = Math.max(rock, x < 8 ? 8.0 - 0.075 * x * x : -9) + 0.9 + r() * 0.5; for (let q = 0; q < long / 0.2; q++) leaf(new V(FACE.x + s * (x + 0.10 * Math.sin(q * 0.7 + i)), FACE.y + y - q * 0.2, FACE.z + z), new V(r() - 0.5, 0.1, 1).normalize(), 0.75 + 0.25 * q * 0.2 / long, u, 0.34 + 0.16 * r()); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("aD", new THREE.Float32BufferAttribute(dat, 4)); g.setIndex(ix); g.computeBoundingSphere(); const own = { uSmile: { value: 0 }, uLight: { value: 0 }, uNod: { value: 0 } };
  const m = new THREE.Mesh(g, paint({ side: THREE.DoubleSide, uniforms: own,
    vertex: /* glsl */`in vec4 aD; uniform float uSmile, uNod; out vec3 vP, vN; out vec4 vD;
      void main() { vec3 p = position; p += vec3(0., -.75, .45) * uNod * (1. - .5 * aD.x); float t = aD.x, breath = sin(uTime * .78) * .5 + .5; p.y += uSmile * (.25 + .75 * aD.w) * (1. - t * .4) * .75; p.x += sign(p.x) * uSmile * aD.w * .35;
        p.z += t * t * (.10 * breath + .16 * uWind.y * uWind.z * sin(uTime * 1.1 + p.x)) ; p.x += t * t * .20 * uWind.z * sin(uTime * .9 + p.y * .35 + aD.w * 5.); if (fract(aD.y) >= 0. && aD.y >= 1.) p.x += .03 * sin(uTime * 2.1 + p.y * 3. + p.z * 5.); if (aD.y >= 1.) p -= normal * .5 * smoothstep(38., 62., distance(p, cameraPosition));      /* far off they'd only glitter */ vP = p; vN = normal; vD = aD; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1); }`,
    fragment: /* glsl */`in vec3 vP, vN; in vec4 vD; uniform float uLight; void main() { float kind = floor(vD.y), id = fract(vD.y) / .9; vec3 N = normalize(vN), st = vec3(0); if (kind > .5 && dot(N, cameraPosition - vP) < 0.) N = -N;
      vec3 c; if (kind < .5) { Dab b = dabG(vP.yx, dFdx(vP.yx), dFdy(vP.yx), .26); st = vec3(b.off.y, b.off.x, 0.) * .6; vec4 n = noise(vec2(vD.z * 15. + id * 40., vD.x * 5.)), n2 = noise(vP.xy * 1.1 + id * 9.); c = mix(vec3(.125, .155, .085), vec3(.40, .435, .285), n.r * .75 + b.id * .25); c = mix(c, vec3(.52, .54, .40), smoothstep(.55, .9, n2.g) * .5); { float w = fwidth(vD.z) * 30.; c *= mix(1., .50 + 1.0 * noise(vec2(vD.z * 30. + id * 50. + noise(vec2(vD.x * 7., id * 9.)).g * 3., vD.x * 5.)).r, smoothstep(1.1, .3, w)); }      // its threads
        c *= .82 + .36 * id; c *= .62 + .6 * smoothstep(-.6, .7, N.y * .5 + N.z * .4); N = normalize(N + wob(b.id) * .5); }
      else { c = mix(vec3(.17, .215, .10), vec3(.47, .52, .32), id * .7 + .3 * vD.z); }
      c = mix(c, vec3(.52, .36, .10), uSeason.y * smoothstep(.45, .95, id) * step(.5, kind) * .7); float s = snowOn(vec3(0., max(N.y, .3) + .35 * (1. - vD.x), 0.), vP.xy, id); c = mix(c, vec3(.88, .89, .92), s * .8);
      float sun = sunAt(vP + st + vec3(0, 0, .2), N); vec3 l = lit(c, vP + st, normalize(N + vec3(0., .25, .25)), kind > .5 ? .6 : .15, .75 + .35 * N.y, sun);
      vec3 L = vec3(0., 4.2, ${(FACE.z + 9).toFixed(1)}) - vP; float D = dot(L, L); l += c * uLampC * (uLampOn * 1.0 + uLight * .8) * max(0., dot(N, L) / sqrt(D) * .6 + .5) * 60. / (D + 30.);
      vec3 v = vP - cameraPosition; float far = length(v); vec3 sky = bareSky(normalize(vec3(v.x, max(v.y * .35, 0.) + far * .05, v.z))); l = mix(l, sky, .16 * smoothstep(28., 85., far)); o = vec4(airOver(l, vP, cameraPosition), 1); }` }));
  m.layers.set(0); m.castShadow = true; m.customDepthMaterial = m.material.shadow; m.name = "moustache"; m.userData.own = own; return m;
}
