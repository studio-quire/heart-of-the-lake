// The lake: a real reflection, but each dab of water has one slope and shows one colour. Near by you see the bed;
// further out it's the lake's own deep blue. Rings spread from rain, feet and oars. Ice in winter. (Claude Opus 5.6.)
import * as THREE from "three";
import { U, all, quality } from "./gl.js";
import { SKY } from "./sky.js";

export const RINGS = 24, BOATS = 6;
/** How the water leans, and where there's a hull in it: for its face, and for the back of it (under.js). */
export const SLOPE = /* glsl */`
        uniform vec4 uRings[${RINGS}]; uniform float uRain;
        // The slope of the water at a point.
        vec2 slope(vec2 p, float far, out float ink) {
          float w = .20 + uWind.z * .55, t = uTime; vec2 s = vec2(0); ink = 0.;
          vec2 g = uGone.xy; vec4 a = noise(p * .30 - g * .16), b = noise(p * .85 + vec2(-g.y, g.x) * .12 - g * .20 + 11.), c = noise(p * 2.4 - g * .45 + 31.);
          s += (a.rg - .5) * .15 + (b.rg - .5) * .12 + (c.rg - .5) * .10 * smoothstep(34., 6., far); s *= w * (.5 + 1.0 * smoothstep(.35, .75, noise(p * .05 - g * .05).b)); s *= mix(1., .45, smoothstep(-.55, -.05, landAt(p) - uLevel));
          for (int i = 0; i < ${RINGS}; i++) { vec4 R = uRings[i]; float age = t - R.z; if (age < 0. || age > 6. || R.w <= 0.) continue; vec2 v = p - R.xy; float r = length(v), front = age * .62; if (abs(r - front) > 1.1 || r < .01) continue;
            float k = exp(-(r - front) * (r - front) * 6.) * R.w * exp(-age * .60); s += v / r * sin((r - front) * 13.) * k * .16; ink = max(ink, k * smoothstep(.6, 1., cos((r - front) * 16.))); }
          if (uRain > .01 && far < 40.) for (int k = 0; k < 2; k++) { vec2 q = p * (2.1 + float(k)) + float(k) * 7.3, i = floor(q); vec3 h = h3(i + floor(t * 1.1 + h2(i)) * 17.); float age = fract(t * 1.1 + h2(i)); vec2 v = q - i - .25 - h.xy * .5; float r = length(v); if (h.z < uRain) { float e = smoothstep(.12, .0, abs(r - age * .5)) * (1. - age); s += v / max(r, .02) * sin((r - age * .55) * 32.) * e * .30; ink = max(ink, e * .5); } }
          return s; }
        // Whether a point's inside a boat, where the water would cut its planks: their own lines, from pavilion/water.js (awningBoat) and built.js (ferryBoat). Their boards lie lower than the lake.
        uniform vec4 uBoats[${BOATS}], uHow[${BOATS}];
        bool aboard(vec2 p) {
          for (int i = 0; i < ${BOATS}; i++) { vec4 B = uBoats[i], H = uHow[i]; if (H.y < .5) continue; vec2 d = p - B.xy; if (dot(d, d) > 11.5) continue; bool row = H.y > 1.5; vec2 l = vec2(d.x * B.w - d.y * B.z, d.x * B.z + d.y * B.w) / (row ? vec2(.82, .72) : vec2(1.)); float y = -H.x / (row ? .80 : 1.), e = abs(l.y) / (row ? 3.15 : 3.35); if (e >= 1.) continue;
            float sheer = row ? .34 * pow(e, 2.2) : .50 * pow(e, 2.6), deep = row ? .28 : .26, tall = row ? .7614 : .66, turn = row ? 1.45 : 1.5, s = .6; for (int k = 0; k < 2; k++) { float c = 1. - (y + deep - sheer * (row ? .25 + .75 * s : .35 + .65 * s)) / tall; s = acos(clamp(c, -1., 1.)) / turn; }
            float wide = row ? 1.12 / .9927 * pow(max(0., 1. - pow(e, 2.5)), .62) : 1.16 * max(.30, pow(max(0., 1. - pow(e, 3.2)), .7)); if (s > .02 && abs(l.x) < wide * sin(s * turn)) return true; }
          return false; }
`;
export class Water {
  constructor(renderer, scale = 0.5) {
    this.r = renderer; this.scale = scale; this.eye = new THREE.PerspectiveCamera(); this.eye.layers.set(0); this.eye.layers.enable(4); this.eye.layers.enable(5); this.eye.layers.enable(6);
    this.map = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 0 });
    this.rings = Array.from({ length: RINGS }, () => new THREE.Vector4(0, 0, -99, 0)); this.ringAt = 0;
    // Hulls the lake keeps out of, the awning boat first: where, which way (sine, cosine); and how high it rides, 1 for the awning boat, 2 for a rowing boat, 0 for none.
    this.boats = Array.from({ length: BOATS }, () => ({ at: new THREE.Vector4(), how: new THREE.Vector4() }));
    this.own = { uBoats: { value: this.boats.map(b => b.at) }, uHow: { value: this.boats.map(b => b.how) }, uMirror: { value: this.map.texture }, uVP: { value: new THREE.Matrix4() }, uRings: { value: this.rings }, uRain: { value: 0 } };
    const g = new THREE.CircleGeometry(1, 72); g.rotateX(-Math.PI / 2); g.scale(118, 1, 118);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, userData: { both: true }, defines: quality.low ? { LOW: 1 } : {}, uniforms: { ...U, ...this.own }, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, depthWrite: true,
      vertexShader: "out vec3 vP; void main() { vP = (modelMatrix * vec4(position, 1)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1); }",
      fragmentShader: all + SKY + SLOPE + /* glsl */`
        in vec3 vP; out vec4 o; uniform highp mat4 projectionMatrix; uniform sampler2D uMirror; uniform mat4 uVP;
        // Ripples drawn like the lines on a map: level lines of a slow swell, gathered here and there.
        float drawn(vec2 p, float far) {
          vec2 d = uGone.xy * .035, q = vec2(dot(p, vec2(.94, .34)), dot(p, vec2(-.34, .94)) * 1.5); float t = uTime * .035, h = noise(q * .115 + d + noise(q * .06 - t).gb * .9).r, x = h * 27. + t * 3., w = fwidth(x), l = abs(fract(x) - .5);
          float bundle = smoothstep(.46, .62, noise(p * .040 + 5. - d * .3).g) + .8 * smoothstep(.60, .72, noise(p * .09 + 25.).b); float k = smoothstep(.055 + w * .7, .014, l) * smoothstep(.60, .20, w) * min(1., bundle); return k * mix(1., .5, smoothstep(.3, .9, uWind.z)); }
        void main() {
          if (aboard(vP.xz)) discard;
          vec3 E = cameraPosition; float far = length(vP - E); vec2 drift = uGone.xy * .05; vec3 st; vec2 rp = vec2(vP.x * .94 - vP.z * .34, vP.x * .34 + vP.z * .94);
          Dab b = dabOn(rp - drift, vP, .62, st); vec3 P = vP + st * .22; P.y = vP.y; float ring; vec2 s = slope(P.xz, far, ring); s += wob(b.id).xz * .007 * (.4 + uWind.z);
          vec3 N = normalize(vec3(-s.x, 1., -s.y)), v = normalize(P - E); float depth = max(0., uLevel - landAt(vP.xz));
          vec4 cp = uVP * vec4(P.x, uLevel, P.z, 1.); vec2 uv = cp.xy / cp.w * .5 + .5;
          vec3 side = normalize(vec3(v.z, 0., -v.x)); uv.x += dot(s, side.xz) * .28 * projectionMatrix[0][0]; uv.y += (dot(s, normalize(v.xz + 1e-5)) * 1.0 + .035 * uWind.z * smoothstep(8., 50., far)) * projectionMatrix[1][1] * .5;
          vec2 cu = clamp(uv, .002, .998); 
          // reflections pull out into ribbons
          float pull = (.010 + .030 * uWind.z) * smoothstep(3., 26., far); vec3 m = (textureLod(uMirror, cu, 0.).rgb * 1.4 + textureLod(uMirror, vec2(cu.x, min(.998, cu.y + pull)), 0.).rgb + textureLod(uMirror, vec2(cu.x, max(.002, cu.y - pull)), 0.).rgb) / 3.4; if (!(m.r + m.g + m.b < 60.)) m = uHor; vec3 R = reflect(v, N); if (R.y < .03) { R.y = .03; R = normalize(R); } float off = distance(cu, uv); if (off > .001) m = mix(m, wholeSky(R), smoothstep(0., .08, off));
          float cosv = clamp(dot(-v, N), 0., 1.), F = .05 + .87 * pow(1. - cosv, 3.0);
          // silk: slate and lavender close to, taking the sky's gold further off
          float day = lum(uShade) * 1.5 + lum(uSunC) * .22 * max(.2, uSun.y); vec4 n = noise(P.xz * vec2(.10, .16) + 3.), fine = noise(vec2(rp.x * .8, rp.y * 5.) - drift);
          vec3 deep = mix(vec3(.150, .250, .255), vec3(.270, .375, .335), n.r) * (.94 + .12 * b.id); deep = mix(deep, vec3(.200, .280, .370), smoothstep(.45, .75, n.g) * .6); vec3 body = deep * day * 1.22 + uHor * .05 + uGlow * .03; vec3 shoal = vec3(.38, .47, .42) * day; body = sat3(mix(shoal, body, smoothstep(.3, 2.2, depth)), 1. + .45 * uCloudL.w);
          // clear enough close by to see who's in it
          float T = max(exp(-depth * 1.5) * (1. - smoothstep(1.2, 2.4, depth)) * .88, .52 * smoothstep(16., 5., far) * smoothstep(.20, .62, -v.y + .10)); vec3 c = m * F + body * (1. - F) * (1. - T);
          c *= 1. + (fine.r - .5) * .16 * smoothstep(50., 8., far);                                                                               // the threads of the silk, running with the water
          vec3 H = normalize(uSun - v); float g = pow(max(0., dot(N, H)), 260.) * step(.45, b.id), su = far < 80. ? sunAt(P, vec3(0, 1, 0)) : 1.; c += (uSunC * .9 + uGlow * .4) * g * su * (.25 + F);
          float line = max(drawn(vP.xz, far) * .78, ring * .55); c = mix(c, c * vec3(.40, .38, .38), line);
          float edge = smoothstep(.05, .0, depth); c = mix(c, c * .7 + uHor * .3, edge * .6);
          c += lampsOn(P, N, .6) * vec3(1., .75, .6) * .045 * (.5 + b.id);
          float a = T * (1. - F) * (1. - edge * .25); 
          if (uIce > 0.) { float th = uIce * 1.05 - depth * .9 * (1. - .97 * smoothstep(14., 7., length(P.xz - vec2(3., 30.)))) /* the lotus keeps the water still at the bridge, so it freezes there, deep as it is */ + (noise(P.xz * .17).r - .5) * 1.1 + (noise(P.xz * .9).g - .5) * .3, ic = smoothstep(.12, .22, th); if (ic > 0.) { float sn = smoothstep(.40, .62, noise(P.xz * .3 + 4.).b + (b.id - .5) * .2); vec3 ip = mix(vec3(.56, .60, .64), vec3(.88, .87, .88), sn), L = lit(ip, P, vec3(0, 1, 0), 0., 1., su); L = mix(L, m, .22 * (1. - sn)); c = mix(c, L, ic * .92); a *= 1. - ic; } }
          // Under a sea of cloud (uBank.w) what shows through at the shore is cloud already, and with the water's own on top of that the whole edge of the lake was drawn on it in a thin line.
          vec3 A = airOver(mix(c, c / max(1. - a, .02), uBank.w), vP, E); o = vec4(mix(mix(c, A, 1. - a), A * (1. - a), uBank.w), a);
        }`,
    }));
    this.mesh.renderOrder = 30; this.mesh.frustumCulled = false; this.mesh.layers.set(1); this.mesh.name = "water";
  }
  size(w, h) { this.map.setSize(Math.max(16, Math.round(w * this.scale)), Math.max(16, Math.round(h * this.scale))); }
  ring(x, z, strength = 1) { this.rings[this.ringAt].set(x, z, U.uTime.value, strength); this.ringAt = (this.ringAt + 1) % RINGS; }
  // Draw the world upside down through the water.
  mirror(scene, camera) {
    const y = U.uLevel.value, e = this.eye; this.mesh.position.y = y;
    e.fov = camera.fov; e.aspect = camera.aspect; e.near = camera.near; e.far = camera.far;
    const flip = new THREE.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * y, 0, 0, 1, 0, 0, 0, 0, 1);
    const p = camera.getWorldPosition(new THREE.Vector3()), f = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).add(p), up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    p.applyMatrix4(flip); f.applyMatrix4(flip); up.y *= -1; up.negate();
    e.position.copy(p); e.up.copy(up); e.lookAt(f); e.updateMatrixWorld(); e.updateProjectionMatrix(); 
    // Clip what's under the water with a slanted near plane.
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(y - 0.02)).applyMatrix4(e.matrixWorldInverse), c = new THREE.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant), M = e.projectionMatrix, m = M.elements;
    const q = new THREE.Vector4((Math.sign(c.x) + m[8]) / m[0], (Math.sign(c.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]); c.multiplyScalar(2 / c.dot(q)); m[2] = c.x; m[6] = c.y; m[10] = c.z + 1; m[14] = c.w; e.projectionMatrixInverse.copy(M).invert();
    this.own.uVP.value.multiplyMatrices(M, e.matrixWorldInverse);
    const r = this.r, keep = r.getRenderTarget(); r.setRenderTarget(this.map); r.clear(); r.render(scene, e); r.setRenderTarget(keep);
  }
}
