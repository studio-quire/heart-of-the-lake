// The great face: somebody very old, asleep in the north shore, whose hair is the mountain. Its form and its colours were
// drawn by an image model to our design, and turned into a solid beforehand; here it's put under the lake's own light and brush.
// It's quiet from the terrace, a mountain among the others till one looks twice.
// The lids are cut along the lashes: `open` lifts them, and `gaze` turns what's behind them. (Claude Opus 5.6.)
import * as THREE from "three";
import { FACE } from "/shared/shore.js";
import { paint } from "../gl.js";

const S = 0.0275, N = 1254, FOOT = 1254;                                         // the drawing: metres to a pixel, how many across, and its ground
// Every mesh in one of the packed files.
async function load(name) {
  const f = await fetch(new URL(name, import.meta.url)), b = new Uint8Array(await new Response(f.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()), l = new DataView(b.buffer).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + l))); let o = 4 + l;
  const take = k => b.subarray(o, (o += k)), back = v => (v >> 1) ^ -(v & 1);
  return h.makes.map(([n, m]) => {
    const pos = new Float32Array(n * 3), lid = new Float32Array(n * 2), kind = new Float32Array(n), index = new Uint16Array(m);
    for (let k = 0; k < 3; k++) { const lo = take(n), hi = take(n); for (let i = 0, v = 0; i < n; i++) pos[i * 3 + k] = (v += back(lo[i] | hi[i] << 8)) * h.unit; }
    for (let k = 0; k < 2; k++) { const a = take(n); for (let i = 0; i < n; i++) lid[i * 2 + k] = (a[i] << 24 >> 24) * h.lid; } kind.set(take(n));
    { const lo = take(m), hi = take(m); let high = 0; for (let i = 0; i < m; i++) { const d = lo[i] | hi[i] << 8; index[i] = high - d; if (!d) high++; } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("aLid", new THREE.BufferAttribute(lid, 2)); g.setAttribute("aKind", new THREE.BufferAttribute(kind, 1)); g.setIndex(new THREE.BufferAttribute(index, 1)); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
  });
}
async function picture(name) {
  const im = await createImageBitmap(await (await fetch(new URL(name, import.meta.url))).blob(), { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" }), t = new THREE.Texture(im);
  t.flipY = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}

export async function face(level) {
  const low = level === "low", [fine, plain, map, form] = await Promise.all([low ? null : load("./face.bin"), load("./face-low.bin"), picture(low ? "./paint-low.webp" : "./paint.webp"), picture(low ? "./form-low.webp" : "./form.webp")]);
  map.colorSpace = THREE.SRGBColorSpace; const own = { uPaint: { value: map }, uForm: { value: form }, uOpen: { value: 0 }, uGaze: { value: new THREE.Vector2(0, 0) }, uGlow2: { value: 0 }, uSmile: { value: 0 }, uNod: { value: 0 }, uOne: { value: 0 } };
  const m = paint({ uniforms: own,
    vertex: /* glsl */`in vec2 aLid; in float aKind; out vec3 vP, vN; out vec2 vU, vL; flat out int vK; uniform float uOpen, uSmile, uNod, uOne;
      // Their bow: the brow comes forward and down, and what's below follows it.
      vec3 nod(vec3 p) { float w = exp(-pow(abs(p.x) / 11.5, 4.)) * smoothstep(9., 16., p.y) * smoothstep(34., 27., p.y); return vec3(0., -1.15, 1.5 * smoothstep(12., 27., p.y)) * w; }
      // Glad to see somebody: the cheeks go up and round, the lids below the eyes with them, and the corners of the mouth.
      float near2(vec2 q, vec2 c, vec2 r) { vec2 d = (q - c) / r; return exp(-dot(d, d)); }
      vec3 smile(vec3 p) { vec2 q = p.xy; float s = sign(p.x); vec2 m = vec2(abs(p.x), p.y); vec3 v = vec3(0);
        v += near2(m, vec2(8.4, 17.3), vec2(3.0, 2.6)) * vec3(.10 * s, .80, .75); v += near2(m, vec2(5.0, 20.5), vec2(2.5, 1.0)) * vec3(0., aLid.x > .02 ? 0. : .46, .12);
        v += near2(m, vec2(8.3, 11.6), vec2(2.4, 2.0)) * vec3(.38 * s, 1.0, -.15); v += near2(m, vec2(10.6, 21.6), vec2(1.7, 1.6)) * vec3(-.10 * s, -.18, 0.); v += near2(m, vec2(5.5, 25.0), vec2(3.6, 1.2)) * vec3(0., .34, .06); return v; }
      void main() { vec3 p = position; vU = vec2(p.x / ${(S * N).toFixed(4)} + .5, (p.y / ${S} + ${N - FOOT}.) / ${N}.); vL = p.xy; if (aKind < .5 || aKind > 1.5) p += vec3(0., aLid) * uOpen * (p.x < 0. ? 1. - uOne : 1.) + smile(position) * uSmile; p += nod(position) * uNod; vK = int(aKind + .5); vec4 w = modelMatrix * vec4(p, 1); vP = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragment: /* glsl */`in vec3 vP, vN; in vec2 vU, vL; flat in int vK; uniform sampler2D uPaint, uForm; uniform float uOpen, uGlow2, uOne; uniform vec2 uGaze;
      const float ONE = ${(1 / (S * N)).toFixed(6)};
      void main() {
        vec3 st, N, c; float open, id, warm = 0.; vec3 V = normalize(cameraPosition - vP);
        if (vK == 1) {                                                      // an eye: the same stone as the rest, cut as a sculptor cuts one, and a warm light a long way in
          float s = sign(vL.x); vec2 e = vec2(vL.x - (s < 0. ? -4.80 : 5.10), vL.y - (s < 0. ? 21.72 : 21.60)) - uGaze; float r = length(e), a = atan(e.y, e.x); Dab b = dabG(vL, dFdx(vL), dFdy(vL), .16); id = b.id; r = r * 1.22 + b.off.x * .2; N = normalize(vec3(e.x * .10, e.y * .12 + .12, 1.));
          vec4 n = noise(vL * 1.7); c = vec3(.66, .56, .41) * (.84 + .28 * n.r) * (.9 + .2 * id); c = mix(c, c * .70, smoothstep(1.32, 1.22, r)); c *= 1. - .62 * smoothstep(.10, .02, abs(r - 1.27)); c *= 1. - .30 * smoothstep(.05, .01, abs(r - .86)); c = mix(c, vec3(.045, .028, .018), smoothstep(.56, .46, r)); open = .62; st = vec3(0);
          warm = smoothstep(.30, .02, length(e - vec2(-.06, .08))) * (.55 + .9 * uNight) + .10 * smoothstep(.56, .2, r);
          { float w = clamp((abs(vL.x - (s < 0. ? -4.876 : 5.156)) + 2.571) / 5.143, 0., 1.), top = (s < 0. ? 21.40 : 21.25) + 1.265 * uOpen * (s < 0. ? 1. - uOne : 1.) * pow(max(0., sin(3.1416 * (.5 + (w - .5)))), .62); c *= mix(.25, 1., smoothstep(-.02, .45, top - vL.y)); c *= smoothstep(.02, .18, uOpen * (s < 0. ? 1. - uOne : 1.)) * .92 + .08; }                                     // the lid's shadow on it
        } else {
          float far0 = length(vP - cameraPosition), k = (.10 + .26 * smoothstep(80., 10., far0)) * (.35 + .65 * abs(normalize(vN).z)); Dab b = dabG(vL, dFdx(vL), dFdy(vL), .30); id = b.id; vec2 u = vU + b.off * ONE * k; vec4 t = texture(uPaint, u), f = texture(uForm, vU + b.off * ONE * k * .5); vec2 q = f.rg * 2. - 1.; N = vec3(q, sqrt(max(.02, 1. - dot(q, q)))); open = f.b * 1.2; c = t.rgb; st = vec3(b.off * k * .8, 0.);
          if (vK == 2) { // the walls going back: rock with beds in it, since the picture has nothing for them but its edge, pulled out long
            vec3 G = normalize(cross(dFdx(vP), dFdy(vP))), R = normalize(vec3(-vL.x, 5.5 - vL.y, .4)); G = normalize(mix(G, R, abs(vL.x) < 10. && vL.y < 13. ? .65 : 0.)); Dab d = dabRound(vP, G, .45, st); id = d.id; vec3 q = vP + st; open = .42; N = G;
            float dip = q.y * .8 + q.z * .13 + q.x * .05 + .8 * noise(vec2(q.z * .22, q.y * .12 + q.x * .1)).r, bed = noise(vec2(q.z * .10 + q.x * .07, dip * 2.1)).r, seam = noise(vec2(q.z * .16 + q.x * .12, dip * 5.) + 21.).g; vec4 m = noise(vec2(q.z + q.x * .6, q.y + q.x * .5) * .8);
            c = mix(vec3(.43, .325, .205), vec3(.70, .575, .40), smoothstep(.2, .8, bed)) * (.82 + .36 * m.r); c *= 1. - .42 * smoothstep(.60, .74, seam) * smoothstep(.25, .6, m.g); c = mix(c, vec3(.40, .42, .27), .45 * smoothstep(.58, .8, m.b)); N = normalize(N + vec3(0., bed - .5, 0.) * .5); }
          float d = length(vP - cameraPosition); vec4 n = noise(vL * 1.7), n2 = noise(vL * 7.); c *= mix(1., .86 + .28 * n2.r, smoothstep(40., 8., d)); c *= .90 + .20 * id; c = mix(c, c * vec3(1.02, .97, .90), n.g * .5);
          float skin = smoothstep(.02, .12, c.r - c.b) * smoothstep(.10, .03, c.r - c.g * 1.75); c = mix(c, vec3(.86, .74, .57) * (.45 + .72 * lum(c)), skin * .35); }                          // the paler, cooler gold of the bare rock round it
        float rain = uWet; vec3 P = vP + st; c *= mix(1., .80, rain); float hang = noise(vec2(vL.x * 1.3, vL.y * .10)).r; c *= 1. - .16 * smoothstep(.55, .85, hang) * (vK == 1 ? 0. : 1.);                                  // where water has run down it for a long time
        N = normalize(N + wob(id) * .10); float s = snowOn(N, vL, id) * step(.35, open) * (vK == 1 ? 0. : 1.); c = mix(c, vec3(.88, .89, .92), s);
        float sun = sunAt(P + vec3(0., 0., .15), N) * mix(1., cloudShade(P.xz), .6); vec3 l = lit(c, P, N, 0., mix(.20, 1.16, clamp(open, 0., 1.)), sun);
        l += c * (uSunC * max(0., uSun.y) * .10 + uShade * .10) * vec3(1., .86, .66) * smoothstep(.2, -.7, N.y);                                                    // what the pale court throws up under brow, nose and lip
        // by night the lamps of the court and what comes out of its mouth light it from below
        vec3 L = vec3(${FACE.x}., 2.6, ${(FACE.z + 13).toFixed(1)}) - P; float D = dot(L, L); l += c * uLampC * uLampOn * vec3(1., .90, .80) * max(0., (dot(N, L) / sqrt(D) + .25) / 1.25) * (150. / (D + 90.)) * (.30 + .7 * clamp(open, 0., 1.)) * (.95 + .6 * uGlow2);
        vec3 v = vP - cameraPosition; float far = length(v); vec3 sky = bareSky(normalize(vec3(v.x, max(v.y * .35, 0.) + far * .05, v.z))); l = mix(l, sky * vec3(1., .99, .97), hazeTo(max(0., far - 40.), cameraPosition.y, vP.y)); l = mix(l, mix(sky * vec3(1., .985, .96), vec3(lum(l)) * vec3(1.05, 1., .92), .35) * mix(.93, 1., uNight), .42 * smoothstep(28., 85., far)); float m = bankAt(vP, far, cameraPosition.y) * .8; l = mix(l, mix(sky, uHor + uGlow * .25, .4) * 1.02, m); l = sea(l, vP, cameraPosition);
        o = vec4(l + vec3(1.5, .78, .26) * warm * smoothstep(.05, .3, uOpen), 1); }` });
  const all = new THREE.Group(), put = (g, layer, shade) => { const q = new THREE.Mesh(g, m); q.layers.set(layer); q.castShadow = shade; q.customDepthMaterial = m.shadow; all.add(q); return q; };
  put(fine?.[0] ?? plain[0], 1, false); put(plain[1], 5, true); all.position.set(FACE.x, FACE.y, FACE.z); all.name = "face"; all.userData.own = own; return all;
}
