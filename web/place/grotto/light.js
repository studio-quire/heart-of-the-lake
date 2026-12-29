// The light in the hollow behind the water: what comes in at its mouth, the sun when it's low enough in the west to reach, the lake's own
// ripples thrown up on the roof, and three small lamps that are never put out. For the rock and for what's on the ledges. (Claude Opus 5.6.)
import { G, LEDGES, PLACES } from "./plan.js";
// where there's nothing else: a ledge, how far along it
const at = (i, k) => { const l = LEDGES[i], a = l[0] + (l[1] - l[0]) * k, p = PLACES.find(p => p.ledge === i), q = p.lip + 0.13; return [G.x + Math.cos(a) * q, p.y + 0.15, G.z + Math.sin(a) * q]; };
export const LAMPS = [at(0, 0.48), at(2, 0.78), at(7, 0.52)];
const v3 = p => `vec3(${p.map(v => v.toFixed(2)).join(", ")})`;
export const CAVE = /* glsl */`
// room: how open it is about the point; wet: how much it shines.
vec3 caveLit(vec3 c, vec3 P, vec3 N, float sun, float room, float wet) {
  vec3 d = vec3(71.8, 3.3, ${G.z.toFixed(1)}) - P; float m = dot(d, d); vec3 day = uShade * 1.25 + uBounce * .35 + uSunC * .16 * max(.15, uSun.y) + uGlow * .22;
  vec3 l = day * (max(0., (dot(N, d) / sqrt(m) + .55) / 1.55) * 5.2 / (m + 2.2) + .035) * room; vec3 v = normalize(cameraPosition - P), shine = day * pow(max(0., dot(reflect(-d / sqrt(m), N), v)), 14.) * 5. / (m + 2.);
  float r = pow(max(0., 1. - abs(noise(P.xz * 1.5 + P.y * 1.3 + uTime * .22).r - noise(P.zx * 1.3 - uTime * .17 + 9.).g) * 1.8), 9.); // the falling water's light, going down the walls and about on the roof
  float side = atan(P.z - 13.7, P.x - 71.8), f1 = noise(vec2(side * 7., P.y * 1.1 + uTime * 1.5)).r, f2 = noise(vec2(side * 11. + 5., P.y * 1.7 + uTime * 2.3)).g; r = max(r, pow(max(0., 1. - abs(f1 - f2) * 2.2), 8.) * (1. - max(0., N.y))); l += (uSunC * .55 * max(.12, dot(uSunAt, vec3(-.8, .6, 0.)) * .5 + .5) + uShade * .5 + uGlow * .5) * r * (1. - uIce * .6) * smoothstep(34., 5., m) * (.3 + .7 * room);
  const vec3 A[3] = vec3[3](${LAMPS.map(v3).join(", ")}); for (int i = 0; i < 3; i++) { vec3 e = A[i] - P; float n = dot(e, e), f = .86 + .14 * noise(vec2(uTime * 2.3 + float(i) * 9., 3.)).r; l += uLampC * f * .42 / (n + .12) * max(0., (dot(N, e) / sqrt(n) + .35) / 1.35) * (.35 + .65 * room); shine += uLampC * f * pow(max(0., dot(reflect(-e / sqrt(n), N), v)), 22.) * .9 / (n + .3); }
  return c * (l + uSunC * max(0., dot(N, uSun)) * sun) + shine * wet;
}
`;
