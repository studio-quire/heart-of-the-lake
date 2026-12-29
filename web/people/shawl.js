// The gauze shawl, for either people (people-new/ takes it from here): a long scarf in loose pleats, low across the back, over each forearm, its ends hanging before the skirt.
// It's a line of points with weight; across each of them lie three knots, and the shader (PLEATS) lays the pleats on the sheet through those. Drawn as that flat
// sheet itself, half a metre wide and stiff from edge to edge, it was panes of glass beside a skirt. Pleated, it's seen through one, two or three thicknesses, and that's what makes gauze of it.
import { clamp, lerp, smooth, TAU } from "./maths.js";
import * as v from "./vec.js";

const LONG = 2.95, WIDE = 0.42; // m, as it's cut
const LAST = 17, PINS = 4; // its points are 0 to LAST; this many from either end to where it lies on an arm. With 5 the part between was 1.2 m, and arms put forward or thrown up drew it over the head
const SLEEVED = 0.085; // how thick an arm is in its sleeve, and a little
const FORWARD = 1.6; // m/s²: its ends come round before the skirt a little, or from the front they're two cords beside it
const STEP = 1 / 60;
const FOLDS = 3; // pleats across it
const SLANT = 1.1; // how much further down one edge goes than the other at its ends, in points: cut straight they were the ends of a towel

/** Its cloth, for a mesh: rows across, cols along; each point's place on the net (`at`: along, across 0 to 2), metres on the cloth, and metres to its nearest edge. */
export const SCARF = {
  rows: FOLDS * 6 + 1, cols: 52, steps: [[1, 1], [2, 2], [3, 3]],
  point(r, c, n, k) {
    const t = r / (this.rows - 1), last = this.cols - 1, u = c === 0 ? 0 : c === last ? 1 : lerp(0.005, 0.995, (c - 1) / (last - 2)) /* a narrow one at either end: a corner whose three points are all on an edge is hem all over */, ends = Math.min(u, 1 - u);
    return { at: [u * (n - 1) + SLANT * (t - 0.5) * smooth(0.26, 0, ends) * (u < 0.5 ? 1 : -1), t * 2], on: [u * LONG * k, t * WIDE], edge: Math.min(Math.min(t, 1 - t) * WIDE, ends * LONG * k) + 0.001 };
  },
};

/** The sheet's place P, which way it runs along (U) and across (V, for one row of knots), and n out of it; u, t: along the net in points, and across it 0 to 2. Each pleat is pushed sideways as it's
 *  pushed out, so it lies over the next, and a strip that has to be narrow has more of it lying double. */
export const PLEATS = /* glsl */`
void pleats(float u, float t, vec3 U, vec3 V, vec3 n, inout vec3 P, out vec3 N) {
  vec3 across = normalize(V + vec3(1e-6)); float h = ${(FOLDS * Math.PI).toFixed(4)} * t + .55 * sin(u * .8 + 1.) + .35 * sin(u * 1.9), dh = ${(FOLDS * Math.PI).toFixed(4)}, much = .75 + .25 * sin(u * 1.3 + t * 2.);
  vec3 lean = (across * (.010 + .18 * length(V)) + n * .013) * much; /* V: half its width */ P += lean * sin(h); N = normalize(cross(V + lean * cos(h) * dh, U) + vec3(1e-6, 0., 0.));
}`;

/** How much nearer than it is the shawl's drawn, m, at u along its net: where it lies on an arm, so that a pleat that dips into the sleeve isn't cut to splinters there; hardly at all elsewhere, or it lay over long hair, and over the hands of whoever holds them. */
export const NEARER = /* glsl */`
float nearer(float u) { return mix(.035, .010, smoothstep(.8, 2.2, min(abs(u - ${PINS}.), abs(u - ${LAST - PINS}.)))); }`;

export class Shawl {
  constructor(m, n, wind) { Object.assign(this, { m, n, wind }); this.p = new Float64Array(n * 3); this.q = new Float64Array(n * 3); this.step = LONG * m.k / (n - 1); this.held = [PINS, n - 1 - PINS]; this.time = 0; }
  /** B: the rig's bones by name. off(p, o): keeps point o of p outside the skirt. */
  update(rig, B, dt, { fresh, far = false, moving, lee = 0, loose, ground, off }) {
    const { m, n, p, q, step, held, wind } = this, k = m.k, R = rig.R[B.chest], C = rig.P[B.chest], c0 = rig.rest[B.chest], at = (i) => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]], set = (i, w) => { p[i * 3] = w[0]; p[i * 3 + 1] = w[1]; p[i * 3 + 2] = w[2]; };
    const pins = ["L", "R"].map((s, i) => { const e = rig.at("fore" + s), h = rig.at("hand" + s), g = i ? -1 : 1, up = smooth(0.0, 0.8, v.unit(v.sub(h, e))[1]), a = v.mix(v.mix(e, h, 0.22), v.mix(rig.at("arm" + s), e, 0.72), up); /* down it goes to the elbow and past as an arm goes up */
      const along = v.unit(v.mix(v.sub(h, e), v.sub(e, rig.at("arm" + s)), up)), over = v.add(v.mv(R, [g * 0.6, 0, -0.35]), [0, 0.65, 0]); return v.mad(a, v.unit(v.flat(over, along)), 0.075); }); // on the upper, outer side of it, square to the arm: straight up from it is inside the sleeve of an arm that's raised
    if (fresh) { // laid out as it would fall
      for (let i = 0; i < n; i++) { const g = i < n / 2 ? 0 : 1, d = g ? i - held[1] : held[0] - i; if (d >= 0) set(i, v.add(pins[g], v.add(v.mv(R, [(g ? -1 : 1) * 0.02 * d, 0, 0.012 * d]), [0, -d * step * 0.96, 0]))); else { const u = (i - held[0]) / (held[1] - held[0]), b = v.add(C, v.mv(R, [0, 0, -(m.girth(1.0 * k).b + 0.10)])), w = v.mix(pins[0], pins[1], u); set(i, [lerp(w[0], b[0] + (w[0] - (pins[0][0] + pins[1][0]) / 2), Math.sin(Math.PI * u)), w[1] - 0.36 * k * Math.sin(Math.PI * u), lerp(w[2], b[2] + (w[2] - (pins[0][2] + pins[1][2]) / 2), Math.sin(Math.PI * u))]); } }
      q.set(p);
    }
    // Outside whoever wears it: point o of any list of points, `room` from the breast and back, and whatever the skirt's doing below.
    const clear = (a, o, room) => {
      const x0 = a[o] - C[0], y0 = a[o + 1] - C[1], z0 = a[o + 2] - C[2], y = R[1] * x0 + R[4] * y0 + R[7] * z0 + c0[1], low = smooth(1.05 * k, 0.97 * k, y); // from the one to the other by degrees, or a knot going up past the waist leaps
      if (low < 1 && y < 1.42 * k) {
        const X = R[0] * x0 + R[3] * y0 + R[6] * z0, Z = R[2] * x0 + R[5] * y0 + R[8] * z0, g = m.girth(y), W = g.w + room, D = (Z > 0 ? g.f : g.b) + room + 0.005, e = Math.sqrt((X / W) ** 2 + (Z / D) ** 2);
        if (e < 1 && e > 1e-3) { const by = (1 / e - 1) * (1 - low); for (let q = 0; q < 3; q++) a[o + q] += (R[q * 3] * X + R[q * 3 + 2] * Z) * by; }
      }
      if (low > 0) { const x = a[o], z = a[o + 2]; off(a, o); a[o] = lerp(x, a[o], low); a[o + 2] = lerp(z, a[o + 2], low); }
      if (a[o + 1] < ground + 0.02) a[o + 1] = ground + 0.02;
    };
    const ahead = v.unit(v.flat([R[2], R[5], R[8]], [0, 1, 0])), times = fresh ? 50 : Math.min(far ? 1 : 3, Math.max(dt > 0 ? 1 : 0, Math.round(dt / STEP))); // far off it's done with less care, but always goes where they go
    // Of the way they've gone since the last picture, what these steps won't be living through it's carried along: all of it when they're suddenly somewhere else. After a second's stop somebody running had it drawn out to six times its length.
    if (!fresh && this.was) { const gone = v.sub(C, this.was), by = v.len(v.mad(gone, moving, -dt)) > 0.7 ? 1 : Math.max(lee, 1 - Math.min(1, times * STEP / Math.max(dt, 1e-6))); if (by > 0) for (let i = 0; i < n * 3; i++) { p[i] += gone[i % 3] * by; q[i] += gone[i % 3] * by; } }
    this.was = [...C];
    // What lies across the back stays behind the chest and under the shoulders, in the chest's own frame, the freer the nearer an arm: `clear` puts a point outside on whichever side it's already on, so once over the head it hung down the front for good.
    const own = (a, o, k) => R[k] * (a[o] - C[0]) + R[k + 3] * (a[o + 1] - C[1]) + R[k + 6] * (a[o + 2] - C[2]), pin = pins.map((w) => [own(w, 0, 1), own(w, 0, 2)]), room = Array.from({ length: n }, (_, i) => { const g = pin[i < n / 2 ? 0 : 1], far = Math.min(i - held[0], held[1] - i), s = smooth(0, 5, far), reach = far * step * 0.7; // never further from the arm than its cloth goes
      return { top: Math.max(lerp(g[0] + 0.10, 1.36 * k - c0[1], s), g[0] - reach), side: Math.max(lerp(0.10, -0.06, s) * k, g[1] - reach) }; });
    const behind = (i) => { const o = i * 3, beside = smooth(0.12 * k, 0.22 * k, Math.abs(own(p, o, 0))), z = own(p, o, 2) - lerp(-0.06 * k, room[i].side, beside) /* before the trunk itself nothing of it may be, or it's caught there between the two */, y = own(p, o, 1) - room[i].top; for (const [d, a] of [[z, 2], [y, 1]]) if (d > 0) for (let q = 0; q < 3; q++) p[o + q] -= R[q * 3 + a] * d; };
    for (let s = 0; s < times; s++) {
      this.time += STEP;
      for (let i = 0; i < n * 3; i += 3) { const ends = i < held[0] * 3 || i > held[1] * 3 ? FORWARD * (1 - loose) : 0, gust = 0.6 + 0.4 * Math.sin(this.time * 2.3 + i * 0.4), air = [(wind.x - moving[0]) * 1.5 * gust + ahead[0] * ends, -9.8 * (1 - 0.35 * loose), (wind.z - moving[2]) * 1.5 * gust + ahead[2] * ends]; for (let a = 0; a < 3; a++) { const now = p[i + a], d = clamp((now - q[i + a]) * 0.93, -0.12, 0.12); q[i + a] = now; p[i + a] = now + d + air[a] * STEP * STEP; } }
      for (let it = 0; it < (far ? 2 : 5); it++) {
        set(held[0], pins[0]); set(held[1], pins[1]);
        for (let i = 1; i < n; i++) { const a = (i - 1) * 3, b = i * 3, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d = Math.hypot(dx, dy, dz) || 1e-6, e = (d - step) / d * 0.5; p[a] += dx * e; p[a + 1] += dy * e; p[a + 2] += dz * e; p[b] -= dx * e; p[b + 1] -= dy * e; p[b + 2] -= dz * e; }
        for (let i = 0; i < n; i++) clear(p, i * 3, 0.05);
        for (let i = held[0] + 2; i <= held[1] - 2; i++) behind(i);
      }
    }
    set(held[0], pins[0]); set(held[1], pins[1]);
    // Its width at each point: level with the arm where it's over one, and along whatever it lies on elsewhere. From the middle of the back outward each goes on from the one before, since where it
    // streams straight away from somebody nothing else says which way it's turned.
    const rows = (this.rows ??= Array.from({ length: n }, () => [null, null, null])), mid = n >> 1, keep = fresh || !this.sides ? 0 : Math.exp(-dt / 0.07), sides = (this.sides ??= Array.from({ length: n }, () => [0, 1, 0])) /* and it turns no faster than silk would */;
    // And outside the sleeve it lies over. (Not the points themselves, as they're worked out: caught between arm and side they shook.)
    const arms = ["L", "R"].map((s) => { const a = rig.at("arm" + s), e = rig.at("fore" + s), h = rig.at("hand" + s); return { bones: [[a, v.sub(e, a)], [e, v.sub(h, e)]], thick: SLEEVED + 0.03 * smooth(0, 0.8, v.unit(v.sub(h, e))[1]) /* a sleeve that has slid up an arm is all in a bunch there */ }; });
    const sleeved = (w, { bones, thick }) => { for (const [b, d] of bones) { const c = v.mad(b, d, clamp(v.dot(v.sub(w, b), d) / v.dot(d, d))); if (v.dist(w, c) < thick) { const o = v.mad(c, v.unit(v.sub(w, c)), thick); w[0] = o[0]; w[1] = o[1]; w[2] = o[2]; } } };
    let was = null;
    const lay = (i) => {
      const t = v.unit(v.sub(at(Math.min(n - 1, i + 1)), at(Math.max(0, i - 1)))), o = v.sub(at(i), C); o[1] = 0; const out = v.unit(o), c = v.cross(t, out), sure = v.len(c), now = was ? v.unit(v.add(v.mul(c, smooth(0.1, 0.6, sure) / Math.max(sure, 1e-6)), v.mul(v.flat(was, t), 1 - 0.75 * smooth(0.1, 0.6, sure)))) : v.unit(c), wide = (sides[i] = keep ? v.unit(v.add(v.mul(now, 1 - keep), v.mul(v.flat(sides[i], t), keep))) : now); was = wide;
      const near = Math.min(Math.abs(i - held[0]), Math.abs(i - held[1])), end = Math.min(i, n - 1 - i), w = k * (end < PINS ? lerp(0.24, 0.09, smooth(0, PINS, end)) : lerp(0.09, 0.19, smooth(0, 3, near))) * (1 + 0.3 * loose); // and it opens in the air
      rows[i][0] = v.mad(at(i), wide, w * 0.45); rows[i][1] = v.mad(at(i), out, 0.02 * (1 - smooth(0, 2, near))); rows[i][2] = v.mad(at(i), wide, -w * 0.55);
      if (!far && loose < 0.5) for (const j of [0, 2]) clear(rows[i][j], 0, 0.05);
      if (near < 3) for (const r of rows[i]) sleeved(r, arms[i < mid ? 0 : 1]);
    };
    for (let i = mid; i < n; i++) lay(i); was = rows[mid] && v.unit(v.sub(rows[mid][0], rows[mid][2])); for (let i = mid - 1; i >= 0; i--) lay(i);
  }
}
