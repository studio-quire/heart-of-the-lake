// The sky: clouds worked out as real volumes into a panorama, a slice a frame, then laid on in strokes with stars that
// wheel round the pole, a moon, and in winter an aurora. (Claude Opus 5.6.)
import * as THREE from "three";
import { U, COMMON, STROKES, rng, quality } from "./gl.js";

// Billows: r smooth, g rounded lumps (a cell noise turned inside out), both repeating.
function billows(n = 48) {
  const r = rng(5), N = n * n * n, s = t => t * t * (3 - 2 * t), some = (c, k) => Float32Array.from({ length: c * c * c * k }, r), near = new Float64Array(81);
  // Each noise a whole sheet at a time, cell by cell, since what's round a cell is the same for all that's in it.
  const cells = c => { const p = some(c, 3), out = new Float64Array(N); for (let k = 0; k < c; k++) for (let j = 0; j < c; j++) for (let i = 0; i < c; i++) {
    let q = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let e = -1; e < 2; e++) { const o = (((i + a + c) % c) + ((j + b + c) % c) * c + ((k + e + c) % c) * c * c) * 3; near[q++] = i + a + p[o]; near[q++] = j + b + p[o + 1]; near[q++] = k + e + p[o + 2]; }
    for (let z = first(k, c); z < first(k + 1, c); z++) for (let y = first(j, c); y < first(j + 1, c); y++) for (let x = first(i, c); x < first(i + 1, c); x++) { const X = x / n * c, Y = y / n * c, Z = z / n * c; let m = 9; for (let q = 0; q < 81; q += 3) { const u = near[q] - X, v = near[q + 1] - Y, w = near[q + 2] - Z, d = u * u + v * v + w * w; if (d < m) m = d; } out[(z * n + y) * n + x] = 1 - Math.min(1, Math.sqrt(m)); } } return out; };
  const first = (i, c) => { let x = Math.ceil(i * n / c); while (x > 0 && Math.floor((x - 1) / n * c) >= i) x--; while (x < n && Math.floor(x / n * c) < i) x++; return x; };
  const val = c => { const p = some(c, 1), out = new Float64Array(N), at = Array.from({ length: n }, (_, x) => { const X = x / n * c, i = Math.floor(X); return [i % c, (i + 1) % c, s(X - i)]; }), L = (a, b, t) => a + (b - a) * t; for (let z = 0, o = 0; z < n; z++) for (let y = 0; y < n; y++) { const [k, k1, w] = at[z], [j, j1, v] = at[y], a = (j + k * c) * c, b = (j1 + k * c) * c, d = (j + k1 * c) * c, e = (j1 + k1 * c) * c; for (let x = 0; x < n; x++) { const [i, i1, u] = at[x]; out[o++] = L(L(L(p[a + i], p[a + i1], u), L(p[b + i], p[b + i1], u), v), L(L(p[d + i], p[d + i1], u), L(p[e + i], p[e + i1], u), v), w); } } return out; };
  const c1 = cells(4), c2 = cells(8), c3 = cells(14), v1 = val(4), v2 = val(8), v3 = val(16), d = new Uint8Array(N * 2);
  for (let o = 0; o < N; o++) { d[o * 2] = 255 * (v1[o] * 0.57 + v2[o] * 0.29 + v3[o] * 0.14); d[o * 2 + 1] = 255 * (c1[o] * 0.6 + c2[o] * 0.28 + c3[o] * 0.12); }
  const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RGFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

const TRI = new THREE.BufferGeometry(); TRI.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
export const fullScreen = (fragment, uniforms, extra = {}) => { const m = new THREE.Mesh(TRI, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, depthTest: false, depthWrite: false, vertexShader: "out vec2 q; void main() { q = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0, 1); }", fragmentShader: fragment, ...extra })); m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); return { scene: s, mesh: m, material: m.material }; };
export const flatCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

export class Clouds {
  constructor(renderer, w = 1024, h = 448) {
    const T = () => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
    this.r = renderer; this.w = w; this.h = h; this.maps = [T(), T(), T()]; this.row = 0; this.since = 0; this.turn = 2; this.slices = w < 700 ? 90 : 40;
    this.own = { uBill: { value: billows() }, uAt: { value: new THREE.Vector2() }, uC: { value: new THREE.Vector4() }, uForm: { value: new THREE.Vector4() }, uAcross: { value: new THREE.Vector4() }, uToSun: { value: new THREE.Vector3() } };
    this.pass = fullScreen(COMMON + /* glsl */`
      in vec2 q; out vec4 o; uniform sampler3D uBill; uniform vec2 uAt; uniform vec4 uC; uniform vec3 uToSun; uniform vec4 uForm, uAcross;                 // uC: how much cloud, how heavy, how much upwind, downwind; uForm: level, high, ripple; uAcross: upwind
      const float B = 1000., D = 1700.;
      float dens(vec3 p, bool fine) {
        float h = (p.y - B) / D; if (h < 0. || h > 1.) return 0.; vec3 w = p + vec3(uAt.x, 0, uAt.y);
        float big = textureLod(uBill, vec3(w.x, 300., w.z) / 15000., 0.).r, up = clamp(dot(p.xz, uAcross.xy) / 7000., -1., 1.), much = mix(uC.x, up > 0. ? uC.z : uC.w, abs(up));                                                    // where the heaps gather
        float c = clamp((big - (.665 - much * .40)) * 5.0, 0., 1.), flat_ = 1. - .62 * uForm.x;
        float shape = smoothstep(0., .07, h) * smoothstep((.18 + .85 * c) * flat_, (.05 + .45 * c) * flat_, h);
        vec2 n = textureLod(uBill, w * mix(vec3(1), vec3(.62, 1.7, .62), uForm.x) / 3600., 0.).rg; float v = (n.g * .72 + n.r * .28) * (.62 + .5 * c); v = v - (1. - shape * c) * .62 - .14;
        if (fine && v > -.02) { vec2 f = textureLod(uBill, w / 900. + .3, 0.).rg; v -= (1. - f.g) * .26 * (1. - .5 * h); }
        return clamp(v * 2.8, 0., 1.); }
      void main() {
        float y = q.y * q.y, a = q.x * 6.2831853, r = sqrt(max(0., 1. - y * y)); vec3 d = vec3(cos(a) * r, max(y, .004), sin(a) * r);
        float t0 = B / d.y, t1 = min((B + D) / d.y, t0 + 9000.), T = 1., S = 0., A = 0., Z = 0., W = 0.;
        const int N = 40; float dt = (t1 - t0) / float(N), jit = h2(gl_FragCoord.xy); float cs = dot(d, uToSun);
        float ph = mix(.75 / (1. + .5 - 1.0 * cs), 1., .55);
        if (t0 < 42000.) for (int i = 0; i < N; i++) {
          float t = t0 + dt * (float(i) + .5 * jit + .25); vec3 p = d * t; float v = dens(p, true); if (v <= .01) continue;
          float lit = 0.; for (int j = 0; j < 5; j++) { float s = 90. * pow(1.75, float(j)); lit += dens(p + uToSun * s, j < 2) * s; }
          float h = (p.y - B) / D, e = exp(-v * dt * .0050), L = .62 * exp(-lit * .0030) + .38 * exp(-lit * .0006) * (.55 + .45 * h), k = T * (1. - e);
          S += k * L; A += k * (.35 + .65 * h); Z += k * t; W += k; T *= e; if (T < .02) break; }
        float al = 1. - T; if (W > 0.) { S /= W; A /= W; Z /= W; vec3 p = d * Z + vec3(uAt.x, 0, uAt.y); float lump = textureLod(uBill, p * vec3(1, 1.6, 1) / 2600. + .6, 0.).g * .6 + textureLod(uBill, p / 1000. + .2, 0.).g * .4; lump = smoothstep(.42, .80, lump); A = mix(A, lump, .62); S *= .62 + .76 * lump; }                    // billows on what would otherwise be flat
        // a thin veil high up, combed by the wind
        vec2 v2 = d.xz / (d.y + .07); vec2 wd = normalize(uWind.xy); vec2 c2 = vec2(dot(v2, wd) * .55, dot(v2, vec2(-wd.y, wd.x)) * 2.1) + uAt / 26000.;
        float combed = noise(c2 * 1.6 + noise(c2 * .7).gb * 1.6).r * .75 + noise(c2 * vec2(3., 9.)).g * .25;
        // or laid out in ripples, like sand under shallow water
        vec2 c3 = v2 * 1.5 + uAt / 22000.; vec4 nn = noise(c3 * 1.1 + 7.); float rip = sin((c3.x * .8 + c3.y * .6) * 13. + noise(c3 * .7 + 2.).g * 15. + noise(c3 * 3.1).r * 5.) * .5 + .5, scales = (nn.r - .5) * 1.7 + .36 + (rip - .4) * .42 * smoothstep(.30, .70, noise(c3 * 1.7 + 3.).b) + (noise(c3 * vec2(8., 11.)).b - .5) * .55;
        float veil = smoothstep(.46, .92, mix(combed, scales, uForm.z) + (uForm.y - .5) * .5) * .72 * smoothstep(.01, .16, d.y);
        float fade = exp(-Z / 21000.);
        o = vec4(mix(.86, S * ph, step(.004, al)), mix(.8, A, step(.004, al)), mix(.9, fade, step(.004, al)), 0.);
        float both = 1. - (1. - al) * (1. - veil); vec3 vc = vec3(.92, .85, .85); o.rgb = both > 0. ? mix(vc, o.rgb, clamp(al / both, 0., 1.)) : vc; o.a = both;
      }`, { ...U, ...this.own });
  }
  // Draw everything at once (the first frame, or a photograph).
  whole(state) { this.set(state); const m = this.maps[0]; m.at = this.at; this.draw(m, 0, this.h); U.uCloudGo.value.set(0, 0, 0, 0); U.uClouds.value = U.uClouds2.value = this.maps[0].texture; U.uCloudMix.value = 0; this.now = 0; this.next = 1; this.row = 0; this.since = 1e9; }
  set(s) { this.own.uAt.value.set(-s.blown.x, -s.blown.y); this.own.uC.value.set(s.cloud, s.heavy, s.ahead, s.behind); this.own.uForm.value.set(s.level, s.high, s.ripple, 0); this.own.uAcross.value.set(Math.cos(s.from), Math.sin(s.from), 0, 0); this.at = s.blown; this.own.uToSun.value.copy(s.toSun); }
  draw(m, y, n) { const r = this.r, keep = r.getRenderTarget(), auto = r.autoClear; r.autoClear = false; m.scissorTest = true; m.scissor.set(0, y, this.w, n); r.setRenderTarget(m); r.render(this.pass.scene, flatCamera); r.setRenderTarget(keep); r.autoClear = auto; }
  // A slice a frame into the map that isn't showing; then a slow dissolve to it.
  step(state, dt) {
    if (this.now === undefined) return this.whole(state);
    const n = Math.ceil(this.h / this.slices), go = U.uCloudGo.value, gone = m => [(state.blown.x - m.at.x) / HEIGHT, (state.blown.y - m.at.y) / HEIGHT];
    go.set(...gone(this.maps[this.now]), ...(this.row >= this.h ? gone(this.maps[this.next]) : [0, 0]));
    if (this.row < this.h) { if (this.row === 0) { this.set(state); this.maps[this.next].at = this.at; } this.draw(this.maps[this.next], this.row, Math.min(n, this.h - this.row)); this.row += n; this.since = 0; return; }
    if (this.since === 0) { U.uClouds.value = this.maps[this.now].texture; U.uClouds2.value = this.maps[this.next].texture; }
    this.since += dt; U.uCloudMix.value = Math.min(1, this.since / 1.6);
    if (U.uCloudMix.value >= 1) { this.now = this.next; this.next = (this.now + 1) % 3; U.uClouds.value = this.maps[this.now].texture; U.uCloudMix.value = 0; U.uClouds2.value = this.maps[this.now].texture; this.row = 0; go.set(...gone(this.maps[this.now]), 0, 0); }
  }
}
const HEIGHT = 1500;                                                    // where the clouds are taken to be, for moving a map along with them between one drawing and the next

export const SKY = /* glsl */`
vec4 cloudMap(sampler2D m, vec3 d, vec2 go) { d = normalize(vec3(d.xz - go * max(d.y, 0.), d.y).xzy); return textureLod(m, vec2(atan(d.z, d.x) / 6.2831853, sqrt(max(d.y, 0.))), 0.); }
vec4 cloudsAt(vec3 d) { vec4 a = cloudMap(uClouds, d, uCloudGo.xy); return uCloudMix > 0. ? mix(a, cloudMap(uClouds2, d, uCloudGo.zw), uCloudMix) : a; }
float cloudHere = 0.;                                                                                    // how much cloud the last wholeSky met
vec3 wholeSky(vec3 d) {
  vec3 s = bareSky(d); vec4 c = cloudsAt(d); cloudHere = c.a; vec2 flat_ = normalize(d.xz + 1e-5);
  float side = pow(.5 + .5 * dot(flat_, normalize(uSunAt.xz + 1e-5)), 2.), w = uCloudL.w;
  vec3 under = s * mix(vec3(.84, .83, .87), vec3(.95), c.g), top = mix(s, uHor, .55) * 1.07 + (uSunC * .07 + uGlow * (.24 * side + .14)) * c.r;          // at night and at the day's ends, a wash of ink and a little white, no more
  if (w > 0.) { under = mix(under, mix(s, uCloudS.rgb * mix(.74, 1.28, c.g), .85), w); top = mix(top, uCloudL.rgb + uGlow * .5 * side, w); }
  float k0 = dot(flat_, uFront.xy), wet = uFront.z * smoothstep(.05, .90, k0) + uFront.w * smoothstep(.05, .90, -k0); if (wet > .01) { vec3 slate = vec3(.60, .66, .74); wet *= exp(-max(d.y, 0.) * 1.1); under *= mix(vec3(1), slate, wet); top *= mix(vec3(1), slate, wet * .8); }
  float t = mix(smoothstep(.16, .64, c.r), smoothstep(.10, .62, c.r + .22 * (1. - c.a)), w); vec3 k = mix(under, top, t) + w * (t - t * t) * vec3(.16, .02, -.03);          // and a rose glaze where the shade turns to light
  s = mix(s, k, c.a * mix(.74, uCloudS.w, w) * smoothstep(-.005, .06, d.y) * mix(.5, 1., c.b));
  // rain hanging under the cloud where it's coming from, or has gone
  if (wet > .01) { float n = noise(vec2(atan(d.z, d.x) * 15. + d.y * 9., 3. + uTime * .01)).r; s = mix(s, mix(uCloudS.rgb * vec3(.66, .74, .84), s, .1), wet * exp(-max(d.y, 0.) * 2.2) * (.35 + .65 * smoothstep(.25, .75, n)) * .80); }
  return uBow > 0. ? s + bowIn(d) * smoothstep(-.02, .05, d.y) : s;
}`;

export function skyMesh() {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, userData: { both: true }, defines: quality.low ? { LOW: 1 } : {}, uniforms: U, depthWrite: false, depthFunc: THREE.LessEqualDepth,
    vertexShader: "out vec3 vD; void main() { gl_Position = vec4(position.xy, 1., 1.); vec3 v = vec3((position.x + projectionMatrix[2][0]) / projectionMatrix[0][0], (position.y + projectionMatrix[2][1]) / projectionMatrix[1][1], -1.); vD = transpose(mat3(viewMatrix)) * v; }",
    fragmentShader: COMMON + STROKES + SKY + /* glsl */`
      in vec3 vD; out vec4 o;
      float stars(vec3 d, float px, out float tint) {                       // points, each going round the pole on its own circle, the brighter ones larger, and livelier (as short strokes they looked like sleet)
        vec3 q = uStars * d; float dec = asin(clamp(q.y, -1., 1.)), ha = atan(q.z, q.x), s = 0.; tint = .5; const float N = 58.;
        for (int k = -1; k <= 1; k++) { float i = floor(dec * N) + float(k), c0 = cos((i + .5) / N), m = max(3., floor(6.2831853 * c0 * N / 2.4)); float j = floor((ha / 6.2831853 + .5) * m);
          for (int w = -1; w <= 1; w++) { float jj = mod(j + float(w), m); vec3 r = h3(vec2(jj, i + 400.)); if (r.x < .74) continue;
            float D = (i + .2 + .6 * r.y) / N, H = ((j + float(w) + .3 + .4 * r.z) / m - .5) * 6.2831853, mag = pow(h1(r.x * 77. + jj), 5.);
            float dy = (dec - D), dx = (ha - H) * cos(D), size = .0008 + .0019 * mag, wd = max(size, px * .8), e = length(vec2(dx, dy)) / wd;
            float b = smoothstep(1.25, .35, e) * (.18 + 1.6 * mag) * min(1., size / wd * 2.6) * (1.9 + (.25 + .75 * mag) * sin(uTime * (1.1 + 2.3 * r.y) + r.z * 40.) * sin(uTime * (.7 + r.z) + r.y * 60.)); if (b > s) { s = b; tint = h1(r.y * 31.); } } }
        return s; }
      vec3 aurora(vec3 d) {
        if (uAurora <= 0. || d.y < .03) return vec3(0); vec3 r = vec3(0);
        for (int i = 0; i < 9; i++) { float h = 1. + float(i) * .10; vec2 p = d.xz / (d.y + .10) * h * .62; p.x += uTime * .004;
          float n = noise(vec2(p.x * 1.2, p.y * 2.2) + noise(p * .7 + uTime * .006).rg * 2.2).r, f = pow(max(0., 1. - abs(n - .52) * 9.), 2.) * smoothstep(.35, .7, noise(p * .5 + 9.).b);
          f *= .55 + .45 * noise(vec2(p.x * 9., 3.) + uTime * .03).g; r += f * mix(vec3(.10, .95, .52), vec3(.45, .22, .85), smoothstep(.15, 1., float(i) / 8.)) * exp(-float(i) * .22); }
        return r * uAurora * .20 * smoothstep(.03, .2, d.y) * smoothstep(.6, -.5, d.z); }
      void main() {
        vec3 d = normalize(vD); float el = clamp(d.y, -.2, .9995);
        vec2 uv = vec2(atan(d.z, d.x), atanh(el)); float other = mod(uv.x + 6.2831853, 6.2831853); const float K = 40.107;               // twelve sheets of strokes to a turn, so they meet behind
        vec2 dx = vec2(dFdx(uv.x), dFdx(uv.y)), dy = vec2(dFdy(uv.x), dFdy(uv.y)), ox = vec2(dFdx(other), dFdy(other)); if (abs(ox.x) + abs(ox.y) < abs(dx.x) + abs(dy.x)) { dx.x = ox.x; dy.x = ox.y; }
        Dab b = dabG(uv * K, dx * K, dy * K, 3.0); vec2 c = uv + b.off / K;
        float y = tanh(c.y), r = sqrt(max(0., 1. - y * y)); vec3 e = vec3(cos(c.x) * r, y, sin(c.x) * r);
        vec3 s = wholeSky(normalize(mix(d, e, .55))) * (1. + (b.id - .5) * .018 + (b.bristle - .5) * .022);
        float al = cloudHere, clear = 1. - al, px = length(fwidth(d));
        if (uNight > .02) { float ti; float k = stars(d, px, ti); s += k * uNight * clear * smoothstep(.0, .15, d.y) * mix(vec3(1.0, .80, .52), vec3(.92, .88, .95), ti) * (1.25 + 1.1 * (1. - 1. / max(uPaper, 1.))) * (uMurk.w < 0. ? .30 : 1.) /* seen through the water each is a shard as wide as a stroke */; s += aurora(mix(d, e, .5)) * uNight * (1. - al * .8);
          float m = acos(clamp(dot(d, uMoon), -1., 1.)); s = mix(s, vec3(1.25, 1.22, 1.08) * (.86 + .14 * noise(d.xy * 70.).r), smoothstep(.0215 + px, .0215 - px, m) * uNight * (1. - al * .75)); s += vec3(.25, .30, .42) * exp(-m * 16.) * .35 * uNight; }
        float a = acos(clamp(dot(d, uSunAt), -1., 1.)); float disc = smoothstep(.030 + px, .030 - px, a) * (1. - al * .92) * smoothstep(-.02, .02, uSunAt.y + .03);
        float high = smoothstep(.22, .55, uSunAt.y); s = mix(s, mix(s * .25 + uSunC * vec3(.62, .42, .36) + vec3(.42, .10, .04), vec3(1.5, 1.34, .98), high), disc * .9);                      // a flat vermilion sun, as they paint it; pale gold when it's high
        s += halo(cameraPosition + d * 400., cameraPosition); o = vec4(s, 1);
      }`,
  });
  const m = new THREE.Mesh(TRI, mat); m.frustumCulled = false; m.renderOrder = 20; return m;
}
