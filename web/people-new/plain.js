// Somebody painted in a few strokes: every part its own colour, its light, and no more. It's what the lake mirrors, and how somebody looks for the moment till the
// rest of their paint is built; with uBlind it's the shadow they throw. It's worth keeping small: it's the first thing anybody waits for.
import { KIND } from "./kinds.js";

// For each kind of cloth from linen on: whose dye it is (0 robe, 1 sleeves, 2 trim, 3 ribbon, 4 skirt; -1 linen) and, in millimetres, how wide the third word's band is along its edge.
const CLOTH = { skirt: [4, 72], robe: [0, 52], sleeve: [1, 57], cape: [0, 0], band: [2, 0], ribbon: [3, 0], pleat: [4, 0], over: [0, 30], sash: [3, 0], crossed: [0, 0], hem: [4, 0], collar: [2, 0], cuff: [2, 0], cloak: [0, 62], hood: [0, 0], shawl: [2, 0], apron: [0, 52], clouds: [2, 0], jacket: [0, 30], boot: [2, 0], shoe: [0, 0] };
const first = KIND.linen, last = Math.max(...Object.values(KIND)), of = Array.from({ length: last - first + 1 }, (_, i) => CLOTH[Object.keys(KIND).find((k) => KIND[k] === first + i)] ?? [-1, 0]);

export const PLAIN = /* glsl */`
uniform float uBlind; const ivec2 WHOSE[${of.length}] = ivec2[${of.length}](${of.map((p) => `ivec2(${p})`).join(", ")});
void paintPlain(int k, vec3 N, vec3 V, bool back) {
  vec3 c = uFlesh; float thin = .2;
  if (k == K_hair || k == K_beard) { vec2 at; vec4 t = painted(at); if (thinned(t) < .5) discard; c = mix(uHair, WHITE, uGrey) * (.7 + .7 * t.r); }
  if (uBlind > .5) { o = vec4(1.); return; }
  if (back && k >= K_linen) N = -N;
  if (k == K_eye) c = vec3(.12); else if (k == K_mouth) c = uFlesh * vec3(.5, .2, .2); else if (k == K_lash) c = vec3(.02);
  else if (k >= K_gold && k < K_linen) c = k == K_petal || k == K_veil ? vec3(.7, .5, .45) : k == K_bow ? uDye[3] : k == K_twig || k == K_leaf ? vec3(.14, .10, .05) : k == K_jade ? vec3(.42, .56, .40) : k == K_pearl ? WHITE : GOLD;
  else if (k >= K_linen) { ivec2 w = WHOSE[k - K_linen]; c = w.x < 0 ? mix(vec3(.80, .74, .64), uDye[1], .12) : uDye[w.x]; if (vT.z * 1000. < float(w.y)) c = mix(uDye[2], GOLD, .3); c *= mix(.55, 1., vT.w > 1. ? 1. : max(vT.w, .3)); thin = .3; }
  give(lit(c, vP, N, thin, 1., sunAt(vP + N * .02, N)) + c * (glow(vP, N, .4) + keyOn(N, .35, 0.)), 1.);
}`;
