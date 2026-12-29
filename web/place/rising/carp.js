// The two great carp: as long as the hall, one gold and one red, side by side under it with their heads out before its open front and
// their tails trailing behind. Each is one skin and its fins, swimming in the vertex shader. (Claude Opus 5.6.)
import * as THREE from "three";
import { paint } from "../gl.js";

const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// t runs from the root of the tail, 0, to the nose, 1. Half how tall and half how wide it is there.
const TALL = [[0, 0.62], [0.10, 0.82], [0.25, 1.75], [0.42, 2.85], [0.58, 3.25], [0.72, 2.95], [0.84, 2.30], [0.93, 1.48], [0.98, 0.80], [1, 0.30]], WIDE = [[0, 0.22], [0.10, 0.36], [0.25, 1.05], [0.42, 1.95], [0.58, 2.35], [0.72, 2.30], [0.84, 1.92], [0.93, 1.32], [0.98, 0.76], [1, 0.30]];
const curve = K => t => { let i = 0; while (i < K.length - 2 && K[i + 1][0] < t) i++; const p = k => K[clamp(k, 0, K.length - 1)], [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)], h = c[0] - b[0], u = (t - b[0]) / h, m0 = c[0] === a[0] ? 0 : (c[1] - a[1]) / (c[0] - a[0]) * h, m1 = d[0] === b[0] ? 0 : (d[1] - b[1]) / (d[0] - b[0]) * h; return Math.max(0.02, b[1] * (1 + 2 * u) * (1 - u) ** 2 + m0 * u * (1 - u) ** 2 + c[1] * u * u * (3 - 2 * u) - m1 * u * u * (1 - u)); };
const tall = curve(TALL), wide = curve(WIDE);

export function carp({ side, col, back, mark, fin, seed }) {
  const p = [], n = [], uv = [], c = [], w = [], ix = [], silk = [], X = t => mix(-14.5, 17.4, t);
  // The line of it: its back lies along the dish, its nose lifts out past the rim, its tail swings wide.
  const line = t => [X(t), -7.55 + 1.9 * smooth(0.72, 1.05, t) + 3.4 * (1 - smooth(-0.1, 0.45, t)), side * (6.3 + 2.6 * (1 - smooth(0, 0.6, t)) - 0.6 * smooth(0.6, 1, t))];
  const frame = t => { const e = 0.01, a = line(t - e), b = line(t + e), d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), s = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)).normalize(); return { o: new THREE.Vector3(...line(t)), d, s, u: new THREE.Vector3().crossVectors(s, d) }; };
  // A sheet from f(a, b) in 0..1; at(a, b): where along the fish, for its swimming; kind 0 skin, 1 fin, 2 eye, 3 whisker; flap: how far it streams.
  const sheet = (f, na, nb, { at, kind, colour, uvOf, flap = () => 0 }) => {
    const o = p.length / 3, e = 0.004; for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) { const a = i / na, b = j / nb, q = f(a, b), da = f(a + e, b).sub(f(a - e, b)), db = f(a, b + e).sub(f(a, b - e)), m = da.cross(db).normalize(); p.push(q.x, q.y, q.z); n.push(m.x, m.y, m.z); uv.push(...uvOf(a, b)); c.push(...colour(a, b)); w.push(at(a, b), kind, flap(a, b), seed); }
    for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const a = o + j * (na + 1) + i, b = a + na + 1; (kind === 1 ? silk : ix).push(a, a + 1, b, a + 1, b + 1, b); } };
  const skin = (a, t) => { const f = frame(clamp(t, 0, 1)), q = a * Math.PI * 2, H = tall(clamp(t, 0, 1)), W = wide(clamp(t, 0, 1)), y = Math.cos(q), x = Math.sin(q); return f.o.clone().addScaledVector(f.s, Math.sign(x) * Math.abs(x) ** 0.9 * W).addScaledVector(f.u, y * H * (y < 0 ? 0.88 : 1)); };
  const belly = a => smooth(0.36, 0.48, 0.5 - Math.abs(a - 0.5)), over = a => 1 - smooth(0.05, 0.24, Math.min(a, 1 - a));
  sheet(skin, 40, 72, { kind: 0, at: (a, t) => t, uvOf: (a, t) => [a * 40, t * 58], colour: a => col.map((v, i) => mix(mix(v, back[i], over(a)), mark[i], belly(a) * 0.9)) });
  const blade = (f, na, nb, at, flap) => sheet(f, na, nb, { kind: 1, at, flap, uvOf: (a, b) => [a, b], colour: () => fin });
  // the long fin on its back runs back from the dish's edge; those under it: a pair before, a pair behind, and one by the tail
  blade((a, b) => { const t = mix(0.12, 0.44, a), f = frame(t), h = (0.8 + 2.3 * Math.sin((0.12 + a * 0.85) * 2.9)) * b; return f.o.clone().addScaledVector(f.u, tall(t) * 0.95 + h).addScaledVector(f.d, -h * 0.9); }, 40, 10, a => mix(0.12, 0.44, a), (a, b) => b * b * 0.30);
  for (const s of [-1, 1]) for (const [t0, long, broad, drop, out] of [[0.795, 7.4, 3.4, -0.42, 0.95], [0.50, 4.6, 2.2, -0.80, 0.55]]) blade((a, b) => { const f = frame(t0), k = b * long, open = mix(0.25, 1, b ** 0.7); return f.o.clone().addScaledVector(f.s, s * (wide(t0) * 0.80 + k * out * mix(1, 0.72, a))).addScaledVector(f.u, tall(t0) * drop - k * 0.28 + 0.22 * Math.sin(a * 7) * b).addScaledVector(f.d, (0.5 - a) * broad * open - k * mix(0.42, 0.95, a)); }, 24, 20, () => t0, (a, b) => b ** 1.6 * 0.75);
  blade((a, b) => { const t = mix(0.24, 0.13, a), f = frame(t), k = b * 2.3 * mix(1, 0.7, a); return f.o.clone().addScaledVector(f.u, -tall(t) * 0.82 - k * 0.8).addScaledVector(f.d, -k * 0.95); }, 16, 12, a => mix(0.24, 0.13, a), (a, b) => b * b * 0.45);
  // the tail: two long lobes, forked, trailing like silk
  for (const s of [-1, 1]) blade((a, b) => { const f = frame(0.015), k = b * mix(12.5, 5.2, a ** 0.8), rise = mix(0.60, 0.02, a) * (1 - 0.30 * b * b); return f.o.clone().addScaledVector(f.u, s * (0.55 * (1 - a) + k * rise)).addScaledVector(f.d, -k * mix(0.80, 1, a) - 0.1).addScaledVector(f.s, (0.45 * Math.sin(a * 5 + b * 4) + 0.25 * Math.sin(a * 11 - b * 3)) * b); }, 32, 44, (a, b) => -b * 0.34, (a, b) => b ** 1.3);
  for (const s of [-1, 1]) {
    { const t = 0.915, f = frame(t), o = f.o.clone().addScaledVector(f.s, s * wide(t) * 0.90).addScaledVector(f.u, tall(t) * 0.36), look = f.s.clone().multiplyScalar(s).addScaledVector(f.d, 0.35).addScaledVector(f.u, 0.15).normalize(), x = new THREE.Vector3().crossVectors(look, f.u).normalize(), y = new THREE.Vector3().crossVectors(x, look); sheet((a, b) => { const h = b * 1.75, r = 0.44; return o.clone().addScaledVector(look, Math.cos(h) * r * 0.7).addScaledVector(x, Math.cos(a * 6.2832) * Math.sin(h) * r * s).addScaledVector(y, Math.sin(a * 6.2832) * Math.sin(h) * r); }, 20, 10, { kind: 2, at: () => t, uvOf: (a, b) => [a, b], colour: () => [0.9, 0.6, 0.15] }); }
    for (const [t, long, thick] of [[0.985, 2.6, 0.10], [0.965, 1.7, 0.075]]) sheet((a, b) => { const f = frame(t), k = b * long, r = thick * (1 - b * 0.85), q = a * 6.2832, o = f.o.clone().addScaledVector(f.s, s * (wide(t) * 0.75 + k * 0.50)).addScaledVector(f.u, -tall(t) * 0.45 - k * 0.55).addScaledVector(f.d, -k * 0.30 * b); return o.addScaledVector(f.d, Math.cos(q) * r).addScaledVector(f.u, Math.sin(q) * r); }, 6, 12, { kind: 3, at: () => t, flap: (a, b) => b * 0.35, uvOf: (a, b) => [a, b], colour: () => fin });
  }
  const g = new THREE.BufferGeometry(); for (const [k, d, s] of [["position", p, 3], ["normal", n, 3], ["uv", uv, 2], ["aCol", c, 3], ["aW", w, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(d, s)); g.setIndex(ix); const f = new THREE.BufferGeometry(); for (const k in g.attributes) f.setAttribute(k, g.attributes[k]); f.setIndex(silk); return [g, f];
}

// silk: for the fins, which are cloth more than anything: thin, let the light through, and end in threads, no two rays of the same length.
export const carpMaterial = (swum, effort, silk) => paint({ side: THREE.DoubleSide, uniforms: { uSwum: swum, uEffort: effort }, ...(silk && { defines: { SILK: 1 }, transparent: true, depthWrite: false }),
  vertex: /* glsl */`in vec3 aCol; in vec4 aW; uniform float uSwum, uEffort; out vec3 vP, vN, vC, vL; out vec2 vU; out float vT; flat out int vK; flat out float vS;
    void main() { vec3 p = position, n = normal; float t = aW.x, f = aW.z, ph = uSwum * 1.6 + aW.w * 1.3;
      /* a wave going back along it, a little at the head and wide at the tail, deeper the harder they work; the head turns against it */
      float A = (.16 + .55 * clamp(1. - t, 0., 1.) + 1.9 * pow(clamp(1. - t, 0., 1.4), 2.4)) * (.55 + .75 * uEffort), x = ph + t * 4.4, z = A * sin(x), s = A * 4.4 * cos(x) / 31.9; p.z += z; n.x -= n.z * s; p.y += (.30 + .25 * uEffort) * sin(ph * .5 + t * 2.1 + aW.w) * (1.1 - .5 * t);
      /* the fins before and behind row, a long push and a slow return */
      if (f > 0. && t > .4 && aW.y > .5 && aW.y < 1.5) { float r = ph + (t > .7 ? 0. : 1.9), row = sin(r + .55 * sin(r)); p.x -= f * (1.1 + 1.9 * uEffort) * row; p.y -= f * (.5 + 1.5 * uEffort) * cos(r + .55 * sin(r)); }
      /* slow, and later the further out; two waves that never quite agree */
      float o1 = ph * .62 - f * 2.4, o2 = ph * .37 - f * 4.1 + position.z * .22; p.y += f * (1.05 * sin(o1 + position.z * .30) + .55 * sin(o2 + position.x * .19)); p.z += f * (.95 * sin(o1 * 1.13 + position.y * .35) + .50 * sin(o2 * 1.3 + 1.7)); p.x += f * .35 * sin(o2); p.y += .16 * sin(ph * .5 + position.x * .10);
      vec4 w = modelMatrix * vec4(p, 1); vP = w.xyz; vL = position; vN = mat3(modelMatrix) * n; vC = aCol; vU = uv; vT = t; vK = int(aW.y + .5); vS = aW.w; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragment: /* glsl */`in vec3 vP, vN, vC, vL; in vec2 vU; in float vT; flat in int vK; flat in float vS; uniform mat4 modelMatrix;
    void main() { vec3 F = normalize(vN), V = normalize(cameraPosition - vP); if (dot(F, V) < 0.) F = -F; vec3 c = vC, N = F, st; float thin = 0., spec = .5, rough = .22, alpha = 1., id;
      if (vK == 0) {
        Dab b = dabG(vL.xy, dFdx(vL.xy), dFdy(vL.xy), .5); id = b.id; float head = smoothstep(.795, .815, vT + .018 * cos(vU.x / 40. * 6.2832)), w = fwidth(vU.y); vec2 q = vU; float row = floor(q.y); q.x += .5 * mod(row, 2.); vec2 g = vec2(fract(q.x) - .5, fract(q.y)); vec3 h = h3(vec2(floor(q.x), row) + vS);
        vec4 big = noise(vec2(vU.x * .13, vU.y * .10) + vS * 3.7), sm = noise(vec2(vU.x * .5, vU.y * .4)); float patch_ = smoothstep(.61, .65, big.r + (sm.g - .5) * .10); vec3 base = mix(c, vS > 5. ? vec3(.93, .84, .72) : vec3(.90, .30, .045), patch_ * .92);
        /* each scale is lit at its free edge and dark where the one before lies over it */
        float d = length(vec2(g.x * 1.08, g.y - .02)), s = smoothstep(.60, .52, d), edge = smoothstep(.40, .47, d) * s, fade = smoothstep(1.1, .35, w); vec3 k = base * mix(.42, 1., s) * (.80 + .30 * g.y + .16 * h.x); k = mix(k, k * 1.35 + vec3(.10, .06, .01), edge * .85); c = mix(base * .82, k, fade);
        float gill = smoothstep(.022, .0, abs(vT - .800 + .018 * cos(vU.x / 40. * 6.2832))); vec3 skin = base * (.92 + .22 * sm.b) + vec3(.02, .01, .0); c = mix(c, skin, head); c *= 1. - .60 * gill; c *= mix(1., .45, smoothstep(.030, .0, abs(vT - .975 - .010 * cos(vU.x / 40. * 6.2832))) * step(.44, .5 - abs(vU.x / 40. - .5) + .12)); c *= .94 + .12 * id; }
      else if (vK == 1) { id = .5; /* rays that wander and fork toward the edge, silk between them going to nothing */
        float wander = (noise(vec2(vU.x * 9., vU.y * 2.2) + vS).r - .5) * .9 * vU.y, u = vU.x * 13. + wander + 1.3 * noise(vec2(vU.x * 3., 7. + vS)).g, n0 = floor(u), ray = abs(fract(u) - .5) * 2., fork = abs(fract(u * 2.) - .5) * 2., w = fwidth(u), out_ = vU.y;
        float bone = max(smoothstep(.72, .96, ray), smoothstep(.74, .97, fork) * smoothstep(.35, .7, out_) * .7) * smoothstep(1.2, .35, w), own = h2(vec2(n0, vS)), cut = .80 + .20 * own - .16 * (1. - ray) * (1. - ray) + .06 * (noise(vec2(u * 3., vS)).r - .5); if (out_ > cut) discard;
        float web = noise(vec2(u * .8, out_ * 5.) + 11.).r; c = mix(c, c * vec3(1.18, 1.25, 1.3) + vec3(.05, .035, .02), out_ * .7); c *= mix(.86 + .28 * web, .62, bone * .65);
        thin = .92 - .35 * bone; spec = .16; alpha = mix(.96, .34 + .22 * web, smoothstep(.10, .85, out_)); alpha = max(alpha, bone * mix(.95, .55, out_)) * smoothstep(cut, cut - .07, out_); }
      else if (vK == 2) { id = .5; float r = vU.y; c = r < .30 ? vec3(.012, .012, .016) : mix(vec3(.95, .62, .12), vec3(.50, .16, .05), smoothstep(.34, .60, r)); c = mix(c, vec3(.05, .03, .03), smoothstep(.62, .68, r)); spec = 1.; rough = .08; } else id = .5;
      float sun = sunAt(vP, F); vec3 l = lit(c, vP, N, thin, 1., sun); l += c * (uShade * .30 + uSunC * max(0., uSun.y) * .20) * max(0., -N.y + .15);
      vec3 R = reflect(-V, N); float Fr = spec * mix(.05, .8, pow(1. - max(0., dot(N, V)), 5.)), sh = 1. / rough; l += bareSky(normalize(vec3(R.x, abs(R.y) + .02, R.z))) * Fr + uSunC * sun * pow(max(0., dot(R, uSun)), sh * sh) * spec * 1.4; 
      if (vK == 1) l += c * uSunC * max(0., -dot(F, uSun)) * sun * .55;                  /* the sun coming through it */
      o = vec4(airOver(l, vP, cameraPosition), alpha); }` });
