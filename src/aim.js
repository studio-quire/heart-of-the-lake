// Where a photograph is asked to be taken from, before the page's photographer (web/world/portrait.js, vantage.js) sees what's in the way: plain sums. (Claude Opus 5.6.)

// d: metres off; from and at: the heights of the camera and of what it looks at; fov: vertical degrees.
export const VIEWS = { close: { d: 2, from: 1.55, at: 1.4, fov: 34 }, near: { d: 4.4, from: 1.6, at: 1.1, fov: 40 }, wide: { d: 13, from: 2.6, at: 1.4, fov: 46 }, water: { d: 24, from: 1.6, at: 1.8, fov: 38 }, above: { d: 9, from: 11, at: 0.8, fov: 42 } };
const INDOORS = ["stage", "moon-gate", "table", "frame", "gallery", "far-pavilion", "grotto"], avg = xs => xs.reduce((a, b) => a + b, 0) / xs.length;

/** at: where they are, [{x, z, facing, y?}]; or none, and p, the place it's of ({x, z, facing}). where: the place's id. own: {angle, distance, height}, what was asked for in so many words. */
export function aim({ at, p, where, view, own }) {
  // Indoors, above is from under the roof.
  const V = view === "above" && INDOORS.includes(where) && !own ? { d: 2.6, from: 2.9, at: 0.7, fov: 62 } : VIEWS[view], n = at.length, mid = n ? [avg(at.map(a => a.x)), avg(at.map(a => a.z))] : [p.x, p.z], up = at[0]?.y;
  // One person from in front and a little to the side; people facing each other side on, from outside looking in.
  let look = n === 1 ? at[0].facing + (view === "water" || own ? 0 : 0.35) : n ? Math.atan2(at[1].x - at[0].x, at[1].z - at[0].z) + Math.PI / 2 : p.facing + 0.3;
  if (n > 1 && Math.sin(look) * mid[0] + Math.cos(look) * mid[1] < 0) look += Math.PI;
  // From out over the water: from beyond them if they're on the hall, and from the lake if they're on its shore, or it would be from the hills.
  if (view === "water") look = Math.atan2(mid[0], mid[1]) + (Math.hypot(...mid) > 38 ? Math.PI : 0);
  if (own) look += own.angle * Math.PI / 180;
  const d = own?.distance ?? V.d * (n > 2 ? 1 + n * 0.12 : 1);
  return { from: [mid[0] + Math.sin(look) * d, own?.height ?? V.from, mid[1] + Math.cos(look) * d], at: [mid[0], V.at, mid[1]], fov: V.fov, ...(up !== undefined && { y: up }) };
}
