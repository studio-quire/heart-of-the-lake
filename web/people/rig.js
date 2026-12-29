// The skeleton: a pose in words a body would use (pelvis, spine, where each hand is, how the fingers lie) worked
// out into bones. A pose is one flat array, so any two can be blended or eased between, slot by slot.
import { BONES, B } from "./shape.js";
import { clamp, lerp, smooth } from "./maths.js";
import * as v from "./vec.js";
import { FINGERS } from "./hands.js";

const names = ["px", "py", "pz", "pyaw", "ppitch", "proll", "pitch", "roll", "yaw", "nod", "tilt", "turn",
  ...["L", "R"].flatMap((s) => ["shrug" + s, ...["x", "y", "z"].map((a) => "h" + s + a), ...["x", "y", "z"].map((a) => "e" + s + a), ...["x", "y", "z"].map((a) => "d" + s + a), ...["x", "y", "z"].map((a) => "n" + s + a),
    "index" + s, "middle" + s, "ring" + s, "little" + s, "spread" + s, "thumb" + s, "across" + s,
    "f" + s, "fx" + s, "fy" + s, "fz" + s, "fyaw" + s, "fpitch" + s, "kx" + s]),
  "smile", "open", "lids", "gx", "gy", "brows", "inner", "pucker", "glad", "blush", "round", "wet"];
/** Where each part of a pose is in its array. */
export const AT = Object.fromEntries(names.map((n, i) => [n, i]));
export const SIZE = names.length, FACE_FROM = AT.smile, FEET = (s) => AT["f" + s];
const PARENT = BONES.map((n) => {
  const s = n.at(-1), f = n.match(/^(thumb|index|middle|ring|little)(\d)([LR])$/);
  if (f) return f[2] === "1" ? B["hand" + f[3]] : B[f[1] + (f[2] - 1) + f[3]];
  return B[{ pelvis: null, spine: "pelvis", chest: "spine", neck: "chest", head: "neck", ["clav" + s]: "chest", ["arm" + s]: "clav" + s, ["fore" + s]: "arm" + s, ["hand" + s]: "fore" + s, ["thigh" + s]: "pelvis", ["shin" + s]: "thigh" + s, ["foot" + s]: "shin" + s, ["toe" + s]: "foot" + s }[n]];
});

const HAIR = [...['A', 'B', 'C'].flatMap((s) => [['hair' + s + '1', 0.18], ['hair' + s + '2', 0.72], ['hair' + s + '3', 1]]), ['beard', 0.25]];

export class Rig {
  constructor(m) {
    this.m = m; this.rest = BONES.map((n) => m.joints[n] ?? m.joints.head);
    this.R = BONES.map(() => v.I); this.P = this.rest.map((p) => p.slice()); this.scale = new Map();
    this.pose = new Float32Array(SIZE); this.old = 0; this.turnBase = v.I;
  }
  at(n) { return this.P[B[n]]; }
  turn(n) { return this.R[B[n]]; }
  /** Where a point fixed to a bone at rest is now. */
  point(bone, p) { const i = B[bone]; return v.add(this.P[i], v.mv(this.R[i], v.sub(p, this.rest[i]))); }
  #place(i, R) { const q = PARENT[i]; this.P[i] = v.add(this.P[q], v.mv(this.R[q], v.sub(this.rest[i], this.rest[q]))); this.R[i] = R; }

  /** Pelvis to head. base: {at: [x, y, z] on the ground, heading}. */
  torso(pose, base) {
    this.base = base; const g = (k) => pose[AT[k]], o = this.old, m = this.m;
    const H = v.ry(base.heading); this.turnBase = H;
    const sway = (p, r, y) => v.mm(v.mm(v.ry(y), v.rx(p)), v.rz(-r));
    this.P[B.pelvis] = v.add(base.at, v.mv(H, v.add(this.rest[B.pelvis], [g("px"), g("py") - 0.018 * o * m.k, g("pz") - 0.02 * o])));
    this.R[B.pelvis] = v.mm(H, sway(g("ppitch") + 0.05 * o, g("proll"), g("pyaw")));
    // Age settles in the upper back, and the head comes up out of it to go on looking ahead.
    const p = g("pitch"), r = g("roll"), y = g("yaw");
    this.#place(B.spine, v.mm(this.R[B.pelvis], sway(p * 0.42 + 0.06 * o, r * 0.45, y * 0.4)));
    this.#place(B.chest, v.mm(this.R[B.spine], sway(p * 0.58 + 0.24 * o, r * 0.55, y * 0.6)));
    const n = g("nod"), t = g("tilt"), u = g("turn");
    this.#place(B.neck, v.mm(this.R[B.chest], sway(n * 0.35 + 0.20 * o, t * 0.4, u * 0.42)));
    this.#place(B.head, v.mm(this.R[B.neck], sway(n * 0.65 - 0.42 * o, t * 0.6, u * 0.58)));
  }

  /** Long hair and a long beard go from moving with the head to lying on the shoulders. sway: [forward, sideways], radians. */
  hair(sway = [0, 0]) {
    const H = this.R[B.head], C = this.R[B.chest], back = v.mm(v.tr(C), H);
    for (const [n, f] of HAIR) {
      const i = B[n], r = this.rest[i], h = v.add(this.P[B.head], v.mv(H, v.sub(r, this.rest[B.head]))), c = this.fromChest(v.sub(r, this.rest[B.chest]));
      this.P[i] = v.mix(h, c, f); this.R[i] = v.mm(v.mm(C, v.part(back, 1 - f)), v.mm(v.rx(-sway[0] * f), v.rz(-sway[1] * f)));
    }
  }

  fromPelvis(p) { return v.add(this.P[B.pelvis], v.mv(this.R[B.pelvis], v.sub(p, this.rest[B.pelvis]))); }
  toChest(p) { return v.mv(v.tr(this.R[B.chest]), v.sub(p, this.P[B.chest])); }
  fromChest(p) { return v.add(this.P[B.chest], v.mv(this.R[B.chest], p)); }

  arms(pose) {
    for (const [s, g] of [["L", 1], ["R", -1]]) {
      const C = this.R[B.chest], a = AT["h" + s + "x"], get = (i) => [pose[a + i], pose[a + i + 1], pose[a + i + 2]];
      let goal = this.fromChest(get(0)); const pole = v.mv(C, get(3)), dir = v.unit(v.mv(C, get(6))), palm = v.mv(C, get(9));
      const { up, fore, lean } = this.m.arm, hand = this.m.hand[s];
      // The collarbone helps: up as the hand goes high, round as it reaches across or ahead.
      const rest = v.add(this.P[B.chest], v.mv(C, v.sub(this.rest[B["arm" + s]], this.rest[B.chest]))), way = v.mv(v.tr(C), v.sub(goal, rest)), far = clamp(v.len(way) / (up + fore));
      const lift = pose[AT["shrug" + s]] + 0.42 * smooth(-0.1, 0.9, way[1] / (up + fore)) * far, ahead = 0.30 * smooth(0.25, 1, way[2] / (up + fore)) * far - 0.12 * smooth(0.1, 0.6, -way[2] / (up + fore));
      this.#place(B["clav" + s], v.mm(C, v.mm(v.ry(-g * ahead), v.rz(g * lift))));
      this.#place(B["arm" + s], v.I);
      const S = this.P[B["arm" + s]]; let to = v.sub(goal, S), L = v.len(to); const max = (up + fore) * 0.995;
      if (L > max) { to = v.mul(to, max / L); L = max; goal = v.add(S, to); this["short" + s] = v.dist(goal, this.fromChest(get(0))); } else this["short" + s] = 0;
      L = Math.max(L, Math.abs(up - fore) + 0.03);
      const axis = v.unit(to), side = v.unit(v.flat(pole, axis)), c = clamp((up * up + L * L - fore * fore) / (2 * up * L), -1, 1), elbow = v.add(S, v.add(v.mul(axis, up * c), v.mul(side, up * Math.sqrt(1 - c * c))));
      const du = v.unit(v.sub(elbow, S)), df = v.unit(v.sub(goal, elbow));
      let hinge = v.cross(du, df); hinge = v.len(hinge) > 1e-3 ? v.unit(hinge) : v.unit(v.cross(axis, v.mul(side, -1)));
      const d0 = [g * Math.sin(lean), -Math.cos(lean), 0], back = v.tr(v.frame(d0, v.unit(v.cross(d0, [0, 0, 1]))));
      this.R[B["arm" + s]] = v.mm(v.frame(du, hinge), back);
      this.#place(B["fore" + s], v.mm(v.frame(df, hinge), back));
      // The hand: fingers along dir, palm facing palm. The wrist gives only so far, then the arm's line wins.
      let fingers = dir; const bend = Math.acos(clamp(v.dot(fingers, df), -1, 1)), most = 1.25; if (bend > most) fingers = v.unit(v.mix(df, fingers, most / bend));
      // A palm that faces along its own fingers faces no way at all, and passing near that a hand turned right over in one picture: there it's led by how the forearm lies.
      const level = v.flat(v.unit(palm), fingers), led = 0.35 * (1 - smooth(0, 0.5, v.len(level))), faces = led > 0 ? v.add(level, v.mul(v.flat(v.mv(this.R[B["fore" + s]], v.mul(hand.back, -1)), fingers), led)) : level;
      const HR = v.mm(v.frame(fingers, v.mul(faces, -1)), v.tr(v.frame(hand.dir, hand.back))), local = v.mm(v.tr(this.R[B["fore" + s]]), HR), tw = v.twistOf(local, d0);
      this.R[B["fore" + s]] = v.mm(this.R[B["fore" + s]], v.about(d0, tw * 0.55 * (1 - smooth(2.0, Math.PI, Math.abs(tw))))); // half round either way is the same place, so it has to come to nothing there
      this.#place(B["hand" + s], HR);
      this.#fingers(pose, s, g);
    }
  }
  #fingers(pose, s, g) {
    const H = this.m.hand[s], palm = v.mul(H.back, -1), o = this.old;
    FINGERS.forEach((f, i) => {
      const c = pose[AT[f + s]] + 0.07 * o, { dir } = H.fingers[f], axis = v.unit(v.cross(dir, palm)), spread = pose[AT["spread" + s]] * [0.16, 0.05, -0.06, -0.20][i];
      let R = this.R[B["hand" + s]];
      [1.38, 1.62, 1.05].forEach((most, k) => { const b = B[f + (k + 1) + s]; R = v.mm(R, k ? v.about(axis, c * most) : v.mm(v.about(palm, spread * -g), v.about(axis, c * most))); this.#place(b, R); });
    });
    const { dir, up } = H.fingers.thumb, bend = v.unit(v.cross(up, dir)), c = pose[AT["thumb" + s]], a = pose[AT["across" + s]];
    let R = v.mm(this.R[B["hand" + s]], v.mm(v.about(H.dir, a * 0.75 * g), v.about(palm, a * 0.35 * g))); this.#place(B["thumb1" + s], R);
    R = v.mm(R, v.about(bend, c * -0.75 * g)); this.#place(B["thumb2" + s], R); R = v.mm(R, v.about(bend, c * -1.1 * g)); this.#place(B["thumb3" + s], R);
  }

  /** feet: {L: {at: ankle in the world, yaw, pitch (+ toes up), knee: outward turn}, R} */
  legs(feet) {
    for (const [s, g] of [["L", 1], ["R", -1]]) {
      const f = feet[s], { thigh, shin } = this.m;
      this.#place(B["thigh" + s], v.I);
      const S = this.P[B["thigh" + s]]; let to = v.sub(f.at, S), L = v.len(to); const max = (thigh + shin) * 0.998; if (L > max) { to = v.mul(to, max / L); L = max; } L = Math.max(L, 0.12);
      const axis = v.unit(to), yaw = f.kneeYaw ?? f.yaw, fwd = f.pole ?? [Math.sin(yaw + g * (f.knee ?? 0.06)), 0.0, Math.cos(yaw + g * (f.knee ?? 0.06))];
      const side = v.unit(v.flat(fwd, axis)), c = clamp((thigh * thigh + L * L - shin * shin) / (2 * thigh * L), -1, 1), knee = v.add(S, v.add(v.mul(axis, thigh * c), v.mul(side, thigh * Math.sqrt(1 - c * c)))), foot = v.add(S, to);
      const du = v.unit(v.sub(knee, S)), df = v.unit(v.sub(foot, knee)); let hinge = v.cross(axis, side); hinge = v.unit(hinge);
      const d0 = [0, -1, 0], h0 = v.cross(d0, [0, 0, 1]), back = v.tr(v.frame(d0, h0));
      this.R[B["thigh" + s]] = v.mm(v.frame(du, hinge), back); this.#place(B["shin" + s], v.mm(v.frame(df, hinge), back));
      this.#place(B["foot" + s], v.mm(v.ry(f.yaw), v.rx(-f.pitch)));
      this.#place(B["toe" + s], v.mm(v.ry(f.yaw), v.rx(-(f.pitch < 0 ? f.pitch * (f.toe ?? 0.1) : f.pitch))));
    }
  }

  /** Into the texture the shader reads, about an origin. */
  write(out, origin) {
    for (let i = 0; i < BONES.length; i++) {
      const R = this.R[i], P = this.P[i], r = this.rest[i], o = i * 12;
      for (let k = 0; k < 3; k++) { out[o + k * 4] = R[k * 3]; out[o + k * 4 + 1] = R[k * 3 + 1]; out[o + k * 4 + 2] = R[k * 3 + 2]; out[o + k * 4 + 3] = P[k] - origin[k] - (R[k * 3] * r[0] + R[k * 3 + 1] * r[1] + R[k * 3 + 2] * r[2]); }
    }
  }
}
