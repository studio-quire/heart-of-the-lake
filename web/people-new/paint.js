// How everybody is painted. Four small shaders, for skin, for what's worn on it (hair, jewels), for cloth, and a plain one for the whole of somebody: what
// the lake mirrors, what throws a shadow, and how somebody looks till the other three are built. They're put together here from each part's own: a VERTEX, where
// its points go, and a PAINT, what colour they are. Which part a point belongs to goes by its kind (kinds.js).
//   They were one, and it took a graphics driver 4.4 s, since what it takes grows faster than the shader does; four small ones are built side by side, in
//   less than a second.
import * as THREE from "../vendor/three/three.module.min.js";
import { U, quality } from "/place/gl.js";
import { NET, DEFINES, PARTS } from "./kinds.js";
import { SKIRT, CAPE, SHAWL, WATER, HAIR, SLEEVE } from "./nets.js";
import { SHARED } from "./light.js";
import * as faces from "./faces/paint.js";
import * as hands from "./hands/paint.js";
import * as hair from "./hair/paint.js";
import * as jewels from "./jewels/paint.js";
import * as clothes from "./clothes/paint.js";
import * as weave from "./weave/paint.js";
import { WOVEN } from "./weave/figures.js";
import { PLAIN } from "./plain.js";

const PRECISE = "precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow; precision highp sampler3D; precision highp sampler2DArray;\n";
/** A smooth sheet through a net at `on`, and which way it runs there: its knots, with those round its edge, are in the pose (nets.js). */
const SHEET = /* glsl */`
vec3 sP, sU, sV;
void sheet(vec2 on, bool ring, ivec3 g) {
  int i = int(floor(on.x)), j = int(min(floor(on.y), float(g.y - 2))); float s = on.x - float(i), t = on.y - float(j), s1 = 1. - s, t1 = 1. - t;
  vec4 bu = vec4(s1*s1*s1, 3.*s*s*s - 6.*s*s + 4., -3.*s*s*s + 3.*s*s + 3.*s + 1., s*s*s) / 6., du = vec4(-s1*s1, 3.*s*s - 4.*s, -3.*s*s + 2.*s + 1., s*s) / 2., bv = vec4(t1*t1*t1, 3.*t*t*t - 6.*t*t + 4., -3.*t*t*t + 3.*t*t + 3.*t + 1., t*t*t) / 6., dv = vec4(-t1*t1, 3.*t*t - 4.*t, -3.*t*t + 2.*t + 1., t*t) / 2.;
  ivec4 I = ivec4(i - 1, i, i + 1, i + 2), J = clamp(ivec4(j - 1, j, j + 1, j + 2), -1, g.y) + 2; I = g.z + (ring ? (I + g.x) % g.x : clamp(I, -1, g.x));
  sP = sU = sV = vec3(0.); for (int b = 0; b < 4; b++) { vec3 k0 = texelFetch(uPose, ivec2(I.x, J[b]), 0).xyz, k1 = texelFetch(uPose, ivec2(I.y, J[b]), 0).xyz, k2 = texelFetch(uPose, ivec2(I.z, J[b]), 0).xyz, k3 = texelFetch(uPose, ivec2(I.w, J[b]), 0).xyz, r = k0 * bu.x + k1 * bu.y + k2 * bu.z + k3 * bu.w; sP += bv[b] * r; sU += bv[b] * (k0 * du.x + k1 * du.y + k2 * du.z + k3 * du.w); sV += dv[b] * r; } }
`;
const g = ({ cols, rows, at }) => `ivec3(${cols}, ${rows}, ${at})`, arm = (N, s) => g({ ...N, at: N.at[s] });
/** Where the points of some parts go. The net is chosen first and the sheet through it laid once, whichever it is. */
const vertex = ({ flesh, worn, cloth, plain }) => /* glsl */`${PRECISE}${DEFINES}
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform highp sampler2D uPose; uniform float uRings; uniform vec3 uSway; in vec3 position; in vec4 normal, more, tex, bones, weights; in vec2 stuff;
out vec3 vP, vN, vA, vQ; out vec4 vT, vFold; out vec2 vS; flat out int vKind; // vQ: where on the face, mm; vA: across the cloth, or along the hair; vS: open, neck
mat4 bone(float i) { int x = int(i + .5) * 3; vec4 a = texelFetch(uPose, ivec2(x, 0), 0), b = texelFetch(uPose, ivec2(x + 1, 0), 0), c = texelFetch(uPose, ivec2(x + 2, 0), 0); return mat4(a.x, b.x, c.x, 0., a.y, b.y, c.y, 0., a.z, b.z, c.z, 0., a.w, b.w, c.w, 1.); }
${worn || cloth ? SHEET : ""}${flesh || worn ? (plain ? "#define STILL\n" : "") + faces.VERTEX : ""}${worn ? hair.VERTEX : ""}${cloth ? clothes.VERTEX : ""}
void main() {
  int all = int(stuff.x * 65535. + .5), net = all / 64, skin = int(stuff.y * 65535. + .5) - 1; vKind = all % 64; vT = tex; vFold = vec4(0.); vS = vec2(more.w, 0.); vQ = vec3(0.); vec3 P, N, A = vec3(1., 0., 0.);
  ${worn || cloth ? `if (net > 0) {
    ivec3 g = ${g(HAIR)}; vec2 on = position.xy; ${cloth ? `if (net >= ${NET.waterL} && uSilk < .02) { gl_Position = vec4(2., 2., 2., 1.); return; }
    if (net == ${NET.skirt}) g = ${g(SKIRT)}; else if (net == ${NET.cape}) g = ${g(CAPE)}; else if (net == ${NET.shawl}) g = ${g(SHAWL)}; else if (net == ${NET.sleeveL}) g = ${arm(SLEEVE, "L")}; else if (net == ${NET.sleeveR}) g = ${arm(SLEEVE, "R")}; else if (net == ${NET.waterL}) g = ${arm(WATER, "L")}; else if (net == ${NET.waterR}) g = ${arm(WATER, "R")};
    if (net == ${NET.sleeveL} || net == ${NET.sleeveR}) on = clamp(on, vec2(0.), vec2(g.xy - 1));` : ""}
    sheet(on, net == ${NET.skirt}, g); vec3 n = normalize(cross(sV, sU) + vec3(1e-6, 0., 0.));
    ${[cloth && `if (net == ${NET.skirt}) { onHung(g, 1. / 16., n, P, N, A); if (more.z > .5) onLining(ivec2(${SKIRT.at}, ${SKIRT.rows + 3}), P, N, A); } else if (net == ${NET.cape}) onHung(g, 1. / 24., n, P, N, A); else if (net == ${NET.sleeveL} || net == ${NET.sleeveR}) onArm(on, n, P, N, A); else if (net == ${NET.shawl}) { P = sP; A = normalize(sU); pleats(on.x, on.y, sU, sV, n, P, N); } else if (net != ${NET.hair}) onStrip(n, P, N, A);`, worn && "onFall(n, P, N, A);"].filter(Boolean).join(" else ")}
  } else` : ""} ${worn ? "if (tex.w > 99. && tex.w - 99.5 > uRings) { gl_Position = vec4(2., 2., 2., 1.); return; } else // a ring not given yet (hands/)" : ""}
  { // on their bones
    vec3 p = position, turned = vec3(0.); ${flesh || worn ? "float swing = 0.; if (skin >= 40000) { swing = float(skin - 40000) / 1000.; skin = -1; } /* a lock let go: how far it goes its own way (person.js, uSway) */ if (skin >= 0) { float lid = tex.z; onFace(skin, lid, p); if (vKind < K_hair) turned = aged(skin, 1).xzy * vec3(2., 2., -2.); if (vKind == K_skin) { vT.z = smoothstep(.0, .06, -lid); } }" : ""}
    vec4 own = bones * 255.; mat4 b = bone(own.x) * weights.x + bone(own.y) * weights.y + bone(own.z) * weights.z + bone(own.w) * weights.w; P = (b * vec4(p, 1.)).xyz${flesh || worn ? " + uSway * swing" : ""}; N = mat3(b) * (normal.xyz + turned); A = mat3(b) * (vKind == K_hair || vKind == K_beard ? more.xyz : vec3(1., 0., 0.));
    ${flesh ? "if (vKind == K_skin) { vS.y = tex.w; vFold.xyz = mat3(modelMatrix) * (mat3(b) * vec3(vQ.x - 31.5 * sign(vQ.x), vQ.z + 8., 34. - vQ.y)); /* out from the middle of the eye */ } if (vKind == K_hand || vKind == K_bare) vQ = more.xyz;" : ""}
    ${cloth ? "if (vKind == K_sleeve) { vec3 l = normalize(mat3(b) * more.xyz); A = normalize(cross(l, N)); vFold = vec4(.002, .502, 0., 0.); /* where the folds begin, and none: a triangle from another part of the picture to them would show every fold on the way */ }" : ""}
  }
  N = normalize(N); vec4 w = modelMatrix * vec4(P, 1.); vP = w.xyz; vN = mat3(modelMatrix) * N; vA = mat3(modelMatrix) * A; vec4 e = viewMatrix * w; gl_Position = projectionMatrix * e;
  ${cloth && !plain ? `if (vKind == K_shawl) { vec4 near = projectionMatrix * vec4(e.xyz * (1. - nearer(position.x) / length(e.xyz)), 1.); gl_Position.z = near.z / near.w * gl_Position.w; } // as if it lay a little nearer: a pleat that dips into the sleeve or skirt beneath it isn't cut to splinters there` : ""}
}`;

const FIRST = PRECISE + "uniform vec3 cameraPosition;\n" + SHARED, main = (s) => `\nvoid main() { int k = vKind; vec3 N = normalize(vN), V = normalize(cameraPosition - vP); bool back = !gl_FrontFacing; findKey(vP); ${s} }`;
const SHADERS = {
  flesh: [vertex({ flesh: true }), FIRST + hair.SHEET_AT + faces.PAINT + hands.PAINT + main(/* glsl */`if (back) N = -N; bool hand = k == K_hand || k == K_bare;
  float sun = sunAt(vP + N * .028, N) * cloudShade(vP.xz), open = .95, h = 0., gloss = 0., a = 1.; // from a little off the skin, so that no stray lock draws a line across a face
  vec3 c = vec3(0.), l, spark = vec3(0.), lamps = lampsOn(vP, N, .55); if (hand) c = handAt(k, N, gloss); else if (k == K_eye) c = eyeAt(N, V, lamps, spark); else if (k != K_lash) { open = 1.; c = skinAt(k, V, back, N, sun, open, h); }
  if (k == K_lash) l = lashAt(N, sun, a);
  else { l = onSkin(c, vP, N, V, sun, open, lamps) + gloss * uSunC * sun * .10 * pow(max(0., dot(N, normalize(uSun + V))), 40.); if (k == K_eye) l += spark; else if (!hand) l = after(k, l, c, h, N, sun, lamps); }
  give(l, a);`)],
  worn: [vertex({ worn: true, cloth: true }) /* a tassel hangs on the skirt */, FIRST + hair.SHEET_AT + hair.PAINT + jewels.PAINT + main("if (k < K_gold) paintHair(k, N, V); else paintJewel(k, back ? -N : N, V);")],
  cloth: [vertex({ cloth: true }), FIRST + weave.PAINT + clothes.PAINT + weave.CLOTH + main("paintCloth(k, N, V, back);")],
  plain: [vertex({ flesh: true, worn: true, cloth: true, plain: true }), FIRST + hair.SHEET_AT + PLAIN + main("paintPlain(k, N, V, back);")],
};

/** One person's: `solid`, and `inner` and `sheer` (gauze, its two sides) for each part, `plain`, the `shadow` they throw, and u, everything about them that can be set. */
export function paint(shared, face, moving) {
  const u = (value) => ({ value }), five = () => u(Array.from({ length: 5 }, () => new THREE.Color())), own = { uPose: u(null), uRoom: u(0.07), uSilk: u(0), uRings: u(0), uHands: u(new THREE.Vector2()), uDye: five(), uThread: five(), uWoven: u(Array.from({ length: 5 }, () => new THREE.Vector4())), uFlesh: u(new THREE.Color()), uHair: u(new THREE.Color()), uGrey: u(0), uHard: u(0), uGauze: u(0), uSway: u(new THREE.Vector3()), ...faces.own(u, face, moving) };
  const share = { ...U, ...WOVEN, ...own, ...Object.fromEntries(Object.entries(shared).map(([k, t]) => [k, u(t)])) }, defines = quality.low ? { LOW: 1 } : {};
  // Raw, so that three.js knows a program by its words alone: otherwise it builds another whenever the lights about it change, as they do between the lake and a shadow.
  const of = (name, uniforms, more) => new THREE.RawShaderMaterial({ name, glslVersion: THREE.GLSL3, userData: { both: true }, uniforms: { ...share, ...uniforms }, defines, vertexShader: SHADERS[name][0], fragmentShader: SHADERS[name][1], side: THREE.DoubleSide, ...more });
  const each = (uniforms, more) => Object.fromEntries(PARTS.map((name) => [name, of(name, uniforms, more)]));
  return { solid: each({ uFlat: u(1) }, { alphaToCoverage: true }), inner: each({ uFlat: u(0) }, { transparent: true, side: THREE.BackSide }), sheer: each({ uFlat: u(0) }, { transparent: true, side: THREE.FrontSide }) /* gauze's far side first and then its near one, or whichever triangle came first hid the other, in wedges */, plain: of("plain", { uFlat: u(1), uBlind: u(0) }), shadow: of("plain", { uFlat: u(1), uBlind: u(1), uNearS: u(null), uFarS: u(null) }) /* it can't look at the map it's being drawn on */, u: own };
}
