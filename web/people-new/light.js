// What every part of the paint shares: what's known of a point, whose colours these are, how the place's light falls (place/gl.js has the light itself).
// GLSL, put together by paint.js.
import { COMMON, LIGHT } from "/place/gl.js";
import { DEFINES } from "./kinds.js";

export const SHARED = DEFINES + COMMON + LIGHT + /* glsl */`
out vec4 o; in vec3 vP, vN, vA, vQ; in vec4 vT, vFold; in vec2 vS; flat in int vKind;
uniform sampler2D uStrands; uniform vec3 uDye[5], uThread[5], uFlesh, uHair; uniform vec3 uKey, uKeyC, uDeep, uFlash, uFlashC; uniform float uGrey, uHard, uFlat; // five words: robe, sleeves, trim, ribbon, skirt; flat: seen from too far for gauze
const vec3 LUM = vec3(.3, .55, .15), GOLD = vec3(.74, .46, .15), WHITE = vec3(.66, .63, .61);
float line(float d, float w) { float a = fwidth(d) + 1e-6; return 1. - smoothstep(w - a * .5, w + a, abs(d)); }
// A low sun behind somebody draws a bright edge round them, a little even where they stand in shade.
vec3 edge(vec3 N, vec3 V, float sun) { return uSunC * pow(1. - max(0., dot(N, V)), 3.5) * smoothstep(.35, 1., dot(-V, uSun) * .5 + .5) * mix(.10, .34, sun) * smoothstep(.75, .25, uSun.y); }
// The bright side, here: by day the sky's (place/light.js, onPeople), by night the pavilion's, from wherever they stand. Found once for each point, before anything's painted (paint.js).
vec3 key, keyC;
void findKey(vec3 P) { vec3 d = vec3(0., 4.5, 0.) - P; float m = dot(d, d); key = normalize(mix(uKey, d / sqrt(m), uNight)); keyC = uKeyC + uNight * vec3(1., .62, .32) * .62 / (1. + m / 260.); }
// A painter's own edge: while the sun's low, and by night, whatever turns away toward the bright side is lined with gold, wherever it is.
vec3 lined(vec3 N, vec3 V, float thin) { float low = smoothstep(.62, .20, uSun.y) * (1. - uNight), f = 1. - max(0., dot(N, V)); return (vec3(1., .70, .36) * lum(uSunC) * low + keyC * uNight * .9) * smoothstep(.58 + thin * .18, .84 + thin * .08, f) * smoothstep(-.25, .55, dot(N, normalize(vec3(key.x, .75 * length(key.xz) + 1e-3, key.z)))); }
// Its light on whatever turns toward it, softly; less where the sun itself is, which has done it already. And a photographer's lamp.
vec3 keyOn(vec3 N, float wrap, float sun) { float d = max(0., (dot(N, key) + wrap) / (1. + wrap)); return keyC * d * d * (1. - .6 * sun) + uFlashC * max(0., (dot(N, uFlash) + .4) / 1.4); }
// The same light come through something thin to whoever's on its other side: most when they look toward it.
vec3 keyThrough(vec3 N, vec3 V) { return keyC * (.35 * max(0., .25 - dot(N, key)) + .65 * pow(max(0., dot(-V, key) * .5 + .5), 3.)); }
// By night the pavilion glows on whoever is near it, wherever its lanterns are.
vec3 glow(vec3 P, vec3 N, float wrap) { vec3 d = vec3(0., 4., 0.) - P; float m = dot(d, d); return vec3(1., .56, .24) * uNight * .52 * max(0., (dot(N, d) / sqrt(m) + wrap) / (1. + wrap)) / (1. + m / 260.); }
// The lanterns on something from four sides at once, each as lampsOn (place/gl.js) has it, times uLampC: one walk round them rather than four, which is most of a second to build.
vec4 lampsFour(vec3 P, vec3 a, vec3 b, vec3 c, vec3 d, vec4 wrap) {
  if (uLampOn <= .001) return vec4(0.); vec4 r = vec4(0.);
  #ifdef LOW
    const int LAMPS = 7;
  #else
    const int LAMPS = 14;
  #endif
  for (int i = 0; i < LAMPS; i++) { vec4 L = uLamps[i]; if (L.w == 0.) continue; vec3 to = L.xyz - P; float m = dot(to, to), R = L.w * L.w; if (m > R) continue; float f = 1. - m / R; r += (L.w < 0. ? uPaper : 1.) * f * f / (m + .5) * max(vec4(0.), (vec4(dot(a, to), dot(b, to), dot(c, to), dot(d, to)) / sqrt(m) + wrap) / (1. + wrap)); }
  return r * uLampOn * 3.2; }
#ifdef LOW
#define SHINES 0.
#else
#define SHINES .8
#endif
/** lit (place/gl.js) by lanterns already added up. */
vec3 shadeOn(vec3 N) { vec3 K = skyOn(N); return mix(K, vec3(1.15, .985, .80) * lum(K), .55 * smoothstep(.62, .20, uSun.y) * (1. - uNight)); } // the shade of a low sun is ochre, not grey
vec3 litBy(vec3 c, vec3 N, float thin, float open, float sun, vec3 lamps) { float d = dot(N, uSun); return (c * max(0., d) * (1. - thin * .35) + thin * pow(max(c, 0.), vec3(1.15)) * max(0., -d * .75 + .12) * vec3(1.08, 1.02, .85)) * uSunC * sun + c * (shadeOn(N) * open + lamps); }
/** Metal. R: the way it mirrors; on, seen: the lanterns on it, and seen in it. */
vec3 metal(vec3 c, vec3 P, vec3 N, vec3 R, float sun, vec3 on, vec3 seen) { float s = max(0., dot(R, uSun)); vec3 around = mix(uBounce * .55, mix(uHor, uZen, smoothstep(.0, .8, R.y)) * .85, smoothstep(-.25, .25, R.y)); return c * (around + uSunC * sun * (.30 * max(0., dot(N, uSun)) + 1.2 * pow(s, 14.) + 1.6 * pow(s, 90.)) + on * 1.2 + seen * SHINES + glow(P, N, .4) * 1.5 + glow(P, R, 0.)); }
float metalOf(vec3 c) { return smoothstep(.45, .85, (c.r - c.b) / max(c.r, .01)) * smoothstep(.22, .45, c.r) * smoothstep(-.02, .06, c.r - c.g); }
void give(vec3 c, float a) { float l = lum(c); c *= mix(1., (.62 + (l - .62) * .42) / max(l, 1e-4), step(.62, l)); /* full sun on white silk keeps its folds */ o = vec4(airOver(c, vP, cameraPosition), a); }
`;
