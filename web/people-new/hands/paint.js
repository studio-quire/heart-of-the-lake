// Hands, and what's on them: nails, henna, the years. And feet, when they're bare. vQ: where on the hand, in fifths of a metre: from the wrist to the
// fingertips, toward the thumb, and out of its back. vT: x how much of a nail it is, y and z how rosy, w how much in shade.
// What's drawn on them is a picture, uHandArt (parts/hands.webp): red henna; and what years bring, green hollows and creases, blue veins, and spots in its fourth.
export const PAINT = /* glsl */`
uniform sampler2D uHandArt; uniform vec2 uHands; // henna, painted nails
/** Its colour; gloss: how much its nails shine. */
vec3 handAt(int k, inout vec3 N, out float gloss) {
  vec3 q = vQ * .2; vec4 art = texture(uHandArt, (q.xy + vec2(0., .07)) / vec2(.2, .15)); bool hand = k == K_hand; float worn = hand ? uWorn : uWorn * .5, up = hand ? smoothstep(-.002, .004, q.z) : 1.;
  vec3 c = uFlesh * mix(vec3(1.), vec3(1.14, .86, .79), (vT.y * .4 + vT.z * .45) * (1. - .4 * worn)) * (1. + (noise(vP.xy * 40. + vP.z * 30.).r - .5) * .08) * (1. - .42 * vT.w); float nail = smoothstep(.35, .8, vT.x);
  #ifndef LOW
  if (hand && worn > .02) { // old: sinews and hollows between them, veins, fine creases, and spots
    c *= 1. - worn * up * .46 * art.g; c = mix(c, c * vec3(.80, .92, 1.06), worn * up * art.b * .55); c *= mix(vec3(1.), vec3(.78, .66, .56), worn * up * art.a * .8);
    vec2 w = q.xy * vec2(230., 420.); float n0 = noise(w).r; N = normalize(N + vec3(noise(w + vec2(.4, 0.)).r - n0, 0., noise(w + vec2(0., .4)).r - n0) * worn * up * .9); }
  #endif
  c = mix(c, c * vec3(1.35, 1.25, 1.2) + .02, nail);
  if (hand && uHands.x > .5) c = mix(c, c * vec3(.50, .22, .15) + vec3(.035, .002, 0.), art.r * mix(.62, .92, up) * (1. - nail * .6));
  gloss = nail; if (uHands.y > .5) { c = mix(c, vec3(.52, .018, .035), nail); gloss = nail * 3.2; }
  return c; }`;
