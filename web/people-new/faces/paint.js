// Skin and all that's in a face. What a painter drew comes from pictures; the light's laid softly on it. The face moves in the vertex shader, by the
// shared skin's ways of moving (load.js, `moves`).
import * as THREE from "../../vendor/three/three.module.min.js";
import { choice } from "../shape.js";
import { MOVES_WIDE } from "../load.js";

export const VERTEX = /* glsl */`
uniform highp sampler2D uWays; uniform vec3 uEyes; uniform float uMm, uShut, uOld; uniform vec4 uMoveA, uMoveB; uniform vec3 uBig[7];
vec4 way(int i, int k) { int t = i * 9 + k; return texelFetch(uWays, ivec2(t % ${MOVES_WIDE}, t / ${MOVES_WIDE}), 0); }
vec3 go(int i, int k) { return way(i, k + 2).xyz; }
vec4 aged(int i, int k) { return way(i, k) * uOld; } // how far they've gone from youth: mm, and how a lid shuts; then which way it faces
vec3 felt(int i) { return go(i, 0) * uBig[0] * uMoveA.x + go(i, 1) * uBig[1] * uMoveA.y + go(i, 2) * uBig[2] * uMoveA.z + go(i, 3) * uBig[3] * uMoveA.w + go(i, 4) * uBig[4] * uMoveB.x + go(i, 5) * uBig[5] * uMoveB.y + go(i, 6) * uBig[6] * uMoveB.z; }
// A point p that goes with point i of the shared skin: older, its lid shut, as they feel. lid: how far that lid turns, and after, how far it has.
// Shutting, an upper lid comes a little forward, over the lower, which goes back a little, and the eye too: between its points a lid is flat, and would let the eye through.
void onFace(int i, inout float lid, inout vec3 p) {
  vec3 q = (p - uEyes) / uMm; q = vec3(q.x, -q.z, q.y); vec4 gone = aged(i, 0); q += gone.xyz; 
  lid = vKind == K_skin || vKind == K_lash || vKind == K_rim ? (lid + gone.w) * uShut : 0.; if (vKind == K_lash && vT.y < .55) lid += min(1., uShut * 2.5) * mix(.02, -.065, smoothstep(.55, .85, uShut)) * (length(q - vec3(31.5 * sign(q.x), 0., 0.)) - 15.6); /* its lashes stay up till it's well down, and then hang over the cheek: between the two they'd point straight at whoever's looking, and there'd be no line to the eye */ { float c = cos(lid), s = sin(lid); q.yz = vec2(q.y * c + q.z * s, q.z * c - q.y * s) * (1. + .065 * smoothstep(.0, .45, -lid) - .06 * smoothstep(.0, .08, lid) * smoothstep(.5, .9, uShut)); }
  if (vKind == K_eye) { vec3 mid = vec3(31.5 * sign(q.x), 0., 0.); q = mid + (q - mid) * (1. - .10 * uShut * uShut); }
  vQ = q;
  #ifndef STILL
  q += felt(i);
  #endif
  p = uEyes + uMm * vec3(q.x, q.z, -q.y); }
`;

export const PAINT = /* glsl */`
uniform sampler2D uSkinMap, uSkinOld, uPaints; uniform highp vec4 uMoveA; uniform vec4 uMark; uniform float uFreckled; uniform vec3 uTone, uToneOld, uIris, uFeel; uniform vec4 uGaze; uniform float uBeard, uWorn, uLash, uBare; // feel: blush, wet, -
// Somebody's own colour over how their face was painted: what's in the painting is taken as so much lighter or redder than its own skin (seen), and
// put on theirs. Lines are pressed a little, as ink is; on the very fair they go rosy rather than grey, and a blush no redder than a blush.
vec3 flesh(vec3 seen, float neck) {
  float l = max(dot(seen, LUM), 1e-3), pale = smoothstep(.22, .62, dot(uFlesh, LUM)); vec3 hue = seen / l; hue = mix(hue, vec3(1.), mix(.04, .14, pale)); hue *= mix(vec3(1.), vec3(1.06, .97, .97), pale * smoothstep(1.0, 1.10, hue.r));
  float ink = pow(l, l < 1. ? mix(1.50, 1.95, pale) - .55 * smoothstep(0., .5, neck) /* a throat's cords are only hinted at, or everybody's straining */ + uWorn * mix(.75, -.45, smoothstep(0., .5, neck)) : .8); return uFlesh * hue * ink * mix(vec3(1.), vec3(1.10, .97, .90), pale * smoothstep(.95, .45, l)); }
// What they've painted on it (uMark: which, and its colour). On the brow: three petals and a seed, a pearl, a young moon. Rouge at the outer corners of the eyes,
// with two small marks. For the stage, white with rose from the lids down the cheeks, black and red; whoever they are beneath, only the paint is seen.
vec3 painted(vec3 c, inout float h, vec2 at) {
  vec4 p = texture(uPaints, (at * 1024. - vec2(170., 30.)) / 684.); vec2 q = vec2(vQ.x, vQ.z); float aa = max(length(fwidth(q)) * .6, .08), ax = abs(q.x), own = lum(uFlesh);
  c = mix(c, c * mix(vec3(.60, .36, .24), vec3(.52, .42, .36), smoothstep(.3, .1, own)), min(1., p.a * 1.5) * uFreckled); if (uMark.x < .5) return c;
  if (uMark.x < 3.5) { vec2 m = q - vec2(0., 32.); float on = 0.; vec3 dye = uMark.yzw;
    if (uMark.x < 1.5) { for (int i = -1; i <= 1; i++) { float a = float(i) * .66; vec2 d = vec2(sin(a), cos(a)), w = m + vec2(0., 3.2); w = vec2(dot(w, vec2(d.y, -d.x)), dot(w, d)); float k = clamp(w.y / (i == 0 ? 10. : 7.8), 0., 1.), in1 = smoothstep(aa, -aa, abs(w.x) - 2.1 * sin(3.1416 * pow(k, .72))) * step(0., w.y) * step(k, .999); on = max(on, in1); dye *= 1. - .16 * in1 * smoothstep(.5, .0, abs(w.x)); }
      float seed = smoothstep(aa, -aa, length(m + vec2(0., 5.6)) - .95); dye = mix(dye, vec3(.72, .42, .10), seed); on = max(on, seed); }
    else if (uMark.x < 2.5) { float r = length(m); on = smoothstep(aa, -aa, r - 2.3); dye *= mix(.62, 1.15, smoothstep(2.4, .0, length(m - vec2(-.6, .7)))); c *= 1. - .25 * smoothstep(3.4, 2.2, length(m + vec2(0., .7))) * (1. - on); }
    else { on = smoothstep(aa, -aa, length(m) - 5.) * smoothstep(-aa, aa, length(m - vec2(0., 2.1)) - 4.3); }
    return mix(c, dye, on * .94); }
  float wash = exp(-pow((ax - 40.) / 13., 2.) - pow((q.y - 3.5 - (ax - 31.) * .24) / 8., 2.)), dots = 0.; for (int i = 0; i < 2; i++) dots = max(dots, smoothstep(aa, -aa, length(vec2(ax, q.y) - vec2(47. + float(i) * 2.8, -9. - float(i) * 4.4)) - 1.05 + .2 * float(i)));
  if (uMark.x < 4.5) return mix(mix(c, uMark.yzw * mix(.45, 1., smoothstep(.08, .5, own)) + c * vec3(.25, .0, .0), wash * mix(.58, .5, smoothstep(.1, .5, own))), uMark.yzw * mix(.5, .75, smoothstep(.1, .5, own)), dots * .9);
  float seen = lum(c) / max(own, .02), white = smoothstep(.615, .575, at.y + .05 * smoothstep(.1, .3, abs(at.x - .5))) * smoothstep(1.35, 1.05, abs(at.x - .5) * 3.4) * smoothstep(.045, .075, at.y); vec3 base = vec3(.80, .745, .70) * mix(1., clamp(seen, .3, 1.15), .72);
  base = mix(base, uMark.yzw * vec3(1.05, .9, .95) * mix(1., clamp(seen, .4, 1.1), .6) + vec3(.02, .0, .01), p.g * .82); base = mix(base, uMark.yzw * .92 * clamp(seen, .35, 1.2), p.r * .95); base = mix(base, vec3(.014, .010, .010), smoothstep(.18, .62, p.b) * .96); h *= 1. - white * step(at.y, .22) * step(.075, at.y) * step(abs(at.x - .5), .28); /* their own brows are under it */
  return mix(c, base, white * .96); }
float gilt = 1.; // how much of that gold line a place on the face takes: none by the wings of the nose and the corners of the mouth, where it looks like a ring worn there
// Skin as it's painted here: one soft edge between light and shade, warm where it turns; gold light on it paler than on other things; and in shade
// still a side toward the light and a side away from it, or a face goes flat.
/** How far somebody's among the darkest: ebony wholly, umber by half, chestnut and all the rest not at all. */
float darkest() { return 1. - smoothstep(.03, .12, lum(uFlesh)); }
vec3 onSkin(vec3 c, vec3 P, vec3 N, vec3 V, float sun, float open, vec3 lamps) {
  float nl = dot(N, uSun); sun = mix(1., sun, smoothstep(.02, .42, nl)); /* where skin turns from the sun it darkens by itself, softly: its own thrown shadow began there with a hard edge */ float d = smoothstep(-.18, .62, nl) * mix(.74, 1., max(0., nl)), s = mix(.16, 1., sun); vec3 S = mix(uSunC, vec3(lum(uSunC)) * vec3(1.09, .985, .92), mix(.5, .72, smoothstep(.3, .7, uSun.y))), K = skyOn(N); K = mix(K, vec3(lum(K)) * mix(vec3(1.09, .99, .93), vec3(1.20, .985, .82), smoothstep(.55, .15, uSun.y) * (1. - uNight)), mix(.5, .8, smoothstep(.55, .15, uSun.y)));
  float side = dot(N, normalize(vec3(uSunAt.x, .30, uSunAt.z) + 1e-4)); K *= mix(vec3(.72, .70, .76), vec3(1.34, 1.27, 1.14), mix(smoothstep(-.55, .85, side), .62, .5 * uNight)); /* by night the lanterns are all round them, and one hard side made the gentle gaunt */ float face = vKind == K_eye ? 1. : lum(uFlesh); /* what's given to dark skin so that it's read isn't for its eyes, or they burn in it */ float deep = 1. - smoothstep(.03, .17, face); float dark = vKind == K_eye ? 0. : darkest(), low = smoothstep(.55, .15, uSun.y) * (1. - uNight); K *= 1. + (.55 + .45 * uNight) * deep * (1. - low) + .35 * dark * low; // the darkest have more of what the whole sky gives, or their faces go out at noon under it and by night; and more of a shine, which is what a dark face is read by
  vec3 lit1 = keyOn(N, .3 + .35 * uNight, sun); float pale = smoothstep(.27, .64, face), away = 1. + mix(.55, .10, pale) * smoothstep(.55, .15, uSun.y) * (1. - uNight) * smoothstep(.2, -.7, dot(N, key)); // turned from a low sun, a face has what the bright land gives back; the fair hardly, or there are no bones in them, and they look like children
  vec3 l = S * d * s * .92 + K * (1. - .38 * min(1., lum(lit1))) * away * open * mix(1.42, 1.66, smoothstep(.55, .15, uSun.y)) + mix(uBounce, uShade, .4) * .14; l += S * s * vec3(.20, .045, .012) * smoothstep(-.35, .05, nl) * (1. - smoothstep(.10, .55, nl));
  vec3 H = normalize(uSun + V); float f = pow(1. - max(0., dot(N, V)), 3.);
  l += lamps * 1.2 + K * uNight * .6 + glow(P, N, .5) + lit1 * .85; l = mix(l, vec3(lum(l)) * mix(vec3(1.05, .995, .945), vec3(1.15, .985, .82), smoothstep(.55, .15, uSun.y) * (1. - uNight)), .62 * pale); gilt *= 1. - .85 * smoothstep(0., .4, vS.y); vec3 here = l - S * d * s * .92; /* all but the sun */ float much = lum(c) * lum(l); l /= 1. + mix(1.2, .82, pale) * max(0., much - mix(.26, .33, pale)); // the fair keep their faces in full sun, and stay fair: porcelain isn't gold
  // What the darkest skin is read by isn't the light that sinks into it but what its surface gives back, about as much again: from whatever light there is here, sky or lamps or a lit room, as if it came from
  // high on their brighter side, so that brow, nose, cheekbone and lip stand out wherever they are. Warm, or it's ash. The sun and the key have their own, below. (Before, they alone did, and out of both a dark face went flat.)
  vec3 sheen = vec3(0.); if (dark > 0. && vKind != K_eye && vKind != K_mouth && vKind != K_teeth) {
    vec3 side = normalize(vec3(-V.z, 0., V.x + 1e-4)); float n = max(0., dot(N, normalize(V * 1.35 + vec3(0., .8, 0.) + side * .55 * clamp(dot(side, key) * 4., -1., 1.))));
    sheen = here * mix(vec3(1.), uFlesh / max(lum(uFlesh), 1e-4) /* the far figures are made with skin of no colour at all */, .7) * dark * (.055 * pow(n, 9.) + .05 * pow(n, 45.)); }
  return c * l + sheen + (vKind == K_eye ? 0. : 1.) /* an eye has its spark and no more, or its iris is under a haze */ * (S * sun * smoothstep(0., .3, nl) * ((.022 + .03 * deep) * pow(max(0., dot(N, H)), 14.)) + (keyC + lamps * .5) * deep * .045 * pow(max(0., dot(N, normalize(key + V))), 12.) + K * f * .035) + (c + .03) * edge(N, V, sun) * vec3(1., .82, .62) * .9 + (c + .02) * lined(N, V, .2) * smoothstep(-.10, .55, N.y) * .55 * gilt; // under a jaw and down a neck it was a wire of light, where nothing lit them
}
// The eye, as an illustrator has it: a dark shape first, lid and iris together, and only then a white. From three metres it's the shape that's seen, so nothing in it may be lighter than the cheek it
// lies in, or it glows: whoever was asked, that was what they found uncanny. So the lid's shade lies over the upper half, the iris is deep, with a little of its
// colour low in it where light comes through, whites are so much lighter than the skin round them, a little over twice on the darkest, and hardly at all on the fair, and one spark, no brighter than what there is here to be mirrored.
vec3 eyeAt(inout vec3 N, vec3 V, vec3 lamps, out vec3 spark1) {
    float own = lum(uFlesh), shut = smoothstep(.12, .75, uGaze.z); vec2 e = (vT.xy - .5) * 32., q = e - uGaze.xy; float r = length(q), aa = max(fwidth(r), .05), afar = smoothstep(.7, 2.4, aa), in1 = smoothstep(9., 14., abs(e.x));
    vec3 w = own * vec3(1.07, 1., .90) * mix(3.0, 1.08, smoothstep(.0, .46, own)); w = mix(w, uFlesh * vec3(.80, .52, .46), in1 * .8) * mix(1., mix(1.9, .80, smoothstep(.02, .14, own)), afar); /* small, on a phone or across a floor, the darkest lost their eyes to the shade of the lid */
    float ray = noise(vec2(atan(q.y, q.x) * 5., r * .35)).r, low = smoothstep(2.5, -4.5, q.y + .25 * q.x) * smoothstep(2.4, 4.2, r); vec3 iris = uIris * (.24 + .20 * smoothstep(2.4, 5.5, r) * ray + .74 * low) + vec3(.006, .004, .003); iris *= (1. - .80 * smoothstep(4.7, 6.5, r)) * mix(.72, 1., smoothstep(.02, .22, own));
    vec3 c = mix(w, iris, 1. - smoothstep(6.5 - aa, 6.6 + aa, r)); c = mix(c, vec3(.005, .004, .004), 1. - smoothstep(2.6 - aa, 2.6 + aa, r));
    c *= mix(.94, .40, smoothstep(-1.2, 4.6, e.y + uGaze.z * 7.)) * mix(1., .35, smoothstep(3.0, 5.0, e.y + uGaze.z * 9.)) * (1. - .55 * shut);
    float bright = lum(uSunC) * .22 + lum(uHor) * .22 + lum(lamps) * .4 + lum(keyC) * .22; spark1 = (smoothstep(1.0 + aa, .5, length(q - vec2(-1.9, 2.1))) * bright * .85 * vec3(1., .95, .86) * (1. - .55 * afar) * (1. - shut) + uFeel.y * .10 * smoothstep(-2.5, -4.4, e.y) * bright) * mix(.7, 1., smoothstep(.02, .22, own));
    float lidded = smoothstep(.62, .90, uGaze.z); c = mix(c, uFlesh * .55, lidded); spark1 *= 1. - lidded; /* shut, a sliver of it shows at the corner from the side, and that's skin */ N = normalize(N + V * .7); gilt = 0.; return c; }
// Lashes as a brush lays them: one dark shape along the lid, longer and a little ragged toward the outer corner; below, next to nothing. a: how much of one is there.
vec3 lashAt(vec3 N, float sun, out float a) {
    float up = vT.y < .55 ? 1. : 0., f = up > .5 ? vT.y * 2. : (vT.y - .6) * 2.5, x = vT.x * 2., reach = mix(.16, .92, smoothstep(.25, .95, x)), rag = texture(uStrands, vec2(x * 1.3 + f * .10, .3)).g; reach *= mix(.78, 1.05, rag) * uLash; reach *= mix(1., .45, smoothstep(.75, .95, uGaze.z)); reach = max(reach, min(.95, .30 / uLash) * smoothstep(.1, .7, uGaze.z) * smoothstep(-.15, .2, x)); /* shut, they're a line right across, and a narrow one: from the side it was a dark patch, like an eye that's open */ float w = max(fwidth(f), .02); a = up > .5 ? (1. - smoothstep(reach - w - .10, reach + w, f)) * smoothstep(1.02, .90, x) : .5 * (1. - smoothstep(.05, .22, f)) * smoothstep(.5, .9, x);
    if (a < mix(.05, .45, uHard)) discard; return mix(vec3(.050, .027, .019), vec3(.016, .009, .008), smoothstep(.0, .5, f)) * (skyOn(N) + uSunC * .3 * sun); }
// The colour of everything else. N, sun, open: how it's to be lit, where that's not as it stands; h: how much hair grows there.
vec3 skinAt(int k, vec3 V, bool back, inout vec3 N, inout float sun, inout float open, out float h) {
  vec3 c; float grey = uGrey; bool within = false; h = 0.;
  if (k == K_mouth || back && k == K_skin && vQ.z < -35.) { float deep = k == K_mouth ? clamp(vT.y, 0., 1.) : 1.; c = mix(vec3(.13, .030, .024), vec3(.02, .004, .004), smoothstep(.05, .5, deep)); within = true; N = V; sun = .4; open = .6; }
  else if (k == K_teeth) { float x = abs((vT.x - .5) * 32.); float v = (vT.y - .5) * 32., t = abs(fract(x / 7.2) - .5) * 2.; /* x: along the row from the middle, mm; v: down a tooth; t: near the next one */ c = vec3(.62, .55, .46) * (1. - .22 * line(fract(x / 7.2 + .5) - .5, .02)) * mix(1., .10, smoothstep(6., 19., x)) * mix(.72, 1., smoothstep(.0, .5, v));
    float ends = 1. - .10 * pow(t, 5.) - .30 * smoothstep(7., 21., x); c = mix(c, vec3(.02, .004, .004), smoothstep(ends - .05, ends + .01, v)); /* each rounded, and shorter toward the back */ within = true; N = V; sun = .6; open = .7; }
  float x = abs(vQ.x);
  if (!within) {
    vec4 young = texture(uSkinMap, vT.xy), old = texture(uSkinOld, vT.xy); /* they were drawn at about thirty, with what's beside a mouth and under an eye drawn in: at twenty that's smooth skin, and it comes with the first years */
    if (k == K_skin && uWorn < .16) { float dx = abs(vT.x - .5); vec2 lip = vec2(dx - .099, (vT.y - .43) * 1.2); float smooth1 = max(max(smoothstep(.212, .232, dx) * smoothstep(.34, .30, dx) * smoothstep(.165, .185, vT.y) * smoothstep(.27, .24, vT.y), smoothstep(.074, .092, dx) * smoothstep(.225, .245, vT.y) * smoothstep(.56, .52, vT.y) * smoothstep(.40, .36, dx) * smoothstep(.014, .030, length(lip))), smoothstep(.545, .60, vT.y)) * smoothstep(.16, .02, uWorn); young.rgb = mix(young.rgb, textureLod(uSkinMap, vT.xy, 4.6).rgb, smooth1 * .85); }
    h = mix(young.a, old.a, uWorn); vec3 seen = mix((young.rgb + .05) * uTone, (old.rgb + .05) * uToneOld, uWorn); if (uBare > .5 && k == K_skin && !(vT.y > .125 && abs(vT.x - .5) < .3)) { float up = min(vT.x, 1. - vT.x); seen = mix(seen, mix((textureLod(uSkinMap, vec2(.42, .125), 5.).rgb + .05) * uTone, (textureLod(uSkinOld, vec2(.42, .125), 5.).rgb + .05) * uToneOld, uWorn), max(smoothstep(.01, .12, h), max(max(smoothstep(.115, .08, vT.y), smoothstep(.30, .26, vT.y + up * .9)), smoothstep(.034, .024, up) * smoothstep(.50, .46, vT.y)))); } /* no hair: the brow's own skin goes on over the head */ if (k == K_skin && vT.z > .001) { float out_ = length(vec2((x - 31.5) / 15., max(0., vQ.z) / 10.5)), down = vT.z * (1. - smoothstep(.45, 1., out_)); vec2 bare = vec2(.5 + .124 * sign(vQ.x), .178); /* a lid that's down shows skin nobody painted, and it's as clear as under the brow, a little darker and warmer */ seen = mix(seen, mix((textureLod(uSkinMap, bare, 4.).rgb + .05) * uTone, (textureLod(uSkinOld, bare, 4.).rgb + .05) * uToneOld, uWorn) * vec3(.97, .91, .895) * (1. - .22 * exp(-pow((out_ - .74) / .10, 2.)) * smoothstep(-1., 4., vQ.z)) /* and its fold near the top */, down); N = normalize(mix(N, normalize(vFold.xyz), down)); /* and a little rounded over the eye */ } float along = abs(vT.x - .5) - .1255, edge_ = .1997 + along * along * (along < 0. ? 5.5 : 2.4), margin = k == K_skin ? 1. - .82 * vT.z * smoothstep(.03, .2, uGaze.z) * smoothstep(edge_ - .0026, edge_ - .0006, vT.y) : 1.; // the edge of an upper lid, where its lashes stand, as dark as they are: one line right across
if (k == K_skin && vT.y > .39 && vT.y < .47) { float wide = min(1., uMoveA.x * .5 + uMoveA.z * 1.2); vec2 off = (vec2(abs(vT.x - .5), vT.y) - vec2(.099, .429)) / vec2(.021, .015), by = vec2(.5 + sign(vT.x - .5) * .122, .425); /* the ink at a closed mouth's corners isn't drawn out into spots when it opens */
      seen = mix(seen, max(seen, mix((textureLod(uSkinMap, by, 4.).rgb + .05) * uTone, (textureLod(uSkinOld, by, 4.).rgb + .05) * uToneOld, uWorn) * .93), wide * exp(-dot(off, off))); }
    if (k == K_skin) margin *= 1. - .26 * smoothstep(.3, 1., uGaze.z) * smoothstep(.2240, .2185, vT.y) * step(.2085, vT.y) * smoothstep(.055, .040, abs(along)); /* and what it comes down on, in its shade */ float dx = abs(vT.x - .5), brow1 = k == K_skin ? smoothstep(.124, .106, vT.y) * smoothstep(.25, .19, dx) : 0.; seen = mix(seen, vec3(1.), brow1); h *= 1. - brow1; /* where the drawing's own hair was taken off there's a line across the brow, which hair used to hide; a brow is its face's own colour, near enough, on all of them */ c = flesh(seen, max(vS.y, .5 * smoothstep(.33, .39, dx) * smoothstep(.34, .42, vT.y))) /* and a jaw's edge is a turn, not a line, or a face is a mask with a rim */ * margin; /* a little added to both, or what's nearly no blue at all comes out as twice as much of it */
    if (k == K_skin) { float cheek = exp(-pow((x - 38.) / 17., 2.) - pow((vQ.z + 24.) / 14., 2.)); c = mix(c, c * vec3(1.10, .86, .82), .9 * uFeel.x * cheek); }
    if (k == K_skin) { float b = grown(vT.xy) * uBeard; vec4 s = texture(uStrands, vT.xy * vec2(9., 5.)); c = mix(c, mix(uHair, WHITE, grey) * 1.1 + c * vec3(.06, .07, .08), clamp(b * mix(.6, 1.1, s.r), 0., .9)); }
    if (k == K_skin) gilt = 1. - smoothstep(26., 14., length(vec2(x - 20., (vQ.z + 42.) * .7))) * step(6., x), gilt *= 1. - .75 * smoothstep(27., 15., x) * smoothstep(16., 2., vQ.z); // nor down a nose
    if (k == K_skin) c = painted(c, h, vT.xy);
    open = 1. - .28 * smoothstep(0., .5, vS.y) * smoothstep(.2, -.8, N.y);
  } else h = 0.;
  return c; }
// What's done to it once it's lit: a lid's rim, light through an ear, and the ground hair stands on.
vec3 after(int k, vec3 l, vec3 c, float h, vec3 N, float sun, vec3 lamps) {
  float grey = uGrey, soft = 0.; if (k == K_rim) l *= .55; if (k == K_ear) l += c * uSunC * vec3(.30, .06, .02) * sun * max(0., -dot(N, uSun));
  if (k == K_skin && uBare < .5 && vT.y < .135 && vT.y > .05) { soft = .24 * (1. - .7 * uGrey) * smoothstep(.117, .088, vT.y) * smoothstep(.21, .13, abs(vT.x - .5)); } /* a hairline is a shade before it's hair, or hair begins at a brow like a cap's edge; strokes of it, one by one, were straws */
  if (max(h, soft) > .01 && k == K_skin) { bool brow = vT.y < .22 && vT.y > mix(.135, .115, uBare) && abs(vT.x - .5) < .28; vec3 dye = mix(uHair, WHITE * (brow ? .34 : .62), smoothstep(.1, 1., grey)); if (brow) { dye = mix(uHair * .75, mix(vec3(.40, .37, .345), vec3(.23, .21, .19), smoothstep(.4, .1, dot(uFlesh, LUM))), smoothstep(.2, 1., grey)); h *= mix(.62, 1.15, texture(uStrands, vec2(vT.x + sign(vT.x - .5) * vT.y * .8, vT.y * .35) * vec2(17., 6.)).g); } else { float r = texture(uStrands, vT.xy * vec2(9., 3.)).r; dye *= mix(.7, 1.05, r) * vec3(1.15, .95, .78); h = smoothstep(.25, .95, h + (r - .5) * .9 * (1. - h * smoothstep(.42, .46, abs(vT.x - .5)))) * .93 * (1. - uBare); h = max(h, soft); } /* the ground the hair stands on, its edge broken into strokes; but not within it at the back, which is all on one line of the painting: a stroke there was as wide as half a head, and pale under cornrows */ vec3 K = dye * (skyOn(N) * .8 + uSunC * sun * max(0., dot(N, uSun)) * .7 + lamps + glow(vP, N, .5)); l = mix(l, K * mix(1., .55, smoothstep(.9, 1., h)), h * (brow ? mix(.88, .7, grey) : .94)); }
  return l; }
`;

/** Its own settings, for one person. */
export function own(u, face, { big }) {
  return { uWays: u(face.ways), uBig: u(big.map((b) => new THREE.Vector3(b, b, b))), uEyes: u(new THREE.Vector3()), uMm: u(1e-3), uShut: u(0), uMoveA: u(new THREE.Vector4()), uMoveB: u(new THREE.Vector4()), uOld: u(0), uWorn: u(0), uLash: u(face.lash ?? 1),
    uSkinMap: u(face.skin), uSkinOld: u(face.old), uTone: u(new THREE.Vector3(...face.tone.map((v) => 1 / (v + 0.05)))), uToneOld: u(new THREE.Vector3(...face.toneOld.map((v) => 1 / (v + 0.05)))), uIris: u(new THREE.Color()), uGaze: u(new THREE.Vector4()), uFeel: u(new THREE.Vector3()), uBeard: u(0), uMark: u(new THREE.Vector4()), uFreckled: u(0), uBare: u(0) };
}
const light = (c) => 0.3 * c.r + 0.55 * c.g + 0.15 * c.b;
/** Any skin on any face. */
export function skinned(u, id) { const skin = new THREE.Color(choice("skin", id).color), g = light(skin); u.uFreckled.value = id === "freckled" ? 0.85 : 0; u.uFlesh.value.copy(skin.lerp(new THREE.Color(g * 1.06, g, g * 0.95), 0.12)); }
const MARKS = { petals: [1, "#b3202c"], pearl: [2, "#fff6ea"], moon: [3, "#d9a63c"], rouge: [4, "#c02a38"], opera: [5, "#b8182a"] };
/** As they were built. m: their measure. */
export function setFace(u, m, build) {
  u.uEyes.value.set(...m.eyes); u.uMm.value = m.mm; skinned(u, build.skin); u.uIris.value.set(choice("eyes", build.eyes).color).multiplyScalar(0.62).lerp(new THREE.Color(0.05, 0.05, 0.05), 0.14); { const c = u.uIris.value, l = light(c), more = (v) => Math.max(0.004, l + (v - l) * 1.3); c.setRGB(more(c.r) * 1.04, more(c.g), more(c.b)); } // an iris is dark here, and in the dark a colour goes grey: amber has to stay amber, as it's part of who somebody is
 
  const mark = MARKS[build.paint]; if (mark) { const c = new THREE.Color(mark[1]); u.uMark.value.set(mark[0], c.r, c.g, c.b); } u.uBeard.value = { none: 0, shadow: 0.38, moustache: 0.10, trimmed: 0.9 }[build.beard] ?? 1;
}
