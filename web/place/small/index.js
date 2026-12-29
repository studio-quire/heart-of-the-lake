// Small things the lake's words have always spoken of, for whoever goes and looks (src/telling.js). Fetched after the first
// picture (Place.later). Each is a mesh that's there when its `when(S)` says so, by the season. (Claude Opus 5.6.)
import * as THREE from "three";
import { builtMaterial } from "../built.js";
import { FAR_PAVILION as FP, TABLE } from "/shared/shore.js";
import { Bench, V, TAU } from "./kit.js";
import { PAD } from "../creatures.js";
import { lotusAtBridge } from "./lotus.js";
import { icicles, fallen } from "./fine.js";
import { BELL_OPEN } from "/shared/bell.js";
import { bells } from "./bell.js";

// The dyes on the bench by the sewing frame, and in the boat's blankets.
const DYE = { madder: [.46, .06, .045], rose: [.72, .26, .30], peach: [.86, .50, .33], ochre: [.72, .42, .09], gold: [.86, .62, .14], leaf: [.30, .42, .12], jade: [.10, .40, .30], sky: [.30, .52, .66], indigo: [.05, .10, .30], plum: [.24, .07, .24], ink: [.05, .05, .07], silk: [.86, .80, .66], grey: [.40, .41, .43], brown: [.30, .17, .10], violet: [.40, .28, .58] };
const WOOD = [.33, .19, .10], PALE = [.62, .48, .31], IRON = [.085, .075, .07], BRONZE = [.30, .20, .09], RED = [.42, .06, .04];

// Cloth folded into a slab: soft along its front and back, its layers showing at the ends.
function folded(k, [x, y, z], w, h, d, turn, col, band) {
  const c = Math.cos(turn), s = Math.sin(turn), P = (a, b, e) => [x + a * c + e * s, y + b, z - a * s + e * c]; k.grid((t, u) => { const a = t * TAU, q = (v, n) => Math.sign(v) * Math.abs(v) ** n; return P((u - 0.5) * w, h / 2 + q(Math.sin(a), 0.55) * h / 2, q(Math.cos(a), 0.32) * d / 2); }, 14, 6, { col: (t, u) => band && (Math.abs(u - 0.17) < 0.09 || Math.abs(u - 0.83) < 0.09) ? band : col, kind: 4, round: true, flip: false });
  for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { const b0 = h * (0.06 + i * 0.30), b1 = b0 + h * 0.24, q = [k.w(...P(e * w * 0.497, b0, e * d * 0.45)), k.w(...P(e * w * 0.497, b0, -e * d * 0.45)), k.w(...P(e * w * 0.497, b1, -e * d * 0.45)), k.w(...P(e * w * 0.497, b1, e * d * 0.45))]; k.quad(...q, { col: col.map(v => v * (0.80 - 0.12 * i)), kind: 4 }); }
}
const frogs = (k, col, belly, eye) => { k.ball([0, 0.036, -0.006], [0.036, 0.028, 0.050], 14, 9, { col: (s, t) => t < 0.42 ? belly : col }); k.ball([0, 0.052, 0.036], [0.029, 0.021, 0.030], 12, 8, { col: (s, t) => t < 0.45 ? belly : col }); for (const e of [-1, 1]) { k.ball([e * 0.019, 0.071, 0.036], [0.0095, 0.0095, 0.0095], 8, 6, { col }); k.ball([e * 0.0235, 0.072, 0.040], [0.0062, 0.0062, 0.0062], 6, 5, { col: eye }); k.ball([e * 0.036, 0.024, -0.028], [0.015, 0.018, 0.034], 8, 6, { col }); k.cord([[e * 0.040, 0.012, -0.050], [e * 0.052, 0.006, -0.018], [e * 0.050, 0.004, 0.006]], 0.0055, col, { n: 5, sides: 5, kind: 1 }); k.cord([[e * 0.022, 0.034, 0.026], [e * 0.034, 0.018, 0.036], [e * 0.032, 0.003, 0.050]], 0.006, col, { n: 5, sides: 5, kind: 1 }); } };

export function small({ level, trees, built, water, hall }) {
  const low = level === "low", group = new THREE.Group(), mat = builtMaterial(), lamps = [], things = []; group.name = "small";
  const mesh = (name, make) => { const k = new Bench(name.length * 7 + 3); make(k); const m = new THREE.Mesh(k.geometry(), mat); m.geometry.computeBoundingSphere(); m.name = name; m.layers.set(1); return m; }, thing = (name, make, when, { into = group, shade = true, roofed = false } = {}) => { const m = mesh(name, make); if (roofed) { const a = m.geometry.attributes.aM; for (let i = 0; i < a.count; i++) a.setY(i, 0.3); } if (shade) m.layers.enable(3); m.castShadow = shade; m.customDepthMaterial = mat.shadow; into.add(m); if (when) things.push([m, when]); return m; };
  const winter = S => S.ice > 0.12, autumn = S => S.turned > 0.25 && S.snow < 0.3;
  group.add(lotusAtBridge(low)); for (const m of [icicles(low), fallen(low)]) { group.add(m); things.push([m, m.userData.when]); }

  // Lamps in the fragrant tree: paper, no bigger than a pear, on cords from its boughs.
  thing("tree lamps", k => (trees.userData.lamps ?? []).forEach(([x, y, z], i) => {
    const s = 0.085 + 0.02 * ((i * 7) % 3) / 2, d = 0.42 + 0.17 * (i % 3), Y = y - d; k.cord([[x, y, z], [x + 0.004, y - d / 2, z], [x, Y + s, z]], 0.004, [.12, .09, .06], { n: 2, sides: 3 }); k.ball([x, Y, z], [s, s * 1.12, s], low ? 8 : 12, low ? 5 : 8, { col: [.92, .50, .16], kind: 3 }); for (const e of [-1, 1]) k.turned([x, Y + e * s * 1.06, z], [[0, -0.012], [s * 0.42, -0.012], [s * 0.42, 0.012], [0, 0.012]], 8, { col: [.50, .30, .08], kind: 1 }); k.cord([[x, Y - s * 1.1, z], [x, Y - s * 1.1 - 0.10, z]], t => 0.004 + 0.007 * t, [.55, .06, .04], { n: 2, sides: 4 });
    if (i % 2 === 0) lamps.push({ at: V(x, Y, z), reach: 5.5 }); }), null, { shade: false });

  // Under the writing table in winter: a bronze brazier, for the feet.
  const coals = { at: V(TABLE.x + 0.08, TABLE.y + 0.36, TABLE.z), reach: 0 }; lamps.push(coals);
  thing("brazier", k => { const o = [TABLE.x, TABLE.y, TABLE.z], [x, y, z] = o; k.turned([x, y + 0.09, z], [[0.02, 0], [0.13, 0.015], [0.185, 0.07], [0.19, 0.13], [0.215, 0.145], [0.215, 0.16], [0.175, 0.155], [0.165, 0.10], [0, 0.095]], low ? 14 : 22, { col: BRONZE, kind: 1 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; k.cord([[x + Math.cos(a) * 0.13, y + 0.115, z + Math.sin(a) * 0.13], [x + Math.cos(a) * 0.185, y + 0.06, z + Math.sin(a) * 0.185], [x + Math.cos(a) * 0.17, y + 0.004, z + Math.sin(a) * 0.17]], 0.016, BRONZE, { n: 5, sides: 6, kind: 1 }); }
    for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 0.150 * Math.sqrt((i + 0.4) / 26), t = 0.017 + 0.010 * k.r(), hot = i % 4 !== 1; k.ball([x + Math.cos(a) * q, y + 0.195 + 0.016 * k.r(), z + Math.sin(a) * q], [t * 1.25, t, t], 6, 4, { col: hot ? [.9, .22, .05] : [.10, .085, .08], kind: hot ? 3 : 1 }); } }, winter, { shade: false, roofed: true });

  // By the sewing frame: a low bench with cloth in every dye, the scissors, and a needle left in the edge, threaded.
  const B = { x: -4.96, z: -9.12, y: TABLE.y }; thing("cloths", k => { const c = Object.values(DYE); k.bar([B.x, B.y + 0.36, B.z - 0.70], [B.x, B.y + 0.36, B.z + 0.70], 0.42, 0.045, { col: WOOD }); for (const e of [-1, 1]) for (const f of [-1, 1]) k.bar([B.x + e * 0.15, B.y, B.z + f * 0.56], [B.x + e * 0.15, B.y + 0.338, B.z + f * 0.56], 0.05, 0.05, { col: WOOD, side: [1, 0, 0] }); let i = 0; for (const [z, n] of [[-0.44, 6], [-0.06, 5], [0.28, 4]]) { let y = B.y + 0.384; for (let j = 0; j < n; j++) { const h = 0.044 + 0.018 * k.r(); folded(k, [B.x + (k.r() - 0.5) * 0.03, y, B.z + z + (k.r() - 0.5) * 0.02], 0.33 - 0.02 * k.r(), h, 0.29, (k.r() - 0.5) * 0.16, c[(i++ * 4) % c.length]); y += h - 0.002; } }
    const y = B.y + 0.388, z = B.z + 0.58; for (const e of [-1, 1]) { k.bar([B.x - e * 0.012, y, z - 0.01], [B.x + e * 0.020, y + 0.002, z - 0.115], 0.013, 0.004, { col: [.45, .46, .48], kind: 1, side: [1, 0, 0] }); k.cord(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU; return [B.x + e * 0.030 + Math.cos(a) * 0.021, y, z + 0.030 + Math.sin(a) * 0.030]; }), 0.0045, IRON, { n: 14, kind: 1, closed: true }); }
    const N = [-6.2, TABLE.y + 0.738, -5.86]; k.cord([[N[0], N[1], N[2]], [N[0] + 0.012, N[1] + 0.055, N[2] + 0.012]], t => 0.0022 * (1.1 - t), [.70, .72, .74], { n: 2, kind: 1 }); k.cord([[N[0] + 0.011, N[1] + 0.05, N[2] + 0.011], [N[0] - 0.03, N[1] + 0.012, N[2] - 0.05], [N[0] + 0.05, N[1] + 0.003, N[2] - 0.12], [N[0] - 0.02, N[1] + 0.003, N[2] - 0.20], [N[0] + 0.03, N[1] + 0.001, N[2] - 0.27]], 0.0028, [.62, .04, .035], { n: 22 }); }, null, { roofed: true });

  // On the boat's benches in winter.
  thing("blankets", k => { let i = 0; const c = [["madder", "gold"], ["indigo", "silk"], ["jade", "peach"], ["ochre", "plum"], ["plum", "rose"]]; for (const [z, n] of [[-1.8, 2], [-0.5, 1], [0.9, 2]]) { let y = 0.386; for (let j = 0; j < n; j++) { const [a, b] = c[i++]; folded(k, [0.02 * (j ? 1 : -1), y, z], 0.46, 0.075, 0.30, j ? 0.10 : -0.05, DYE[a], DYE[b]); y += 0.072; } } }, winter, { into: built.boat, roofed: true });

  // Where people say goodbye: the box the paper lanterns are kept in, folded flat, and matches in a tea tin. The lid's on when it's damp.
  const X = { x: -28.42, y: 0.35, z: 1.83, a: -0.22 }, box = f => k => { k.frame(V(X.x, X.y, X.z), V(Math.cos(X.a), 0, -Math.sin(X.a)), V(Math.sin(X.a), 0, Math.cos(X.a))); f(k); };
  thing("lantern box", box(k => { const [w, h, d, t] = [0.50, 0.24, 0.32, 0.018]; k.bar([-w / 2 + 0.004, 0.02, 0], [w / 2 - 0.004, 0.02, 0], d - 0.008, 0.02, { col: WOOD }); for (const e of [-1, 1]) { k.bar([-w / 2, h / 2 + 0.01, e * (d - t) / 2], [w / 2, h / 2 + 0.01, e * (d - t) / 2], h, t, { col: RED, side: [0, 1, 0] }); k.bar([e * (w - t) / 2, h / 2 + 0.01, -d / 2 + t], [e * (w - t) / 2, h / 2 + 0.01, d / 2 - t], h - 0.004, t, { col: RED, side: [0, 1, 0] }); }
    for (let i = 0; i < 7; i++) { const x = -0.17 + i * 0.048; k.bar([x, 0.06, 0], [x + 0.035, 0.265 + 0.012 * k.r(), 0.01], 0.23, 0.011, { col: [.88, .82, .68], kind: 4, side: [0, 0, 1] }); k.bar([x + 0.034, 0.262, -0.105], [x + 0.034, 0.262, 0.105], 0.018, 0.006, { col: [.30, .10, .05] }); }
    k.turned([0.40, 0, 0.03], [[0, 0.002], [0.050, 0.002], [0.050, 0.085], [0.046, 0.092], [0, 0.088]], 16, { col: (s, t) => t > 0.55 ? [.50, .36, .12] : [.10, .24, .20], kind: 1 }); for (const [a, b] of [[0.31, -0.09], [0.33, -0.075], [0.36, -0.10]]) { k.bar([a, 0.006, b], [a + 0.055, 0.006, b + 0.02], 0.0035, 0.0035, { col: PALE }); k.ball([a + 0.055, 0.006, b + 0.02], [0.004, 0.004, 0.004], 5, 4, { col: [.50, .05, .03] }); } }));
  const lid = (k, o, up) => { const n = V().crossVectors(k.z, up), at = (a, b, c) => o.clone().addScaledVector(k.x, a).addScaledVector(up, b).addScaledVector(n, c); k.box(at(0, 0, 0), k.x.clone().multiplyScalar(0.262), up.clone().multiplyScalar(0.172), n.clone().multiplyScalar(0.010), { col: RED }); k.box(at(0, 0, 0.016), k.x.clone().multiplyScalar(0.07), up.clone().multiplyScalar(0.012), n.clone().multiplyScalar(0.008), { col: PALE }); };
  thing("lid on", box(k => { k.bar([-0.262, 0.262, 0], [0.262, 0.262, 0], 0.344, 0.020, { col: RED }); k.bar([-0.06, 0.281, 0], [0.06, 0.281, 0], 0.022, 0.018, { col: PALE }); }), autumn); thing("lid off", box(k => k.bar([0, 0.005, 0.215], [0, 0.335, 0.168], 0.52, 0.018, { col: RED, side: [1, 0, 0] })), S => !autumn(S));

  // The cup somebody left on the far pavilion's rail.
  thing("cup", k => { const c = Math.cos(FP.facing), s = Math.sin(FP.facing), a = -1.75, b = 0.85, o = [FP.x + a * c + b * s, FP.y + 0.735, FP.z - a * s + b * c]; k.turned(o, [[0, 0], [0.020, 0], [0.021, 0.007], [0.034, 0.024], [0.040, 0.050], [0.037, 0.050], [0.030, 0.026], [0, 0.014]], 16, { col: (s, t) => t > 0.70 ? [.70, .80, .72] : [.36, .56, .48], kind: 1 }); });


  // At the stone's foot in autumn, chrysanthemums in a jar.
  thing("chrysanthemums", k => { const [x, y, z] = [6.22, 0.6, 11.92]; k.turned([x, y, z], [[0, 0.002], [0.055, 0.002], [0.085, 0.06], [0.088, 0.11], [0.060, 0.17], [0.045, 0.19], [0.055, 0.215], [0.046, 0.212], [0.040, 0.18]], 16, { col: [.12, .20, .30], kind: 1 });
    for (const [a, b, h, R, c] of [[0.01, 0.0, 0.50, 0.075, [.90, .62, .06]], [-0.10, 0.05, 0.42, 0.066, [.88, .84, .72]], [0.09, 0.07, 0.40, 0.064, [.90, .66, .10]], [0.05, -0.10, 0.43, 0.066, [.62, .20, .06]], [-0.08, -0.08, 0.37, 0.060, [.92, .70, .16]]]) { const top = V(x + a, y + h, z + b), out = V(a * 1.6, 1, b * 1.6).normalize(), e1 = V().crossVectors(out, V(0, 0, 1)).normalize(), e2 = V().crossVectors(e1, out).negate(); k.cord([V(x + a * 0.15, y + 0.17, z + b * 0.15), V(x + a * 0.7, y + h * 0.7, z + b * 0.7), top], 0.005, [.16, .26, .08], { n: 5, sides: 4 });
      for (const [n, l, lift] of [[19, 1, -0.16], [18, 0.92, 0.06], [16, 0.78, 0.28], [13, 0.58, 0.48], [9, 0.36, 0.62], [5, 0.18, 0.68]]) for (let i = 0; i < n; i++) { const w = (i + lift) / n * TAU, d = e1.clone().multiplyScalar(Math.cos(w)).addScaledVector(e2, Math.sin(w)), s = V().crossVectors(out, d).multiplyScalar(R * 0.15), tip = top.clone().addScaledVector(d, R * l).addScaledVector(out, R * lift), root = top.clone().addScaledVector(d, R * 0.05), mid = top.clone().addScaledVector(d, R * l * 0.6).addScaledVector(out, R * (lift * 0.4 + 0.10)), t = 0.82 + 0.3 * k.r(), col = c.map(v => v * t); const q = [root.clone().sub(s), mid.clone().sub(s), tip, mid.clone().add(s)]; k.quad(...q, { col, kind: 4 }); k.quad(q[3], q[2], q[1], q[0], { col: col.map(v => v * 0.8), kind: 4 }); } }
    for (let i = 0; i < 7; i++) { const w = i * 2.4, d = V(Math.cos(w), 0, Math.sin(w)), s = V(-d.z, 0, d.x).multiplyScalar(0.022), o = V(x, y + 0.20 + 0.03 * (i % 4), z); const q = [o, o.clone().addScaledVector(d, 0.055).add(s).add(V(0, 0.015, 0)), o.clone().addScaledVector(d, 0.12), o.clone().addScaledVector(d, 0.055).sub(s).add(V(0, 0.015, 0))]; k.quad(...q, { col: [.16, .28, .10], kind: 4 }); k.quad(q[3], q[2], q[1], q[0], { col: [.12, .22, .08], kind: 4 }); } }, autumn);

  // Two frogs on a pad by the bridge. One goes in, and after thinking it over, the other; a while later they've come up again. All by the clock. In winter nobody's there.
  const pair = [[0.10, -0.07, 0.6, [.20, .42, .10], 0], [-0.14, 0.09, 2.3, [.30, .40, .10], 3.7]].map(([x, z, way, col, late]) => { const m = mesh("frog" + late, k => frogs(k, col, [.72, .74, .48], [.06, .05, .02])); m.castShadow = true; m.layers.enable(3); m.customDepthMaterial = mat.shadow; group.add(m); return { m, x: PAD.x + x, z: PAD.z + z, way, late, was: 0 }; });
  const ROUND = 52, BACK = 27, AIR = 0.5; const hop = (f, S, seconds) => {
    const t = ((S.now / 1000 - f.late) % ROUND + ROUND) % ROUND, up = t < AIR, down = t > BACK && t < BACK + AIR, k = up ? t / AIR : down ? 1 - (t - BACK) / AIR : 0, here = S.pads > 0.6 && (t < AIR || t > BACK), sx = Math.sin(f.way), cz = Math.cos(f.way); f.m.visible = here; if (here) { f.m.position.set(f.x + sx * k * 0.62, 0.030 + 1.35 * k * (1 - k) * (1 - k * 0.2) - 0.06 * k, f.z + cz * k * 0.62); f.m.rotation.set(k ? (up ? -0.5 : 0.2) + k * 1.1 : 0, f.way + (down ? Math.PI : 0) * (k > 0 ? 1 : 0), 0); const b = k ? 1 : 1 + 0.035 * Math.sin(seconds * 5.2 + f.late); f.m.scale.set(b, 1, 1); f.m.updateMatrixWorld(); }
    const wet = t > AIR && t < BACK; if (wet !== f.was && S.pads > 0.6) { if (f.known) water?.ring(f.x + sx * 0.62, f.z + cz * 0.62, 0.7); f.was = wet; } f.known = true; };

  const bell = BELL_OPEN ? bells({ low, group, onto: hall, mat }) : null;
  return { group, lamps, bell, tell(S, seconds = 0) { for (const [m, when] of things) m.visible = when(S); coals.reach = winter(S) ? 2.4 : 0; for (const f of pair) hop(f, S, seconds); } };
}
