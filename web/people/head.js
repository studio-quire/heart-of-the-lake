// The head: skull, face, jaw, neck and the top of the chest as one skin. Worked out in millimetres of a face whose
// irises are 63 apart, looking along +z, the eyes at y = 0 and the ear's middle at z = -22. The numbers were read
// off a model sheet row by row (front and profile), with a column for how far back each row is widest: that's what
// makes a jaw.
import { STUFF } from "./mesh.js";
import { B, heavy } from "./shape.js";
import { clamp, lerp, smooth, bump, through, rng } from "./maths.js";
import * as v from "./vec.js";

// Drawn faces our own sheets were corrected into, by an image model (GPT, 2026-12-24), gave the proportions: a short
// lower face, a small nose and mouth, very little modelling. The mouth is at -48, the nose's tip at -30, the chin at -80.
// What each kind of face changes. Widths are shares; the rest millimetres, 0 for the even oval.
const PLAIN = { jaw: 1, cheek: 1, brow: 1, long: 1.08, chin: 1, chinW: 1, chinOut: 0, bridge: 0, hump: 0, tip: 0, tipUp: 0, noseW: 1, noseL: 0,
  bone: 0, full: 0, hollow: 0, ridge: 0, deep: 0, eyeW: 1, eyeH: 1, eyeTilt: 0, hood: 0, fold: 1, eyeGap: -1.6, lips: 1, mouthW: 1, browThick: 1, browTilt: 0, browUp: 0 };
export const FACES = {
  oval:   {},
  long:   { jaw: 0.95, cheek: 0.95, long: 1.16, chin: 1.06, bridge: 2.5, tip: 2, noseL: 3, eyeH: 0.94, mouthW: 0.95, lips: 0.92, browUp: 1 },
  round:  { jaw: 1.08, cheek: 1.05, long: 1.03, chin: 0.92, chinW: 1.12, bridge: -2, tip: -2, noseL: -3, full: 1, eyeH: 1.08, eyeW: 1.02, lips: 1.05 },
  square: { jaw: 1.045, cheek: 0.99, chin: 1.02, chinW: 1.24, chinOut: 1, ridge: 1.5, bridge: 1, browThick: 1.25, browTilt: -1, eyeH: 0.92, lips: 0.92 },
  heart:  { jaw: 0.91, cheek: 1.04, brow: 1.04, chin: 1.0, chinW: 0.78, bone: 2, tip: -1, noseW: 0.9, eyeW: 1.06, eyeH: 1.06, eyeTilt: 1.2, lips: 1.12, mouthW: 0.94 },
  hawk:   { jaw: 0.97, cheek: 0.98, long: 1.14, bridge: 4, hump: 3.5, tip: 4, noseL: 3, hollow: 2.5, bone: 2, ridge: 2, deep: 1.5, eyeH: 0.92, browThick: 1.15, browTilt: 1, lips: 0.9 },
  broad:  { jaw: 1.06, cheek: 1.07, bridge: -1.5, tip: 1, noseW: 1.32, bone: 2, lips: 1.5, mouthW: 1.12, eyeW: 1.03, browThick: 1.1 },
  gentle: { jaw: 0.98, cheek: 1.0, full: 0.5, tip: -0.5, eyeW: 1.05, eyeTilt: -1.6, hood: 0.35, lips: 1.12, browTilt: -1.5, browUp: 1.5, browThick: 0.85 },
  keen:   { jaw: 0.96, cheek: 1.03, chinW: 0.9, bone: 3, hollow: 1.5, bridge: 1, noseW: 0.9, eyeH: 0.8, eyeTilt: 1.8, lips: 0.78, mouthW: 1.02, browTilt: 0.9 },
  moon:   { jaw: 1.05, cheek: 1.08, brow: 1.02, long: 1.06, bridge: -3, tip: -1.5, noseW: 1.08, full: 0.6, bone: 1, eyeW: 1.04, eyeH: 0.86, eyeTilt: 1.2, fold: 0, lips: 1.08, deep: -2 },
  craggy: { jaw: 1.03, cheek: 1.0, long: 1.15, chinW: 1.15, chinOut: 2, ridge: 3.5, deep: 2.5, bridge: 2, tip: 4, noseW: 1.18, hollow: 1.5, bone: 1.5, hood: 0.25, eyeH: 0.9, browThick: 1.5, browUp: -1.5, lips: 0.88 },
  merry:  { jaw: 1.04, cheek: 1.05, long: 1.05, tipUp: 3, tip: -0.5, noseL: -3, bridge: -1.5, full: 1, bone: 1, eyeH: 1.02, eyeTilt: 0.6, mouthW: 1.16, lips: 1.02, browUp: 1 },
};

export function features(build, f, seed) {
  const r = rng(seed + "/face"), p = { ...PLAIN, ...FACES[build.face] };
  const ONES = new Set(['jaw', 'cheek', 'brow', 'long', 'chin', 'chinW', 'noseW', 'eyeW', 'eyeH', 'lips', 'mouthW', 'browThick']);
  for (const k in p) if (k !== 'fold' && k !== 'hood') p[k] = k === 'eyeGap' ? p[k] : ONES.has(k) ? PLAIN[k] + (p[k] - PLAIN[k]) * 1.3 : p[k] * 1.3;
  const some = (k, by) => (p[k] += (r() * 2 - 1) * by); // nobody is exactly their kind
  some("jaw", 0.02); some("cheek", 0.015); some("long", 0.015); some("chin", 0.03); some("tip", 1); some("bridge", 0.8); some("noseW", 0.05); some("noseL", 0.8);
  some("eyeW", 0.03); some("eyeH", 0.04); some("eyeTilt", 0.4); some("lips", 0.08); some("mouthW", 0.04); some("browThick", 0.12); some("browUp", 0.8); some("eyeGap", 0.8);
  // Heavier bones or softer ones, going with the body, so the same kind of face does for anybody.
  p.heavy = heavy(build);
  p.long += 0.10 * Math.max(0, p.heavy); p.jaw *= 1 + 0.015 * p.heavy; p.browUp -= 1.6 * Math.max(0, p.heavy); p.bridge += 1.6 * Math.max(0, p.heavy); p.chinW *= 1 + 0.12 * p.heavy; p.ridge += 1.8 * Math.max(0, p.heavy); p.browThick *= 1 + 0.35 * p.heavy; p.lips *= 1 - 0.14 * p.heavy;
  p.lash = clamp(0.75 - p.heavy * 0.6, 0.25, 1.1); p.eyeH *= 1 - 0.09 * p.heavy; p.eyeW *= 1 - 0.03 * p.heavy; p.noseW *= 1 + 0.07 * p.heavy; p.tip += 1.2 * Math.max(0, p.heavy);
  p.nose = clamp(0.12 + (Math.max(0, p.bridge) + p.hump + Math.max(0, p.tip)) / 11 + 0.2 * Math.max(0, p.heavy) + 0.25 * (p.noseW - 1)); // how much of a nose it is, for the paint
  p.full += f.face * 0.8; p.hollow += Math.max(0, -f.face); p.weight = f.face; p.neck = f.neck;
  return p;
}

// t, then the height at the front, where it's widest and at the back; half width; front; back; where it's widest; squareness front and back
const ROWS = through([
  [0.00, 95.5, 95.5, 95.5, 0.5, -11.5, -12.5, -12, 2, 2],
  [0.02, 94.8, 94.8, 94.5, 14, 4, -28, -12, 2, 2],
  [0.05, 91.5, 91.5, 90, 28.5, 21, -45, -13, 2, 2],
  [0.10, 83, 83, 80, 45, 43, -66, -14, 2.0, 2],
  [0.16, 69, 69, 65, 59, 61, -84, -16, 2.1, 2.05],
  [0.22, 52, 52, 48, 67, 71.5, -97, -18, 2.2, 2.1],
  [0.28, 34, 34, 30, 70.5, 76.5, -105, -20, 2.35, 2.1],
  [0.34, 20, 20, 16, 70.5, 78, -107, -20, 2.4, 2.1],
  [0.40, 7, 7, 3, 69.5, 77, -106, -18, 2.4, 2.1],
  [0.46, -5, -5, -9, 68.5, 76.5, -102, -15, 2.35, 2.1],
  [0.52, -15, -14, -20, 67, 76.5, -95, -12, 2.3, 2.1],
  [0.58, -26, -23, -31, 62.5, 76.5, -86, -9, 2.25, 2.1],
  [0.64, -37, -32, -39, 58.5, 76, -77, -6, 2.2, 2.05],
  [0.70, -47, -41, -46, 54, 75, -70, -4, 2.2, 2.0],
  [0.75, -56, -49, -52, 50.5, 73, -66, -3, 2.2, 2.0],
  [0.80, -66, -58, -57, 46.5, 71.5, -64, -3, 2.2, 2.0],
  [0.835, -73.5, -65, -61, 42.5, 68, -63, -4, 2.15, 2.0],
  [0.855, -78, -69.5, -64, 39.5, 61, -63, -7, 2.1, 2.0],
  [0.875, -80, -74, -67, 40, 49, -63, -12, 2.0, 2.0],
  [0.90, -82, -80, -72, 37, 35, -64, -17, 2.0, 2.0],
  [0.93, -88, -88, -80, 35.5, 25, -66, -21, 2.0, 2.0],
  [1.00, -110, -107, -104, 36.5, 18, -70, -25, 2.0, 2.0],
]);

/** A point of the head, in the face's millimetres. a goes round from the nose, + to their left. `old` 0..1. bare: only the form, no features. */
export function headPoint(t, a, p, old, bare = false) {
  let [yf, ym, yb, W, F, K, R, nf, nb] = ROWS(t);
  const c = Math.cos(a), s = Math.sin(a), e = 2 / (c > 0 ? nf : nb);
  const mid = (y, h) => bump(yf - y, h);
  // Widths: brow, cheek and jaw each have their own reach.
  W *= 1 + (p.brow - 1) * smooth(-10, 25, yf) + (p.cheek - 1) * mid(-18, 24) + (p.jaw - 1) * (smooth(-23, -51, yf) * (1 - smooth(-80, -86, yf)));
  W *= 1 + (p.neck - 1) * smooth(0.85, 0.93, t) * 0.9;
  // The chin comes in from the jaw's corners: a soft point for a light face, a squarer one for a heavy one.
  W *= 1 - (0.17 - 0.12 * Math.max(0, p.heavy)) * (1 - 0.35 * clamp(p.full)) * smooth(-48, -76, yf) * (1 - smooth(0.865, 0.985, t)) * lerp(0.62, 1, clamp(c));
  const jowl = mid(-60, 14);
  W += p.full * (2.4 * mid(-38, 20) + 1.6 * jowl) + old * (1.5 * jowl - 2.0 * mid(18, 20)) - p.hollow * 0.4 * mid(-40, 14);
  if (t > 0.86) { F += (p.neck - 1) * 14 * smooth(0.88, 0.93, t) + (Math.max(0, p.weight) * 8 + old * 3) * mid(-82, 6); W -= old * 2.5 * smooth(0.9, 1, t); }
  const sx = Math.pow(Math.abs(s), e), cx = Math.pow(Math.abs(c), e);
  let x = Math.sign(s) * sx * W;
  // A chin is narrow in front however wide the jaw is behind it.
  let z = c > 0 ? R + (F - R) * cx : R + (K - R) * cx;
  let y = c > 0 ? lerp(ym, yf, cx) : lerp(ym, yb, cx);
  const front = clamp(c * 2.2), ax = Math.abs(x);
  if (bare) return stretch(x, y, z, p, old);

  if (front > 0 && t < 0.9) {
    let d = 0;
    const g = (px, py, rx, ry) => Math.exp(-(((ax - px) / rx) ** 2) - ((y - py) / ry) ** 2);
    // Sockets under the brow, shallow, and the ball of the eye within them.
    d -= 4.2 * Math.exp(-(((ax - 36) / 22) ** 2) - ((y + 2) / 18) ** 2);           // the whole front of the face steps back beside the nose
    d -= (3.4 + p.deep * 0.8 + old * 1.4) * g(29, 1, 17, 11.5);
    d -= (2.2 + p.deep * 0.3 - Math.min(0, p.bridge) * 0.3) * g(15, 2, 6.5, 9) + 2.6 * g(0, 1, 9, 9);
    { const q = 1 - ((ax - 31) / 17.5) ** 2 - ((y - 0.5) / 13.5) ** 2; if (q > 0) d += 4.0 * Math.pow(q, 1.1); }
    d += (1.8 + p.ridge) * Math.exp(-(((y - 15 + ((ax - 30) / 30) ** 2 * 5) / 8) ** 2)) * smooth(4, 16, ax) * (1 - smooth(46, 60, ax));
    d += p.ridge * 0.5 * g(0, 13, 14, 8);
    // Cheeks: soft and high, then with years what hangs from them.
    d += (1.2 + p.bone) * g(44, -17, 15, 9) + (3.0 + p.full * 2.2) * (1 - old * 0.25) * g(33, -25, 16, 13);
    d -= (p.hollow * 1.2 + old * 1.4) * g(44, -40, 12, 11);
    d += old * (2.2 + p.full) * g(37, -54, 12, 9);
    d -= old * 1.0 * g(26, -12, 12, 4.5);                       // under the eyes
    d -= (0.4 + old * 1.8) * Math.exp(-(((ax - lerp(17, 30, clamp((-31 - y) / 22))) / 4.5) ** 2)) * smooth(-24, -32, y) * (1 - smooth(-50, -60, y)); // nose to mouth
    // The mouth stands on a gentle mound.
    d += 3.6 * g(0, -47, 23, 15);
    const lip = p.lips * (1 - old * 0.3), mw = 21.5 * p.mouthW, across = clamp(1 - (ax / mw) ** 2);
    d += 2.5 * Math.sqrt(lip) * Math.sqrt(across) * Math.exp(-(((y + 44.6) / 3.2) ** 2)) * (1 - 0.18 * bump(ax, 3));
    d += 3.2 * Math.sqrt(lip) * Math.sqrt(across) * Math.exp(-(((y + 52.6) / 3.9) ** 2));
    d -= 1.3 * Math.pow(across, 0.3) * Math.exp(-(((y + 48.2) / 1.6) ** 2));
    d -= 1.5 * g(mw + 1.5, -47.5, 4.5, 4.5);
    d -= 1.9 * g(0, -61, 15, 4.2);
    d -= 0.6 * g(0, -40, 2.4, 3.4);
    d += (3.0 + p.chinOut) * g(0, -71, 14 * p.chinW, 8.5);
    d += 1.5 * p.chinW * g(16 * p.chinW, -72, 9, 7) * clamp(p.chinW - 0.7);
    // The nose: hardly a bridge, a small round tip, and wings.
    const tipY = -30 - p.noseL * 0.8 + p.tipUp * 0.7 - old * 1.2, base = tipY - 7.6;
    const up = smooth(8, tipY, y), H = NOSE(clamp((9 - y) / (9 - tipY))) + p.bridge * 0.9 * bump(y + 5, 12) + p.hump * bump(y + 12, 7.5) + (p.tip * 0.8 + old * 1.0) * smooth(-12, tipY, y);
    if (y < 14 && y > base - 6) {
      // Seen from in front the lower edge is a gull's wing: lowest in the middle, up over each nostril, down to the wing.
      const yy = y - 2.6 * bump(ax - 6.2 * p.noseW, 3.2) + 1.0 * bump(ax, 3), full = tipY + 4, under = yy < full ? Math.pow(clamp(1 - ((full - yy) / (full - base)) ** 2.3), 0.62) : 1;
      const hw = lerp(6.4, 7.6 * lerp(1, p.noseW, 0.7), smooth(-6, tipY + 4, y)) + 3 * bump(y - 9, 8);
      const q = ax / (hw * 1.25), side = 0.5 + 0.5 * Math.cos(Math.PI * Math.pow(clamp(q / 1.34), lerp(1.15, 1.4, up)));
      d += H * (1 + 0.22 * p.nose) * under * side * (0.35 + 0.65 * up + 0.35 * (1 - up) * smooth(12, 2, y));
      const wx = 8.2 * p.noseW, wy = tipY - 2.6;
      const wq = 1 - ((ax - wx) / 5.0) ** 2 - ((y - wy) / 5.4) ** 2;
      if (wq > 0) d += 4.8 * Math.sqrt(wq) * smooth(0, 0.6, wq) * (1 - 0.7 * side);
    }
    z += d * front;
    // The under-side of the nose is cut back in, and a turned-up tip lifts.
    if (y < tipY && y > base - 3) y += (p.tipUp * 0.35 + 1.2) * bump(ax, 12) * bump(y - (tipY - 3), 3.6) * front;
  }
  // The side of the head: a flat at the temple.
  const sidew = clamp(1 - Math.abs(c) * 1.5);
  x += Math.sign(x) * sidew * (-1.5 * bump(y - 12, 14) - old * 1.6 * bump(y - 12, 14));
  return stretch(x, y, z, p, old);
}
const NOSE = through([[0, 0], [0.18, 0.8], [0.34, 2.4], [0.6, 6.4], [0.84, 12.2], [1, 14.6]]);

// Last, the face is stretched to its owner's length: the eyes stay, the mouth and chin go with it. With years it grows a little longer.
function stretch(x, y, z, p, old) {
  const u = Math.max(0, -y - 9), down = Math.min(u * u / (u + 9), 63), chin = smooth(-54, -78, y);
  const y2 = y - down * (p.long - 1 + old * 0.07) - chin * 22 * (p.chin - 1);
  const gap = 1 + (p.eyeGap / 31) * bump(y, 18) * clamp(z / 40);
  return [x * gap, y2 - old * 1.2 * bump(y + 60, 12) * clamp(Math.abs(x) / 30), z];
}
/** Where things are on somebody's own face, for whoever wants to touch or meet them: in the face's millimetres. */
export function landmarks(p) {
  const at = (y0) => { let lo = 0.3, hi = 0.87; for (let i = 0; i < 24; i++) { const t = (lo + hi) / 2; headPoint(t, 0, { ...p, long: 1, chin: 1 }, 0)[1] > y0 ? (lo = t) : (hi = t); } return (old) => v.add(headPoint(lo, 0, p, old), [0, 0, y0 === -48 ? 3 : 0]); }; // lips meet a little ahead of the line between them
  return Object.fromEntries([["mouth", -48], ["brow", 20], ["chin", -78]].map(([k, y]) => [k, [at(y)(0), at(y)(1)]]));
}

const PIVOT = [0, -30, -16]; // where the head turns on the neck

/** Head and neck into the mesh. Returns where things are, for the hair, the paint and the pose. */
export function makeHead(mesh, m, p, mask = null) {
  const S = m.head, j = m.joints.head;
  const world = (q) => [j[0] + (q[0] - PIVOT[0]) * S, j[1] + (q[1] - PIVOT[1]) * S, j[2] + (q[2] - PIVOT[2]) * S];
  // Rows and columns crowd where the features are.
  const rows = [];
  for (const [from, to, n] of [[0, 0.22, 9], [0.22, 0.4, 9], [0.4, 0.55, 11], [0.55, 0.78, 26], [0.78, 0.88, 8], [0.88, 1, 6]]) for (let i = 0; i < n; i++) rows.push(lerp(from, to, i / n));
  rows.push(1);
  const half = 36, cols = half * 2, angle = (i) => { const u = i / half; return Math.PI * (u <= 1 ? spread(u) : -spread(2 - u)); };
  const chestRows = 10, total = rows.length + chestRows, k = m.k;
  const point = (r, c, old) => {
    const a = angle(c);
    if (r < rows.length) return world(headPoint(rows[r], a, p, old));
    // Below the throat the neck runs down into the body's own shape.
    const u = (r - rows.length + 1) / chestRows, end = world(headPoint(1, a, p, old));
    const b = m.body(lerp(end[1], 1.2 * k, u), a), w = smooth(0, 0.45, u);
    const q = [lerp(end[0], b[0], w), lerp(lerp(end[1], end[1] - 0.05 * k, u), b[1], smooth(0, 0.35, u)), lerp(end[2], b[2], w)];
    // Collarbones and the hollow between, the cords of an old neck.
    const y = q[1] / k * 100, ax = Math.abs(q[0]) * 100, f = clamp(Math.cos(a) * 2);
    q[2] += 0.01 * f * (0.9 * Math.exp(-(((y - 138.6 - ax * 0.12) / 1.5) ** 2)) * smooth(1.2, 3.5, ax) * (1 - smooth(10, 15, ax)) * (1 - Math.max(0, p.weight) * 0.6) - 0.8 * bump(ax, 1.8) * bump(y - 139.5, 2));
    return q;
  };
  const g = mesh.grid(total, cols, (r, c) => {
    const young = point(r, c, 0), a = angle(c), t = rows[Math.min(r, rows.length - 1)];
    const face = headPoint(t, a, { ...p, long: 1, chin: 1, eyeGap: 0 }, 0);
    const neck = smooth(0.8, 0.97, t) * (r < rows.length ? 1 : 1), below = r < rows.length ? 0 : (r - rows.length + 1) / chestRows;
    const back = clamp(0.5 - Math.cos(a) * 0.5), nk = clamp(neck * lerp(0.9, 1, back) + back * smooth(0.62, 0.9, t) * 0.5);
    const chest = smooth(0.1, 0.55, below);
    return { p: young, old: point(r, c, 1), bones: [[B.head, (1 - nk) * (1 - chest)], [B.neck, nk * (1 - chest)], [B.chest, chest]],
      tex: [face[0], r < rows.length ? face[1] : -112 - below * 90, Math.cos(a), mask && r < rows.length ? 1 - mask(t, a) : 1], stuff: r < rows.length && Math.cos(a) > -0.2 ? STUFF.face : STUFF.skin };
  }, { closed: true, flip: true, steps: [[1, 1], [2, 2], [6, 6]] });
  // Light falls on the face as on a painted doll's: mostly on the form beneath, a little on the features.
  const slope = (t, a, old) => { const E = 0.012, at = (t, a) => headPoint(clamp(t, 0.004, 0.996), a, p, old, true), x = v.sub(at(t + E, a), at(t - E, a)), y = v.sub(at(t, a + 0.05), at(t, a - 0.05)); return v.unit(v.cross(x, y)); };
  for (let r = 0; r < rows.length; r++) for (let c = 0; c <= cols; c++) {
    const a = angle(c % cols), t = rows[r], f = clamp(Math.cos(a) * 1.6 + 0.1) * smooth(0.06, 0.16, t) * (1 - smooth(0.80, 0.88, t)); if (f <= 0) continue;
    const q = headPoint(t, a, p, 0), nose = (0.45 + 0.55 * p.nose) * bump(q[0], 15) * bump(q[1] + 20, 20);
    mesh.soften(g.id(r, c), slope(t, a, 0), Math.max(0, 0.80 - nose) * f, slope(t, a, 1), Math.max(0, 0.66 - nose) * f);
  }
  for (const s of [1, -1]) makeEar(mesh, world, p, s);
  const at = landmarks(p), land = {}; for (const k in at) land[k] = at[k].map(world);
  return { world, S, grid: g, pivot: PIVOT, land };
}
const spread = (u) => 0.62 * u + 0.38 * u * u * u; // more columns to the front

// The ear: a shell with a rolled rim, a bowl and a lobe, set well back and leaning.
function makeEar(mesh, world, p, s) {
  const place = (u, v, d, old) => { // u forward, v up, in the ear's own plane; d out from the head
    const big = 1 + old * 0.1, lean = 0.2, U = (u * Math.cos(lean) + v * Math.sin(lean)) * big, V = (-u * Math.sin(lean) + v * Math.cos(lean)) * big;
    return world([s * ((67 - 0.2 * Math.max(0, 12 - V)) * lerp(1, p.cheek, 0.5) + Math.max(0, 11 - U) * 0.24 + d + 0.2), V - 21 - old * 2, -21 + U]);
  };
  const outline = (a) => { const c = Math.cos(a), y = Math.sin(a); return [c * lerp(11, 14.5, smooth(-0.9, 0.35, y)), y > 0 ? y * 23 : y * 24 * (1 - 0.12 * c * c)]; };
  const rings = [[0.0, 0], [0.32, -0.5], [0.58, 1.2], [0.72, 4.4], [0.85, 6.2], [0.96, 5.4], [1.0, 3.4], [0.93, 0.8], [0.7, -3], [0.55, -9]], N = 20;
  mesh.grid(rings.length, N, (r, c) => {
    const a = (c / N) * Math.PI * 2, [k, h] = rings[r], [u, v] = outline(a), y = Math.sin(a);
    const lobe = smooth(-0.5, -0.95, y), front = smooth(0.5, 1, Math.cos(a)) * (1 - lobe);
    const fold = r > 0 && r < 3 ? smooth(-0.1, 0.9, Math.sin(a + 0.6)) * (r === 2 ? 2.2 : 1) : 0;        // the fold inside the rim
    const d = lerp(h, r < 6 ? 3.6 : h, lobe) * (1 - front * 0.75) + fold, bowl = r < 3 ? (1 - lobe) * (1 - 0.35 * fold) : 0;
    const at = (old) => place(u * k + (r < 3 ? 1.5 : 0), v * k - (r < 3 ? 2 * (1 - k) : 0), d, old);
    return { p: at(0), old: at(1), bones: [[B.head, 1]], tex: [s * 200, v * k, 0, 1 - 0.62 * bowl], stuff: STUFF.skin };
  }, { closed: true, flip: s < 0, steps: [[1, 1], [3, 4], null] });
}
