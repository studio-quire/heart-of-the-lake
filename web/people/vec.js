// Small vectors and turns, as plain arrays: [x, y, z], and 3x3 matrices row by row.
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const mad = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]); return l > 1e-9 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 1, 0]; };
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** a with the part along unit n taken out */
export const flat = (a, n) => mad(a, n, -dot(a, n));

export const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
export const mm = (a, b) => [
  a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
  a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
  a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8]];
export const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
export const tr = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
export const rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
export const ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
export const rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
export const about = (n, a) => {
  const [x, y, z] = n, c = Math.cos(a), s = Math.sin(a), t = 1 - c;
  return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
};
/** The turn whose columns are a, b (squared up to a) and a x b. */
export const frame = (a, b) => { const x = unit(a), y = unit(flat(b, x)), z = cross(x, y); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
/** The shortest turn that takes unit a to unit b. */
export const swing = (a, b) => { const c = cross(a, b), s = len(c), d = dot(a, b); if (s < 1e-6) return d > 0 ? I : about(unit(cross(a, Math.abs(a[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])), Math.PI); return about(mul(c, 1 / s), Math.atan2(s, d)); };
/** Part t of a turn. */
export const part = (m, t) => { const c = Math.min(1, Math.max(-1, (m[0] + m[4] + m[8] - 1) / 2)), a = Math.acos(c); if (a < 1e-5) return I; const s = 2 * Math.sin(a); return Math.abs(s) < 1e-5 ? I : about(unit([(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s]), a * t); };
/** The angle of a turn's twist about unit n. */
export const twistOf = (m, n) => { const u = unit(flat(Math.abs(n[1]) < 0.8 ? [0, 1, 0] : [0, 0, 1], n)), v = flat(mv(m, u), mv(m, n)), back = mv(swing(mv(m, n), n), v); return Math.atan2(dot(cross(u, back), n), dot(u, back)); };
