// The tame crane's body: made anew each frame from a pose, so that it can do whatever a crane can. One bird of about 1,800 points, so the
// processor doesn't notice. What it does with it is in moves.js; where it goes, in shared/crane.js. (Claude Opus 5.6.)
//
// It's in the crane's own frame: feet on y = 0, +z ahead, +x to its left. Metres and radians.
//   lift   how much higher (or lower) the body is than standing        pitch, roll   chest up; left side up
//   neck   six angles from the shoulders to the head: 0 straight ahead, PI/2 straight up, more than that is over its back
//   turn   the neck round to the left        bill    the head's own angle, 0 level        tilt   the head on one side        gape   the bill open
//   open   [left, right] the wings, 0 folded to 1 spread        raise   [left, right] how high they're held, 0 level
//   twist  leading edge up        lag   the hand behind the arm in a beat (up is +)        flex   the long feathers bent up by the air
//   feet   [left, right] {x, y, z, toe}: where the foot is, and how far the toes hang (0 flat, 1 straight down)
import * as THREE from "three";
import { paint } from "../gl.js";

const WHITE = [.92, .89, .83], CREAM = [.86, .82, .74], BLACK = [.050, .050, .062], SOOT = [.115, .112, .125], RED = [.74, .075, .040], HORN = [.50, .47, .30], LEG = [.10, .10, .105], TIP = [.70, .69, .68], EYE = [.02, .015, .01];
const HEIGHT = 0.86, HIP = [0.058, -0.10, -0.045], SHIN = 0.385, FOOT = 0.40, NECK = 0.76, RINGS = 20;
const { sin, cos, max, min, sqrt, hypot, PI } = Math, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export const STANDING = { lift: 0, pitch: 0.16, roll: 0, neck: [0.55, 1.35, 1.95, 1.85, 1.45, 1.15], turn: 0, bill: -0.10, tilt: 0, gape: 0, open: [0, 0], raise: [0, 0], twist: 0, lag: 0, flex: 0, feet: [{ x: 0.06, y: 0, z: 0, toe: 0 }, { x: -0.06, y: 0, z: 0, toe: 0 }] };

// A smooth way through evenly spaced numbers.
function through(xs, u) {
  const q = clamp(u) * (xs.length - 1), i = min(xs.length - 2, q | 0), t = q - i, a = xs[max(0, i - 1)], b = xs[i], c = xs[i + 1], d = xs[min(xs.length - 1, i + 2)];
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}

// Points are written in the same order every time; the first time round, the colours and the triangles are too.
class Skin {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.first = true; }
  begin() { this.at = 0; }
  point(p, n, c) { const o = this.at * 3; this.p[o] = p[0]; this.p[o + 1] = p[1]; this.p[o + 2] = p[2]; this.n[o] = n[0]; this.n[o + 1] = n[1]; this.n[o + 2] = n[2]; if (this.first) this.c.push(...c); return this.at++; }
  // rings: [{at, rx, ry, col}], round a line. side: which way rx goes at the first ring; it's carried along from there. col may be a function of the angle (0 left, PI/2 up).
  tube(rings, sides, side = [1, 0, 0]) {
    const o = this.at, N = rings.length;
    for (let r = 0; r < N; r++) {
      const { at, rx, ry, col } = rings[r], along = unit(add(rings[min(N - 1, r + 1)].at, rings[max(0, r - 1)].at, -1)), up = unit(cross(along, side)); side = unit(cross(up, along));
      for (let k = 0; k <= sides; k++) { const a = k / sides * 2 * PI, x = cos(a), y = sin(a), n = unit(add(add([0, 0, 0], side, x / max(rx, 1e-3)), up, y / max(ry, 1e-3))); this.point(add(add(at, side, x * rx), up, y * ry), n, typeof col === "function" ? col(a) : col); }
    }
    if (this.first) for (let r = 0; r < N - 1; r++) for (let k = 0; k < sides; k++) { const a = o + r * (sides + 1) + k, b = a + sides + 1; this.i.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  // A sheet of points, rows by columns.
  sheet(rows) {
    const o = this.at, w = rows[0].length; for (const row of rows) for (const [p, n, c] of row) this.point(p, n, c);
    if (this.first) for (let r = 0; r < rows.length - 1; r++) for (let k = 0; k < w - 1; k++) { const a = o + r * w + k, b = a + w; this.i.push(a, b, a + 1, a + 1, b, b + 1); }
  }
}

const BLADE = [[0, .45], [.30, .92], [.62, 1], [.86, .82], [1, .12]];
/** One long feather. root, which way it lies, its flat side, how long and wide; bend: how far its end curves up (or down) from the flat; hang: and how far it droops. */
function feather(skin, root, dir, flat, long, wide, bend, hang, from, to) {
  const across = unit(cross(flat, dir)), rows = BLADE.map(([t, w]) => { const m = add(add(add(root, dir, long * t), flat, bend * t * t), [0, -1, 0], hang * t * t), half = wide * w / 2, n = unit(add(flat, dir, -2 * bend * t / long)), c = t > 0.8 ? to : from; return [-1, 0, 1].map(s => [add(add(m, across, s * half), flat, s ? -0.004 : 0.003), unit(add(n, across, s * 0.42)), c]); });
  skin.sheet(rows);
}

const PRIMARIES = 10, SECONDARIES = 13, TERTIALS = 7, UPPER = 0.215, FORE = 0.275, HAND = 0.20;
function wing(skin, s, body, pose, k) {
  const open = pose.open[k], e = smooth(open), raise = lerp(-1.42, pose.raise[k], smooth(open * 1.35)), lag = pose.lag * e, flex = pose.flex * e, shut = 1 - e;
  // The bones lie in a sheet that hangs down the side when it's folded and is held out when it's open; a is an angle in it, 0 out along the wing, PI/2 ahead.
  const plane = up => { const O = body.turn([s * cos(up), sin(up), 0]), N = body.turn([-s * sin(up), cos(up), 0]), F0 = body.turn([0, 0, 1]), t = pose.twist * e, F = add(add([0, 0, 0], F0, cos(t)), N, sin(t)), M = add(add([0, 0, 0], N, cos(t)), F0, -sin(t)); return { way: a => add(add([0, 0, 0], O, cos(a)), F, sin(a)), N: M, O }; };
  const near = plane(raise), wrist = plane(raise + lag * 0.35), far = plane(raise + lag);
  const a1 = lerp(-1.32, -0.16, e), a2 = lerp(1.30, 0.34, e), a3 = lerp(-1.50, -0.20, e), S = body.at([s * lerp(0.120, 0.085, e), lerp(0.085, 0.06, e), lerp(0.125, 0.20, e)]), E = add(S, near.way(a1), UPPER), W = add(E, wrist.way(a2), FORE), T = add(W, far.way(a3), HAND);
  const hug = p => { if (!shut) return p; const d = p[1] - S[1]; return add(p, near.N, -0.95 * d * d * shut + 0.012 * shut); };       // folded, it goes round the body
  const arm = u => u < .30 ? [mix(S, E, u / .30), near] : u < .66 ? [mix(E, W, (u - .30) / .36), wrist] : [mix(W, T, (u - .66) / .34), far], back = -1.52;
  const put = (u, a, long, wide, layer, bend, hang, c, c2) => { const [p, P] = arm(u); feather(skin, hug(add(p, P.N, layer)), P.way(a), P.N, long, wide, bend + flex * 0.16 * long / .5 * (u > .6 ? 1 : .45), hang, c, c2); };
  for (let i = 0; i < PRIMARIES; i++) { const q = i / (PRIMARIES - 1), long = 0.40 + 0.17 * sin(0.5 + q * 1.9); put(.68 + .31 * q, lerp(back, lerp(-1.40, -0.22, q ** 1.15), e), lerp(long * 0.86, long, e), 0.052 - 0.010 * q, -0.010 - 0.0016 * i, lerp(0, 0.035, e), 0, WHITE, TIP); }
  for (let i = 0; i < SECONDARIES; i++) { const q = i / (SECONDARIES - 1); put(.31 + .355 * q, lerp(back - 0.05, lerp(-1.60, -1.43, q), e), 0.335, 0.052, -0.004 - 0.0016 * (SECONDARIES - i) * 0.5, 0.02 * e, 0.03 * shut, SOOT, BLACK); }
  for (let i = 0; i < TERTIALS; i++) { const q = i / (TERTIALS - 1); put(.05 + .27 * q, lerp(-1.80 + 0.30 * q, -1.56, e), lerp(0.42 + 0.10 * q, 0.34, e), 0.058, 0.006 + 0.003 * i * shut, 0.02 * e, (0.085 + 0.05 * q) * shut, SOOT, BLACK); }
  // The small feathers over the bones and the roots of the long ones, rounded in front.
  const rows = []; for (let i = 0; i <= 15; i++) { const u = i / 15, [p, P] = arm(u * .985), ahead = P.way(1.45), wide = lerp(0.19, 0.105, u) * lerp(0.92, 1, e) * (u > .93 ? 0.8 : 1), thick = lerp(0.030, 0.012, u); rows.push([[-.12, 0, -.9], [-.16, .7, .3], [.12, 1.15, 1], [.52, .85, .5], [.86, .45, .35], [1, .22, .3]].map(([c, h, up]) => [hug(add(add(p, ahead, -c * wide), P.N, 0.008 + thick * h)), unit(add(P.N, ahead, c < 0 ? 1.2 - up : 0.12)), c > .9 ? CREAM : WHITE])); }
  if (s > 0) rows.forEach(r => r.reverse()); skin.sheet(rows);
}

/** Where the joint between two bones is, bent toward `pole`. */
function joint(from, to, a, b, pole) { const d = add(to, from, -1), L = min(a + b - 1e-4, max(1e-3, hypot(...d))), t = unit(d), x = (a * a - b * b + L * L) / (2 * L), h = sqrt(max(0, a * a - x * x)), side = unit(add(pole, t, -(pole[0] * t[0] + pole[1] * t[1] + pole[2] * t[2]))); return add(add(from, t, x), side, h); }

function shape(skin, pose) {
  skin.begin(); const cp = cos(pose.pitch), sp = sin(pose.pitch), cr = cos(pose.roll), sr = sin(pose.roll), H = HEIGHT + pose.lift;
  const turn = ([x, y, z]) => { const X = x * cr - y * sr, Y = x * sr + y * cr; return [X, Y * cp + z * sp, z * cp - Y * sp]; }, at = p => { const q = turn(p); return [q[0], q[1] + H, q[2]]; }, body = { turn, at };
  // The body, from the tail to where the neck comes out of it.
  skin.tube([[0, .035, -.47, .012, .008], [0, .040, -.40, .055, .040], [0, .030, -.29, .098, .088], [0, .012, -.14, .132, .130], [0, -.004, .02, .145, .152], [0, .002, .17, .130, .142], [0, .024, .29, .092, .102], [0, .050, .375, .060, .068]].map(([x, y, z, rx, ry]) => ({ at: at([x, y, z]), rx, ry, col: WHITE })), 14, turn([1, 0, 0]));
  for (let i = -3; i <= 3; i++) feather(skin, at([i * .016, .045 - abs(i) * .004, -.36]), turn(unit([i * .13, -.10, -1])), turn([0, 1, 0]), 0.27, 0.052, 0, 0.02, WHITE, WHITE);
  // The neck, and the head on the end of it. The white goes from behind the eye down the nape.
  let p = at([0, .040, .335]); const rings = [], step = NECK / RINGS; let dir;
  for (let i = 0; i <= RINGS; i++) { const u = i / RINGS, a = through(pose.neck, u), y = pose.turn * smooth(u * 1.15), r = lerp(.064, .0245, smooth(u * 1.9)) + .005 * smooth((u - .8) * 5); dir = [sin(y) * cos(a), sin(a), cos(y) * cos(a)]; if (i) p = add(p, dir, step); rings.push({ at: p, rx: r, ry: r * 1.10, col: u < .10 ? WHITE : q => (u > .52 && sin(q) > lerp(.93, -.1, smooth((u - .52) / .42)) ? WHITE : BLACK) }); }
  const yaw = pose.turn, B = pose.bill, ahead = [sin(yaw) * cos(B), sin(B), cos(yaw) * cos(B)], left0 = [cos(yaw), 0, -sin(yaw)], up0 = cross(ahead, left0), ct = cos(pose.tilt), st = sin(pose.tilt), left = add(add([0, 0, 0], left0, ct), up0, st), up = add(add([0, 0, 0], up0, ct), left0, -st), h = (x, y, z) => add(add(add(p, left, x), up, y), ahead, z);
  // (carried round with the neck, "up" comes out behind it: the nape)
  skin.tube(rings, 10, [1, 0, 0]);
  skin.tube([[-.030, .010, .020, .024], [.000, .014, .033, .038], [.034, .016, .034, .036], [.066, .010, .026, .027], [.092, .003, .0145, .017], [.112, .000, .011, .0125]].map(([z, y, rx, ry], i) => ({ at: h(0, y, z), rx, ry, col: a => (i < 3 ? (sin(a) < -.55 && i > 0 ? BLACK : WHITE) : i < 5 ? BLACK : HORN) })), 10, left);
  skin.tube([[.002, .046, .012, .004], [.022, .053, .023, .006], [.046, .047, .023, .006], [.066, .036, .016, .005], [.080, .026, .007, .003]].map(([z, y, rx, ry]) => ({ at: h(0, y, z), rx, ry, col: RED })), 8, left);
  for (const s of [1, -1]) skin.tube([[.0255, .0015], [.0335, .0062], [.0350, .0010]].map(([x, r]) => ({ at: h(s * x, .020, .048), rx: r, ry: r, col: EYE })), 6, up);
  const jaw = (g, w, y) => { const c = cos(g), n = sin(g); return [[0, w], [.35, w * .82], [.75, w * .5], [1, w * .12]].map(([t, r]) => ({ at: h(0, y + n * .168 * t, .104 + c * .168 * t), rx: r, ry: r * .72, col: t > .8 ? CREAM : HORN })); };
  skin.tube(jaw(pose.gape * 0.10, .0095, .0035), 7, left); skin.tube(jaw(-pose.gape * 0.32 - .015, .0085, -.0045), 7, left);
  // Legs: white to the thigh, and the joint you'd take for a knee goes backward.
  pose.feet.forEach((f, k) => {
    const s = k ? -1 : 1, hip = at([s * HIP[0], HIP[1], HIP[2]]), foot = [f.x, f.y + .022, f.z], knee = joint(hip, foot, SHIN, FOOT, [s * .06, .10, -1]), d = unit(add(foot, knee, -1)), front = [0, 0, 1];
    skin.tube([[-.10, .055, .075], [.06, .046, .060], [.20, .028, .034], [.33, .013, .015], [.40, .0095, .0095]].map(([t, rx, ry]) => ({ at: mix(hip, knee, t), rx, ry, col: t < .33 ? WHITE : LEG })), 8);
    skin.tube([[.36, .009], [.86, .0095], [1, .0145]].map(([t, r]) => ({ at: mix(hip, knee, t), rx: r, ry: r, col: LEG })), 7);
    skin.tube([[0, .0145], [.10, .0100], [.55, .0085], [.93, .0095], [1, .012]].map(([t, r]) => ({ at: mix(knee, foot, t), rx: r, ry: r, col: LEG })), 7);
    const heel = add(foot, d, .004), hang = f.toe; for (const [a, long] of [[0, .105], [.55, .085], [-.55, .085], [PI, .032]]) { const out = [sin(a + s * .06), 0, cos(a + s * .06)], way = unit(mix(out, add(unit(add(d, front, .12)), out, .16), hang)); skin.tube([[0, .0085], [.55, .0060], [1, .0022]].map(([t, r]) => ({ at: add(add(heel, way, long * t), [0, -1, 0], (1 - hang) * .012 * min(1, t * 3)), rx: r, ry: r * .8, col: LEG })), 5); }
  });
  wing(skin, 1, body, pose, 0); wing(skin, -1, body, pose, 1); skin.first = false; return { head: p, tip: h(0, -.004, .255) };
}
const abs = Math.abs;

const material = () => paint({ side: THREE.DoubleSide, vertex: /* glsl */`in vec3 aC; out vec3 vP, vN, vC, vL;
    void main() { vec4 w = modelMatrix * vec4(position, 1); vP = w.xyz; vN = mat3(modelMatrix) * normal; vC = aC; vL = position; gl_Position = projectionMatrix * viewMatrix * w; }`,
  // White feathers let a good deal of the sun through; black ones shine a little, blue.
  fragment: /* glsl */`in vec3 vP, vN, vC, vL; void main() { vec3 N = normalize(vN), E = normalize(cameraPosition - vP); if (dot(N, E) < 0.) N = -N; float f = noise(vL.xz * 9. + vL.y * 7.).r, w = dot(vC, vec3(.333)); vec3 c = vC * (.93 + .14 * f), s = lit(c, vP, normalize(N + vec3(0, .22, 0)), .42 * step(.5, w), 1.02, sunAt(vP, N));
    s += (1. - smoothstep(.05, .3, w)) * pow(max(0., 1. - dot(N, E)), 3.) * skyOn(N) * vec3(.10, .13, .18);
    if (uBank.w > 0.) s *= mix(vec3(1), vec3(.66, .76, .85), uBank.w * smoothstep(.3, .8, w) * (.18 + .62 * pow(1. - abs(dot(N, E)), 1.6))); /* white over white cloud, it wants its edges */ o = vec4(airOver(s, vP, cameraPosition), 1); }` });

export class CraneBody {
  constructor(size = 0.97) {
    this.skin = new Skin(); const s = this.skin; this.top = shape(s, STANDING); const g = (this.geometry = new THREE.BufferGeometry()), mat = material();
    this.position = new THREE.BufferAttribute(new Float32Array(s.p), 3); this.normal = new THREE.BufferAttribute(new Float32Array(s.n), 3); for (const a of [this.position, this.normal]) a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("position", this.position); g.setAttribute("normal", this.normal); g.setAttribute("aC", new THREE.Float32BufferAttribute(s.c, 3)); g.setIndex(s.i);
    this.object = new THREE.Mesh(g, mat); this.object.customDepthMaterial = mat.shadow; this.object.castShadow = true; this.object.frustumCulled = false; this.object.scale.setScalar(size); this.size = size;
  }
  pose(pose) { this.top = shape(this.skin, pose); this.position.array.set(this.skin.p); this.normal.array.set(this.skin.n); this.position.needsUpdate = this.normal.needsUpdate = true; }
}
