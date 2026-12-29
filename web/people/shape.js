// The measure of somebody: from what they chose and how old they are, where their joints rest and how wide they
// are at each height. Metres, y up, facing +z, so their left is +x.
import { BUILD, choice } from "../../shared/body.js";
import { clamp, lerp, smooth, bump, through, rng } from "./maths.js";

export const BONES = ["pelvis", "spine", "chest", "neck", "head",
  "clavL", "armL", "foreL", "handL", "clavR", "armR", "foreR", "handR",
  "thighL", "shinL", "footL", "toeL", "thighR", "shinR", "footR", "toeR",
  ...["L", "R"].flatMap((s) => ["thumb", "index", "middle", "ring", "little"].flatMap((f) => [1, 2, 3].map((k) => f + k + s))),
  "hairA1", "hairA2", "hairA3", "hairB1", "hairB2", "hairB3", "hairC1", "hairC2", "hairC3", "beard"];
export const B = Object.fromEntries(BONES.map((n, i) => [n, i]));

const HEIGHT = { tiny: 1.52, short: 1.61, middle: 1.70, tall: 1.79, towering: 1.90 };
// shoulders, waist and hips as shares of the middling; bust and belly in cm; limb and neck thickness; how full the face is
const FIGURE = {
  slight:   { sh: 0.93, waist: 0.88, hip: 0.90, deep: 0.88, bust: 0.6, belly: 0,   limb: 0.86, neck: 0.94, face: -0.7 },
  lean:     { sh: 1.00, waist: 0.95, hip: 0.92, deep: 0.92, bust: 0.2, belly: 0,   limb: 0.92, neck: 0.96, face: -0.5 },
  willowy:  { sh: 0.93, waist: 0.84, hip: 0.98, deep: 0.92, bust: 2.0, belly: 0,   limb: 0.90, neck: 0.95, face: -0.3 },
  middling: { sh: 1.00, waist: 1.00, hip: 1.00, deep: 1.00, bust: 0.8, belly: 0.6, limb: 1.00, neck: 1.00, face: 0 },
  athletic: { sh: 1.12, waist: 0.98, hip: 0.97, deep: 1.04, bust: 0.8, belly: 0,   limb: 1.08, neck: 1.10, face: -0.2 },
  curved:   { sh: 0.98, waist: 0.96, hip: 1.17, deep: 1.05, bust: 4.0, belly: 0.8, limb: 1.05, neck: 0.95, face: 0.3 },
  sturdy:   { sh: 1.08, waist: 1.17, hip: 1.08, deep: 1.12, bust: 1.2, belly: 2.0, limb: 1.18, neck: 1.18, face: 0.4 },
  broad:    { sh: 1.22, waist: 1.12, hip: 1.02, deep: 1.16, bust: 1.0, belly: 1.0, limb: 1.18, neck: 1.25, face: 0.1 },
  soft:     { sh: 1.02, waist: 1.24, hip: 1.18, deep: 1.18, bust: 2.6, belly: 4.0, limb: 1.15, neck: 1.08, face: 0.8 },
  ample:    { sh: 1.12, waist: 1.46, hip: 1.34, deep: 1.36, bust: 4.2, belly: 7.0, limb: 1.32, neck: 1.22, face: 1.1 },
};

// Strong bones, on any figure: broader above, narrower below, and flat in the chest (shared/body.js, `bones`).
const strong = (f) => ({ ...f, sh: f.sh * 1.12 + 0.03, waist: f.waist * 1.03, hip: f.hip * 0.90, deep: f.deep * 1.02, bust: f.bust * 0.12, limb: f.limb * 1.06, neck: f.neck * 1.09, face: f.face - 0.15 });
const HEFT = { broad: 0.8, athletic: 0.35, sturdy: 0.5, lean: 0.15, slight: 0, willowy: -0.4, curved: -0.5, middling: 0, soft: 0, ample: 0.1 };
/** How heavy somebody's bones are, above all in the face, from -0.6 to 1: as they chose; or unsaid, by figure and beard, as it was before there was a choice. */
export const heavy = (build) => { const h = HEFT[build.figure] ?? 0; return clamp(build.bones === "strong" ? Math.max(0.35, h + 0.6) : build.bones === "fine" ? Math.min(h - 0.15, 0.2) : h + (build.beard !== "none" ? 0.45 : -0.15), -0.6, 1); };

/** Everything measured once for a build; what age changes is worked out from `old`, 0 in youth to 1 at about ninety. */
export function measure(build, seed) {
  const own = FIGURE[build.figure] ?? FIGURE.middling, f = build.bones === "strong" ? strong(own) : own, r = rng(seed + "/shape");
  const H = (HEIGHT[build.height] ?? 1.7) * (0.985 + 0.03 * r());
  const k = H / 1.7, kw = Math.pow(k, 0.75), cm = 0.01;          // widths grow less than height does
  const head = 1.34e-3 * Math.pow(k, 0.45) * (0.985 + 0.03 * r()); // metres for each of the face's millimetres
  const m = { build, f, H, k, head, seed };
  /** How wide a skirt of `cut` goes out, of what it says (whose least is `least`): strong bones wear theirs falling straighter, but for a gown with a shawl, which is what it is on anybody. */
  m.falls = (cut, least) => (build.bones === "strong" && !cut.shawl ? Math.min(cut.flare, Math.max(least, cut.flare * 0.56)) : cut.flare);
  m.joints = {};
  const J = (name, x, y, z) => (m.joints[name] = [x, y, z]);
  const legs = 0.99 + 0.02 * r();
  const hipY = 0.885 * k * legs, x = (v) => v * kw * cm;
  J("pelvis", 0, 0.93 * k, 0); J("spine", 0, 1.06 * k, -0.005); J("chest", 0, 1.22 * k, -0.015);
  J("neck", 0, 1.435 * k, -0.035 * kw); J("head", 0, H - 125.5 * head, -0.02 * kw);
  const sx = x(16.2 * f.sh), sy = 1.385 * k;
  // At rest the arms hang out a little from the sides; the clothes are cut to that.
  const lean = 0.5, up = 0.285 * k, fo = 0.245 * k;
  for (const [s, g] of [["L", 1], ["R", -1]]) {
    J("clav" + s, g * x(3), 1.41 * k, -0.01); J("arm" + s, g * sx, sy, -0.02);
    J("fore" + s, g * (sx + Math.sin(lean) * up), sy - Math.cos(lean) * up, -0.02);
    J("hand" + s, g * (sx + Math.sin(lean) * (up + fo)), sy - Math.cos(lean) * (up + fo), -0.02);
    J("thigh" + s, g * x(8.6 * lerp(1, f.hip, 0.5)), hipY, 0); J("shin" + s, g * x(8.6 * lerp(1, f.hip, 0.4)), 0.475 * k * legs, 0.005);
    J("foot" + s, g * x(8.4), 0.082 * k, -0.02); J("toe" + s, g * x(8.6), 0.025, 0.105 * kw);
  }
  m.arm = { lean, up, fore: fo };
  m.thigh = hipY - 0.475 * k * legs; m.shin = 0.475 * k * legs - 0.082 * k; m.ankle = 0.082 * k; m.hip = hipY;
  m.footLong = 0.25 * kw;

  // The body's outline by height: half width, front, back, where it's widest, squareness. In centimetres for 1.70 m.
  const { sh, waist: w, hip, deep: d, belly } = f, n = f.neck;
  const neckZ = -3.4;
  const table = through([
    [80, 14.5 * hip, 8.5 * d, -10.5 * hip, 0, 2.2],
    [88, 17.2 * hip, 9.6 * d + belly * 0.5, -12.4 * hip, -1, 2.2],
    [96, 15.8 * lerp(hip, w, 0.4), 10.2 * d + belly, -10.4 * lerp(1, hip, 0.6), 0, 2.2],
    [105, 13.2 * w, 9.8 * d + belly * 0.9, -8.6 * d, 0.5, 2.2],
    [115, 14.2 * lerp(w, sh, 0.5), 10.9 * d + belly * 0.35, -10.2 * d, 0, 2.3],
    [124, 15.8 * lerp(sh, d, 0.3), 11.8 * d, -11.8 * d, -0.5, 2.4],
    [131, 16.6 * sh, 10.4 * d, -12 * d, -1, 2.4],
    [136, 16.2 * sh, 8.0 * d, -11.4 * d, -2, 2.3],
    [139.5, 13.0 * sh, 5.6, -10.4 * d, -3, 2.1],
    [142.2, 8.6 * lerp(1, sh, 0.5), 3.6, -9.6, -3.4, 2.0],
    [145, 5.9 * n, 2.3 * n, -8.9 * n, -3.4, 2.0],
    [149, 5.2 * n, 1.8 * n, -8.2 * n, -3.2, 2.0],
  ]);
  /** A point on the body at height y (m), at angle a round it (0 in front, + to their left), `out` metres off it. */
  m.body = (y, a, out = 0) => {
    const [W, F, K, R, sq] = table(y / k * 100), c = Math.cos(a), s = Math.sin(a), e = 2 / sq;
    const X = Math.sign(s) * Math.pow(Math.abs(s), e) * W;
    let Z = c > 0 ? R + (F - R) * Math.pow(c, e) : R + (K - R) * Math.pow(-c, e);
    const yc = y / k * 100;
    if (c > 0) Z += f.bust * bump(yc - 122.5, 7.5) * (0.55 * bump(Math.abs(X) - 7.5, 5) + 0.45 * bump(X, 10)) * Math.min(1, c * 2.5);
    const px = X * kw * cm, pz = Z * kw * cm;
    if (!out) return [px, y, pz];
    const l = Math.hypot(px / W, (pz - R * kw * cm) / (c > 0 ? F - R : R - K)) || 1;
    let nx = px / W / l, nz = (pz - R * kw * cm) / (c > 0 ? F - R : R - K) / l; const ln = Math.hypot(nx, nz) || 1;
    // On the slope of the shoulders "off the body" is mostly up.
    const slope = smooth(134, 139, yc) * (1 - smooth(143, 147, yc)) * 0.75;
    return [px + (nx / ln) * out * (1 - slope * 0.6), y + out * slope, pz + (nz / ln) * out * (1 - slope * 0.6)];
  };
  // Asked for thousands of times a frame by the cloth, so it's looked up: half width, front and back every centimetre.
  const G = Array.from({ length: 80 }, (_, i) => { const [W, F, K] = table(70 + i); return { w: W * kw * cm, f: F * kw * cm, b: -K * kw * cm }; });
  m.girth = (y) => { const u = Math.min(78.999, Math.max(0, y / k * 100 - 70)), i = u | 0, t = u - i, p = G[i], q = G[i + 1]; return { w: p.w + (q.w - p.w) * t, f: p.f + (q.f - p.f) * t, b: p.b + (q.b - p.b) * t }; };
  return m;
}

/** How far into age a body is: nothing before thirty, most of the change between forty-five and eighty. */
export const oldness = (age) => clamp(smooth(28, 92, age));
export const known = (k, id) => (BUILD[k].includes(id) ? id : BUILD[k][0]);
export { choice };
