// The Tuesday Bell, a guest's design: a small bronze bell on a post by the landing, and a darker twin under the far pavilion's beam, by the rail. From each hangs a faded red cord that parts in two
// strands with four places worn smooth on each: the left has what was tied at the landing, the right what was tied across the water, the first beat uppermost, so an answer hangs beside the gap it was made for. A green bead sits over the strand that's heard first, or a still picture has both and not their order.
// Everybody sees the knots; only whoever pulls sees them tremble (Place.pulled is called on their page alone). (Claude Opus 5.6.)
import * as THREE from "three";
import { ENDS } from "/shared/bell.js";
import { FAR_PAVILION as FP } from "/shared/shore.js";
import { Bench, V, TAU } from "./kit.js";

const BRONZE = [.44, .27, .10], DARK = [.20, .125, .075], RED = [.66, .15, .10], PALE = [.80, .47, .35], WORN = [.92, .66, .52], WOOD = [.33, .19, .10], TAGGED = [.74, .62, .42], INK = [.10, .06, .05], BEAD = [.12, .56, .43];
const HANGS = 2.24, SPLIT = 1.62, APART = 0.050, PLACE = n => 1.535 - (n - 1) * 0.125, FOOT = 1.06, SEEN = 45, SIDE = { terrace: -1, "far-pavilion": 1 };

function hung(k, dark, low) {
  const s = low ? 14 : 24, y = HANGS - 0.245, metal = { col: dark ? DARK : BRONZE, kind: 1 };
  k.turned([0, y, 0], [[0.128, 0], [0.132, 0.008], [0.122, 0.030], [0.104, 0.070], [0.094, 0.120], [0.084, 0.160], [0.058, 0.188], [0.020, 0.198], [0, 0.199]], s, { ...metal, fine: 2 }); k.turned([0, y, 0], [[0.128, 0], [0.112, 0.012], [0.090, 0.090], [0.070, 0.150], [0, 0.170]], s, { col: metal.col.map(v => v * 0.45), kind: 1, flip: true });
  for (const h of [0.046, 0.138]) k.turned([0, y + h, 0], [[h < 0.1 ? 0.112 : 0.088, 0], [h < 0.1 ? 0.118 : 0.094, 0.004], [h < 0.1 ? 0.110 : 0.087, 0.009]], s, { col: metal.col.map(v => v * 1.25), kind: 1 });
  k.cord(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU; return [Math.cos(a) * 0.021, y + 0.215 + Math.sin(a) * 0.021, 0]; }), 0.006, metal.col, { n: 14, kind: 1, closed: true });
  k.ball([0, y - 0.012, 0], [0.024, 0.030, 0.024], 10, 7, { col: dark ? [.40, .26, .14] : metal.col });
  // One cord to a peg, and two from it, each with a worn, pale stretch at every place, and an end that has come undone.
  k.cord([[0, y - 0.03, 0], [0.004, 1.80, 0.002], [0, SPLIT + 0.012, 0]], 0.0085, RED, { n: 8, sides: 6 }); k.bar([-APART - 0.018, SPLIT, 0], [APART + 0.018, SPLIT, 0], 0.017, 0.014, { col: WOOD });
  for (const e of [-1, 1]) { const x = e * APART, col = e < 0 ? RED : PALE, n = 36, worn = t => [1, 2, 3, 4].some(i => Math.abs(SPLIT - t * (SPLIT - FOOT) - PLACE(i)) < 0.019); k.cord([[x, SPLIT, 0], [x + 0.002, 1.34, 0.003], [x, FOOT, 0]], t => (worn(t) ? 0.0058 : 0.0080), (s, t) => (worn(t) ? WORN : col), { n, sides: 6 });
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.cord([[x, FOOT + 0.012, 0], [x + Math.cos(a) * 0.010, FOOT - 0.03, Math.sin(a) * 0.010], [x + Math.cos(a) * 0.014, FOOT - 0.075, Math.sin(a) * 0.014]], 0.0032, col, { n: 3, sides: 3 }); } }
  // The tag, on a thread of its own from the peg's end: two lines of writing, too small to read from where one stands. What it says is said when one presses it.
  const T = APART + 0.085; k.cord([[APART + 0.014, SPLIT, 0], [T - 0.01, SPLIT - 0.02, 0.002], [T, SPLIT - 0.075, 0]], 0.0022, WORN, { n: 6, sides: 3 }); k.bar([T, SPLIT - 0.070, 0.001], [T, SPLIT - 0.205, 0.004], 0.062, 0.005, { col: TAGGED, side: [1, 0, 0] });
  for (const [h, w] of [[0.112, 0.019], [0.138, 0.022], [0.150, 0.014]]) k.bar([T - w, SPLIT - h, 0.0068], [T + w, SPLIT - h, 0.0068], 0.0032, 0.0008, { col: INK });
}
// An overhand knot pulled tight, which is the cord itself: down round once, then up across that at a slant and in under it. The cord runs straight through the middle, and is hidden there. n: which of a few, two by a left hand, none pulled quite alike.
const KNOTS = 4, knot = (n, col) => k => {
  const hand = n % 2 ? -1 : 1, wide = [1, 1.1, .94, 1.05][n], tall = [1, .9, 1.12, 1.03][n], lean = [.0022, -.0012, .0030, .0008][n], pts = [[0, .023, 0], [0, .0175, 0]], put = (q, r, y) => pts.push([Math.cos(q) * r * wide * hand, y * tall + Math.cos(q) * lean, Math.sin(q) * r]);
  for (let i = 0; i <= 12; i++) { const s = i / 12; put(-2.4 * Math.PI * (1 - s), .0112 - .006 * (1 - s) ** 4, .0122 - .0232 * s); }                       // round, and down
  for (let i = 1; i <= 7; i++) { const s = i / 7; put(Math.PI * 1.08 * s, .0112 + .0072 * Math.sin(Math.PI * Math.min(1, s * 1.12)) ** .7 - .005 * s ** 6, -.011 + .0190 * s); }   // up across it, before whoever's looking
  k.cord(pts, .0071, col, { n: 60, sides: 7 }); };

/** onto: what goes up with the hall. mat: what the small things are painted with. {show(bell), pulled(at, score, from), near(eye), tell()} */
export function bells({ low, group, onto, mat }) {
  const solid = (make, into) => { const k = new Bench(31); make(k); const m = new THREE.Mesh(k.geometry(), mat); m.name = "bell"; m.layers.set(1); m.layers.enable(3); m.castShadow = true; m.customDepthMaterial = mat.shadow; into.add(m); return m; };
  const TIED = Object.fromEntries([[-1, RED], [1, PALE]].map(([e, col]) => [e, Array.from({ length: KNOTS }, (_, n) => { const k = new Bench(5); knot(n, col.map(v => v * 0.94))(k); return k.geometry(); })])), ends = {}, where = V(), beads = new Bench(3); beads.ball([0, 0, 0], [0.0165, 0.0145, 0.0165], 14, 9, { col: BEAD, kind: 1 }); const bead = beads.geometry(); let ring = null;
  for (const [id, E] of Object.entries(ENDS)) {
    const all = new THREE.Group(), hang = new THREE.Group(); all.position.set(E.x, E.floor, E.z); all.rotation.y = E.facing; hang.position.y = HANGS; all.add(hang); (id === "terrace" ? onto : group).add(all);
    const swing = new THREE.Group(); swing.position.y = -HANGS; hang.add(swing); solid(k => hung(k, id !== "terrace", low), swing);
    if (id === "terrace") solid(k => { // a post at the terrace's edge, with an arm; to the right of the bell as one stands to pull, so the cords hang against the water
      k.turned([0.34, 0, 0], [[0.075, 0], [0.080, 0.05], [0.058, 0.10], [0.050, 1.2], [0.046, 2.42], [0.066, 2.44], [0.066, 2.47], [0.030, 2.52], [0, 2.54]], low ? 9 : 14, { col: (s, t) => (t < 0.25 ? DARK : [.38, .075, .045]) }); k.bar([0.38, 2.335, 0], [-0.055, 2.345, 0], 0.042, 0.050, { col: [.38, .075, .045] }); k.bar([0.325, 2.05, 0], [0.10, 2.32, 0], 0.030, 0.030, { col: WOOD });
      k.cord([[0, 2.32, 0], [0, HANGS - 0.02, 0]], 0.0055, DARK, { n: 2, kind: 1 }); }, all);
    else solid(k => { // from the beam
      k.cord([[0, 2.335, 0], [0, HANGS - 0.02, 0]], 0.0055, DARK, { n: 2, kind: 1 }); }, all);
    const knots = Object.fromEntries(Object.entries(SIDE).map(([half, e]) => [half, [1, 2, 3, 4].map(n => { const m = new THREE.Mesh(TIED[e][(n + (e > 0 ? 2 : 0) + (id === "terrace" ? 0 : 1)) % KNOTS], mat); m.rotation.y = [.1, -.55, .4, -.2][n - 1] * e; m.name = "bell knot"; m.layers.set(1); m.position.set(e * APART, PLACE(n), 0); m.visible = false; swing.add(m); return m; })]));
    const first = new THREE.Mesh(bead, mat); first.name = "bell bead"; first.layers.set(1); first.position.y = SPLIT - 0.031; first.visible = false; swing.add(first);
    ends[id] = { all, hang, knots, first };
  }
  const put = halves => { for (const { knots, first } of Object.values(ends)) { first.visible = halves.length > 0; if (halves.length) first.position.x = SIDE[halves[0].at] * APART; for (const half in knots) { const b = halves.find(h => h?.at === half)?.beats ?? []; knots[half].forEach((m, i) => { m.visible = b.includes(i + 1); }); } } };
  let has = []; const rest = () => { for (const { hang, knots } of Object.values(ends)) { hang.rotation.set(0, 0, 0); for (const xs of Object.values(knots)) xs.forEach((m, i) => { m.position.y = PLACE(i + 1); m.position.z = 0; m.scale.setScalar(1); }); } };
  return {
    show(bell) { has = [bell?.before, bell?.call].filter(Boolean) /* as they're heard */; if (!ring) put(has); },
    /** Pulled by whoever's looking: at, which cord; halves, what's being rung, which may not be what hangs there now; score, when each sounds; from, performance.now() at the first beat. */
    pulled(at, halves, score, from, lasts) { ring = { at, score, from, lasts }; rest(); put(halves); },
    /** From across the water there's nothing of it to be seen, or paid for. */
    near(eye) { for (const E of Object.values(ends)) E.hang.visible = E.all.getWorldPosition(where).distanceTo(eye) < SEEN; },
    tell() {
      if (!ring) return; const t = performance.now() - ring.from; if (t > ring.lasts + 1800) { ring = null; rest(); put(has); return; }
      const E = ends[ring.at], since = [-160, ...ring.score.filter(s => s.end === ring.at).map(s => s.t)].reduce((a, s) => (t >= s ? t - s : a), t + 160), sway = Math.sin(since / 118) * Math.exp(-since / 620); E.hang.rotation.set(sway * 0.10, 0, sway * 0.018);
      for (const s of ring.score) { const d = t - s.t, m = E.knots[s.end][s.beat - 1]; if (d < 0 || !m) continue; const k = Math.exp(-d / 260); m.position.z = Math.sin(d / 17) * 0.0075 * k; m.position.y = PLACE(s.beat) + Math.sin(d / 23 + 1) * 0.004 * k; m.scale.setScalar(1 + 0.55 * k); }
    },
  };
}
