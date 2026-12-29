// How painted hair is coloured and lit. A painter's hair is somebody's own colour laid three ways: hollows, washes and light strokes.
import { SHEET } from "./sheet.js";
import { ON } from "./kit.js";
const box = ([[a, b, c, d]]) => `vec4(${[a, b, c - a, d - b].map((x) => x.toFixed(5)).join(", ")})`, on = Object.entries(ON).sort((a, b) => a[1] - b[1]).map(([name]) => box(SHEET[name]));
/** What falls, on its net. */
export const VERTEX = /* glsl */`
void onFall(vec3 n, inout vec3 P, inout vec3 N, inout vec3 A) {
  vec3 a = normalize(sU), l = normalize(sV); P = sP + n * position.z; N = a * normal.x + l * normal.y + n * normal.z; A = a * more.x + l * more.y + n * more.z;
}`;

/** The sheet of painted hair, for whoever reads it (the skin does, for where a beard grows). */
export const SHEET_AT = /* glsl */`
uniform sampler2D uHairMap; const vec4 ON[${on.length}] = vec4[${on.length}](${on.join(", ")});
/** How thickly a beard grows at a place on the shared skin. */
float grown(vec2 at) { const vec4 b = ${box(SHEET.map)}; return texture(uHairMap, b.xy + clamp(at, .01, .99) * b.zw).r; }
/** Where on the sheet a point of hair is; a piece that goes on and on is turned round at its ends (short strokes, which have a way to lie, begin again instead). */
vec4 painted(out vec2 at) { int piece = int(floor(vT.z + .001)); vec4 b = piece > 0 ? ON[piece - 1] : vec4(0., 0., 1., 1.); at = piece == 0 ? vT.xy : b.xy + b.zw * (piece == ${ON.crop} ? fract(vT.xy) : 1. - abs(mod(vT.xy, 2.) - 1.)); return textureGrad(uHairMap, at, dFdx(vT.xy) * b.zw, dFdy(vT.xy) * b.zw); }
/** How much of it is there: it goes stroke by stroke, dark ones first. */
float thinned(vec4 t) { return t.a * smoothstep(0., .22, vT.w * 1.22 - (1. - t.r) * .55 - (1. - vT.w) * .25); }
`;
export const PAINT = /* glsl */`
void paintHair(int k, vec3 N, vec3 V) {
  float own = fract(vT.z + .001) / .9; vec2 at; vec4 t = painted(at); float l = t.r, a = thinned(t), grey = uGrey, px = length(fwidth(vP)) * 1100. /* mm */;
  a = min(1., a * (1. + .35 * smoothstep(1.5, 6., px))); // small, it isn't let vanish
  if (uHard > .5) { if (a < .45) discard; } else { a = clamp(a + (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) - .5) * .16 * step(.02, a) * step(a, .98), 0., 1.); if (a < .10) discard; }
  vec3 A = normalize(vA); bool coils = int(floor(vT.z + .001)) == ${ON.coils}; vec4 s = texture(uStrands, coils ? vT.xy * .31 : at * vec2(5., 1.1) + own);
  bool small = at.y > .915 || at.y > .855 && at.x > .26 && at.x < .68; // a curl or a tuft turns as one, its light strokes first
  float turns = coils && k != K_beard ? clamp((texture(uStrands, vT.xy * vec2(1.7, .9)).b * .55 + s.a * .25 + l * .5 - .62) * 1.9 + .5, .16, .9) /* salt and pepper: a few coils here and there, long before the rest */ : k == K_beard && !small ? clamp(.5 + (l - .5) * .7 + (s.b - .5) * .6, 0., 1.) : coils || small ? clamp(.5 + (l - .5) * .25 + (own - .5) * (k == K_beard ? .12 : .40), 0., 1.) : clamp((s.b * .35 + s.a * .25 + l * .4 - .48) * 1.7 + .5, 0., .84); if (k == K_beard) grey = min(1., grey * 1.06);
  float edge_ = coils && k != K_beard ? .27 : k == K_beard ? mix(.38, .55, smoothstep(.05, .5, grey)) /* half grey, a beard was brown and white stripes */ : .38; vec3 dye = mix(mix(uHair, vec3(1.06, 1., .90) * lum(uHair), grey * .7), WHITE * mix(edge_ < .3 ? .62 : .50, .95, grey), smoothstep(turns - edge_, turns + edge_, grey * 1.50 - .14)); // lock by lock, not all at once
  float L = max(lum(dye), .004); dye = mix(dye, mix(vec3(1.), vec3(1.06, 1., .90), smoothstep(0., .5, (dye.r - dye.b) / L)) * L, .27 * smoothstep(.04, .16, L)); float fair = smoothstep(.03, .32, L); vec3 warm = mix(vec3(1.), vec3(1.13, 1.01, .80), smoothstep(-.05, .55, (dye.r - dye.b) / L) * (1. - max(grey, fair * .7))), deep = dye * mix(vec3(.55), mix(vec3(.60, .47, .36), vec3(.56, .56, .60), grey), fair), mid = dye * (1.04 + .009 / L), top = mix(dye * (1.16 + .058 / L), warm * (L * 1.16 + .058), mix(.08, .30, smoothstep(.04, .16, L))) * warm; /* a light stroke is so much lighter, not so many times lighter, or red hair burns */
  if (coils) deep = mix(deep, mid, .42 * fair * (1. - grey)); /* between dark curls it's as dark as it likes; between pale ones, whole clumps of it were an animal's spots */
  l += (own - .5) * .10; vec3 c = l < .45 ? mix(deep, mid, smoothstep(.0, .45, l)) : mix(mid, top, smoothstep(.45, .98, l));
  float sun = sunAt(vP + N * .016 + uSun * .045, N) * cloudShade(vP.xz), nl = dot(N, uSun), d = smoothstep(-.45, .95, nl); vec3 H = normalize(uSun + V), K = skyOn(N); K = mix(K, vec3(1.05, 1., .94) * lum(K), .5); /* white hair in shade is white, not sky */
  vec4 lamps = lampsFour(vP, N, H, N, N, vec4(.5, 0., 0., 0.));
  float t1 = dot(A, H) + (l - .5) * .25, band = pow(max(0., 1. - t1 * t1), 14.) * smoothstep(-.1, .6, nl) * smoothstep(.35, .95, l), t2 = dot(A, normalize(vec3(0., 1., 0.) + V * .6)), soft = pow(max(0., 1. - t2 * t2), 9.) * smoothstep(.3, .95, l);
  vec3 o1 = c * (uSunC * d * sun * .95 + K * 1.05 + uLampC * lamps.x + glow(vP, N, .5) + keyOn(N, .35, sun)) * mix(.34, 1., vS.x);
  o1 += (dye * 1.3 + .035) * warm * (uSunC * sun * band * .42 + K * soft * .30) * vS.x + uLampC * lamps.y * SHINES * band * (dye + .04) * .5;
  float through = pow(max(0., dot(-V, uSun)), 3.) * max(sun, .35), f = pow(1. - max(0., dot(N, V)), 2.5); o1 += uSunC * (dye * vec3(1.5, 1.1, .8) + vec3(.03, .016, .006)) * through * (f * .9 + (1. - t.a) * 1.2); // light comes through where it's thin
  o1 += (dye * 1.4 + .15 * mix(.32, 1., smoothstep(.015, .16, L))) * warm * lined(N, V, -.8) * smoothstep(.10, .75, l) * 1.8; /* as much on black hair as on brown looks like grey */ give(o1, a);
}
`;
