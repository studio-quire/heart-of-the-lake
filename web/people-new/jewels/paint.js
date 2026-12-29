// Gold, painted pieces, silk petals, pearls and stones. Each says what it is, and all are lit once at the end: every further lighting takes a graphics
// driver longer to build, and the first body has to wait for it.
export const PAINT = /* glsl */`
uniform sampler2D uBits;
void paintJewel(int k, vec3 N, vec3 V) {
  vec2 st = vT.xy; vec3 c, ore = vec3(0.); float a = 1., g = 0., thin = .3, open = 1., off = 0., shine = 0., tight = 30., own = 0., sky = 0.; // ore: its metal's colour, g: how much of it is metal
  if (k == K_card) { vec4 t = texture(uBits, st); a = clamp((t.a - .5) / max(fwidth(t.a), .02) + .5, 0., 1.); if (a < mix(.04, .5, uHard)) discard; c = t.rgb; float l = dot(c, LUM); g = metalOf(c) * .75; { float silk = smoothstep(.465, .480, st.y) * step(st.y, .66) * step(.755, st.x) * step(st.x, .862); c = mix(c, uDye[3] * (.25 + 1.75 * l), silk); g *= 1. - silk; } /* a pendant's tassel is of the ribbon's own silk */ ore = c * 1.25; off = .02; shine = .25;
    vec3 dx = dFdx(vP), dy = dFdy(vP); N = normalize(N - (dFdx(l) * dx / max(dot(dx, dx), 1e-9) + dFdy(l) * dy / max(dot(dy, dy), 1e-9)) * .0022); }
  else if (k == K_petal || k == K_leaf) { c = mix(mix(vec3(.66, .24, .24), vec3(.90, .64, .57), smoothstep(.5, .95, vS.x)), mix(vec3(.17, .008, .016), vec3(.56, .035, .05), smoothstep(.45, 1., vS.x)), min(vT.x, 1.)); if (vT.x > 1.5) c = mix(vec3(.62, .58, .42), vec3(.84, .80, .72), smoothstep(.45, .95, vS.x)); if (k == K_leaf) c = mix(vec3(.05, .09, .03), vec3(.16, .24, .08), vS.x); thin = .55; open = mix(.5, 1.05, vS.x); off = .02; own = .06; }
  else if (k == K_pearl) { c = vec3(.74, .66, .58); thin = .2; open = 1.05; shine = .8; tight = 40.; sky = .16; }
  else if (k == K_gem) { c = vec3(.60, .04, .06); ore = c; g = 1.; }
  else if (k == K_jade) { c = vec3(.42, .56, .40) * (.94 + .12 * noise(vP.xy * 60.).r); thin = .45; open = 1.05; shine = .7; tight = 60.; sky = .12; }
  else if (k == K_twig) { c = vec3(.13, .075, .05) * (.8 + .5 * noise(vT.xy * vec2(3., .15)).r); }
  else if (k == K_bow) { c = uDye[3] * (.92 + .16 * noise(vec2(vT.x * 3., vT.y * .05)).r); open = mix(.45, 1.1, vS.x); thin = .3; shine = .16; tight = 12.; ore = GOLD; g = smoothstep(1.7, 1.2, vT.z) * .7; }
  else if (k == K_veil) { c = mix(vec3(.80, .75, .68), uDye[1], .35); thin = .6; open = 1.1; shine = .10; tight = 10.; ore = GOLD; float e = vT.z, px = length(fwidth(vP)) * 1000.; vec2 q = vT.xy / 26. + vec2(.5 * floor(mod(vT.y / 26., 2.)), 0.); q = fract(q) - .5; g = max(smoothstep(4., 3., e) * smoothstep(.6, 1.2, e), .8 * smoothstep(.075, .05, length(q)) * smoothstep(5., 2., px)); a = .16 + .10 * smoothstep(9., 7., e); a = 1. - pow(1. - a, 1. / max(abs(dot(N, V)), .28)); a = max(a, g * .85); if (uFlat > .5) { a = .30; if (uHard > .5 && fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) > a) discard; if (uHard > .5) a = 1.; } }
  else { c = GOLD * 1.1; ore = c; g = 1.; }
  float sun = sunAt(vP + N * off, N) * cloudShade(vP.xz); vec3 R = reflect(-V, N); vec4 lamps = lampsFour(vP, N, N, R, N, vec4(max(.25, thin * .8), .4, 0., 0.)); vec3 l = litBy(c, N, thin, open, sun, uLampC * lamps.x + keyOn(N, .3, sun)) + c * uSunC * sun * own + uSunC * sun * shine * pow(max(0., dot(N, normalize(uSun + V))), tight) + uHor * sky * pow(max(0., dot(R, normalize(vec3(.3, .9, .2)))), 6.);
  if (g > 0.) l = mix(l, metal(ore, vP, N, R, sun, uLampC * lamps.y, uLampC * lamps.z), g); if (k == K_veil || k == K_bow) l += c * (uSunC * pow(max(0., dot(-V, uSun)), 3.) * .25 + glow(vP, N, .4)); give(l, a);
}`;
