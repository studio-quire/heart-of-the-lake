// The clothes: silk in layers. Each cut is built from the same five parts, one for each word of the poem somebody
// wears: bodice, sleeves, trim (every collar, cuff, edge and hem), ribbon (the sash and its ends) and skirt, over an
// under-robe of plain cream. What fits the body is a shell round it and follows the bones; skirts, open robes,
// capes and shawls are sheets laid over hanging cloth (cloth.js), so layers never pass through one another.
import { STUFF } from "./mesh.js";
import { B } from "./shape.js";
import { SKIRT, CAPE, SHAWL } from "./paint.js";
import { sleeves } from "./sleeves.js";
import { SCARF } from "./shawl.js";
import { clamp, lerp, smooth, bump, through, TAU, FRILLS } from "./maths.js";
import { add, mul, mad, unit, cross, mix, flat } from "./vec.js";

// waist: where the skirt hangs from (share of 1.70 m). len: how far down it reaches, as a share of waist to floor.
// flare: how much wider the hem is than the hips, m. folds and deep: how many pleats, how deep. open: an open robe
// over it, its gap in front (columns of 16) and length. neck: how deep the crossed collar opens.
const CUTS = {
  "crossed robe": { waist: 1.04, len: 0.985, flare: 0.19, folds: 22, deep: 0.021, collar: "crossed", neck: 0.13, sleeve: "wide", sash: 1.15, tails: 0.62 },
  "court robe":   { waist: 1.04, len: 0.985, flare: 0.16, folds: 18, deep: 0.018, collar: "crossed", neck: 0.12, sleeve: "hanging", sash: 1.2, tails: 0.66, open: { gap: 2.1, len: 0.95, at: 0.30 } },
  "high gown":    { waist: 1.245, len: 0.99, flare: 0.25, folds: 26, deep: 0.020, collar: "jacket", neck: 0.17, sleeve: "wide", sash: 0.55, tails: 0.80, shawl: true },
  "bare shoulders": { waist: 1.05, len: 0.985, flare: 0.27, folds: 20, deep: 0.026, collar: "bare", neck: 0, sleeve: "fallen", sash: 1.5, tails: 0.50, shawl: true, over: 0.62 },
  "straight robe": { waist: 1.03, len: 0.95, flare: 0.09, folds: 10, deep: 0.014, collar: "crossed", neck: 0.09, sleeve: "bell", sash: 0.9, tails: 0.45 },
  "cloud collar": { waist: 1.04, len: 0.985, flare: 0.20, folds: 22, deep: 0.021, collar: "cloud", neck: 0.04, sleeve: "wide", sash: 1.0, tails: 0.70, apron: 0.66 },
  "short robe and trousers": { waist: 1.03, len: 0.50, flare: 0.10, folds: 12, deep: 0.020, collar: "crossed", neck: 0.10, sleeve: "narrow", sash: 1.0, tails: 0.30, trousers: true },
  "travelling cloak": { waist: 1.04, len: 0.97, flare: 0.13, folds: 16, deep: 0.018, collar: "crossed", neck: 0.11, sleeve: "bell", sash: 1.1, tails: 0.55, cape: { long: 1.44, from: 1.15, wide: 1.1 } },
};

export function makeClothes(mesh, m, build) {
  const cut = CUTS[build.cut] ?? CUTS["crossed robe"], k = m.k, waist = cut.waist * k, S = STUFF, bare = cut.collar === "bare", high = cut.waist > 1.15;
  const spine = (y) => { const u = smooth(0.98 * k, 1.12 * k, y), v = smooth(1.14 * k, 1.27 * k, y); return [[B.pelvis, 1 - u], [B.spine, u * (1 - v)], [B.chest, u * v]]; };
  const over = (y, a) => { // near the arms the shell goes some way with them
    const b = spine(y), x = Math.abs(Math.sin(a)), s = Math.sin(a) > 0 ? "L" : "R", w = smooth(1.28 * k, 1.37 * k, y) * (1 - smooth(1.40 * k, 1.43 * k, y)) * smooth(0.72, 1, x) * 0.55;
    return w > 0.01 ? [...b.map(([i, q]) => [i, q * (1 - w)]), [B["clav" + s], w * 0.6], [B["arm" + s], w * 0.4]] : b;
  };
  const long = waist * cut.len, skirt = { long, waist, high, flare: m.falls(cut, 0.085) * k * (m.f.hip > 1 ? 1 + (m.f.hip - 1) * 0.5 : 1), cut };
  const ring = m.girth(0.9 * k), round = TAU * ((ring.w + (ring.f + ring.b) / 2) / 2 + skirt.flare * 0.8), row = long / (SKIRT.rows - 1), last = SKIRT.rows - 1;
  m.fold ??= (m.H * 991) % 6.28;

  /** A sheet on the hanging skirt: u0..u1 columns, v in rows, `off` metres out. sides: its up-and-down edges are finished too. */
  const sheet = (stuff, u0, u1, v0, v1, off, { cols = 72, rows = 14, shade = () => 1, hem = true, deep = cut.deep, sides = 0, bow = 0, folds = cut.folds } = {}) => {
    const closed = Math.abs(u1 - u0 - SKIRT.cols) < 1e-6, n = folds / SKIRT.cols;
    mesh.grid(rows, closed ? cols : cols + 1, (r, c) => {
      const u = lerp(u0, u1, c / cols), side = Math.min(c, cols - c) / cols * (u1 - u0), v = lerp(v0, v1, Math.pow(r / (rows - 1), 0.85)) - (r ? bow * (1 - Math.min(1, side / 1.2)) ** 2 : 0);
      const o = typeof off === "function" ? off(u, v) : off, m2 = (v1 - v) * row, ms = side / SKIRT.cols * round;
      return { p: [u, v, o], old: [u + deep, v + n, o + m.fold], cloth: 1, stuff, tex: [u / SKIRT.cols * round, -v * row, Math.min(hem ? m2 + 0.002 : 1, sides && !closed ? ms + 0.002 : 1), shade(u, v)] };
    }, { closed, flip: true, steps: [[1, 1], [2, 2], [4, 4]] });
  };

  const open = cut.open, shadow = (u) => { if (!open) return 1; const d = Math.min(((u % 16) + 16) % 16, 16 - ((u % 16) + 16) % 16); return d < open.gap ? 1 - 0.4 * smooth(open.gap - 0.7, open.gap, d) : 0.6; };
  if (cut.trousers) sheet(S.linen, 0, SKIRT.cols, last - 1, last, -0.004, { rows: 4 });
  else sheet(S.linen, 0, SKIRT.cols, last - 0.7, last + 0.10, -0.006, { rows: 4, hem: false, shade: () => 0.8 });
  sheet(S.skirt, 0, SKIRT.cols, 0, cut.trousers ? last - 0.2 : last, 0, { shade: (u, v) => shadow(u) * (cut.over || cut.apron ? 0.55 + 0.45 * smooth(-0.1, 0.5, v - last * (cut.over ?? 0)) : 1) });
  { // The lining of a swimmer's, in three frills, for whoever's under them: people-new/clothes/skirts.js says why. Only somebody in the water has it.
    const cols = 48; mesh.grid(FRILLS.length, cols, (r, c) => { const u = c / cols * SKIRT.cols, [t, light] = FRILLS[r], v = cut.trousers ? last - 0.2 : last; return { p: [u, v, r && t < 1 ? t + 0.022 * Math.cos(u * TAU) : t], old: [u + cut.deep, v + cut.folds / SKIRT.cols, t + m.fold], cloth: 9, stuff: S.linen, tex: [u / SKIRT.cols, t, 1, light * (0.82 + 0.18 * Math.cos(u * TAU))] }; }, { closed: true, flip: true, steps: [[1, 1], [1, 2], [4, 4]] }); }
  if (cut.over) sheet(S.bodice, 1.2, SKIRT.cols - 1.2, 0, last * cut.over, (u) => 0.016 + 0.012 * bump(Math.min(u, SKIRT.cols - u) - 1.2, 1), { sides: 1, bow: 1.5 }); // an overskirt, caught up in front
  if (cut.apron) sheet(S.bodice, -1.7, 1.7, 0, last * cut.apron, 0.016, { cols: 32, sides: 1, bow: 0.3 });
  if (open) sheet(S.bodice, open.gap, SKIRT.cols - open.gap, 0, last * open.len, (u) => 0.015 + 0.014 * bump(Math.min(u, SKIRT.cols - u) - open.gap, 1), { sides: 1 }); // pleat for pleat with the skirt, so neither shows through

  // Shells round the body: the cream under-robe seen at the breast, the bodice over it.
  const neckY = 1.432 * k;
  const shell = (stuff, out, openAt, topAt, { rows = 15, cols = 48, to = 0.985 * k } = {}) => {
    const closed = !openAt;
    mesh.grid(rows, closed ? cols : cols + 1, (r, c) => {
      const t = r / (rows - 1); let a, y;
      if (closed) { a = TAU * c / cols; y = lerp(topAt(Math.min(a, TAU - a), a), to, t); } else { y = lerp(neckY, to, t); const o = openAt(y); a = lerp(o, TAU - o, c / cols); }
      const p = m.body(y, a, out + 0.004 * smooth(1.3 * k, 1.1 * k, y)), tight = 0.0030 * Math.cos(a * 11 + 1) * smooth(waist + 0.16 * k, waist + 0.02 * k, y); // drawn in at the sash
      return { p: mad(p, [Math.sin(a), 0, Math.cos(a)], tight), bones: over(y, a), stuff, tex: [a * 0.155, y, 1, 0.55 + 0.45 * smooth(waist + 0.03 * k, waist + 0.11 * k, y)] };
    }, { closed, flip: true, steps: [[1, 1], [2, 2], [3, 4]] });
  };
  const V = (deep, wide) => (d) => neckY - deep * k * clamp(1 - d / wide), lapel = (y) => lerp(open?.at ?? cut.neck, (open?.at ?? 0.1) + 0.34, smooth(1.12 * k, 1.42 * k, y));
  if (bare) shell(S.bodice, 0.012, 0, (d) => (1.268 + 0.030 * bump(d - 0.45, 0.35) - 0.012 * smooth(1.5, 3.1, d)) * k);
  else if (cut.collar === "jacket") { shell(S.bodice, 0.013, (y) => lerp(0.42, 0.62, smooth(1.2 * k, 1.42 * k, y)), null); }
  else { shell(S.linen, 0.006, 0, V(cut.neck - 0.035, 0.52)); shell(S.bodice, 0.014, 0, V(cut.neck + 0.012, 0.72)); if (open) shell(S.bodice, 0.030, lapel, null); }

  if (cut.trousers) void 0;
  sleeves(mesh, m, cut); const at = sash(mesh, m, cut, spine, skirt); void at;
  const cape = collars(mesh, m, cut, over, neckY, lapel, last, sheet);
  if (cut.shawl) shawl(mesh, k);
  legs(mesh, m, cut, build.shoes === "bare");
  return { skirt, cape, cut, shawl: !!cut.shawl };
}

/** A gauze scarf over the arms and round behind (shawl.js). */
function shawl(mesh, k) {
  mesh.grid(SCARF.rows, SCARF.cols, (r, c) => { const { at, on, edge } = SCARF.point(r, c, SHAWL.cols, k); return { p: [...at, 0], cloth: 4, stuff: STUFF.sheer, tex: [...on, edge, 1] }; }, { steps: SCARF.steps });
}

/** A broad sash, a bow a little to one side, and its long ends. */
function sash(mesh, m, cut, spine, skirt) {
  const k = m.k, tall = 0.046 * k * cut.sash, y0 = skirt.waist + tall * 0.25, N = 48, R = 11, S = STUFF.ribbon;
  mesh.grid(R, N, (r, c) => {
    const t = r / (R - 1) * 2 - 1, a = c / N * TAU, y = y0 - t * tall + 0.004 * Math.sin(a + 0.9) * k;
    const turns = Math.cos(t * 6 + 0.5 * Math.sin(a + 0.6)), puff = 0.028 - 0.009 * t * t * t * t + 0.0022 * turns - (Math.abs(t) > 0.97 ? 0.012 : 0);
    return { p: m.body(y, a, puff), bones: spine(y), stuff: S, tex: [a * 0.17, t * tall, 1, 0.86 + 0.14 * smooth(-0.8, 0.4, turns)] };
  }, { closed: true, flip: true, steps: [[1, 1], [2, 2], [5, 4]] });
  const u = cut.open || cut.collar === "crossed" ? 0.75 : 0, a = u / SKIRT.cols * TAU, at = m.body(y0, a, 0.040), n = unit([Math.sin(a), 0, Math.cos(a)]), side = [n[2], 0, -n[0]], size = k * (skirt.high ? 0.75 : 1);
  // knot and loops
  mesh.grid(7, 10, (r, c) => { const f = r / 6 * Math.PI, b = c / 10 * TAU, w = Math.sin(f); return { p: add(at, add(mul(side, Math.cos(b) * w * 0.017 * size), add([0, Math.cos(f) * 0.024 * size, 0], mul(n, Math.sin(b) * w * 0.017 + 0.006)))), bones: spine(y0), stuff: S, tex: [b * 0.02, f * 0.02, 1, 0.75 + 0.25 * Math.cos(f)] }; }, { closed: true, steps: [[1, 1], [2, 2], [3, 5]] });
  for (const g of [1, -1]) mesh.grid(13, 7, (r, c) => { // each loop goes out, turns, and comes back behind
    const f = r / 12, th = f * TAU, X = (1 - Math.cos(th)) / 2, Z = Math.sin(th) * 0.022, w = lerp(0.012, 0.034, Math.pow(X, 0.7)), z = c / 6 * 2 - 1; const droop = -0.030 * X * X - 0.004;
    return { p: add(at, add(mul(side, g * (0.008 + X * 0.098) * size), add([0, (z * w + droop) * size, 0], mul(n, (Z + 0.008 + 0.004 * Math.cos(z * 4)) * size)))), bones: spine(y0), stuff: S, tex: [f * 0.22, z * w, 1, (Z < 0 ? 0.55 : 0.8) + 0.2 * X] };
  }, { flip: g > 0, steps: [[1, 1], [2, 2], [4, 6]] });
  const row = skirt.long / (SKIRT.rows - 1), room = SKIRT.rows - 1.25;
  for (const [du, l, w, o] of [[-0.24, 1, 0.42, 0.036], [0.30, 0.80, 0.38, 0.044]]) {
    const v1 = Math.min(cut.tails * l * k / row, room);
    mesh.grid(13, 5, (r, c) => { const t = r / 12, x = c / 4 * 2 - 1, W = w * lerp(0.30, 1, smooth(0, 0.35, t)), uu = u + du * (0.25 + 0.75 * t) + x * W * 0.5 * (1 - 0.0 * t); return { p: [uu, lerp(-0.05, v1, t) + (r === 12 ? 0.16 * Math.abs(x + g0(du)) * 0.5 : 0), (o + 0.007 * Math.cos(x * 3 + t * 7)) * lerp(1, 0.8, t)], old: [uu + cut.deep * 0.8, lerp(-0.05, v1, t) + cut.folds / SKIRT.cols, m.fold], cloth: 1, stuff: S, tex: [x * 0.038, -t * v1 * row, (1 - t) * v1 * row + 0.002, 0.75 + 0.25 * smooth(0, 0.15, t)] }; }, { flip: true, steps: [[1, 1], [2, 2], [12, 4]] });
  }
}
const g0 = (d) => (d > 0 ? 1 : -1);

/** Everything the trim's word runs along at the neck and breast. Returns the cape's cloth, if there is one. */
function collars(mesh, m, cut, over, neckY, lapel, last, sheet) {
  const k = m.k, open = cut.open;
  // A band laid along a line on the breast: line(t) -> {y, a}, t from the nape down.
  const band = (line, wide, out, { rows = 26, side = 1, stuff = STUFF.trim, lift = 0, long = 0.62 } = {}) => mesh.grid(rows, 6, (r, c) => {
    const t = r / (rows - 1), x = c / 5, { y, a, w = 1, da = 0, dy = 0 } = line(t), W = wide * w * k, yy = y + dy * x * W, aa = a + da * x * W / m.girth(yy).w, up = lift * bump(t, 0.28) * k;
    const p = m.body(yy, side * aa, out + 0.005 * Math.sin(Math.PI * x) + (c === 5 ? -0.004 : 0));
    return { p: add(p, [0, up * (1 - x), -up * 0.2 * (1 - x)]), bones: over(yy, side * aa), stuff, tex: stuff === STUFF.trim ? [t * long, x, W, 0.85 + 0.15 * x] : [x * W, -t * long, 1, 0.8 + 0.2 * x] };
  }, { flip: side > 0, steps: [[1, 1], [2, 5], [5, 5]] });
  // Each side comes from the nape over the shoulder and across to the other hip; the left lies uppermost.
  const crossing = (deep, down) => (t) => { const u = clamp((t - 0.25) / 0.75), y = t < 0.25 ? neckY + 0.002 : lerp(neckY, down * k, u), q = (cut.neck + 0.02) / 0.13; return { y, a: t < 0.25 ? lerp(Math.PI, 0.74, t / 0.25) : lerp(0.74, -0.95, smooth(0, 1.12 * lerp(1, q, 0.35), u)) - deep, da: smooth(0.1, 0.3, t), dy: -1 + 0.55 * smooth(0.15, 0.4, t) }; };
  if (cut.collar === "crossed") {
    const down = Math.min(cut.waist + 0.045 * cut.sash, 1.10);
    for (const side of [-1, 1]) { const lay = side > 0 ? 0.006 : 0; band(crossing(0, down), 0.056, 0.020 + lay, { side, lift: 0.018 }); band((t) => { const q = crossing(0.11 * smooth(0.1, 0.3, t), down)(t); return { ...q, y: q.y + 0.007 * k * smooth(0.1, 0.3, t) }; }, 0.034, 0.012 + lay, { side, lift: 0.011, stuff: STUFF.linen }); }
  } else if (cut.collar === "jacket") {
    const o = (y) => lerp(0.42, 0.62, smooth(1.2 * k, 1.42 * k, y)), line = (t) => { const y = t < 0.25 ? neckY + 0.004 : lerp(neckY, 1.19 * k, (t - 0.25) / 0.75); return { y, a: t < 0.25 ? lerp(Math.PI, o(neckY), t / 0.25) : o(y) - 0.05, da: smooth(0.12, 0.3, t), dy: -1 + 0.9 * smooth(0.15, 0.4, t) }; };
    for (const side of [1, -1]) band(line, 0.050, 0.020, { side, lift: 0.012, long: 0.45 });
    mesh.grid(4, 60, (r, c) => { const a = c / 60 * TAU, t = r / 3, w = 0.036 * k; return { p: m.body(cut.waist * k + 0.062 * k - t * w, a, 0.012 + 0.004 * Math.sin(t * 3)), bones: over(cut.waist * k, a), stuff: STUFF.trim, tex: [a * 0.15, t, w, 1] }; }, { closed: true, flip: true, steps: [[1, 1], [3, 2], [3, 5]] });
    mesh.grid(4, 48, (r, c) => { const a = c / 48 * TAU, t = r / 3; return { p: m.body((cut.waist + 0.035) * k - t * 0.05 * k, a, 0.010), bones: over(cut.waist * k, a), stuff: STUFF.skirt, tex: [a * 0.15, t * 0.05, 1, 0.8] }; }, { closed: true, flip: true, steps: [[1, 1], [3, 2], [3, 4]] });
  } else if (cut.collar === "cloud") { // petals of embroidery in two rows lying over the shoulders, each edged in gold
    const sx = Math.abs(m.joints.armL[0]), wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const lie = (t, a, out) => { // t from the neck out over the shoulder
      const s1 = Math.sin(a), c1 = Math.cos(a), y = neckY - 0.140 * k * Math.pow(t, 1.6), n = m.body(neckY - 0.004 * k, a, 0.018), q = Math.pow(t, 0.8), side = s1 > 0 ? "L" : "R", arm = smooth(0.6, 1, Math.abs(s1)) * smooth(0.4, 1, t);
      const e = [Math.sign(s1) * Math.pow(Math.abs(s1), 0.75) * (sx + 0.030), 0, (c1 > 0 ? m.girth(1.30 * k).f + 0.030 + 0.008 * m.f.bust : m.girth(1.33 * k).b + 0.035) * c1];
      return { p: [lerp(n[0], e[0], q) * (1 + out), y + 0.012 * Math.sin(q * 3) + out * 0.10, lerp(n[2], e[2], q) * (1 + out)], bones: [[B.chest, 1 - arm * 0.7], [B["clav" + side], arm * 0.45], [B["arm" + side], arm * 0.25]] };
    };
    mesh.grid(5, 48, (r, c) => { const a = c / 48 * TAU; return { ...lie(r / 4 * 0.62, a, 0), stuff: STUFF.trim, tex: [a * 0.12, 0.1 + 0.8 * r / 4, 0.09, 0.8] }; }, { closed: true, flip: true, steps: [[1, 1], [2, 2], [4, 6]] });
    for (const [layer, n, t0, t1, out] of [[0, 12, 0.42, 1.06, 0.03], [1, 12, 0.12, 0.72, 0.075]]) for (let i = 0; i < n; i++) {
      const mid = (i + layer * 0.5) / n * TAU, half = 0.60 * TAU / n;
      mesh.grid(8, 9, (r, c) => { const u = r / 7, x = c / 8 * 2 - 1, w = Math.pow(Math.sin(Math.PI * Math.min(1, 0.28 + 0.72 * u) * 0.985 + 0.02), 0.55), edge = Math.max(Math.abs(x), 0) > 0.8 || r === 7, L = lie(lerp(t0, t1, u) * (1 - 0.05 * x * x), wrapA(mid + x * half * w), out + 0.030 * u * (1 - 0.4 * x * x)); return { ...L, stuff: STUFF.trim, tex: [(x * w) * 0.045 + i * 0.13, edge ? 0.05 : 0.12 + 0.76 * u, 0.13, 0.72 + 0.28 * u] }; }, { flip: true, steps: [[1, 1], [2, 2], [7, 8]] });
    }
    mesh.grid(4, 40, (r, c) => { const t = r / 3, a = c / 40 * TAU, y = lerp(neckY + 0.030 * k, neckY - 0.006 * k, t), p = m.body(Math.min(y, neckY + 0.012 * k), a, 0.012); return { p: [p[0], y, p[2]], bones: [[B.neck, 0.5 * (1 - t)], [B.chest, 1 - 0.5 * (1 - t)]], stuff: STUFF.trim, tex: [a * 0.065, t, 0.036, 0.9] }; }, { closed: true, flip: true, steps: [[1, 1], [3, 2], [3, 5]] });
  } else if (cut.collar === "bare") {
    mesh.grid(3, 60, (r, c) => { const a = c / 60 * TAU, d = Math.min(a, TAU - a), t = r / 2, w = 0.026 * k, y = (1.268 + 0.030 * bump(d - 0.45, 0.35) - 0.012 * smooth(1.5, 3.1, d)) * k + 0.004 - t * w; return { p: m.body(y, a, 0.016), bones: over(y, a), stuff: STUFF.trim, tex: [a * 0.15, t, w, 1] }; }, { closed: true, flip: true, steps: [[1, 1], [2, 2], [2, 5]] });
  }
  if (open) for (const side of [1, -1]) band((t) => { const y = t < 0.25 ? neckY + 0.004 : lerp(neckY, (cut.waist - 0.01) * k, (t - 0.25) / 0.75); return { y, a: t < 0.25 ? lerp(Math.PI, lapel(neckY), t / 0.25) : lapel(y) - 0.03, w: lerp(0.9, 1.1, smooth(0.2, 0.5, t)), da: smooth(0.12, 0.3, t), dy: -1 + 0.85 * smooth(0.15, 0.4, t) }; }, 0.064, 0.036, { side, lift: 0.024 });

  if (cut.cape) {
    const c = cut.cape, cape = { ...c, neckY, kind: "cape" }, S = STUFF.bodice, n = 11 / CAPE.cols, deep = 0.024, rows = 18, cols = 52, end = CAPE.cols - 1;
    cape.drops = [0.12, 0.15, 0.22, 0.31, 0.32].map((d) => d * c.long * k / 1.12); const reach = cape.drops.reduce((a, b) => a + b, 0), sums = [0]; for (const d of cape.drops) sums.push(sums.at(-1) + d);
    const metres = (v) => { const i = Math.min(4, Math.floor(v)); return sums[i] + (v - i) * cape.drops[i]; };
    mesh.grid(rows, cols + 1, (r, q) => { const u = q / cols * end, v = (r / (rows - 1)) * 5, side = Math.min(u, end - u) / end * 1.3 * c.wide; return { p: [u, v, 0], old: [u + deep, v + n, 0.7], cloth: 2, stuff: S, tex: [u / end * 1.5 * c.wide, -metres(v), Math.min(reach - metres(v), side) + 0.002, 1] }; }, { flip: true, steps: [[1, 1], [2, 2], [5, 4]] });
    mesh.grid(37, 9, (r, q) => { const a = lerp(0.12, TAU - 0.12, r / 36), back = 0.5 - 0.5 * Math.cos(a), b = q / 9 * TAU, w = 0.021 * k * (0.75 + 0.5 * back) * smooth(-0.02, 0.08, Math.min(r, 36 - r) / 36), y = neckY - 0.012 * k - (1 - back) * 0.028 * k, o = m.body(y, a, 0.020 + w * 0.6), out = unit([Math.sin(a), 0, Math.cos(a)]); return { p: add(o, add(mul(out, Math.cos(b) * w), [0, Math.sin(b) * w * 1.15 + back * 0.008, 0])), bones: [[B.chest, 0.85], [B.neck, 0.15]], stuff: S, tex: [a * 0.09, b * w, 1, 0.72 + 0.28 * smooth(-0.6, 0.6, Math.sin(b + 0.4))] }; }, { closed: true, steps: [[1, 1], [2, 3], [6, 3]] });
    const at = m.body(neckY - 0.045 * k, 0, 0.045); mesh.grid(5, 14, (r, q) => { const b = q / 14 * TAU, w = [0, 0.012, 0.019, 0.021, 0.018][r]; return { p: add(at, [Math.cos(b) * w, Math.sin(b) * w, [0.008, 0.007, 0.005, 0, -0.012][r]]), bones: [[B.chest, 1]], stuff: STUFF.gold, tex: [0, 0, 1, 1] }; }, { closed: true, flip: true, steps: [[1, 1], [2, 2], [4, 7]] });
    return cape;
  }
  return null;
}

function legs(mesh, m, cut, bare) {
  const k = m.k, kw = Math.pow(k, 0.75), q = lerp(1, m.f.limb, 0.75), S = STUFF, top = cut.trousers ? 0.27 * k : 0.115 * k;
  // A boot by slices from the top down: height, front, back, half width, and how far across it stands.
  const boot = through([
    [0, 0.062, -0.066, 0.058], [0.25, 0.058, -0.062, 0.052], [0.5, 0.050, -0.056, 0.045], [0.62, 0.052, -0.056, 0.042], [0.70, 0.075, -0.058, 0.041], [0.77, 0.115, -0.061, 0.042], [0.84, 0.158, -0.064, 0.045], [0.91, 0.184, -0.067, 0.047], [0.97, 0.182, -0.069, 0.048], [1, 0.176, -0.068, 0.047]]);
  const foot = through([
    [0, 0.043, -0.048, 0.037], [0.35, 0.036, -0.043, 0.031], [0.55, 0.038, -0.045, 0.031], [0.66, 0.058, -0.052, 0.033], [0.76, 0.095, -0.057, 0.036], [0.86, 0.132, -0.060, 0.041], [0.95, 0.142, -0.060, 0.042], [1, 0.136, -0.056, 0.038]]);
  for (const [s, g] of [["L", 1], ["R", -1]]) {
    const f = m.joints["foot" + s], sh = m.joints["shin" + s], th = m.joints["thigh" + s];
    mesh.grid(18, 22, (r, c) => {
      const t = r / 17, a = c / 22 * TAU, [F, K, W] = (bare ? foot : boot)(t), ca = Math.cos(a), sa = Math.sin(a), y = lerp(top, 0.0, Math.pow(t, 0.92));
      const toe = smooth(0.6, 0.85, t), e = 2 / lerp(2, 2.5, toe), mid = lerp(-0.004, 0.045, toe), z = ca > 0 ? mid + (F - mid) * Math.pow(ca, e) : mid + (K - mid) * Math.pow(-ca, e);
      const x = Math.sign(sa) * Math.pow(Math.abs(sa), e) * W * (z > 0.06 ? 1 - 0.16 * smooth(0.06, 0.17, z) : z < -0.02 ? 0.85 : 0.95), wrinkle = 0.0025 * Math.sin(y * 210 + ca * 1.5) * bump(y - 0.11 * k, 0.05);
      const shin = smooth(0.06 * k, 0.14 * k, y), tb = smooth(0.085, 0.135, z / kw) * (1 - shin);
      return { p: [f[0] + (x * (y > 0.1 ? q : 1) + sa * wrinkle + g * 0.006 * smooth(0.02, 0.12, z)) * kw, y, f[2] + 0.018 * kw + (z * (y > 0.12 ? q : 1) + ca * wrinkle) * kw], bones: [[B["shin" + s], shin], [B["foot" + s], (1 - shin) * (1 - tb)], [B["toe" + s], tb]],
        stuff: bare ? S.skin : S.leather, tex: [bare ? 500 : a * 0.06, bare ? 0 : y, bare ? 0.5 : 1, t > 0.93 ? 0.6 : 1] };
    }, { closed: true, flip: true, steps: [[1, 1], [2, 2], [4, 5]] });
    if (bare) [[0.022, 0.150, 0.0125], [0.005, 0.155, 0.0095], [-0.010, 0.150, 0.0088], [-0.023, 0.142, 0.0082], [-0.034, 0.131, 0.0078]].forEach(([x, z, R]) => mesh.grid(7, 8, (r, c) => { const u = r / 6, b = c / 8 * TAU, w = R * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, u - 0.35) / 0.65, 2))) * (r === 6 ? 0.1 : 1); return { p: [f[0] - g * (x * -1 + 0) * kw + Math.cos(b) * w * kw, (R * 1.0 + Math.sin(b) * w * 0.9) * kw, f[2] + 0.018 * kw + (z - 0.030 + 0.038 * u) * kw], bones: [[B["toe" + s], 1]], stuff: S.skin, tex: [500, u > 0.6 && Math.sin(b) > 0.6 ? 0.9 : 0, 0.6, 1] }; }, { closed: true, flip: true, steps: [[1, 1], [2, 2], null] }));
    // sole
    if (!bare) mesh.grid(2, 22, (r, c) => { const a = c / 22 * TAU, ca = Math.cos(a), sa = Math.sin(a), e = 2 / 2.5, w = r ? 0 : 1, z = 0.045 + (ca > 0 ? 0.131 : 0.113) * Math.sign(ca) * Math.pow(Math.abs(ca), e) * w; return { p: [f[0] + Math.sign(sa) * Math.pow(Math.abs(sa), e) * 0.043 * w * kw, 0.001, f[2] + 0.018 * kw + z * kw], bones: [[B["foot" + s], z > 0.12 ? 0.2 : 1], [B["toe" + s], z > 0.12 ? 0.8 : 0]], stuff: S.leather, tex: [a, 0, 1, 0.35] }; }, { closed: true, flip: true, steps: [[1, 1], [1, 2], null] });
    // The shin, under a long robe: bare, or in a stocking.
    if (!cut.trousers && bare) { const w0 = [0.004, 0.050, 0.052, 0.046, 0.036, 0.031]; mesh.grid(6, 14, (r, c) => { const y = [0.425, 0.42, 0.33, 0.25, 0.17, 0][r] * k || top - 0.004, a = c / 14 * TAU, R = w0[r] * q * kw; return { p: [f[0] + Math.sin(a) * R, y, f[2] + 0.004 + Math.cos(a) * R * 1.08 - (r > 1 && r < 4 ? 0.006 : 0)], bones: [[B["shin" + s], 1]], stuff: S.skin, tex: [500, 0, 0, 1] }; }, { closed: true, flip: true, steps: [[1, 1], [2, 2], [5, 7]] }); }
    else if (!cut.trousers) {
      mesh.grid(6, 14, (r, c) => { const y = [0.425, 0.42, 0.34, 0.25, 0.17, 0][r] * k || top - 0.01, a = c / 14 * TAU, R = [0.004, 0.036, 0.046, 0.047, 0.040, 0.036][r] * q * kw; return { p: [f[0] + Math.sin(a) * R, y, f[2] + 0.004 + Math.cos(a) * R * 1.05], bones: [[B["shin" + s], 1]], stuff: S.linen, tex: [a * 0.05, y, 1, 0.8] }; }, { closed: true, flip: true, steps: [[1, 1], [2, 2], [5, 7]] });
    }
    // Trousers from the hip, full at the knee and gathered into the boot; or drawers to just under the knee, which only flying shows.
    const from = th[1], low = cut.trousers ? top - 0.012 : 0.39 * k, rows = cut.trousers ? 21 : 13, knee = sh[1];
    mesh.grid(rows, 18, (r, c) => {
      const t = r / (rows - 1), a = c / 18 * TAU, y = lerp(from, low, t), u = smooth(th[1], knee, y), x0 = lerp(th[0], sh[0], u), z0 = lerp(th[2], sh[2], clamp((th[1] - y) / (th[1] - knee))) * (y > knee ? 1 : 1) - 0.0 + (y < knee ? lerp(0, f[2] - sh[2], (knee - y) / (knee - f[1])) : 0);
      const R = (y > knee ? lerp(0.060, 0.072, smooth(knee, from, y)) : lerp(0.060, 0.066, smooth(top, knee, y))) * q * kw + (cut.trousers ? 0.010 : -0.018) /* a robe's pleats fold in further than the room its threads leave a leg: white came through at the knees */ + 0.012 * bump(y - top - 0.07, 0.06), pleat = 0.0035 * Math.cos(a * 7 + y * 20);
      const w = smooth(knee + 0.05, knee - 0.05, y);
      return { p: [x0 + Math.sin(a) * (R + pleat), y, z0 + Math.cos(a) * (R + pleat) * 1.03], bones: [[B["thigh" + s], 1 - w], [B["shin" + s], w]], stuff: S.linen, tex: [a * 0.08 + (g > 0 ? 0 : 1), y, 1, 0.55 + 0.45 * smooth(0.6 * k, 0.45 * k, y)] };
    }, { closed: true, flip: true, steps: [[1, 1], [2, 2], cut.trousers ? [20, 6] : null] });
  }
}
