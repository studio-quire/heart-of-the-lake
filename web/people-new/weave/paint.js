// Silk: how it takes the light, and what's woven and sewn in it. Asked by word, i: 0 robe, 1 sleeves, 2 trim, 3 ribbon, 4 skirt; which picture that word
// has is uWoven's to know: x figure, y border, z ground (figures.js), w how near the figure's own colours are to the dye.
//   A figure is laid at q, in widths of its picture: across, 0 on the middle of a great one and another every half; up from the picture's foot, 0 to 1.
//   The great ones' middles are a third of the way up and they're .4 wide, so a width is two and a half times as wide as somebody wants one.
//   uBandArt is eight strips high: scroll, key, bloom, jewels, nothing, and the sea at a skirt's foot over the last three. A strip is eight times as long as high.
import * as THREE from "../../vendor/three/three.module.min.js";
import { dyes } from "../../people/dyes.js"; // not by way of person.js: that brings today's maker, which begins its worker as soon as it's here
import { wovenWith, alike } from "./figures.js";

export const PAINT = /* glsl */`
precision mediump sampler2DArray;
uniform sampler2D uBandArt, uFolds; uniform sampler2DArray uFigures, uGrounds; uniform vec4 uWoven[5]; uniform float uCame[10];
/** Gold thread, told from russet and vermilion silk by how much green it has. */
float threadOf(vec3 c) { return metalOf(c) * smoothstep(.30, .46, c.g / max(c.r, .01)); }
vec4 figure(int i, vec2 q, vec2 dx, vec2 dy) { vec4 a = textureGrad(uFigures, vec3(q.x + .25, 1. - q.y, uWoven[i].x), dx, dy); a.a *= uCame[int(uWoven[i].x + .5)] * step(0., q.y) * step(q.y, 1.); return a; }
/** The ground's own weave, in the cloth's colour: st in metres. */
float damask(int i, vec2 st, float px) { float near = 1. - smoothstep(.002, .009, px); return near <= 0. ? 0. : (textureGrad(uGrounds, vec3(st / .15, uWoven[i].z), vec2(px * 5., 0.), vec2(0., px * 5.)).r - .35) * near; }
/** Embroidery over a dyed ground: painted figures keep a painter's colours, somewhat toward the thread the wearer's other words give it. */
vec3 sewn(vec3 ground, vec4 art, vec3 thread, inout float gold) { float g = threadOf(art.rgb); gold = max(gold * (1. - art.a), g * art.a); float l = dot(art.rgb, LUM); vec3 c = mix(art.rgb, thread * (l * 1.25 + .06), .22 * (1. - g)); c = mix(c, ground * (.85 + .9 * l) + .05 * l, .75 * smoothstep(.02, .12, art.b - art.r)); return mix(ground, c, art.a); } // the drifting clouds, painted bluish, are of the cloth's own colour
/** A figure as it's to lie on silk c, which is changed round it: a little shade; or where the figure's own colours are nearly the dye's, a pale line, and it's paler too. */
vec4 raised(int i, vec2 q, vec2 dx, vec2 dy, inout vec3 c) {
  vec4 a = figure(i, q, dx, dy); vec2 g = max(abs(dx), abs(dy)); float round = figure(i, q + vec2(-.004, .006), vec2(max(g.x * 3., .020), 0.), vec2(0., max(g.y * 3., .020))).a, like = uWoven[i].w * mix(1., .3, smoothstep(.0045, .018, max(g.x, g.y))) /* from further off a pale line round everything is a paler cloth, and marigold was cream */; const vec3 pale = vec3(.86, .74, .52);
  vec3 off = sqrt(a.rgb) - sqrt(uDye[i]); a.rgb = mix(a.rgb, pale * (.12 + 1.9 * dot(a.rgb, LUM)), .80 * like * smoothstep(.62, .38, length(off))); /* only what's near it: a red carp stays red */ c = mix(c * (1. - .42 * round * (1. - like)), pale, .75 * like * smoothstep(.10, .45, round) * (1. - a.a)); return a; }
vec3 finish(vec3 c, float e, float wide, inout float gold) { float a = fwidth(e) * .8 + 1e-5, cord = 1. - smoothstep(.0042 * wide - a, .0042 * wide + a, e), fine = (1. - smoothstep(.0011 * wide, .0011 * wide + a, abs(e - .0092 * wide))) * (1. - smoothstep(.002, .006, a)), on = max(cord, fine) * wide / (wide + a * 130.); /* thinner than a pixel, it's only so much of one: at thirty metres everybody was edged in the same inch of gold */ gold = max(gold, on); return mix(c, GOLD * 1.1, on * .92); }
`;

/** After every part's own paint: cloth, by whichever piece it is (clothes/paint.js). Two-sided, and folded. */
export const CLOTH = /* glsl */`
void paintCloth(int k, vec3 N, vec3 V, bool back) {
  if (back) N = -N; vec3 c; float side = back ? -1. : 1., gold = 0., shade = 1., silk = 0., thin = .12, see = 1., px = length(fwidth(vT.xy)); vec2 st = vT.xy; vec3 X = normalize(vA), D = normalize(cross(X, N) + 1e-5);
  if (vFold.z != 0.) { vec4 f = texture(uFolds, vFold.xy); N = normalize(N - X * (f.r - .5) * vFold.z * side + D * (f.g - .5) * vFold.w * side); shade = mix(1., f.a * f.a, k == K_sleeve && vFold.y < .5 ? .5 : .9); }
  float afar = smoothstep(.004, .018, length(fwidth(vP))); shade = mix(shade, 1., .65 * afar);
  paintPiece(k, st, X, px, c, N, gold, shade, silk, thin, see); silk *= 1. - .5 * afar;
  // threads, near by; small wrinkles nobody sewed; and a slow change of tone
  float slub = 0.;
  #ifndef LOW
  float close = 1. - smoothstep(.0006, .004, px); slub = noise(st * vec2(900., 95.)).r + noise(st * vec2(90., 820.) + 3.).g - 1.; c *= 1. + slub * .12 * close + (noise(st * 9. + float(k - K_linen + 10)).r - .5) * .12;
  if (k != K_pleat && k != K_sash) { vec2 wq = st * vec2(26., 7.); float w0 = noise(wq).r; N = normalize(N + (X * (w0 - noise(wq + vec2(.35, 0.)).r) * .8 + D * (w0 - noise(wq + vec2(0., .35)).r) * .4) * (1. - smoothstep(.003, .02, px))); }
  if (k == K_sleeve) { vec2 wq = vec2(st.x * 9. + st.y * 5., st.y * 3.4 - st.x * 2.); float w0 = noise(wq).b, up = smoothstep(.55, .95, st.y); N = normalize(N + X * (w0 - noise(wq + vec2(.3, 0.)).b) * 2.6 * up); shade *= 1. - .30 * up * smoothstep(.55, .25, w0); } // slack creases across an upper arm
  #endif
  if (back) { lining(k, c, gold, silk); float white = k == K_linen ? 1. : facing(k); thin = mix(thin, .8, white); c *= mix(vec3(1.), vec3(1.04, 1.01, .98), white); } /* the inside of a collar's white edge, between it and a warm neck: one thickness of linen, with the day coming through. In plain shade it was a slip of grey card */
  // out from under the pavilion's roof (web/place/pavilion/plan.js): rain darkens whatever faces up and makes it shine, and snow lies on shoulders and laps
  float open1 = uSnow + uWet > .02 ? 1. - step(abs(vP.x + 7.), 8.) * step(abs(vP.z), 15.) : 0., rained = uWet * open1 * smoothstep(-.4, .6, N.y), snowed = uSnow <= .02 ? 0. : uSnow * open1 * .9 * smoothstep(.42, .80, N.y + (noise(st * 46.).r - .5) * .55 + (noise(st * 13. + 5.).g - .5) * .35); if (back) snowed = 0.;
  c *= 1. - .30 * rained; silk *= 1. + .7 * rained;
  float nl = dot(N, uSun), sun = sunAt(vP + N * (k == K_sleeve ? .030 : .012) /* or its own shadow lies on it in flecks, as close as a wedding's looked at */ + uSun * .11 * smoothstep(.15, .35, thin) * smoothstep(.15, -.15, nl), N) * cloudShade(vP.xz); /* light gets through one thickness of a thin sleeve, not through who's in it */ vec3 H = normalize(uSun + V), R = reflect(-V, N); c *= mix(mix(uDeep, vec3(.66, .61, .64), .65 * smoothstep(.30, .65, lum(c))), vec3(1.), clamp(shade, 0., 1.)); /* a pale silk's folds are a shadow and not a dye: under a low sun they were brown stripes, and white was khaki */ float open = mix(.62, 1.22, shade) * (1. - .55 * min(1., lum(keyC))); /* what the bright side gives is taken from the rest, so that a dye keeps its depth */
  vec3 flat1 = normalize(vN) * side, F = normalize(N + (N - flat1) * mix(1.5, -.35, afar)); /* folds, as deep as a painter would have them; from across the floor they're one cloth, not stripes of light and dark */ vec3 G = normalize(N + X * slub * .4), GR = reflect(-V, G); vec4 lamps = lampsFour(vP, N, G, GR, normalize(N + V), vec4(max(.25, thin * .8), .4, 0., 0.)); // G: how gold thread lies in it
  vec3 l = litBy(c, F, thin, open, sun * mix(.55, 1., shade), uLampC * lamps.x); l += c * (uSunC * sun * .10 * smoothstep(-.4, .3, nl) + skyOn(N) * uNight * .25 + glow(vP, N, .35) + keyOn(F, .15, sun) * mix(.35, 1.5, shade) + keyThrough(N, V) * thin * 1.6);
  l += (c * .7 + .20) * lined(flat1, V, .5) * 1.7;
  l += (c * .8 + .12 * lum(c)) * keyC * silk * shade * (.7 * pow(max(0., dot(F, normalize(key + V))), 7.) + .14 * pow(max(0., dot(N, normalize(key + V))), 30.)) * (1. - .6 * sun); /* broad and soft: a narrow one drew a bright line down every pleat under a low sun, and a violet skirt was pinstriped */
  // silk: a broad soft light across the thread and a narrower one, the colour of the dye going to white
  float nh = max(0., dot(N, H)), sh = (.16 * pow(nh, 5.) + .15 * pow(nh, 24.)) * smoothstep(-.05, .25, nl) * sun, f = pow(1. - max(0., dot(N, V)), 3.);
  l += (mix(c * 2.0, vec3(1.), .18) * uSunC * sh + mix(uHor, uZen, smoothstep(0., .8, R.y)) * (c * .6 + .025) * (.20 + mix(.8, .25, smoothstep(.55, .15, uSun.y)) * f) * smoothstep(-.3, .5, R.y)) * silk * mix(.4, 1., shade); l += (c * .8 + .06) * edge(N, V, sun) * 1.4;
  // full sun washes a strong dye as it does the painted land behind it, and leaves it whole in the folds
  float top = max(c.r, max(c.g, c.b)), strong = (top - min(c.r, min(c.g, c.b))) / max(top, .02); l = mix(l, lum(l) * vec3(1.12, 1., .74), .14 * smoothstep(.55, 1., strong) * smoothstep(.10, .8, max(nl, 0.) * sun) * smoothstep(.08, .4, lum(l))); l += mix(c, vec3(.5), .15) * uLampC * lamps.w * SHINES * .45 * silk;
  if (gold > .01) l = mix(l, metal(GOLD, vP, G, GR, sun, uLampC * lamps.y, uLampC * lamps.z) * mix(.55, 1.05, shade), gold * .9);
  if (snowed > 0.) { l = mix(l, vec3(.84, .88, .94) * (skyOn(N) * open + uSunC * sun * max(0., nl)), snowed); see = mix(see, 1., snowed); }
  if (k == K_sleeve && uGauze > .5 || k == K_water || k == K_shawl) { see = 1. - pow(1. - min(see, .97), 1. / max(abs(dot(N, V)), .3)); see = mix(mix(see, 1., gold * .6), 1., k == K_shawl ? 0. : uFlat); } else see = 1.; give(l, see);
}`;

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1) /* a may be the greater */; return t * t * (3 - 2 * t); };
const light = (c) => 0.3 * c.r + 0.55 * c.g + 0.15 * c.b;
/** Five words put on. */
export function setWords(u, words) {
  const { dye, thread } = dyes(words); words.forEach((w, i) => { const l = light(dye[i]), d = u.uDye.value[i].copy(dye[i]).lerp(new THREE.Color(l * 1.05, l, l * 0.92), 0.05) /* as plants dye silk */, more = 0.8 * smooth(0.28, 0.5, l) * smooth(0.6, 0.25, (Math.max(d.r, d.g, d.b) - Math.min(d.r, d.g, d.b)) / Math.max(d.r, d.g, d.b)); for (const k of ["r", "g", "b"]) d[k] = clamp(d[k] + (d[k] - l) * more, 0.02, 0.95); /* pale silks are told apart by a breath of colour, and lamplight took it: moonstone, shell and chalk were one cream */ u.uThread.value[i].copy(thread[i]); u.uWoven.value[i].set(...wovenWith(w), alike(w, u.uDye.value[i])); });
}
