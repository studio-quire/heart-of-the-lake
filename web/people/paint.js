// How people are painted: one shader for a whole person, so each is a single draw. It works inside the scene's own
// lights, shadows and fog. Faces are drawn by formula at whatever size they're seen, so a close photograph stays
// sharp: features in the face's millimetres (head.js), like a doll's, a few soft strokes on porcelain.
// Silk is a dye, a damask you see as it catches the light, a brocade in another colour and the thread that draws it.
// Cloth is in metres; hair in strands, each a line.
import * as THREE from "../vendor/three/three.module.min.js";
import { PLEATS, NEARER } from "./shawl.js";
import { patterns, noise, CREST, HENNA, SCROLL } from "./weave.js";

export const POSE_WIDTH = 192, POSE_ROWS = 10; // bones on row 0, three texels each; hanging cloth on rows 1 to 9
// What hangs, each a net of points (cloth.js) in its own columns of the texture.
export const SKIRT = { cols: 16, rows: 7, at: 0, within: 8 * 192 /* the row under its own: the middle of its hem (cloth.js, lining) */ }, CAPE = { cols: 14, rows: 6, at: 32 }, HAIR = { cols: 11, rows: 8, at: 48 }, SHAWL = { cols: 18, rows: 3, at: 64 }, SLEEVE = { cols: 7, rows: 6, at: { L: 82, R: 89 } }, WATER = { cols: 4, rows: 9, at: { L: 96, R: 100 } };

const vertexPose = /* glsl */ `
uniform sampler2D uPose;
uniform float uOld, uHead, uRings;
uniform vec2 uSilk;    // a sleeve net's columns apart when it lies flat, m; how far the water sleeves are out
uniform vec4 uMouth;   // half width, fullness, open, smile
uniform vec4 uFeel;    // glad, blush, mouth rounded, wet eyes
uniform vec4 uSkinned; // its last: lips gathered
attribute vec3 aged, agedNormal;
attribute vec4 bones, weights, tex;
attribute vec2 stuff;
vec2 what; // stuff: they come as parts of 255 (mesh.js)
varying vec4 vTex;
varying float vStuff, vFold;
varying vec3 vRest, vCut, vAlong;

mat4 bone(float i) {
  int x = int(i + .5) * 3;
  vec4 a = texelFetch(uPose, ivec2(x, 0), 0), b = texelFetch(uPose, ivec2(x + 1, 0), 0), c = texelFetch(uPose, ivec2(x + 2, 0), 0);
  return mat4(a.x, b.x, c.x, 0., a.y, b.y, c.y, 0., a.z, b.z, c.z, 0., a.w, b.w, c.w, 1.);
}
vec3 knot(int i, int j, ivec3 g, bool ring) { // g: columns, rows, first texel
  if (ring) i = (i + g.x) % g.x;
  int ci = clamp(i, 0, g.x - 1), cj = clamp(j, 0, g.y - 1);
  vec3 p = texelFetch(uPose, ivec2(g.z + ci, 1 + cj), 0).xyz;
  // Past an edge the cloth goes on as it was going.
  if (ci != i) p = 2. * p - texelFetch(uPose, ivec2(g.z + ci + (i < 0 ? 1 : -1), 1 + cj), 0).xyz;
  if (cj != j) p = 2. * p - texelFetch(uPose, ivec2(g.z + ci, 1 + cj + (j < 0 ? 1 : -1)), 0).xyz;
  return p;
}
vec3 gAcross, gAlong;
void sheet(float u, float v, bool ring, ivec3 g, out vec3 p, out vec3 pu, out vec3 pv) {
  int i = int(floor(u)), j = int(min(floor(v), float(g.y - 2)));
  float s = u - float(i), t = v - float(j);
  vec4 bu = vec4((1.-s)*(1.-s)*(1.-s), 3.*s*s*s - 6.*s*s + 4., -3.*s*s*s + 3.*s*s + 3.*s + 1., s*s*s) / 6.;
  vec4 du = vec4(-(1.-s)*(1.-s), 3.*s*s - 4.*s, -3.*s*s + 2.*s + 1., s*s) / 2.;
  vec4 bv = vec4((1.-t)*(1.-t)*(1.-t), 3.*t*t*t - 6.*t*t + 4., -3.*t*t*t + 3.*t*t + 3.*t + 1., t*t*t) / 6.;
  vec4 dv = vec4(-(1.-t)*(1.-t), 3.*t*t - 4.*t, -3.*t*t + 2.*t + 1., t*t) / 2.;
  p = vec3(0.); pu = vec3(0.); pv = vec3(0.);
  for (int b = 0; b < 4; b++) {
    vec3 r = vec3(0.), ru = vec3(0.);
    for (int a = 0; a < 4; a++) { vec3 k = knot(i + a - 1, j + b - 1, g, ring); r += bu[a] * k; ru += du[a] * k; }
    p += bv[b] * r; pu += bv[b] * ru; pv += dv[b] * r;
  }
}
void hang(vec3 at, vec3 fold, bool ring, ivec3 g, out vec3 P, out vec3 N, out float f) {
  float u = at.x, v = at.y; vec3 p, pu, pv; sheet(u, v, ring, g, p, pu, pv);
  vec3 n = normalize(cross(pv, pu) + vec3(1e-6, 0., 0.));
  float h = u * fold.y * 6.28318 + fold.z, w = h * .5 + 1.3 + sin(v * .9 + fold.z);
  f = .62 * cos(h) + .38 * cos(w * 1.0 + .6 * sin(h));
  float df = (-.62 * sin(h) - .38 * sin(w + .6 * sin(h)) * (.5 + .6 * cos(h))) * fold.y * 6.28318;
  float deep = fold.x * (.22 + .78 * smoothstep(-.3, 4., v)), dd = fold.x * .15;
  P = p + n * (at.z + deep * f); gAcross = normalize(pu + vec3(1e-6)); gAlong = normalize(pv + vec3(1e-6));
  N = normalize(cross(pv + n * dd * f, pu + n * deep * df) + vec3(1e-6, 0., 0.));
}
/** A sleeve (sleeves.js): at.z off its net, n in the net's own [across, down, out]; past an edge it goes straight on. Where
 *  the silk is pushed together along the arm it gathers. fold: how deep it's pleated when it isn't, where the pleats begin; room: metres between columns lying flat. */
void silk(vec3 at, vec3 n, vec2 fold, float room, ivec3 g, out vec3 P, out vec3 N, out float f) {
  vec2 c = clamp(at.xy, vec2(0.), vec2(float(g.x - 1), float(g.y - 1))); vec3 p, pu, pv; sheet(c.x, c.y, false, g, p, pu, pv);
  float wide = length(pu); gAcross = pu / max(wide, 1e-5); gAlong = normalize(pv + vec3(0., -1e-5, 0.)); vec3 out1 = normalize(cross(pv, pu) + vec3(1e-7, 0., 0.)), down = cross(gAcross, out1) * length(pv);
  float h = at.x * 8.2 + fold.y, low = smoothstep(.6, 2.2, at.y), tight = clamp(1. - wide / room, 0., .8), deep = (fold.x + .022 * tight) * low; f = .65 * cos(h) + .35 * cos(h * .47 + 1.7);
  float df = -(.65 * sin(h) + .164 * sin(h * .47 + 1.7)) * 8.2 * deep / max(wide, room * .25);
  P = p + pu * (at.x - c.x) + (at.y < 0. ? down : pv) * (at.y - c.y) + out1 * (at.z * (1. + 3. * tight * low) + deep * f); // gathered, it has a body
  N = normalize(gAcross * n.x + (at.y < 1. ? normalize(down) : gAlong) * n.y + out1 * n.z - gAcross * df * n.z);
}
${PLEATS}${NEARER}
void posed(out vec3 P, out vec3 N) {
  what = stuff * 255.; vTex = tex; vStuff = what.x; vFold = 0.; vRest = position; vCut = normal; gAlong = vec3(0., -1., 0.);
  if (what.x > 8.5 && what.x < 10.5 && tex.z > 1.5) { if (tex.z - 1.5 > uRings) { P = vec3(0.); N = vec3(0., 1., 0.); return; } vTex.z = .9; }
  if (what.y > 8.5) { // the lining of a swimmer's skirt: from its hem, at.z of the way to the middle of it
    hang(vec3(position.xy, -.006), aged, true, ivec3(${SKIRT.cols}, ${SKIRT.rows}, 0), P, N, vFold); vec4 mid = texelFetch(uPose, ivec2(0, 8), 0); P = mix(P, mid.xyz, position.z * mid.w); N = normalize(texelFetch(uPose, ivec2(1, 8), 0).xyz + gAcross * .55 * sin(position.x * 6.2832) + vec3(1e-6, 0., 0.)); vFold = 0.; return;
  }
  if (what.y > 4.5) {
    bool left = what.y < 5.5 || what.y > 6.5 && what.y < 7.5;
    if (what.y < 6.5) silk(position, normal, aged.xy, uSilk.x, ivec3(${SLEEVE.cols}, ${SLEEVE.rows}, left ? ${SLEEVE.at.L} : ${SLEEVE.at.R}), P, N, vFold);
    else if (uSilk.y < .02) { P = vec3(0.); N = vec3(0., 1., 0.); return; }
    else silk(position, normal, aged.xy, .09, ivec3(${WATER.cols}, ${WATER.rows}, left ? ${WATER.at.L} : ${WATER.at.R}), P, N, vFold);
    vTex.w *= 1. - .35 * smoothstep(.1, .9, -vFold) * smoothstep(.8, 2.5, position.y); return;
  }
  if (what.y > .5) {
    if (what.y < 1.5) hang(position, aged, true, ivec3(${SKIRT.cols}, ${SKIRT.rows}, 0), P, N, vFold);
    else if (what.y < 2.5) hang(position, aged, false, ivec3(${CAPE.cols}, ${CAPE.rows}, ${CAPE.at}), P, N, vFold);
    else if (what.y < 3.5) { hang(position, vec3(0.), false, ivec3(${HAIR.cols}, ${HAIR.rows}, ${HAIR.at}), P, N, vFold); N = normalize(N * normal.z + gAcross * normal.x + gAlong * normal.y); vFold = 0.; return; }
    else { vec3 pu, pv; sheet(position.x, position.y, false, ivec3(${SHAWL.cols}, ${SHAWL.rows}, ${SHAWL.at}), P, pu, pv); pleats(position.x, position.y, pu, pv, normalize(cross(pv, pu) + vec3(1e-6, 0., 0.)), P, N); vFold = 0.; return; }
    vTex.w *= 1. - .62 * smoothstep(.1, .9, -vFold) * smoothstep(.0, .02, aged.x) * smoothstep(0., 1.5, position.y);
    return;
  }
  vec3 p = position + aged * uOld;
  bool hair = abs(what.x - 2.) < .5 || abs(what.x - 13.) < .5;
  N = hair ? normal : normalize(mix(normal, agedNormal, uOld));
  if (what.x < .5 || what.x > 12.5 && what.x < 13.5) {          // the face, and a beard on it
    vec2 q = tex.xy; float ax = abs(q.x), sx = sign(q.x), front = smoothstep(0., .5, tex.z);
    float corner = exp(-pow((ax - uMouth.x) / 11., 2.) - pow((q.y + 48.) / 9., 2.)), cheek = exp(-pow((ax - 34.) / 14., 2.) - pow((q.y + 26.) / 11., 2.));
    vec3 d = uMouth.w * (corner * vec3(sx * 2.0, 1.6, -1.4) + cheek * vec3(sx * .8, 1.2, 1.6)) + uFeel.x * cheek * vec3(sx * .6, 1.6, 1.4);
    float low = smoothstep(-47.5, -51.5, q.y) * smoothstep(-96., -80., q.y);
    d += uMouth.z * low * vec3(0., -(7.5 + 3.5 * uFeel.z) * (1. - .55 * smoothstep(10., 45., ax)), -1.8);
    d += uMouth.z * exp(-pow((q.y + 45.) / 4., 2.)) * exp(-ax * ax / 420.) * vec3(0., 1.2, .4);
    d.z += (uSkinned.w * 2.2 + uFeel.z * 1.8) * exp(-pow((q.y + 48.) / 8., 2.)) * exp(-ax * ax / 260.);
    p += d * front * uHead;
  }
  vec4 own = bones * 255.; mat4 b = bone(own.x) * weights.x + bone(own.y) * weights.y + bone(own.z) * weights.z + bone(own.w) * weights.w;
  P = (b * vec4(p, 1.)).xyz; N = normalize(mat3(b) * N); if (hair) gAlong = mat3(b) * agedNormal;
}`;

const vertexShader = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
varying vec3 vViewPosition, vNormal;
${vertexPose}
void main() {
  vec3 P, objectNormal; posed(P, objectNormal);
  vec3 transformed = P, transformedNormal = normalMatrix * objectNormal;
  vNormal = normalize(transformedNormal); vAlong = normalMatrix * gAlong;
  #include <project_vertex>
  #ifdef SHEER
  if (what.y > 3.5 && what.y < 4.5) { vec4 near = projectionMatrix * vec4(mvPosition.xyz * (1. - nearer(position.x) / length(mvPosition.xyz)), 1.); gl_Position.z = near.z / near.w * gl_Position.w; } // as if it lay a little nearer: a pleat that dips into the sleeve or skirt beneath it isn't cut to splinters there
  #endif
  #include <logdepthbuf_vertex>
  vViewPosition = -mvPosition.xyz;
  vec4 worldPosition = modelMatrix * vec4(transformed + objectNormal * (what.x < .5 ? .034 : .010), 1.); // only shadows ask for this: a little proud, so nothing speckles itself, and a nose or a stray lock casts none on the face
  #include <shadowmap_vertex>
  #include <fog_vertex>
}`;

const fragmentShader = /* glsl */ `
precision highp sampler2DArray;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <shadowmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
// Shadows fall softly on skin: a face is never cut in half by one.
float gSoft = 0.;
#ifdef USE_SHADOWMAP
#define SHADE(S) float shadowOn(S m, vec2 a, float b, float c, float d, vec4 e) { return mix(getShadow(m, a, b, c, d, e), 1., gSoft); }
#if defined(SHADOWMAP_TYPE_PCF) || defined(SHADOWMAP_TYPE_PCF_SOFT)
SHADE(sampler2DShadow)
#else
SHADE(sampler2D)
#endif
#define getShadow shadowOn
#endif
varying vec3 vViewPosition;
varying vec4 vTex;
varying float vStuff, vFold;
varying vec3 vRest, vCut, vAlong;
uniform sampler2DArray uWeaves;
uniform sampler2D uNoise;
uniform vec3 uDye[5], uThread[5], uMetal[5]; // each part's dye, its brocade's colour, and the thread that draws it
uniform vec3 uPattern[5];          // layers of the ground, the brocade and the border
uniform vec4 uMark;                // paint on the face: its kind, its colour
uniform vec4 uHands;               // henna, how strong; painted nails
uniform vec3 uSkin, uLip, uIris, uHair, uLeather;
uniform vec4 uTemple; // where they are at rest, on both sides by the mirror of x; w: whether there are any
uniform vec2 uCast; // heavy or light bones, and how much of a nose
uniform vec4 uMouth, uEye, uEye2, uBrow, uSkinned, uFeel; // see person.js; uFeel: glad, blush, mouth rounded, wet eyes
uniform vec3 uGaze;                // x, y in mm, and how far the lids are open
uniform float uOld, uGrey, uWear, uFreckles, uStubble, uGlow;
uniform vec4 uShine; // for the darkest skins, and nothing for the rest: what the lamps and the night give where they stand, which nobody else here is lit by; and how far among the darkest (person.js, shines)

struct Stuff { vec3 colour; float wrap, warm, gloss, brush, silk, even, comb; vec3 shine, along; };
Stuff stuffHere;
vec3 lit, ambientSeen;

// Light laid on as paint: turning softly, the edge of the shade a little broken by the brush.
void RE_Direct_Painted(const in IncidentLight l, const in vec3 p, const in vec3 n, const in vec3 v, const in vec3 cn, const in Stuff m, inout ReflectedLight r) {
  float nl = dot(n, l.direction) + m.brush; vec3 ray = mix(l.color, vec3(dot(l.color, vec3(.35, .5, .15))), m.even * 1.7); // golden light would turn skin orange: it's taken paler there
  float lay = mix(smoothstep(-m.wrap, 1., nl), smoothstep(-.02 - m.wrap * .5, .5, nl), .45);
  lay = mix(lay, .70, m.even);
  vec3 c = ray * lay;
  c += ray * m.warm * vec3(.34, .07, .03) * smoothstep(-.35, .08, nl) * (1. - smoothstep(.08, .55, nl));
  r.directDiffuse += c * m.colour * RECIPROCAL_PI;
  vec3 h = normalize(l.direction + v);
  float nh = max(dot(n, h), 0.), on = smoothstep(-.05, .15, nl);
  if (m.comb > .5) { // light runs across combed hair in a band
    float th = dot(m.along, h), band = sqrt(max(0., 1. - th * th)); r.directSpecular += l.color * smoothstep(-.3, .5, nl) * (.50 * pow(band, 26.) + .30 * pow(band, 120.)) * m.shine * RECIPROCAL_PI; return;
  }
  r.directSpecular += l.color * on * (m.gloss * pow(nh, 30.) + m.silk * (.34 * pow(nh, 5.) * nh + .30 * pow(nh, 22.))) * m.shine * RECIPROCAL_PI;
}
void RE_IndirectDiffuse_Painted(const in vec3 irradiance, const in vec3 p, const in vec3 n, const in vec3 v, const in vec3 cn, const in Stuff m, inout ReflectedLight r) {
  r.indirectDiffuse += mix(irradiance, vec3(dot(irradiance, vec3(.35, .5, .15))), m.even * 1.4) * m.colour * RECIPROCAL_PI;
}
#define RE_Direct RE_Direct_Painted
#define RE_IndirectDiffuse RE_IndirectDiffuse_Painted

float nz(vec2 p) { return texture2D(uNoise, p).r; }
float line(float d, float w, float aa) { return 1. - smoothstep(w - aa, w + aa, abs(d)); }
float stroke(vec2 p, vec2 a, vec2 b, float w, float aa) { vec2 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0., 1.); return 1. - smoothstep(w * (1. - h * .6) - aa, w * (1. - h * .6) + aa, length(q - d * h)); }

float chanceOf(vec2 p) { return textureLod(uNoise, p, 0.).r; }
const vec3 SILVER = vec3(.50, .47, .47), WHITE = vec3(.80, .77, .77);
vec3 gone() { return mix(SILVER, WHITE, smoothstep(.45, 1., uGrey)); }
vec3 hairColour(float at) { return mix(uHair, gone(), smoothstep(at - .16, at + .16, uGrey * 1.30 - .15)); } // at: its place in the queue to go white
/** Hair as a painter lays it: broad locks, strands within them, finer ones within those. x counts strands across (2 mm each), y runs along them (m),
 *  own is a lock's own chance. Bends the normal over the locks, so light falls on them one by one. */
vec3 strands(float x, float y, float own, inout vec3 n, vec3 t, out float fine) {
  vec2 u = vec2(x * .0078125 + own * 3.7, y * .22 + own * 5.3); float px = fwidth(x), near = 1. - smoothstep(.8, 3.5, px);
  float broad = nz(u), hair = nz(u * vec2(4., 1.9) + .37), side = nz(u + vec2(.011, 0.)) - nz(u - vec2(.011, 0.)); fine = hair;
  n = normalize(n - normalize(cross(t, n) + vec3(1e-5)) * side * (.55 - .2 * near));
  // White comes a hair at a time and first at the temples; seen from further off it's only a paler lock.
  float mid = 1. - abs(uGrey * 2. - 1.), much = uGrey < .004 ? 0. : clamp(uGrey + .22 * mid * uTemple.w * exp(-dot(vec3(abs(vRest.x), vRest.yz) - uTemple.xyz, vec3(abs(vRest.x), vRest.yz) - uTemple.xyz) / .0045), 0., 1.);
  float at = mix(broad, hair, .55), white = mix(much, smoothstep(at - .30, at + .30, much * 1.6 - .3), .20 + .34 * near);
  vec3 dyed = uHair + vec3(.020, .016, .016); dyed = mix(dyed, vec3(dot(dyed, vec3(.4, .45, .15))) * 1.1, .5 * smoothstep(0., .7, uGrey)); vec3 c = mix(dyed, gone(), white);
  return c * mix(.60 + .62 * broad, .76 + .36 * broad, uGrey) * mix(1., mix(.70 + .60 * hair, .80 + .38 * hair, uGrey), .35 + .65 * near);
}

/** The band that finishes every edge: x along it (m), e from 0 to 1 across it, w how wide it is (m). */
vec3 edging(float x, float e, float w, inout float silk, inout float metal) {
  float a = max(fwidth(e), .015); vec4 f = texture(uWeaves, vec3(x / w, e * 1.12 - .06, uPattern[2].z)); f *= step(.04, e) * step(e, .96);
  vec3 c = mix(uDye[2], uThread[2], f.r * .9 * (.7 + .3 * f.b)); float m = max(f.g, max(line(e - .05, .035, a), line(e - .95, .035, a)));
  metal = max(metal, m); return mix(c, uMetal[2], m * .92);
}
vec3 silkOf(int i, vec2 st, float edge, out float silk, out float metal) {
  vec3 c = uDye[i]; metal = 0.; silk = .85;
  if (i == 2) { c = edging(st.x, clamp(st.y, 0., 1.), edge, silk, metal); }
  else {
    float tile = i == 4 ? .50 : i == 1 ? .40 : i == 3 ? .17 : .30, near = 1. - smoothstep(.004, .02, length(fwidth(st)));
    float w = texture(uWeaves, vec3(st / .14, uPattern[i].x)).r;
    c *= 1. + (w - .35) * .22 * near; silk *= mix(.8, 1.35, w * near);
    vec4 f = texture(uWeaves, vec3(st.x / tile + .5, -st.y / tile + (i == 4 ? .82 : .5), uPattern[i].y));
    vec3 figure = uThread[i] * mix(.62, 1.10, f.b); c = mix(c, figure, f.r * .94); c = mix(c, uMetal[i], f.g * .92); metal = f.g;
    // The hem: crests standing on it for a skirt, and the edging along it.
    float bh = i == 4 ? .062 : i == 1 ? .052 : .030;
    if (i == 4 && edge > bh && edge < bh + .15) { float e = (edge - bh) / .15; vec4 q = texture(uWeaves, vec3(st.x / .30, .99 - e * .98, ${CREST.toFixed(1)})); vec3 sea = mix(uDye[2], uThread[4], .35) * mix(.75, 1.15, q.b); c = mix(c, sea, q.r * .92); c = mix(c, uMetal[4], q.g * .92); metal = max(metal * (1. - q.r), q.g); }
    if (edge < bh) { float m = 0.; c = edging(st.x, clamp(edge / bh, 0., 1.), bh, silk, m); metal = m; }
  }
  float px = length(fwidth(st)), fine = 1. - smoothstep(.0008, .0035, px);
  c *= 1. + ((nz(st * vec2(60., 6.)) - .5) * .10 + (nz(st * vec2(5., 52.) + .3) - .5) * .08) * fine + (nz(st * 1.9 + float(i) * .17) - .5) * .12;
  // Worn soft with the years: paler where it's rubbed, the thread gone dull, and splendid still.
  float g = dot(c, vec3(.3, .55, .15)), rub = uWear * .62 * clamp(.35 + .35 * vFold + .7 * (nz(st * 1.7) - .4), 0., 1.);
  c = mix(c, mix(vec3(g), c, .66) * .88 + .075, rub); silk *= 1. - .45 * uWear; metal *= 1. - .35 * uWear;
  return c;
}

// The face: a few soft strokes, in its own millimetres. Little is modelled; what makes it alive is the eyes.
vec3 face(vec2 q, vec3 n, out float gloss) {
  float ax = abs(q.x), s = q.x < 0. ? -1. : 1.; vec2 p = vec2(ax, q.y);
  float aa = max(length(fwidth(q)) * .6, .10), o = uOld, glad = uFeel.x, dark = smoothstep(.30, .08, dot(uSkin, vec3(.33)));
  gloss = .02;
  vec3 c = uSkin * mix(vec3(1.), vec3(1.22, 1.12, 1.04), dark) * (1. + (nz((vRest.xy + vRest.z * vec2(.8, .35)) * 6.) - .5) * .035);
  // Shade is a warmer, deeper skin, never grey; and a little light comes from within.
  vec3 deep = mix(vec3(.86, .66, .60), vec3(.74, .62, .58), dark), rosy = mix(uSkin * mix(vec3(1.05, .58, .52), vec3(1.55, .82, .72), dark), uLip, .25);
  float under = smoothstep(.1, -.9, vCut.y), side = smoothstep(34., 62., ax) * smoothstep(-70., -10., q.y);
  c *= mix(vec3(1.), deep, clamp(under * .55 + side * .22, 0., 1.));
  c *= 1. + .07 * exp(-pow(ax / 30., 2.) - pow((q.y + 12.) / 36., 2.)) + .04 * exp(-pow(ax / 34., 2.) - pow((q.y - 40.) / 16., 2.));
  c *= mix(vec3(1.), deep, .95 * smoothstep(-77., -84., q.y) * smoothstep(-122., -92., q.y) * smoothstep(54., 26., ax)); // the chin's own shade on the neck
  float blush = uSkinned.x * (.40 + .12 * glad) + .34 * uFeel.y + .10 * o, cheek = exp(-pow((ax - 36.) / 17., 2.) - pow((q.y + 19. - 2. * glad) / 11., 2.));
  c = mix(c, rosy, clamp(blush * cheek + (.12 + .20 * uFeel.y) * uSkinned.x * (exp(-pow(ax / 8., 2.) - pow((q.y + 31.) / 6., 2.)) + .7 * exp(-pow(ax / 13., 2.) - pow((q.y + 73.) / 7., 2.))) + .16 * uSkinned.x * exp(-pow((ax - 40.) / 13., 2.) - pow((q.y - 8.) / 7., 2.)), 0., .8));
  c *= 1. - (1. - deep) * (.42 * exp(-pow((ax - 14.) / 6., 2.) - pow((q.y - 6.) / 9., 2.)) + .30 * exp(-pow((ax - 31.) / 17., 2.) - pow((q.y - 10.) / 4.5, 2.)) + .34 * exp(-pow(ax / 11., 2.) - pow((q.y + 60.5) / 3.4, 2.)));
  if (uFreckles > 0.) { vec2 g = q / 4.2, id = floor(g); vec2 of = vec2(nz(id * .137 + .11), nz(id * .191 + .53)); float r = nz(id * .083 + .7);
    float on = step(.45, r) * exp(-pow((q.y + 18.) / 17., 2.)) * smoothstep(62., 28., ax); c = mix(c, c * vec3(.84, .66, .54), uFreckles * on * .75 * (1. - smoothstep(.08 + r * .14, .28 + r * .14, length(fract(g) - .25 - of * .5)))); }
  if (uStubble > 0.) { float where = smoothstep(-26. - 8. * smoothstep(25., 50., ax) - 9. * step(.9, uStubble), -46. - 3. * step(.9, uStubble), q.y + 2. * nz(q * .02)) * (1. - .85 * exp(-pow(ax / 20., 2.) - pow((q.y + 48.5) / 5.5, 2.)));
    c = mix(c, mix(c, hairColour(.5) * .8, mix(.40, .92, smoothstep(.85, .95, uStubble))), uStubble * where * smoothstep(-88., -76., q.y) * (.65 + .4 * nz(q * .11))); }

  if (uMark.x > 4.5) { float w = smoothstep(66., 50., ax) * smoothstep(-84., -74., q.y); c = mix(c, vec3(.90, .85, .83) * mix(vec3(1.), deep, clamp(under * .5 + side * .3, 0., 1.)), w * .88); c = mix(c, uMark.yzw * vec3(1.2, 2., 2.) + .1, .35 * exp(-pow((ax - 38.) / 15., 2.) - pow((q.y + 15.) / 12., 2.))); }
  // Years: soft, fine, warm, and where a face has smiled.
  float y1 = smoothstep(.12, .5, o), y2 = smoothstep(.35, .9, o), cut = 0.;
  if (o > .05 || glad > .05) {
    float wob = 1.3 * (nz(vec2(q.x * .0016, .2)) - .5);
    for (int i = 0; i < 3; i++) { float h = 33. + 7. * float(i); cut += y1 * .40 * line(q.y - h - 1.8 * cos(q.x * .08 + float(i) * .6) - wob * 2.5, .25 + .30 * y2, aa + .7) * smoothstep(36. - 5. * float(i), 10., ax) * (.45 + .7 * nz(vec2(q.x * .004, float(i) * .3))); }
    vec2 e = p - vec2(uEye.x + 46.5, .5);
    for (int i = 0; i < 4; i++) { float a = .55 - .42 * float(i); vec2 d = vec2(cos(a), sin(a)), bend = vec2(0., -.05 * dot(e, e) * .12); cut += max(i == 0 ? y2 : y1, i == 0 || i == 3 ? 0. : .35 * glad) * (.50 + .25 * glad) * stroke(e + bend, d * 1.5, d * (7. + 6. * y2), .40, aa + .5); }
    float bag = length((p - vec2(30.5, 5.)) * vec2(1., 1.45)) - 17.5; cut += (.22 * y1 + .16 * y2 + .16 * glad) * line(bag, .45, aa + .9) * smoothstep(-3., -8., q.y) * smoothstep(48., 38., ax) * smoothstep(12., 20., ax);
    cut += y2 * .30 * line(bag - 4.5, .4, aa + .9) * smoothstep(-6., -11., q.y) * smoothstep(50., 40., ax) * smoothstep(20., 30., ax);
    cut += y2 * .26 * stroke(p, vec2(3.4, 14.), vec2(4.2, 22.), .45, aa + .7);
    cut += y2 * .20 * stroke(p, vec2(uMouth.x + 5.5, -51.), vec2(uMouth.x + 8.5, -63.), .55, aa + 1.);
    cut += y2 * .16 * step(abs(q.y + 42.), 4.) * line(fract(q.x / 5.2) - .5, .06, .12 + aa * .1) * smoothstep(17., 11., ax);
    cut += y2 * .30 * smoothstep(-88., -94., q.y) * line(fract(q.y / 9.) - .5, .05, .12) * smoothstep(40., 15., ax);
  }
  { // nose to mouth: only in a smile, and with years
    vec2 a = vec2(13., -31.), b = vec2(uMouth.x + 8., -47.); float h = clamp((a.y - p.y) / (a.y - b.y), 0., 1.), at = mix(a.x, b.x, pow(h, .58));
    float f = (.02 + .24 * uMouth.w * uMouth.w + .22 * y1 + .16 * y2) * step(b.y - 8. * y2, p.y) * step(p.y, a.y + 1.) * smoothstep(0., .35, h + .05) * (1. - smoothstep(.75, 1.3, (a.y - p.y) / (a.y - b.y)) * .9);
    cut += f * line(p.x - at, .35 + .45 * y2, aa + .9); c *= 1. - (1. - deep) * f * .8 * smoothstep(5., 0., p.x - at) * smoothstep(-1.5, .8, p.x - at) * step(b.y - 2., p.y);
  }
  c *= 1. - min(cut, 1.) * mix(vec3(.26, .42, .44), vec3(.42, .46, .46), dark);

  // The nose: light on its tip, two small nostrils, the wings only hinted.
  float tip = uSkinned.y, nw = uSkinned.z;
  c *= 1. + mix(.11, .26, dark) * exp(-pow(ax / 3.8, 2.) - pow((q.y - tip - 1.) / 4., 2.)) - mix(vec3(.15, .27, .29), vec3(.34, .36, .36), dark) * exp(-pow(ax / (8.5 * nw), 2.) - pow((q.y - tip + 7.4) / 2.4, 2.)) - vec3(.05, .10, .11) * exp(-pow((ax - 9.5 * nw) / 3.2, 2.) - pow((q.y - tip - 5.) / 12., 2.));
  { float ns = uCast.y, down = smoothstep(9., 0., q.y) * smoothstep(tip - 5., tip + 6., q.y), hw = mix(5.6, 7.2 * nw, smoothstep(0., tip, q.y)); // a bridge, for those who have one: light along the top, shade down each side
    c *= 1. - (1. - deep) * ns * .95 * down * exp(-pow((ax - hw - 2.2) / 3., 2.)); c *= 1. + .13 * ns * down * exp(-pow(ax / 2.6, 2.)); }
  { vec2 a = (p - vec2(5. * nw, tip - 5.8 + (ax - 5. * nw) * .30)) / vec2(2.3 * nw, .95); c = mix(c, uSkin * mix(vec3(.46, .20, .18), vec3(.26, .17, .16), dark), .74 * (1. - smoothstep(.4, 1.5, length(a))));
    float w = length((p - vec2(8.2 * nw, tip - 2.8)) / vec2(5., 5.)); c *= 1. - vec3(.13, .25, .27) * (1. + 1.1 * uCast.y + .8 * dark) * line(w - 1.05, .06, .20 + aa * .1) * smoothstep(8.5 * nw, 12. * nw, ax) * smoothstep(tip + 2., tip - 2., q.y); }

  // The mouth: small, soft at its edges, darker only where the lips meet, and its corners a little up.
  { float round = uFeel.z, w = uMouth.x * (1. + .15 * uMouth.w - .10 * uMouth.z - .26 * uSkinned.w - .44 * round), x = ax / w, inx = clamp(1. - x * x, 0., 1.);
    float up = (.2 + 6.0 * uMouth.w * (1. - .55 * uMouth.z)) * (1. - .7 * round * uMouth.z) * pow(x, 2.2), mid = -48. - .30 * exp(-ax * ax / 9.) + .22 * exp(-pow((ax - 5.5) / 4., 2.)) + up - 1.6 * uMouth.w, soft = aa + .5;
    float top = mid + uMouth.y * (3.5 * pow(inx, .80) * (1. - .14 * exp(-ax * ax / 6.)) + .35 * exp(-pow((ax - 4.) / 3.2, 2.))) * (1. - .35 * o) * (1. - .22 * uMouth.w) * (1. + .35 * uSkinned.w + .3 * round);
    float bot = mid - uMouth.y * 5.6 * pow(inx, .44) * (1. - .30 * x * x) * (1. - .25 * o) * (1. - .12 * uMouth.w) * (1. + .15 * uSkinned.w + .2 * round), gap = uMouth.z * (5.2 + 4.6 * round) * pow(inx, .55); bot -= mix(.62, .84, round) * gap;
    float inside = smoothstep(-soft, soft, top - q.y) * smoothstep(-soft, soft, q.y - bot) * step(x, 1.);
    vec3 lip = uLip * (q.y > mid ? .90 : 1.02 + .20 * smoothstep(-.8, -3., q.y - mid) * smoothstep(-5.5, -3., q.y - mid) * smoothstep(9., 2., ax)); lip = mix(lip, uSkin * .95, .14 + .26 * o); if (uMark.x > 4.5) lip = uMark.yzw * (q.y > mid ? .8 : 1.1);
    c = mix(c, lip, inside * .90); gloss += inside * .08 * step(q.y, mid);
    float centre = mid - .5 * mix(gap, uMouth.z * (5.2 + 4.6 * round), round), in1 = smoothstep(-aa, aa, gap - abs(q.y - centre) * 2.) * step(.04, uMouth.z) * step(x, 1.);
    vec3 within = mix(vec3(.20, .055, .06), vec3(.48, .17, .17), smoothstep(.55, .1, (q.y - mid + gap) / max(gap, .1)) * smoothstep(1., .3, x)); within = mix(within, vec3(.86, .81, .76), smoothstep(-aa, aa, q.y - mid + gap * .27) * smoothstep(.90, .70, x) * smoothstep(.12, .35, uMouth.z) * (1. - smoothstep(.15, .6, round)));
    c = mix(c, within, in1);
    c = mix(c, uLip * mix(vec3(.46, .22, .24), vec3(.30, .20, .22), dark), .80 * line(q.y - mid, .24 + .26 * exp(-ax * ax / 50.) + .22 * smoothstep(.75, 1., x), aa * .9 + .12) * smoothstep(1.12, .98, x) * (1. - in1) * (1. - round * smoothstep(.1, .4, uMouth.z)));
    c *= 1. - vec3(.07, .15, .16) * exp(-pow((ax - w - 1.) / 2.2, 2.) - pow((q.y - mid) / 2.2, 2.));
  }

  // Brows: one stroke of a soft brush each, full at the inner end and fine at the outer.
  { float bx = (ax - 12.5) / 36., b01 = clamp(bx, 0., 1.);
    float bow = 16.4 + uBrow.z + (7.4 * sin(b01 * 2.1) - 7.4 * b01 * b01) * (1. - .42 * max(0., uCast.x)) + uBrow.y * (bx - .4) * 2.6 + uBrow.w * (1. - bx) * 5. + (.5 - 1.6 * bx + 1.6 * sin(3.14 * b01)) * o + .8 * glad;
    float thick = uBrow.x * (2.7 + .7 * o) * smoothstep(-.16, .20, bx) * (1. - .80 * smoothstep(.42, 1.06, bx)), d = q.y - bow, hairs = nz(vec2(ax * .055 - d * .05, d * .16 + s * .3));
    float on = smoothstep(thick + aa + .8, thick - 1.1 - aa, abs(d)) * smoothstep(-.14, .16, bx) * smoothstep(1.06, .84, bx) * (.78 + .36 * hairs) * (1. - .25 * uGrey * (1. - hairs));
    vec3 ink = mix(hairColour(.8) * mix(.75, .95, uGrey), uSkin * mix(vec3(.40, .26, .22), vec3(.26), dark), .34 * (1. - uGrey));
    c = mix(c, ink, clamp(on, 0., 1.) * .84); }

  if (uMark.x > 3.5) { // rouge round the eyes and a beauty mark; or a face painted white for the stage
    float eye = exp(-pow((ax - 37.) / 14., 2.) - pow((q.y - 3. - (ax - 31.) * .20) / 8.5, 2.));
    c = mix(c, uMark.yzw, eye * (uMark.x > 4.5 ? .85 : .55)); for (int i = 0; i < 2; i++) c = mix(c, uMark.yzw * .7, 1. - smoothstep(.95 - aa, .95 + aa, length(p - vec2(46. + float(i) * 2.6, -7. - float(i) * 4.)))); }
  // Eyes: large and clear, one dark soft line above, hardly any below, and light in them.
  { vec2 e = vec2(ax - 31., q.y + .2); float w = 14.6 * uEye.y, x = e.x / w, inx = clamp(1. - x * x, 0., 1.);
    e.y -= (uEye.w * .9 + 1.6 - 1.5 * o) * x + .3 * x * x;
    float open = uGaze.z * .97, bend = pow(inx, mix(.82, .66, step(0., x))) * (1. + .05 * x), closed = 1. - smoothstep(0., .45, open);
    float hood = uEye2.x * (.4 + .6 * smoothstep(-.4, .9, x)) + o * .06 * smoothstep(-.1, .9, x);
    float full = (8.1 - 1.7 * glad) * uEye.z * bend * (1. - .34 * hood), lo = (-5.3 + 3.3 * glad) * uEye.z * pow(inx, .80) * (1. - .1 * o);
    float shutY = mix(-3.6 * inx + .2, 1.9 * inx - 1.6, smoothstep(.35, .9, glad)), hi = mix(shutY, full, open); lo = mix(shutY, lo, smoothstep(0., .5, open));
    // The lid takes light, and folds into a soft shade above.
    float fy = mix(full * .74 + 1.6, full + 3.2 - 2.4 * hood, open) + .9 * (1. - inx) * step(0., x), lid = smoothstep(hi - .2, hi + 1., e.y) * smoothstep(fy + 1.2, fy - .8, e.y) * smoothstep(1.15, .85, abs(x));
    c = mix(c, uSkin * mix(vec3(1.02, .80, .74), vec3(1.15, .92, .86), dark), .30 * lid);
    float in0 = smoothstep(-aa, aa, hi - e.y) * smoothstep(-aa, aa, e.y - lo) * step(abs(x), 1.);
    vec2 g = e - vec2(uGaze.x * s, uGaze.y - .4); float ir = 8.3, r = length(g);
    vec3 ball = mix(vec3(.84, .80, .76), uSkin, .14) * mix(.72, 1., 1. - dark); ball = mix(ball, uSkin * vec3(1., .60, .54), .45 * smoothstep(-.70, -1., x)); ball *= .84 + .16 * smoothstep(1.05, .4, abs(x));
    vec3 iris = uIris * mix(.50, 1.75, smoothstep(4., -6.5, g.y + .35 * g.x * s)) + vec3(.030, .015, .007) * smoothstep(2., -6., g.y); iris = mix(iris, uIris * .16, smoothstep(ir - 2., ir - .2, r)); iris = mix(iris, vec3(.70, .74, .76), .18 * smoothstep(.75, 1., o) * smoothstep(ir - 2.4, ir - 1., r));
    iris = mix(iris, vec3(.018, .012, .016), 1. - smoothstep(3.3 - aa, 4.2 + aa, r));
    ball = mix(ball, iris, 1. - smoothstep(ir - aa - .2, ir + aa + .2, r)); ball *= mix(vec3(1.), vec3(.50, .42, .42), smoothstep(4.4, 0., hi - e.y));
    float wet = uFeel.w; vec2 glint = e - vec2(uGaze.x * s - 2.5 * s, uGaze.y + 2.9);
    ball += vec3(1.5, 1.42, 1.3) * (1. - smoothstep(.75 + .4 * wet, 1.35 + .4 * wet + aa, length(glint * vec2(1., .9)))) + vec3(.34, .27, .22) * (.6 + 1.2 * wet) * (1. - smoothstep(.5, 2.3, length(g - vec2(2.4 * s, -3.4))));
    ball += vec3(.75, .72, .70) * wet * line(e.y - lo - .7, .35, aa + .3) * smoothstep(1., .7, abs(x)) * (.4 + .6 * nz(vec2(q.x * .03, .7)));
    c = mix(c, ball, in0); gloss = mix(gloss, .12, in0);
    // Lashes: a line that swells toward the outer corner and lifts, and a few single ones.
    float ink = uEye2.z; vec3 lash = mix(uHair * .22, vec3(.055, .03, .032), .7); lash = mix(lash, uSkin * vec3(.34, .24, .22), .34 * uGrey);
    float reach = 1.05 + .13 * ink, ul = (.66 + .95 * ink) * (.34 + .95 * smoothstep(-1.02, .45, x)) * (1. - .90 * smoothstep(.84, reach, x)), wing = hi + (x > .90 ? (x - .90) * (9. * open + closed * mix(-5., 2., glad)) : 0.);
    c = mix(c, uSkin * vec3(.66, .42, .38), .34 * smoothstep(2.8, 0., abs(e.y - hi - 1.)) * smoothstep(-1.1, -.6, x) * smoothstep(1.3, .8, x) * (1. - in0));
    float on = line(e.y - wing - ul * .4, ul, aa + .22) * smoothstep(-1.04, -.90, x) * (1. - smoothstep(reach - .08, reach, x));
    float shutGlad = closed * smoothstep(.35, .9, glad); for (int i = 0; i < 4; i++) { float lx = .46 + .16 * float(i), li = 1. - lx * lx, ly = mix(mix(-3.6 * li + .2, 1.9 * li - 1.6, smoothstep(.35, .9, glad)), (8.1 - 1.7 * glad) * uEye.z * pow(li, .66) * (1. + .05 * lx) * (1. - .34 * hood), open); vec2 a = vec2(lx * w, ly), d = mix(vec2(.75 + .75 * lx, 1.05), vec2(.35 + .9 * lx, -1.25), closed * (1. - .5 * shutGlad)) * (1.5 + .8 * lx);
      on = max(on, ink * smoothstep(.45, .8, ink) * .85 * stroke(e, a, a + d, .42, aa + .18)); }
    c = mix(c, lash, .94 * on);
    c = mix(c, uSkin * vec3(.52, .30, .27), (.08 + .34 * smoothstep(-.1, .95, x)) * line(e.y - lo + .25, .25, aa + .35) * step(abs(x), 1.) * smoothstep(.1, .5, open));
    c = mix(c, uSkin * mix(vec3(.60, .36, .32), vec3(.42, .30, .28), dark), uEye2.y * (.42 + .16 * o) * line(e.y - fy, .24 + .2 * o, aa + .32) * smoothstep(-.95, -.4, x) * (1. - smoothstep(.95, 1.2, x)));
  }

  // A mark on the brow, for those who wear one.
  if (uMark.x > .5 && uMark.x < 3.5) { vec2 m = q - vec2(0., 31.); float on = 0.;
    if (uMark.x < 1.5) for (int i = -1; i <= 1; i++) { float a = float(i) * .62; vec2 d = vec2(sin(a), cos(a)), u = vec2(dot(m + vec2(0., 2.5), vec2(d.y, -d.x)), dot(m + vec2(0., 2.5), d)); float k = clamp(u.y / (i == 0 ? 8.5 : 6.5), 0., 1.); on = max(on, smoothstep(aa, -aa, abs(u.x) - 1.5 * sin(3.1416 * pow(k, .8))) * step(0., u.y) * step(k, .999)); }
    else if (uMark.x < 2.5) on = 1. - smoothstep(1.9 - aa, 1.9 + aa, length(m));
    else on = (1. - smoothstep(4.6 - aa, 4.6 + aa, length(m))) * smoothstep(4.0 - aa, 4.0 + aa, length(m - vec2(0., 1.9)));
    c = mix(c, uMark.yzw, on * .92); gloss += on * .1; }
  return c;
}

void main() {
  #include <logdepthbuf_fragment>
  int stuff = int(vStuff + .5);
  // Far off a lock has two sides whose normals cancel between them; there it faces us, rather than nowhere.
  vec3 normal = (dot(vNormal, vNormal) > 1e-5 ? normalize(vNormal) : normalize(vViewPosition)) * (gl_FrontFacing ? 1. : -1.);
  float there = 1.; vec3 V = normalize(vViewPosition), c, shine = vec3(1.); float shade = vTex.w, gloss = 0., wrap = .12, warm = 0., silk = 0., glow = 0., own = 0., comb = 0.; vec3 along = vec3(0., 1., 0.);
  if (stuff == 0) { c = face(vTex.xy, normal, gloss); wrap = .62; warm = 1.; gSoft = .30; glow = .22; { vec2 r = vec2(vTex.x, vTex.y - 6.); float a = atan(abs(r.x), r.y), hairs = nz(vec2(a * .55 + (r.x < 0. ? .5 : 0.), length(r) * .0035)), hair = smoothstep(.12, .80, (1. - vTex.w) * 1.45 - .55 * hairs); c = mix(c, mix(uHair * .60 + .008, gone() * vec3(.60, .58, .61), uGrey), hair * .95); } shade = 1.; }
  else if (stuff == 1) { // hands, neck, ears
    if (vTex.x < 190.) shade = 1.;
    c = uSkin * mix(vec3(1.), vec3(1.22, 1.12, 1.04), smoothstep(.30, .08, dot(uSkin, vec3(.33)))) * (1. + (nz((vRest.xy + vRest.z * vec2(.8, .35)) * 6.) - .5) * .05) * mix(vec3(1.), mix(vec3(.86, .66, .60), vec3(.74, .62, .58), smoothstep(.30, .08, dot(uSkin, vec3(.33)))), .55 * smoothstep(.1, -.9, vCut.y)); wrap = .55; warm = 1.; gloss = .02; gSoft = .22; glow = .18;
    if (vTex.x > 300.) { c = mix(c, uSkin * vec3(1.02, .70, .66), uSkinned.x * .36 * vTex.z); 
      if (uHands.x > 0.) { // henna: a flower on the back and in the palm, a vine up each finger, the tips dipped
        vec2 h = vec2(vTex.x - 400., vRest.z * 100. + 2.); float on = 0.; // hundredths of a metre
        if (h.x < 9.6) { vec4 f = texture(uWeaves, vec3((h.x - 5.6) / 8.6 + .5, h.y / 8.6 + .5, ${HENNA.toFixed(1)})); on = max(f.g, f.r * f.b * .5) * smoothstep(.2, 1., h.x); on = max(on, texture(uWeaves, vec3(h.y / 2.4, (h.x + 3.2) / 2.2, ${SCROLL.toFixed(1)})).g * step(-3.1, h.x) * step(h.x, -1.1)); }
        else on = max(line(fract(h.x * .72) - .5, .13, .1), smoothstep(14.6, 14.9, h.x));
        c = mix(c, c * vec3(.52, .24, .17) + vec3(.03, 0., 0.), uHands.x * clamp(on, 0., 1.)); }
      if (vTex.y > 0.) { c = mix(c, mix(mix(uSkin, vec3(1., .84, .80), .5), vec3(.50, .02, .04), uHands.y), smoothstep(.25, mix(.75, .45, uHands.y), vTex.y)); gloss += (.12 + .5 * uHands.y) * vTex.y; } }
    else if (abs(vTex.x) < 190.) c = mix(c, hairColour(.5) * .72 + .008, smoothstep(.42, .62, 1. - vTex.w));
    else c = mix(c, uSkin * vec3(1., .66, .60), .28 * uSkinned.x + .08);
  }
  else if (stuff == 2 || stuff == 13) { float fine; along = normalize(vAlong); own = fract(vTex.z);
    c = stuff == 13 ? strands(vTex.x * .5, vTex.y * .001 + abs(vTex.x) * .0004, .45, normal, along, fine) : strands(vTex.x, vTex.y, own, normal, along, fine);
    along = normalize(along + normal * .34 * (fine - .5)); comb = 1.; wrap = .30; shine = min(mix(vec3(.40, .41, .46), c * 2.4 + .05, .78), vec3(.66)); c *= mix(.55, 1., smoothstep(0., .7, shade)); shade = mix(.8, 1., shade); }
  else if (stuff <= 7) { float metal; c = silkOf(stuff - 3, vTex.xy, vTex.z, silk, metal); if (!gl_FrontFacing) { c = mix(c, uDye[stuff - 3] * .55, .75); metal = 0.; silk *= .5; } shine = mix(mix(vec3(1.), c * 2. + .2, .6), uMetal[stuff - 3] * 2.2, metal); gloss = metal * .55; wrap = .2; }
  else if (stuff == 8) { c = mix(uLeather, uDye[2] * .55, .55) * (1. + (nz(vTex.xy * 3.) - .5) * .2); silk = .4; }
  else if (stuff == 9) { c = vec3(.66, .44, .16); shine = vec3(1.4, 1.05, .55); gloss = .9; silk = .8; }
  else if (stuff == 10) { c = vTex.z < .35 ? vec3(.88, .83, .76) : vTex.z < .7 ? vec3(.28, .52, .40) : vec3(.62, .08, .09); gloss = .8; silk = .3; wrap = .4; }
  else if (stuff == 11) { c = vTex.z < .2 ? vec3(.24, .38, .20) : vTex.z < .45 ? vec3(.93, .82, .76) : vTex.z < .65 ? vec3(.80, .22, .22) : vTex.z < .85 ? vec3(.88, .48, .50) : vec3(.86, .60, .20); c *= .72 + .4 * smoothstep(0., 1., vTex.y); wrap = .5; }
  else if (stuff == 12) { c = vec3(.84, .79, .70) * (1. + (nz(vTex.xy * vec2(40., 4.)) - .5) * .08); silk = .5; wrap = .3; if (!gl_FrontFacing && vTex.z < 1.5) c *= .7; }
  else if (stuff == 14) { c = vec3(.20, .11, .09) * (.75 + .6 * nz(vTex.xy * vec2(9., .8))); gloss = .1; }
  #ifdef SHEER
  else if (vTex.z > 1.5) { // a water sleeve: white silk with the light in it
    float turned = 1. - abs(dot(normal, V)); c = mix(vec3(.94, .91, .87), uDye[2], .10 + .30 * smoothstep(.035, .0, vTex.z - 2.)); there = .74 + .24 * turned + .2 * smoothstep(.02, .0, vTex.z - 2.); silk = .55; wrap = .85; }
  else { // gauze: more there where it's woven thick, at its hem, and where one looks along it
    float weft = texture(uWeaves, vec3(vTex.xy / .34, uPattern[2].y)).g, px = length(fwidth(vTex.xy)), hem = 1. - smoothstep(.007, .007 + px, vTex.z), afar = smoothstep(.006, .016, px);
    there = .24 + .30 * weft + .12 * afar; there = 1. - pow(1. - there, 1. / max(abs(dot(normal, V)), .33)); there = mix(there, .9, hem * (1. - .6 * afar));
    c = mix(mix(uDye[2], vec3(.95, .90, .84), .16), uMetal[2], max(weft * .5, hem * .6)); silk = .8; wrap = .6; }
  #endif

  stuffHere.colour = c * mix(vec3(.52, .46, .58), vec3(1.), shade); stuffHere.wrap = wrap; stuffHere.warm = warm * .09 * (1. - .6 * smoothstep(.45, .05, dot(uSkin, vec3(.33)))); stuffHere.gloss = gloss; stuffHere.brush = stuff >= 3 && stuff <= 7 ? (nz(vTex.xy * 1.3) - .5) * .14 : 0.; stuffHere.silk = silk * mix(.4, 1., shade); stuffHere.shine = shine;

  stuffHere.comb = comb; stuffHere.along = along;
  stuffHere.even = stuff == 0 ? .42 : stuff == 1 ? .30 : 0.;
  ReflectedLight reflectedLight = ReflectedLight(vec3(0.), vec3(0.), vec3(0.), vec3(0.));
  Stuff material = stuffHere;
  #include <lights_fragment_begin>
  #include <lights_fragment_maps>
  #include <lights_fragment_end>
  vec3 sum = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse * mix(.72, 1., shade) + reflectedLight.directSpecular;
  // Edges catch the sky, and cloth goes a little deep where it turns away.
  float rim = pow(clamp(1. - dot(normal, V), 0., 1.), 3.); // clamped: a hair below nothing, to a power, is not a number
  if (comb > .5) { float lush = stuff == 13 ? .5 : 1.; vec3 h = normalize(normalize((viewMatrix * vec4(.1, 1., .1, 0.)).xyz) * .9 + V); float th = dot(along, h); sum += (1.1 * pow(max(0., 1. - th * th), 14.) * max(0., dot(normal, h))) * stuffHere.shine * shade * reflectedLight.indirectDiffuse / max(stuffHere.colour, vec3(.02)) * .80 * lush; }
  sum += rim * (stuff < 2 ? .5 * c + .02 : comb > .5 ? .10 + .8 * c : .16 + .9 * silk * stuffHere.shine) * reflectedLight.indirectDiffuse;
  if (stuff < 2) { // skin in the shade still shows its shape: the sky lies along whatever faces it, and most of all on dark skin
    float deepSkin = smoothstep(.34, .06, dot(uSkin, vec3(.33))); vec3 up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz), h = normalize(up * .75 + V); float lie = max(0., dot(normal, h));
    sum += reflectedLight.indirectDiffuse * (1.0 * deepSkin * mix(.55, 1., smoothstep(-.5, .8, dot(normal, up) + .5 * dot(normal, V)))) + (reflectedLight.indirectDiffuse / max(stuffHere.colour, vec3(.02))) * deepSkin * (.085 * pow(lie, 4.) + .070 * pow(lie, 16.)) * mix(vec3(1.), stuffHere.colour * 6., .5);
  }
  if (stuff < 2 && uShine.w > 0.) { // as the sheen in people-new/faces/paint.js: whatever light is here shines on them, as from high on their brighter side
    vec3 up = (viewMatrix * vec4(0., 1., 0., 0.)).xyz, side = normalize(cross(up, V) + 1e-4), here = reflectedLight.indirectDiffuse / max(stuffHere.colour, vec3(.02)) * uShine.w + 3. * uShine.rgb; float to = 1.;
    #if NUM_DIR_LIGHTS > 0
      to = clamp(dot(side, directionalLights[0].direction) * 4., -1., 1.);
    #endif
    float n = max(0., dot(normal, normalize(V * 1.35 + up * .8 + side * .55 * to)));
    sum += min(c, uSkin * 1.22) /* and not the white roots of a beard */ * uShine.rgb + here * mix(vec3(1.), uSkin / dot(uSkin, vec3(.2126, .7152, .0722)), .7) * (.055 * pow(n, 9.) + .05 * pow(n, 45.)); }
  sum += c * glow * (reflectedLight.indirectDiffuse + reflectedLight.directDiffuse) / max(stuffHere.colour, vec3(.02));
  gl_FragColor = vec4(clamp(sum, 0., 60.), clamp(there, 0., .92));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

const depthVertex = /* glsl */ `
#include <common>
${vertexPose}
varying vec2 vHighPrecisionZW;
void main() { vec3 P, N; posed(P, N); if (what.x > 1.5 && what.x < 2.5 && tex.z > 1.5) P = vec3(0.); // single hairs cast nothing
  vec3 transformed = P - N * .005;
  #include <project_vertex>
  vHighPrecisionZW = gl_Position.zw; }`;

let shared;
const linear = (hex) => new THREE.Color(hex);

export function paint(uniforms) {
  shared ??= { uWeaves: { value: patterns() }, uNoise: { value: noise() } };
  const mine = {
    uPose: { value: null }, uOld: { value: 0 }, uHead: { value: 1e-3 }, uSilk: { value: new THREE.Vector2(.07, 0) }, uMouth: { value: new THREE.Vector4(23, 1, 0, 0) },
    uDye: { value: Array.from({ length: 5 }, () => new THREE.Color()) }, uThread: { value: Array.from({ length: 5 }, () => new THREE.Color()) }, uMetal: { value: Array.from({ length: 5 }, () => new THREE.Color(0.78, 0.55, 0.22)) }, uMark: { value: new THREE.Vector4() }, uHands: { value: new THREE.Vector4() }, uRings: { value: 0 },
    uPattern: { value: Array.from({ length: 5 }, () => new THREE.Vector3()) },
    uSkin: { value: linear("#dcb08a") }, uLip: { value: linear("#b5605a") }, uIris: { value: linear("#5a3620") }, uHair: { value: linear("#5b3a26") }, uTemple: { value: new THREE.Vector4() }, uLeather: { value: linear("#6b4a35") },
    uEye: { value: new THREE.Vector4(13.6, 1, 1, 0) }, uEye2: { value: new THREE.Vector4(0, 1, 1, 1) }, uBrow: { value: new THREE.Vector4(1, 0, 0, 0) },
    uSkinned: { value: new THREE.Vector4(1, -30, 1, 0) }, uFeel: { value: new THREE.Vector4() }, uCast: { value: new THREE.Vector2() }, uGaze: { value: new THREE.Vector3(0, 0, 1) },
    uGrey: { value: 0 }, uWear: { value: 0 }, uFreckles: { value: 0 }, uStubble: { value: 0 }, uGlow: { value: 0 }, uShine: { value: new THREE.Vector4(0, 0, 0, 0) },
  };
  Object.assign(mine, uniforms);
  const material = new THREE.ShaderMaterial({
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsUtils.merge([THREE.UniformsLib.lights, THREE.UniformsLib.fog])), ...shared, ...mine },
    vertexShader, fragmentShader, lights: true, fog: true, side: THREE.DoubleSide,
  });
  const gauze = () => new THREE.ShaderMaterial({ uniforms: material.uniforms, vertexShader, fragmentShader, defines: { SHEER: 1 }, lights: true, fog: true, side: THREE.DoubleSide, transparent: true, depthWrite: false });
  const depth = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  depth.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uPose: mine.uPose, uOld: mine.uOld, uHead: mine.uHead, uMouth: mine.uMouth, uFeel: mine.uFeel, uSkinned: mine.uSkinned, uRings: mine.uRings, uSilk: mine.uSilk }); s.vertexShader = depthVertex; };
  depth.customProgramCacheKey = () => "lake-person";
  return { material, gauze, depth, u: mine };
}
