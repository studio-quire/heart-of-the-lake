// What each piece of clothing is dyed, and where on it figures, borders and gold cords go: by kind (kinds.js). What the figures look like, and how
// silk takes the light, are the weaver's (weave/paint.js).
//   st: where on the cloth, as whoever cut it laid it out (`tex` in clothes/): for whatever hangs, in widths of the figure's picture (weave/paint.js). vT.z: metres to its nearest edge. vT.w: how much light gets in there.
import { KIND } from "../kinds.js";
import { PLEATS, NEARER } from "../../people/shawl.js";

/** On the nets (sP: where on the net's own sheet, sU and sV which way it runs, n out of it: paint.js, SHEET). Folds are pushed in and out along the way a net faces, by a picture of them (folds.webp). */
export const VERTEX = /* glsl */`
uniform sampler2D uFolds; uniform float uRoom, uSilk;
// What hangs all round or from the shoulders: metres off its net, and in and out with the folds. more.x: how deep they are; turns: how much of the folds' picture goes
// by for a column; f runs down it.
void onHung(ivec3 g, float turns, vec3 n, inout vec3 P, inout vec3 N, inout vec3 A) {
  float down = .5 / (float(g.y) - .9); vec2 f = vec2(position.x * turns, clamp(position.y * down, .001, .499));
  float deep = more.x * (.18 + .82 * smoothstep(-.2, float(g.y) - 2.5, position.y)), h = textureLod(uFolds, f, 0.).b; P = sP + n * (position.z + deep * (h - .35)); N = n; A = normalize(sU); vFold = vec4(f, deep * 512. * turns / max(length(sU), .01), deep * 1025. * down / max(length(sV), .01));
}
// The lining of a swimmer's skirt (skirts.js, within): from its hem, more.y of the way to the middle of it, which is worked out for each picture (cloth.js) and has 1 beside it if there's to be a lining at all.
void onLining(ivec2 at, inout vec3 P, inout vec3 N, vec3 A) { vec4 mid = texelFetch(uPose, at, 0); P = mix(P, mid.xyz, more.y * mid.w); N = normalize(texelFetch(uPose, at + ivec2(1, 0), 0).xyz + A * .55 * sin(position.x * 6.2832) + vec3(1e-6, 0., 0.)); vFold = vec4(0.); }
// A water sleeve: thin, and softly rolled along its length.
void onStrip(vec3 n, inout vec3 P, inout vec3 N, inout vec3 A) {
  float a = position.x * 4.2 + position.y * .5, w = more.x * smoothstep(0., 1.5, position.y);
  P = sP + n * w * cos(a); A = normalize(sU); N = normalize(n + A * sin(a) * w * 4.8 / max(length(sU), .04));
}
${PLEATS}${NEARER}
// A sleeve, on the net of that arm.
void onArm(vec2 c, vec3 o, inout vec3 P, inout vec3 N, inout vec3 A) {
  float wide = length(sU), long1 = length(sV); vec3 a = sU / max(wide, 1e-5), dn = cross(a, o) * long1; vec2 f = vec2(clamp((more.y - .19) / .77, .002, .998), .5 + .5 * clamp((position.y - .6) / 4.4, .004, .996));
  float slack = clamp(1. - wide / uRoom, 0., .8), deep = more.x * (1. + 1.2 * slack) * smoothstep(.5, 2., position.y), h = textureLod(uFolds, f, 0.).b; vec3 l = normalize(position.y < 1. ? dn : sV + vec3(0., -1e-5, 0.));
  P = sP + sU * (position.x - c.x) + (position.y < 0. ? dn : sV) * (position.y - c.y) + o * (position.z + deep * (h - .3)); N = normalize(a * normal.x + l * normal.y + o * normal.z); A = a;
  vFold = vec4(f, deep * 24. / max(wide, uRoom * .35), deep * 26. / max(long1, .075)); vFold.zw *= smoothstep(.9, 2., position.y); if (dot(o, N) < 0.) vFold.zw *= -1.;
}`;

// What each piece is, by kind; whatever it doesn't say is as in PLAIN. word: whose dye and figure (0 robe, 1 sleeves, 2 trim, 3 ribbon, 4 skirt), much: how much of the figure, weave: of
// the ground's own; up: where a figure's foot is on the cloth, big: how many times larger it's laid; wide: metres of the trim's band along its edges, or strip: it's all border, how
// strongly; cord: how thick a gold one; run: which way a border goes along it; silk, thin: how it takes light; deep: whether tex.w says how much light gets in there.
//   It's a table and not a chain of ifs as a graphics driver takes twice as long over those.
const PLAIN = { word: 0, much: 0, weave: 0, up: 0, wide: 0, strip: 0, cord: 0, big: 1, run: [0, 0], silk: 0.8, thin: 0.12, deep: false };
const gown = { much: 1, weave: 0.16, up: 0.06, wide: 0.052, run: [1, 1], deep: true }, coat = { much: 1, weave: 0.16, wide: 0.030, big: 2, run: [1, 0], deep: true }, collar = { strip: 0.80, cord: 0.8, run: [2.7, 0], silk: 0.7 }, cape = { much: 1, weave: 0.16, cord: 1.5 };
const PIECES = {
  linen: { silk: 0.35, deep: true }, hem: { word: 4, silk: 0.5, deep: true }, skirt: { word: 4, much: 1, weave: 0.16, up: 0.13, wide: 0.072, run: [1, 0], deep: true }, robe: gown, apron: gown, cloak: { ...gown, wide: 0.062 }, over: coat, jacket: coat, cape, clouds: { ...cape, word: 2 },
  sleeve: { word: 1, wide: 0.060, deep: true }, hood: { weave: 0.16, silk: 0.6, deep: true }, crossed: { weave: 0.10, silk: 0.6, deep: true }, collar, lining: collar, cuff: { strip: 0.80, cord: 1, run: [2, 0] }, band: { strip: 1, run: [1, 0], silk: 0.6 }, sash: { strip: 1, cord: 1, run: [2.2, 0], silk: 0.45 },
  ribbon: { word: 3, much: 1, weave: 0.20, up: 0.012, big: 1 / 0.165, cord: 0.8, silk: 0.95, deep: true }, shawl: { word: 2, much: 0.7, weave: 0.10, up: -0.06, big: 1.9, thin: 0.8, silk: 0.7 }, water: { thin: 0.7, silk: 0.6 }, pleat: { silk: 0.85, deep: true }, trousers: { word: 1, weave: 0.08, silk: 0.35, deep: true }, boot: { silk: 0.35, deep: true }, shoe: { silk: 0.4 },
};
const LAST = Math.max(...Object.values(KIND)), ALL = Array.from({ length: LAST - KIND.linen + 1 }, (_, i) => ({ ...PLAIN, ...PIECES[Object.keys(KIND).find((k) => KIND[k] === KIND.linen + i)] })), f = (x) => x.toFixed(5), table = (name, of) => `const vec4 ${name}[${ALL.length}] = vec4[${ALL.length}](${ALL.map((p) => `vec4(${of(p).map(f)})`).join(", ")});`;

export const PAINT = /* glsl */`
uniform float uGauze;
${table("LAID", (p) => [p.word, p.much, p.weave, p.up])}
${table("EDGED", (p) => [p.wide, p.strip, p.cord, p.big])}
${table("TAKES", (p) => [...p.run, p.silk, p.thin * (p.deep ? 1 : -1)])}
// What its kind says, and what only it does; the ground's weave, the figure, the border and the cords are then laid on once for all of them, since every separate place
// they're asked for from is more for a graphics driver to build.
void paintPiece(int k, vec2 st, vec3 X, float px, inout vec3 c, inout vec3 N, inout float gold, inout float shade, inout float silk, inout float thin, inout float see) {
  vec4 laid = LAID[k - K_linen], edged = EDGED[k - K_linen], takes = TAKES[k - K_linen];
  vec3 linen = mix(vec3(.80, .74, .64), uDye[1], .12); float e = vT.z, soft = fwidth(e) + 1e-5, lump = noise(st * 9.).r; vec2 sx = dFdx(st), sy = dFdy(st); float afar = smoothstep(.004, .018, length(fwidth(vP))); c = linen; /* afar: how small somebody is, by metres to a pixel */ silk = takes.z; thin = abs(takes.w);
  int w = int(laid.x + .5), by = k == K_sash ? 3 : 2; float scale = edged.w, much = laid.y, weave = laid.z; vec2 q = (st - vec2(0., laid.w)) * scale, ws = st; // w: whose figure, at q, scale times st; ws: the weave's own place, m
  float wide = edged.x, along = dot(st, takes.xy), strip = edged.y, across = 0., row = uWoven[by].y, cord = edged.z, ce = e; // ce: metres off a cord
  if (k == K_sleeve) { // st: laid out for that sleeve by who cut it
    vec4 arms = st.x > 12. ? vec4(16., 9., 0., 1.) : st.x > 4. ? vec4(7.39, .60, .80, 1.55) : vec4(-.44, .93, 1.13, 2.25); float way = st.x > 12. ? 16. : st.x > 4. ? 8. : 0.; q.x -= way; much = 1.; if (st.y > arms.y) { q = (st - arms.xz) * arms.w + vec2(0., .33); scale = arms.w; much = .6; } // and a smaller one on the upper arm, before and behind, quieter: a sleeve is its dye first
    float bunched = .62 * (abs(sx.y) + abs(sy.y)) / max(length(fwidth(vP)), 1e-6); much *= smoothstep(3.4, 1.7, bunched) * mix(1., .9, uGauze) * mix(1., .88, uWoven[1].w); // cloth pushed together along an arm shows none of what's sewn on it
    ws = st * .6; weave = mix(.16, .24, uGauze); if (way > 4. && way < 12.) wide = .054; along = .62 * (st.x - way > .11 ? st.y : st.x); thin = mix(.42, .55, uGauze); silk = mix(.55, .75, uGauze);
    float top = max(uDye[1].r, max(uDye[1].g, uDye[1].b)), strong = (top - min(uDye[1].r, min(uDye[1].g, uDye[1].b))) / max(top, .02); see = mix(1., mix(.78, .93, smoothstep(.3, .85, strong)), uGauze); } // white gauze is nearly air; a strong dye has to be read
  if ((k == K_over || k == K_jacket) && abs(st.x) > .235) q.x = (abs(st.x) - .36) * scale; // round a body: a figure on the back, one on either breast, small ones over the shoulders
  if ((k == K_cape || k == K_clouds) && e < -.001) discard;
  if (k == K_collar || k == K_lining) { across = .5 + (st.y - .5) * 1.12; ce = min(st.y, 1. - st.y) * .042; }
  if (k == K_cuff) across = st.y;
  if (k == K_band) { row = 3.; across = clamp(st.y, .02, .98); }
  if (k == K_sash) { float t = st.y / .072; strip = step(.2, t) * step(t, .8); across = (t - .2) / .6; lump = 1.1 * smoothstep(-1., 1., cos(t * 19.)); }
  if (k == K_water) { float hem = smoothstep(.040, .030, e); c = mix(vec3(.90, .87, .83), uDye[1], .06 + .30 * hem); see = .80 + .18 * hem; }
  if (k == K_pleat || k == K_trousers) { bool fine = k == K_pleat; // pressed close, or gathered; e, in trousers: how gathered it is there
    if (fine) c = mix(vec3(.80, .74, .64), uDye[4], .80); float a = fine ? st.x * 289.0265 : st.x * 150. + 6.9 * noise(st * vec2(8., 9.)).r, over = (fine ? 289. : 150.) * (abs(sx.x) + abs(sy.x)), near = fine ? 1. - smoothstep(.25, .9, over) : 1. - smoothstep(.4, 1.2, over); if (fine) a += 1.2 * sin(st.x * 50.);
    N = normalize(N - X * sin(a) * (fine ? .55 : .14 + .50 * e) * near); shade *= fine ? mix(1., .74 + .26 * cos(a + 1.57), near) : mix(1., .82 + .18 * cos(a + 1.), near * (.35 + .65 * e)); }
  if (k == K_boot) c = mix(vec3(.10, .06, .045), uDye[2] * .5, .45);
  if (k == K_shoe) c = mix(uDye[0], vec3(.12, .08, .08), .4);
  if (strip > 0. || k == K_sash) c = uDye[by] * (k == K_sash ? .84 + .2 * lump : 1.08); else if (k == K_shawl) c = mix(uDye[2], vec3(.92, .87, .80), .16); else if (much > 0. || k == K_hood || k == K_crossed || k == K_hem) c = uDye[w] * (.95 + .10 * lump) * (k == K_sleeve ? mix(vec3(1.), vec3(.99, .91, .79), uGauze) : vec3(1.));

  float woven = weave > 0. ? damask(w, ws, px) : 0.; c *= 1. + woven * weave; vec4 a = vec4(0.);
  if (much > 0.) { a = raised(w, q, sx * scale, sy * scale, c); a.a *= much * mix(1., .36, max(afar, smoothstep(.0045, .018, px))); /* from across the floor somebody is known by their dyes, so what's sewn on them gives way */ if (k == K_shawl) a.rgb = mix(a.rgb, c * 1.2, .5); c = sewn(c, a, uThread[w], gold); }
  if (k == K_sleeve) { see += a.a * .25 + woven * .10; gold = max(gold, .30 * smoothstep(.62, .80, noise(st * vec2(190., 340.)).b * (1. - smoothstep(.002, .012, px))) * uGauze); }
  if (k == K_shawl) { float hem = (1. - smoothstep(.007, .007 + px, e)) * (1. - .6 * afar); gold = max(gold, hem * .6); c = mix(c, GOLD, hem * .6); see = .24 + .26 * a.a + .10 * woven + .12 * afar + .5 * hem; }
  // the sea at a skirt's foot, in the third word's dye; then its band, or whatever's all border
  bool foot = k == K_skirt && e > wide - .01; float on = wide > 0. ? smoothstep(wide + soft, wide - soft, e) : step(.01, strip); if (wide > 0.) { along /= wide * 6.8; across = .5 + (.5 - e / wide) * 1.15; }
  vec2 at = foot ? vec2(st.x * 2., .996 - .371 * clamp((e - .064) / .125, 0., 1.)) : vec2(along, .125 * (row + .03 + .94 * clamp(across, 0., 1.))); vec2 ax = foot ? sx * vec2(2., 1.) : dFdx(at), ay = foot ? sy * vec2(2., 1.) : dFdy(at);
  if (on > 0. || foot && e < .19) { vec4 b = textureGrad(uBandArt, at, ax, ay); b.a *= 1. - .62 * afar;
    if (foot) { float g = metalOf(b.rgb); b.a *= 1. - on; c = mix(c, mix(mix(uDye[2], uThread[4], .35) * mix(.45, 1.25, dot(b.rgb, LUM)), b.rgb, g), b.a); gold = mix(gold, g, b.a); if (on > 0.) { c = mix(c, uDye[2] * 1.08, on); gold *= 1. - on; } }
    else { float g = 0.; b.a *= wide > 0. ? .80 : strip; vec3 s = sewn(wide > 0. ? uDye[2] * 1.08 : c, b, uThread[by], g); c = mix(c, s, on); gold = mix(gold, g * .8, on); } }
  if (wide > 0.) { cord = clamp(wide / .05, .5, 1.2); ce = min(e, abs(wide - e)); } // a cord either side of the band
  if (cord > 0.) c = finish(c, ce, cord, gold);
  if (k == K_sleeve) see = mix(see, .97, on); if (k == K_sash) gold *= .7;
  gold *= 1. - .85 * afar; /* metal shines so by lamplight that a tenth of it made any ribbon gold */ if (takes.w > 0.) shade *= vT.w;
}
// Its other side, seen from within. A collar, and a robe crossed at the neck just there, are faced with white: what shows of them past the white edge is only a sliver.
float facing(int k) { return k == K_collar || k == K_lining ? 1. : k == K_over || k == K_crossed ? smoothstep(.96, .88, vT.w) : 0.; }
void lining(int k, inout vec3 c, inout float gold, inout float silk) {
  if (k == K_cape || k == K_clouds) return; vec3 linen = mix(vec3(.80, .74, .64), uDye[1], .12);
  c = mix(c, k == K_sleeve ? uDye[1] * mix(vec3(.72), vec3(.74, .70, .66), uGauze) : k == K_linen || k == K_trousers ? linen * .85 : mix(linen, uDye[k == K_skirt || k == K_hem ? 4 : 0], .7 * (1. - facing(k))) * mix(.75, .85, facing(k)), .80 + .2 * facing(k)); gold *= .15; silk *= .5;
}`;
