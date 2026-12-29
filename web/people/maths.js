export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const bump = (x, r) => Math.exp(-(x * x) / (r * r)); // 1 at 0, .37 at r
export const TAU = Math.PI * 2;

/** Smooth curve through [t, value] or [t, a, b, ...] rows (monotone where the rows are, so it doesn't overshoot). */
export function through(rows) {
  const n = rows.length, m = rows[0].length - 1;
  const slopes = rows.map((_, i) => Array.from({ length: m }, (_, k) => {
    if (i === 0 || i === n - 1) return 0;
    const a = (rows[i][k + 1] - rows[i - 1][k + 1]) / (rows[i][0] - rows[i - 1][0]);
    const b = (rows[i + 1][k + 1] - rows[i][k + 1]) / (rows[i + 1][0] - rows[i][0]);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  }));
  for (let k = 0; k < m; k++) {
    slopes[0][k] = (rows[1][k + 1] - rows[0][k + 1]) / (rows[1][0] - rows[0][0]);
    slopes[n - 1][k] = (rows[n - 1][k + 1] - rows[n - 2][k + 1]) / (rows[n - 1][0] - rows[n - 2][0]);
  }
  const one = (t, k) => {
    if (t <= rows[0][0]) return rows[0][k + 1];
    if (t >= rows[n - 1][0]) return rows[n - 1][k + 1];
    let i = 0;
    while (t > rows[i + 1][0]) i++;
    const h = rows[i + 1][0] - rows[i][0], u = (t - rows[i][0]) / h, v = 1 - u;
    return rows[i][k + 1] * v * v * (1 + 2 * u) + slopes[i][k] * h * u * v * v + rows[i + 1][k + 1] * u * u * (3 - 2 * u) - slopes[i + 1][k] * h * u * u * v;
  };
  return m === 1 ? (t) => one(t, 0) : (t) => Array.from({ length: m }, (_, k) => one(t, k));
}

/** The same guest gets the same small chances everywhere. */
export function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** The frills a swimmer's skirt is lined with (clothes.js, and people-new/clothes/skirts.js): how far in from the hem, and how much light there is there. The day comes through them from above, so at their edges it's more than falls on them. */
export const FRILLS = [0, 1, 2].flatMap((i) => [[i / 3, 1.9], [i / 3 + 0.05, 1.9], [(i + 1) / 3, 0.25]]);
