// How the built things are painted. One material for everything that stands still or floats: the kind of surface is in
// each vertex, and so is the light that was worked out beforehand: how much sky it sees, how much of the lit floor, and
// what the standing lamps give it. The brush, the sun, the lamps by day and night are the place's own. (Claude Opus 5.6.)
import * as THREE from "three";
import { GATE, HALL, STAGE, TERRACE, FLOOR, COLUMNS, LANTERN_Y } from "./plan.js";
import { FACE } from "../../../shared/shore.js";

const f = n => n.toFixed(3);
// defines and more: for the gate across the water, which has a few surfaces of its own (GATE, web/place/gate/).
export function pavilionPaint({ U, paint }, sheet, hall = { value: new THREE.Matrix4() }, defines = {}, more = {}) {
  const m = paint({
    defines, uniforms: { ...more, uHall: hall, uSheet: { value: sheet }, uGlass: { value: COLUMNS.map(([x, z]) => new THREE.Vector3(x, LANTERN_Y, z)) } },
    vertex: /* glsl */`
      uniform mat4 uHall; in vec4 aCol, aBake; in vec4 aM; out vec3 vP, vN, vC, vB, vL; out vec2 vU; flat out vec4 vHall; out float vRim, vSeed; flat out int vK;
      void main() {
        vec3 p = position; vK = int(aM.x + .5); vRim = aM.y; vSeed = aM.w; vec4 w = modelMatrix * vec4(p, 1);
        if (vK == 7 && aM.z > 0.) { float s = aM.z / 255., t = uTime * 1.3 - dot(w.xz, uWind.xy) * .8; w.xyz += vec3(uWind.x, .35, uWind.y) * s * (.06 + .20 * uWind.z) * (sin(t) + .5 * sin(t * 2.3 + w.x * 1.7)) + vec3(0, -.05 * s, 0); }
        if (vK == 13 && aM.z > 0.) { float s = aM.z / 255.; vec2 out2 = normalize(p.xz); w.xz += out2 * s * 1.3 * sin(uTime * .55 + dot(p.xz, vec2(.31, .23))); w.y += s * .25 * sin(uTime * .4 + p.x * .5); }
        if (vK == 6) { float s = uv.y * uv.y * .020; w.xz += s * vec2(sin(uTime * 7. + aM.w * .7 + w.x * 9.), cos(uTime * 6.1 + aM.w * 1.3)) + uWind.xy * uWind.z * s * 1.2; w.y += s * .5 * sin(uTime * 11. + aM.w); }
        vP = w.xyz; vN = mat3(modelMatrix) * normal;
        /* where it is in the hall's own numbers, which is how it's painted, and so stays as it is wherever the hall goes. xy: the hall's turn, z: whether this is part of it, w: whether the hall's standing on the lake */
        bool own = distance(modelMatrix[3].xyz, uHall[3].xyz) < .01; vHall = vec4(own ? uHall[0].xz * vec2(1., -1.) : vec2(1., 0.), own, uHall[3].y < .5); vL = own ? transpose(mat3(uHall)) * (w.xyz - uHall[3].xyz) : w.xyz;
        vC = aCol.rgb * aCol.rgb; vB = vec3(aBake.x, aBake.y, aBake.z * aBake.z * 4.); vU = uv; gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragment: /* glsl */`
      in vec3 vP, vN, vC, vB, vL; flat in vec4 vHall; in vec2 vU; in float vRim, vSeed; flat in int vK; uniform sampler2D uSheet; uniform vec3 uGlass[8];
      vec3 toWorld(vec3 v) { return vec3(v.x * vHall.x + v.z * vHall.y, v.y, v.z * vHall.x - v.x * vHall.y); }
      vec3 toHall(vec3 v) { return vec3(v.x * vHall.x - v.z * vHall.y, v.y, v.z * vHall.x + v.x * vHall.y); }
#ifdef LOW
      const bool PLAIN_CLAY = true;
#else
      const bool PLAIN_CLAY = false;
#endif
#ifdef GATE
      uniform sampler2D uDoors; uniform float uAjar; uniform vec2 uSup; uniform vec3 uCook, uOver;
#endif
      float band(float d, float w, float px) { return smoothstep(w + px, w - px, abs(d)); }
      // The gold ring let into the boards: three circles, and lotus petals between the outer two.
      float stage(vec2 p, float px) {
        p -= vec2(${f(STAGE.x)}, ${f(STAGE.z)}); float r = length(p), R = ${f(STAGE.r)}, k = 3.14159265 / 28., a = atan(p.y, p.x); if (abs(r - R + .3) > .5) return .42 * max(band(r - 7.7, .013, px), max(band(length(p - vec2(5.2, 0)) - 5.4, .009, px), band(length(p + vec2(0, 0)) - 2.1, .008, px)));
        float g = max(max(band(r - R, .022, px), band(r - R + .065, .009, px)), max(band(r - R + .56, .016, px), band(r - R + .60, .007, px)));
        float c = abs(mod(a + k, 2. * k) - k) * r, half_ = k * r, t = clamp((r - R + .56) / .46, 0., 1.), w = half_ * 1.02 * sqrt(max(0., 1. - pow(t, 2.6))) * (.86 + .14 * t), in_ = step(.002, t) * step(t, .998);
        float d = c - w, petal = band(d, .011, px * 1.4) * in_, vein = band(c, .006, px) * step(.12, t) * step(t, .62), u = clamp(t / .62, 0., 1.), w2 = half_ * .50 * sqrt(max(0., 1. - pow(u, 2.4))); petal = max(petal, band(c - w2, .006, px * 1.4) * in_ * step(t, .62) * .7);
        return max(g, max(petal, vein * .8)); }
      // What's seen of it, before the air between. Three ways out of here each worked out the air for themselves, and that was a third of what this took to build, which the first picture waits for.
      bool clear = false;
      vec3 seen() {
        // a few faces are folded so that their points' normals cancel out: they take the lie of the face itself
        vec3 faceN = dot(vN, vN) > 1e-6 ? normalize(vN) : normalize(cross(dFdx(vP), dFdy(vP)) + vec3(0., 1e-9, 0.));
        vec3 N = toHall(faceN), V = normalize(cameraPosition - vP), c = max(vC, 0.), B = max(vB, 0.), st = vec3(0); float px = length(fwidth(vP)) * .6, far = smoothstep(.004, .03, px), id = .5, spec = 0., rough = 1.; int K = vK;
        if (K == 6) { vec3 e = mix(vec3(1., .30, .05), vec3(1., .82, .38), smoothstep(.75, .1, vU.y)) * (2.2 + 1.6 * uNight); return e * vec3(1.6, 1.35, 1.1) / uPaper; }
        if (K == 5) {                                                      // a silk lantern, lit from inside: gold in its middle, red toward its ends and edges, dark ribs
          float rib = abs(fract(vU.x * 16.) - .5) * 2., w = fwidth(vU.x * 16.) * 1.5, r = smoothstep(1. - .10 - w, 1. - .02, rib) * (1. - smoothstep(.3, 1.2, w)), y = vU.y * 2. - 1., look = max(0., dot(faceN, V));
          vec4 n = noise(vec2(vU.x * 30., vU.y * 9.) + vSeed); float mid = pow(look, 1.3) * (1. - .55 * y * y) + .12 * (n.r - .5) - .10 * y; float on = .40 + .60 * uLampOn;
          vec3 g = mix(vec3(.50, .020, .010), vec3(.92, .095, .022), smoothstep(.10, .55, mid)); g = mix(g, vec3(1.15, .33, .060), smoothstep(.50, .98, mid)); g *= mix(1., .55, r); g = mix(g, vec3(.45, .10, .02), .5 * smoothstep(.90, .99, abs(y)));
          vec3 l = g * mix(.95, 1.55, uLampOn) * pow(min(1., 1.25 / uPaper), 1.8) + vC * .12 * lit(vec3(1), vP, faceN, .6, 1., sunAt(vP, faceN)); return l; }
        if (K == 2) {                                                      // boards: long, red, worn, each its own; the seams are drawn, so they hold at any distance
          const float W = .27, L = 3.6; vec2 q = vU; float row = floor(q.y / W), sh = h1(row * 1.7 + 3.) * L, u = q.x + sh, bn = floor(u / L); vec3 h = h3(vec2(row, bn) + 11.); float ev = abs(fract(q.y / W) - .5) * W, eu = abs(fract(u / L) - .5) * L;
          Dab b = dabG(vL.xz, dFdx(vL.xz), dFdy(vL.xz), .30); id = b.id; vec2 qq = q + b.off * vec2(.9, .06) * (1. - far * .5);
          float seam = max(smoothstep(W * .5 - .0045 - px, W * .5 - .0045 + px, ev), smoothstep(L * .5 - .004 - px, L * .5 - .004 + px, eu)) * min(1., .010 / (px + .006));
          float g = noise(vec2(qq.x * .8 + h.x * 40., qq.y * 34. + h.y * 9.)).r, g2 = noise(vec2(qq.x * 2.6 + h.y * 70., qq.y * 90.)).g, w = noise(qq * vec2(.5, .9) + 20.).b;
          c *= .72 + .46 * h.z; c = mix(c, c * vec3(1.25, 1.35, 1.45), h.x * .4); c *= mix(1., .52 + .96 * g, .85 - .5 * far) * mix(1., .75 + .5 * g2, 1. - far); c = mix(c, vec3(.50, .200, .100), smoothstep(.60, .92, w * .7 + g * .35) * .42);     // where feet have taken the red off
          c *= 1. - seam * .82; float gold = abs(vL.y - .76) < .1 ? stage(vL.xz, px) : 0.; c = mix(c, vec3(.95, .50, .12) * (.75 + .5 * g), gold * .80); spec = mix(.60, .95, gold) * (1. - seam) * (.55 + .5 * g); rough = .10 + .10 * (1. - g) + .10 * h.y; N = normalize(N + vec3(0, 0, (fract(q.y / W) - .5) * .05 + (h.x - .5) * .03) + vec3((h.y - .5) * .02, 0, 0)); st = vec3(b.off.x, 0, b.off.y) * .4;
        } else if (K == 3) {                                               // clay: warm, washed, with three gold lines let in near its edge
          Dab b = dabG(vL.xz, dFdx(vL.xz), dFdy(vL.xz), .34); id = b.id; if (N.y > .5) st = vec3(b.off.x, 0, b.off.y) * .45; vec2 p = vL.xz + b.off; vec4 n = noise(p * .55), m = noise(p * 2.4 + vL.y * 3.); c *= .80 + .30 * n.r + .16 * m.g; c = mix(c, vec3(.66, .36, .23), smoothstep(.5, .85, n.b) * .45); c = mix(c, vec3(.37, .15, .085), smoothstep(.62, .9, m.b) * .35);
          float r = length(vL.xz); if (N.y > .8 && vL.y > ${f(TERRACE.y - 0.05)}) { float g = 0.; for (int i = 0; i < 3; i++) g = max(g, band(r - ${f(TERRACE.r - 0.62)} - float(i) * .135, .017, px)); c = mix(c, vec3(.98, .52, .11), g * .92 * min(1., .02 / px)); spec = g * .5; rough = .25; }
          float wet = smoothstep(.16, .02, vP.y + noise(vL.xz * 2.).r * .08); c *= mix(vec3(1), vec3(.46, .44, .42), wet); c = mix(c, vec3(.10, .14, .07), smoothstep(.02, -.25, vP.y) * .6);
        }
#ifdef GATE
        else if (K >= 14) { Dab b = dabRound(vP, N, K == 14 || K == 17 ? .30 : .16, st); id = b.id; st *= .6; vec2 q = vP.xz - vec2(${f(FACE.ring.x)}, ${f(FACE.ring.z)}); float r = length(q), an = atan(q.y, q.x); if (K == 14) { vec4 n = noise((vP.xz + b.off * .5) * 1.4), n2 = noise(vL.xz * vec2(9., 2.)); c = mix(vec3(.020, .022, .026), vec3(.060, .062, .066), n.r * .7 + n2.g * .3); c = mix(c, vec3(.17, .17, .16), smoothstep(.62, .85, noise(vL.xz * vec2(.9, 3.1) + 4.).b) * .5); float g = max(max(band(r - 6.96, .026, px), band(r - 6.84, .010, px)), max(band(r - 4.9, .018, px), max(band(r - 3.1, .014, px), band(r - 1.18, .022, px)))); g = max(g, band(r - 5.95, .012, px)); float k = 3.14159265 / 9., s = abs(mod(an + k, 2. * k) - k), sun2 = length(vec2(r - 4.9, s * 4.9)); g = max(g, smoothstep(.17 + px, .17 - px, sun2)); vec3 gold = vec3(.95, .50, .12); c = mix(c, vec3(.55, .10, .035), smoothstep(.13 + px, .13 - px, sun2) * step(.09, sun2)); float pt = abs(mod(an + k * 3., 6. * k) - 3. * k) / (3. * k), fl = .98 * (1. - .24 * pt * pt * 1.6) ; if (r < 1.16) { float in_ = smoothstep(fl + px, fl - px, r); c = mix(c, mix(vec3(.46, .050, .030), vec3(.60, .10, .05), n.g), in_); g = max(g, band(r - fl, .020, px)); g = max(g, in_ * band(abs(pt - 1.) * r, .010, px) * step(.3, r)); g = max(g, smoothstep(.26 + px, .26 - px, r) * (.7 + .3 * cos(an * 12.))); } float ray = max(band(abs(mod(an + k * .5, k) - k * .5) * r, .008, px) * step(3.12, r) * step(r, 3.55), 0.); g = max(g, ray); c = mix(c, gold * (.70 + .5 * n2.r), g * .88 * min(1., .03 / px + .25)); spec = mix(.75, .95, g); rough = mix(.16, .26, g) + .10 * n.b; } else if (K == 17) { vec2 w = vP.xz - vec2(${f(FACE.court.x)}, ${f(FACE.court.z)}); float R = length(w), B2 = .92, row = floor(R / B2), m = max(6., floor(row * 6.2832 * .62)), u = (atan(w.y, w.x) / 6.2832 + .5) * m + .5 * mod(row, 2.), er = abs(fract(R / B2) - .5) * B2, eu = abs(fract(u) - .5) / m * 6.2832 * max(R, .5); vec3 h = h3(vec2(row, floor(u)) + 3.); vec4 n = noise((vP.xz + b.off) * .7), n2 = noise(vL.xz * 3.7 + vP.y * 2.); float flat_ = step(.8, N.y), seam = max(smoothstep(B2 * .5 - .012 - px, B2 * .5 - .012 + px, er), smoothstep(eu * 0. + .5 / m * 6.2832 * max(R, .5) - .012 - px, .5 / m * 6.2832 * max(R, .5) - .012 + px, eu)) * flat_ * min(1., .022 / (px + .010)); c *= .74 + .34 * h.x + .16 * (n.r - .5) + .12 * (n2.g - .5); c = mix(c, c * vec3(.86, .92, .98), h.y * .5); c = mix(c, vec3(.36, .40, .28), smoothstep(.62, .85, n.g) * .45); c *= 1. - seam * .55; float g = 0.; for (int i = 0; i < 2; i++) g = max(g, band(R - ${f(FACE.court.r - 0.42)} - float(i) * .16, .020, px)); c = mix(c, vec3(.90, .48, .11), g * .85 * flat_ * step(${f(FACE.y - 0.1)}, vP.y) * min(1., .03 / px)); float wet = smoothstep(.22, .02, vP.y + n2.r * .08); c *= mix(vec3(1), vec3(.44, .46, .44), wet); c = mix(c, vec3(.10, .15, .08), smoothstep(.05, -.3, vP.y) * .6); spec = .18; rough = .4; } else if (K == 16) { vec4 t = texture(uDoors, vU + b.off * vec2(.010, .006)); c = t.rgb * (.90 + .16 * id); float gold = smoothstep(.22, .45, t.r - t.b) * smoothstep(.20, .42, t.g); spec = .30 + gold * .5; rough = .28; } else if (K == 15) { float n = noise(vP.xy * 1.1 + uTime * .05).r; vec3 e = uLampC * vec3(1., .82, .62) * (.18 + 1.15 * uLampOn) * (.55 + .75 * n) * smoothstep(${f(FACE.y + 7)}, ${f(FACE.y + 1.5)}, vP.y); return e + c * .02; } else { float n = noise(vec2(vU.x * 1.3, vU.y * 1.3) * 2.).r, leaf2 = max(smoothstep(.47, .5, abs(fract(vU.x * 1.1 + .13 * h1(floor(vU.y * 1.1))) - .5)), smoothstep(.47, .5, abs(fract(vU.y * 1.1) - .5))); vec3 e = c * vec3(1.5, .82, .34) * (.35 + .8 * n) * (1. - .16 * leaf2) * (.45 + 1.2 * pow(max(0., dot(N, V)), 2.)) * (.55 + .45 * uNight + .25 * uAjar) * vec3(1., .72, .50); clear = true; return e * vec3(.9, .72, .62) * .15; } }
#endif
        else {
          Dab b = dabRound(vL, N, K == 4 ? .22 : K == 7 ? .20 : .13, st); id = b.id; st *= .65;
          if (K == 1) { vec4 t = texture(uSheet, vU); vec2 T = vec2(textureSize(uSheet, 0)), e = 1.2 / T; float hx = texture(uSheet, vU + vec2(e.x, 0)).a - texture(uSheet, vU - vec2(e.x, 0)).a, hy = texture(uSheet, vU + vec2(0, e.y)).a - texture(uSheet, vU - vec2(0, e.y)).a; vec3 Px = dFdx(vL), Py = dFdy(vL); vec2 ux = dFdx(vU), uy = dFdy(vU); float det = ux.x * uy.y - uy.x * ux.y; if (abs(det) > 1e-14) { vec3 Tu = normalize((Px * uy.y - Py * ux.y) / det + 1e-9), Tv = normalize((Py * ux.x - Px * uy.x) / det + 1e-9); N = normalize(N - (Tu * hx + Tv * hy) * 1.1 * (1. - far)); }
            float gold = smoothstep(.30, .55, t.r - t.b) * smoothstep(.22, .45, t.g); c = t.rgb * vC * (.90 + .13 * id + .10 * noise(vL.xy * 7. + vL.z * 5.).r); spec = gold * .55; rough = .30; }
          else if (K == 4) { float x = vU.x, v = vU.y / .30, lap = fract(v); vec3 h = h3(vec2(floor(v), vSeed * 1.7 + floor(vU.x))); c *= mix(1.04, .84 + .40 * h.x, 1. - .75 * far); c *= mix(1., .70 + .42 * smoothstep(0., .5, lap), 1. - far); c *= mix(1., .45, smoothstep(.10 + px * 2., 0., lap) * (1. - far)); vec4 n = noise(vL.xz * .9 + 3.), m = noise(vL.xz * 3.3 + vL.y * 4.); c *= .80 + .40 * n.r; c = mix(c, vec3(.20, .30, .13), smoothstep(.35, .95, n.g) * .50); c = mix(c, vec3(.42, .19, .065), smoothstep(.72, .92, m.b * .62 + h.y * .45) * .62);
            c *= mix(1., .45 + .85 * smoothstep(0., .5, x) * smoothstep(1., .5, x), step(.001, x) * (1. - .6 * far)); spec = .35 * (1. - smoothstep(.006, .018, px)); rough = .30; N = normalize(mix(N, vec3(N.x * .5, max(N.y, .75), N.z * .5), far)); }
          else if (K == 7) { float w = noise(vU * vec2(3., 3.) + 2.).r; c *= .82 + .3 * w; }
          else if (K == 8) { vec4 n = noise(vL.xz * 2.5 + vL.y * 2.); c *= .78 + .45 * n.r; spec = .55; rough = .20; }
          else if (K == 9) { float n = noise(vL.xy * 6. + vL.z * 5.).r; c *= .55 + .75 * n; spec = .85; rough = .28; }
          else if (K == 13) { if (vU.x > 99.) { float ray = abs(fract((vU.x - 100.) * 2.2) - .5) * 2.; c *= mix(.62, 1.2, smoothstep(.0, .6, ray)) * (1.1 - .35 * vU.y); }
            else { float head = smoothstep(50.4, 51.4, vU.y + 1.6 * cos(vU.x / 34. * 6.2832)), patch_ = smoothstep(.56, .64, noise(vec2(vU.x * .16, vU.y * .13) + vSeed).r); c = mix(c, vec3(.80, .66, .48), patch_ * .75);
              vec2 q = vU; float row = floor(q.y); q.x += .5 * mod(row, 2.); vec2 g = vec2(fract(q.x) - .5, fract(q.y)); float d = length(vec2(g.x * 1.05, g.y - .05)), w = fwidth(vU.y); vec3 k = c * mix(.50, 1.08, smoothstep(.62, .50, d)) * (.85 + .3 * g.y); k = mix(k, k * 1.5 + .05, band(d - .47, .035, w) * .7); c = mix(mix(c * .85, k, smoothstep(1.2, .5, w)), c * (.92 + .2 * noise(vU * .5).g), head); c *= 1. - .55 * band(vU.y + 1.6 * cos(vU.x / 34. * 6.2832) - 50.8, .28, w); } spec = .4; rough = .25; }
          else if (K == 12) { vec4 n = noise(vec2(atan(vL.z - 19., vL.x - 17.) * 4., vL.y * 6.)), m = noise(vL.xz * 1.3 + vL.y); c *= .78 + .30 * n.r + .18 * m.g; c = mix(c, vec3(.40, .17, .045), smoothstep(.58, .85, m.b) * .5); spec = .22; rough = .34; }
          else if (K == 11) { vec4 n = noise(vL.xz * 1.7 + vL.y * 1.3); c *= .72 + .55 * n.r; c = mix(c, vec3(.13, .17, .07), smoothstep(.6, .9, n.g + N.y * .15) * .5); }
          else { vec2 q = vU + vec2(b.off.x * .4, 0.); float g = noise(vec2(q.x * .9 + vSeed, q.y * (K == 10 ? 30. : 24.))).r, k = noise(vec2(q.x * 2.4, q.y * 60.) + vSeed).g, w = noise(vec2(q.x * .7, q.y * 3.) + vSeed * .37).b; c *= mix(1., .70 + .58 * g, 1. - .5 * far) * mix(1., .84 + .32 * k, 1. - far); if (K == 0) { c = mix(c, c * vec3(1.35, 1.9, 1.8) + vec3(.02, .008, .004), smoothstep(.60, .88, w) * .55); spec = .30 * (.6 + .6 * g); rough = .28; } }
          if (vRim < 201.) { float d = vRim * .001, w = .0105; c = mix(c, vec3(.86, .62, .28), band(d - .004, w, px * .8) * min(1., .016 / (px + .004))); }
        }
        c *= .93 + .14 * id; st = toWorld(st); vec3 P = vP + st; N = normalize(toWorld(N) + wob(id) * (K == 2 ? .012 : .07));
        float open = B.x, sun = sunAt(K == 4 ? vP + vec3(0, .30, 0) : K == 7 ? P + uSun * .35 : P, faceN) * mix(1., cloudShade(P.xz), smoothstep(.3, .8, open)); vec3 thinC = c; float thin = K == 7 ? .85 : 0.;
        vec3 l = c * max(0., dot(N, uSun)) * (1. - thin * .35) * uSunC * sun + thin * pow(c, vec3(1.15)) * max(0., -dot(N, uSun) * .75 + .15) * uSunC * sun;
        // the sky it can see; what the sunlit floor and water throw up; and the lamps, from what was worked out beforehand
        float up = max(0., uSun.y); 
#ifdef GATE
        const vec3 GROUND_ = vec3(.50, .46, .38);          /* pale stone here, not red boards */
#else
        const vec3 GROUND_ = vec3(.62, .30, .20);
#endif
        vec3 floorLight = (uShade * .55 + uSunC * (.10 + .30 * up)) * GROUND_; l += c * (skyOn(N) * open * 1.05 + floorLight * B.y * 1.35 + (uShade * .55 + uSunC * .055 + uGlow * .06) * (1. - open) * .62);
        l += c * uLampC * B.z * (.14 + .86 * uLampOn) * 4.6;
#ifdef GATE
        if (uAjar > 0. && K != 16) { vec3 D = vec3(0., 3.4, ${f(FACE.z - 3.4)}) - P; float m = dot(D, D); l += c * vec3(1., .62, .30) * uAjar * max(0., dot(N, D) / sqrt(m) + .12) * 30. / (m + 14.) * smoothstep(9.5, 4., abs(P.x) - .5 * max(0., P.z - ${f(FACE.z - 2)})); }
        if (uSup.x + uSup.y > 0. && P.x > 2.) { vec3 D = uOver - P; float m = dot(D, D); l += c * uLampC * uSup.y * max(0., dot(N, D) / sqrt(m) + .12) * 9. / (m + 1.6) * smoothstep(64., 6., m); D = uCook - P; m = dot(D, D); l += c * uLampC * uSup.x * max(0., dot(N, D) / sqrt(m) + .25) * 6. / (m + 1.5) * smoothstep(.5, 1.2, D.x) * smoothstep(70., 8., m); }          // supper, under the east stair (web/place/supper/)
#endif
        if (vP.y < 3.4 && length(vP.xz) > ${f(TERRACE.r - 2)}) { float r = pow(max(0., 1. - abs(noise(P.xz * 1.6 + P.y * 1.1 + uTime * .16).r - noise(P.xz * 1.4 - uTime * .13 + 9.).g) * 1.7), 10.) * max(0., .45 - N.y * .6) * smoothstep(3.4, .4, P.y); l += c * (uSunC * .5 * up + uGlow * .10) * r * (1. - uIce); }
        if (spec > 0.) {
          vec3 R = reflect(-V, N), Q = toHall(R); float there = max(vHall.z, vHall.w), F = spec * mix(.045, 1., pow(max(0., 1. - max(0., dot(N, V))), 5.)), sh = 1. / rough; vec3 tint = K == 9 || (K == 1) ? c * 1.6 : vec3(1); if (K == 9) F = max(F, .42); vec3 s = vec3(0);
          if (R.y > -.2) { vec3 sky = bareSky(normalize(vec3(R.x, max(R.y, .03), R.z))); float seen = open;
            if (K == 2) { float t = (${f(HALL.front + 1.0)} - vL.x) / min(Q.x, -1e-3), w = .9 + t * .34; vec3 H = vL + Q * t; float hit = there * step(Q.x, -1e-3) * smoothstep(0., .6, t) * smoothstep(11.4 + w, 11.4 - w, abs(H.z)) * smoothstep(9. + w * .6, 8. - w * .6, H.y) * (1. - .55 * smoothstep(3.6, 4.6, H.y) * smoothstep(6.8, 6.2, H.y)); vec3 wall = vec3(.26, .055, .030) * (uShade + uSunC * .20 + uLampC * uLampOn * .75); sky = mix(sky, wall, hit); seen = .25 + .75 * open; }
            s += sky * seen; }
          s += uSunC * sun * pow(max(0., dot(R, uSun)), sh * sh * 2.) * sh * .9;
          if (there > .5 && (K == 2 || (K == 3 && !PLAIN_CLAY))) for (int i = 0; i < 8; i++) { vec3 d = uGlass[i] - vL; float t = dot(d, Q); if (t <= 0.) continue; vec3 e = d - Q * t; e.y *= .38; float q = length(e) / t, w = .74 / t; s += vec3(1.25, .38, .09) * exp(-pow(max(0., q - w * .4) / (rough * .55 + .02), 2.)) * (.25 + .95 * uLampOn) * 1.4 * (.3 + .7 * open); }
          l += s * F * tint;
        }
        bool roof = K == 4 || (K == 8 && vL.y > 7.); float sn = K == 2 || K == 14 ? 0. : (roof ? snowOn(normalize(vec3(N.x * .6, max(N.y, .55), N.z * .6)), P.xz, id) : snowOn(N, P.xz, id) * smoothstep(.55, .9, open)); if (K == 3) sn *= max(smoothstep(-.05, .25, length(vL.xz) - ${f(TERRACE.r - 0.35)} - .35 * noise(vL.xz * .8).r), 0.); /* swept: the boards bare, the terrace but for its rim */ if (sn > 0.) l = mix(l, vec3(.86, .90, .96) * (skyOn(N) * (roof ? 1. : open) + uSunC * sun * max(0., dot(N, uSun)) + uLampC * B.z * uLampOn), sn);
        return l;
      }
      void main() { vec3 l = seen(); vec3 P = vP; if (uMurk.w > 0. && vK == 13) P = mix(cameraPosition, vP, .5); /* the two great carp are made out through the water from twice as far as anything else, as a shape and some red or gold, or divers think there's nothing down there */ o = vec4(clear ? l : airOver(l, P, cameraPosition), 1); }`,
  });
  return m;
}
