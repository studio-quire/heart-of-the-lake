// The few things people hold: a paper lantern, a bunch of flowers, a needle's thread, a pen, a knife, oars.
import * as THREE from "../vendor/three/three.module.min.js";
import { B } from "./shape.js";
import { pinch } from "./moves/touch.js";
import * as v from "./vec.js";

const mat = (color, more = {}) => new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, ...more });
const made = {}, once = (k, f) => (made[k] ??= f());
const mesh = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = true; x.receiveShadow = true; return x; };
const rod = (r0, r1, l, n = 6) => new THREE.CylinderGeometry(r1, r0, l, n).translate(0, l / 2, 0);
const make = {
  lantern() { // four papered sides on a little raft, a flame inside
    const g = new THREE.Group(), wood = once("wood", () => mat("#8a6a48")), paper = once("paper", () => mat("#f3dcae", { emissive: "#ffb35c", emissiveIntensity: 0.9 }));
    g.add(mesh(once("raft", () => new THREE.BoxGeometry(0.17, 0.016, 0.17).translate(0, 0.008, 0)), wood)); const s = 0.056;
    for (const [x, z] of [[s, s], [-s, s], [s, -s], [-s, -s]]) { const p = mesh(once("post", () => new THREE.BoxGeometry(0.008, 0.165, 0.008).translate(0, 0.09, 0)), wood); p.position.set(x, 0.01, z); g.add(p); }
    g.add(mesh(once("sides", () => new THREE.CylinderGeometry(0.076, 0.076, 0.135, 4, 3, true).rotateY(Math.PI / 4).translate(0, 0.095, 0)), paper)); g.add(mesh(once("lid", () => new THREE.CylinderGeometry(0.03, 0.088, 0.02, 4, 1, true).rotateY(Math.PI / 4).translate(0, 0.182, 0)), wood)); return g;
  },
  flowers() {
    const g = new THREE.Group(), stem = once("stem", () => mat("#5d7a3e")), heads = ["#efe6cf", "#d98c8c", "#7f8fce", "#e8c25a", "#c96a86"].map((c) => once(c, () => mat(c)));
    for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.012 + 0.0085 * Math.sqrt(i) * 1.5, tilt = r * 7, s = new THREE.Group(), l = 0.27 + 0.045 * Math.sin(i * 5.1); s.add(mesh(once("stalk", () => rod(0.0022, 0.0018, 1, 5)), stem)); s.children[0].scale.y = l; const h = mesh(once("bloom", () => { const b = new THREE.SphereGeometry(0.021, 10, 6); b.scale(1, 0.62, 1); return b; }), heads[i % 5]); h.position.y = l; h.scale.setScalar(0.8 + 0.4 * Math.abs(Math.sin(i * 3.3))); s.add(h); if (i % 3 === 0) { const f = mesh(once("frond", () => new THREE.ConeGeometry(0.017, 0.10, 4).scale(1, 1, 0.25)), stem); f.position.y = l * 0.75; f.rotation.z = 0.35; s.add(f); } s.position.y = -0.13; s.rotation.set(Math.cos(a) * tilt, 0, -Math.sin(a) * tilt); g.add(s); }
    return g;
  },
  thread: () => mesh(once("thread", () => rod(0.0012, 0.0012, 1, 4)), once("white", () => mat("#efe7d2"))),
  bluethread: () => mesh(once("bluethread", () => rod(0.0033, 0.0033, 1, 5)), once("blue", () => mat("#3f78c4", { emissive: "#24508c", emissiveIntensity: 0.55 }))),
  pen: () => mesh(once("pen", () => rod(0.0022, 0.0042, 0.15, 6).translate(0, -0.035, 0)), once("ink", () => mat("#3a2f2a"))),
  knife() { const g = new THREE.Group(); g.add(mesh(once("haft", () => rod(0.008, 0.009, 0.09, 8).translate(0, 0.0, 0)), once("wood", () => mat("#8a6a48")))); g.add(mesh(once("blade", () => new THREE.ConeGeometry(0.007, 0.06, 4).scale(1, 1, 0.3).rotateX(Math.PI).translate(0, -0.03, 0)), once("steel", () => mat("#a9b0b4")))); return g; },
  oar() { const g = new THREE.Group(); g.add(mesh(once("loom", () => rod(0.017, 0.022, 2.05, 8)), once("pale", () => mat("#b79a72")))); g.add(mesh(once("bladeOar", () => new THREE.BoxGeometry(0.13, 0.5, 0.012).translate(0, 2.2, 0)), once("pale", () => mat("#b79a72")))); return g; },
};

/** Puts what's asked for into the hands, taking away what isn't. wanted: from the act's props(c). */
export class Props {
  constructor(object) { this.parent = object; this.have = []; }
  show(wanted, c) {
    const o = this.parent.position, rig = c.me.rig;
    for (let i = 0; i < Math.max(wanted.length, this.have.length); i++) {
      const w = wanted[i]; let h = this.have[i]; if (h && h.kind !== w?.kind) { h.node.removeFromParent(); this.have[i] = h = undefined; } if (!w) continue;
      if (!h) { h = this.have[i] = { kind: w.kind, node: make[w.kind](w) }; this.parent.add(h.node); }
      const n = h.node; let at = w.at, up = null, len = 0;
      if (w.level !== undefined) { const a = pinch(c, "L"), b = pinch(c, "R"), h = c.me.heading, k = w.level * 0.8; at = [(a[0] + b[0]) / 2 + Math.sin(h) * 0.02, Math.max(a[1], b[1]) + 0.012, (a[2] + b[2]) / 2 + Math.cos(h) * 0.02]; up = v.unit([-Math.sin(h) * k, 1, -Math.cos(h) * k]); } // in both hands, and level, but as it's drunk from
      else if (w.hand) { at = pinch(c, w.hand); const H = c.m.hand[w.hand], R = rig.R[B["hand" + w.hand]]; up = v.unit(v.add(v.mv(R, H.back), v.add(v.mul(v.mv(R, H.dir), -0.75), [0, 0.35, 0]))); if (w.steady !== undefined) up = v.unit(v.mix(up, [0, 1, 0], w.steady)); }
      if (w.to) { at = w.from; up = v.sub(w.to, w.from); len = v.len(up); up = v.unit(up); }
      if (w.along) { at = w.from; const z = v.unit(v.mad(w.face, w.along, -v.dot(w.face, w.along))), x = v.cross(w.along, z); n.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(...[x, w.along, z].map((q) => new THREE.Vector3(...q)))); }
      if (w.through) { at = w.from; up = v.unit(v.sub(w.through, w.from)); at = v.mad(at, up, -0.08); }
      n.userData.tell?.(w); n.position.set(at[0] - o.x, at[1] - o.y, at[2] - o.z); if (w.along) { /* turned already */ } else if (up) n.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...up)); else n.rotation.set(w.lean ?? 0, w.turn ?? 0, 0, "YXZ"); if (len) n.scale.set(1, Math.max(len, 0.001), 1); else if (w.w !== undefined) n.scale.setScalar(Math.max(0.001, w.w));
    }
    this.have.length = wanted.length;
  }
}
// For drinking, giving and marrying.
make.cup = () => mesh(once("cup", () => new THREE.LatheGeometry([[0.0, 0], [0.013, 0], [0.012, 0.006], [0.024, 0.018], [0.030, 0.038], [0.028, 0.038], [0.022, 0.018], [0, 0.010]].map(([x, y]) => new THREE.Vector2(x, y - 0.02)), 18)), once("celadon", () => mat("#9fc4ae")));
// A bowl at supper, held as the cup is; what's in it is that evening's.
make.bowl = (p) => { const g = new THREE.Group(); g.add(mesh(once("bowl", () => new THREE.LatheGeometry([[0, 0], [.028, 0], [.030, .008], [.056, .028], [.070, .056], [.072, .060], [.067, .058], [.052, .028], [0, .018]].map(([x, y]) => new THREE.Vector2(x, y - .03)), 20)), once("bowlclay", () => mat("#a58a68")))); const [r, G, b] = p?.broth ?? [.6, .3, .1], c = new THREE.Color().setRGB(r, G, b, THREE.LinearSRGBColorSpace).getStyle(); g.add(mesh(once("broth", () => new THREE.CircleGeometry(.060, 18).rotateX(-Math.PI / 2).translate(0, .014, 0)), once("broth" + c, () => mat(c)))); return g; };
// The tea house's small pot, its spout toward +z; what runs out of it; a walnut cookie; and the cup with jasmine in it, whose flowers come up and open (open: seconds since it was poured).
make.teapot = () => { const g = new THREE.Group(), clay = once("potclay", () => mat("#6b3a24")), c = pts => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 20); g.add(mesh(once("potbody", () => c([[0, -.030], [.030, -.030], [.050, -.010], [.052, .010], [.036, .030], [.030, .034], [.012, .040], [.005, .044], [.009, .052], [0, .057]])), clay)); g.add(mesh(once("potspout", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -.008, .040], [0, .002, .062], [0, .022, .080]].map(p => new THREE.Vector3(...p))), 8, .0085, 8)), clay)); g.add(mesh(once("pothandle", () => new THREE.TorusGeometry(.022, .005, 6, 14, Math.PI).rotateZ(Math.PI / 2).rotateY(-Math.PI / 2).translate(0, .003, -.046)), clay)); return g; };
make.stream = () => mesh(once("stream", () => rod(.0024, .0015, 1, 6)), once("tea", () => mat("#b87a2e", { emissive: "#5a3208", emissiveIntensity: .5, transparent: true, opacity: .85 })));
make.cookie = () => { const g = new THREE.Group(), n = 9; g.add(mesh(once("cookie", () => { const b = new THREE.SphereGeometry(.036, 22, 10); b.scale(1, .28, 1); return b; }), once("crust", () => mat("#c98f4a")))); g.add(mesh(once("cracks", () => { const p = [], add = (a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / l * w, z = (b[0] - a[0]) / l * w, y = ([u, v]) => .0106 * Math.sqrt(Math.max(0, 1 - (u * u + v * v) / .0013)); for (const q of [[a[0] - x, a[1] - z], [b[0] - x, b[1] - z], [b[0] + x, b[1] + z], [a[0] - x, a[1] - z], [b[0] + x, b[1] + z], [a[0] + x, a[1] + z]]) p.push(q[0], y(q) + .0004, q[1]); }; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .3 * Math.sin(i * 7), r = .012 + .004 * Math.sin(i * 5), A = [Math.cos(a) * r, Math.sin(a) * r], m = [Math.cos(a + .18) * .021, Math.sin(a + .18) * .021]; add(A, m, .0011); add(m, [Math.cos(a - .05) * .031, Math.sin(a - .05) * .031], .0008); const b = (i + 1) / n * 6.283 + .3 * Math.sin((i + 1) * 7), s = .012 + .004 * Math.sin((i + 1) * 5); add(A, [Math.cos(b) * s, Math.sin(b) * s], .0009); } const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); q.computeVertexNormals(); return q; }), once("crackdark", () => mat("#7d4c20")))); g.add(mesh(once("walnut", () => { const b = new THREE.SphereGeometry(.0085, 8, 6); b.scale(1.2, .6, .9); b.translate(0, .0115, 0); return b; }), once("nut", () => mat("#6a4122")))); return g; };
const PETAL = () => { const g = new THREE.SphereGeometry(1, 8, 5); g.scale(.0043, .0011, .0025); g.translate(.0040, 0, 0); return g; };
make.jasmine = () => {
  const g = make.cup(), all = new THREE.Group(), white = once("petal", () => mat("#fffdf2", { emissive: "#8f8d80", emissiveIntensity: .35 })), leaf = once("teagreen", () => mat("#6f7a35")); all.add(g); all.add(mesh(once("liquor", () => new THREE.CircleGeometry(.0252, 20).rotateX(-Math.PI / 2).translate(0, .0085, 0)), once("palegold", () => mat("#cdbb58", { emissive: "#5c5318", emissiveIntensity: .35 }))));
  for (let i = 0; i < 4; i++) { const l = mesh(once("tealeaf", () => new THREE.SphereGeometry(1, 6, 4).scale(.007, .0007, .0022)), leaf); l.position.set(Math.cos(i * 1.9 + 1) * .013, .0088, Math.sin(i * 1.9 + 1) * .013); l.rotation.y = i * 2.3; all.add(l); }
  // Six of them, that come up one after another: a bud, and then five petals and more, let down.
  const buds = Array.from({ length: 6 }, (_, i) => { const f = new THREE.Group(), r = i ? .0150 : .003, a = i * 1.2566 + .4; f.position.set(Math.cos(a) * r, .0095, Math.sin(a) * r); f.rotation.y = i * 1.7; for (let k = 0; k < 9; k++) { const arm = new THREE.Group(), p = mesh(once("jpetal", PETAL), white); arm.rotation.y = k < 6 ? k / 6 * 6.283 : k / 3 * 6.283 + .5; arm.add(p); f.add(arm); p.userData.in = k >= 6; } all.add(f); return f; });
  all.userData.tell = ({ open = 9 }) => buds.forEach((f, i) => { const t = open - 1.2 - i * .95, up = Math.min(1, Math.max(0, t / .9)), o = Math.min(1, Math.max(0, (t - .7) / 2.6)), e = o * o * (3 - 2 * o); f.visible = up > 0; f.scale.setScalar(.35 + .65 * up); f.position.y = .0062 + .0034 * up; for (const arm of f.children) { const p = arm.children[0]; p.rotation.z = (p.userData.in ? 1.45 - .55 * e : 1.40 - 1.22 * e); p.scale.setScalar(p.userData.in ? .62 : .75 + .25 * e); } }); all.userData.tell({}); all.scale.setScalar(1.3); const whole = new THREE.Group(); whole.add(all); whole.userData.tell = all.userData.tell; return whole;
};
make.gift = () => { const g = new THREE.Group(); g.add(mesh(once("box", () => new THREE.BoxGeometry(0.19, 0.085, 0.13)), once("lacquer", () => mat("#8e1f1c")))); g.add(mesh(once("lidbox", () => new THREE.BoxGeometry(0.198, 0.022, 0.138).translate(0, 0.045, 0)), once("lacquer2", () => mat("#a82a22")))); for (const r of [0, 1]) g.add(mesh(once("tie" + r, () => (r ? new THREE.BoxGeometry(0.204, 0.112, 0.016) : new THREE.BoxGeometry(0.016, 0.112, 0.144)).translate(0, 0.006, 0)), once("gold", () => mat("#d9b25a")))); return g; };
make.ring = () => mesh(once("band", () => new THREE.TorusGeometry(0.0125, 0.0027, 8, 24)), once("ringGold", () => mat("#f0c860", { emissive: "#a86a10", emissiveIntensity: 0.6 })));

// For the dances guests make up (moves/made.js): a crane's white feather, its quill at the origin and its tip up; and a bubble, all but nothing except where it turns away from whoever looks.
make.feather = () => mesh(once("feather", () => {
  const p = [], ix = [], N = 14, at = (u, side) => { const w = side * 0.0135 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.10 + u * 0.88)), 0.7) * (u < 0.16 ? u / 0.16 * 0.6 + 0.06 : 1) * (1 - 0.35 * Math.max(0, u - 0.7) / 0.3); return [w * (side > 0 ? 1.15 : 0.8) + 0.018 * u * u, 0.135 * u, 0.020 * u * u + Math.abs(w) * 0.30]; };
  for (let i = 0; i <= N; i++) for (const s of [-1, 0, 1]) p.push(...at(i / N, s)); for (let i = 0; i < N; i++) for (const j of [0, 1]) { const a = i * 3 + j; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g.scale(1.25, 1.25, 1.25); }), once("down", () => mat("#fbf9f2", { emissive: "#8d8b84", emissiveIntensity: 0.45 })));
make.bubble = () => { const m = new THREE.Mesh(once("bubble", () => new THREE.SphereGeometry(0.042, 20, 14)), once("film", () => Object.assign(new THREE.MeshLambertMaterial({ color: "#dff3ff", emissive: "#a9c8dd", emissiveIntensity: 0.55, transparent: true, depthWrite: false }), { onBeforeCompile: (s) => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "float turnsAway = 1.0 - abs(dot(normalize(vViewPosition), normal)); outgoingLight = mix(outgoingLight, outgoingLight * vec3(1.05, 0.82 + 0.35 * sin(turnsAway * 9.0), 1.0 + 0.25 * cos(turnsAway * 7.0)), 0.6); diffuseColor.a = 0.12 + 0.88 * pow(turnsAway, 1.9) + 0.75 * smoothstep(0.972, 0.99, dot(normal, normalize(vec3(-0.45, 0.65, 0.6)))); \n#include <opaque_fragment>"); } }))); m.renderOrder = 3; return m; };

// The song stage's instruments, drawn by the stage itself (place/songs/instruments.js) and fetched when somebody first takes one up: till it's in there's nothing in their hands.
const INST = {}; for (const inst of ["xiao", "dizi", "sheng", "pipa", "erhu", "erhubow"]) make[inst] = () => {
  const g = new THREE.Group(); (INST[inst] ??= Promise.all([import("/place/songs/" + "instruments.js"), import("/place/small/" + "kit.js")]).then(([m, { Bench }]) => {
    const k = new Bench(3); k.inHand = true; const o = new THREE.Vector3(); if (inst === "erhubow") { k.frame(o, new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)); m.bowAlone(k); } else { if (inst === "dizi") k.frame(o, new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)); else k.frame(o, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1)); if (inst === "sheng") for (const a of [k.x, k.y, k.z]) a.multiplyScalar(.82); m.held(k, inst, false); }
    const b = new THREE.BufferGeometry(); b.setAttribute("position", new THREE.Float32BufferAttribute(k.p, 3)); b.setAttribute("normal", new THREE.Float32BufferAttribute(k.n, 3)); b.setAttribute("color", new THREE.Float32BufferAttribute(k.c, 3)); b.setIndex(k.i); return b;
  }).catch((e) => { INST[inst] = null; throw e; })).then((b) => g.add(mesh(b, once("lacquered", () => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))))).catch((e) => console.warn("an instrument:", e.message)); return g;
};
