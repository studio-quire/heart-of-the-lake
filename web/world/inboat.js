// The inside of the awning boat, for whoever's skirt hangs in it: a long one stood out through the planks, seated or standing. The boat's own lines are awningBoat's, in place/pavilion/water.js.
const L = 3.35, W = 1.16, ROOM = 0.17; // half its length and half its breadth, m, and how far off the planks the net of a skirt is kept: its folds and its hem stand out from that by a hand

/** How far out from the keel's line the planks are, `along` metres from amidships and `high` over the boat's own zero; Infinity over the rim. */
export function breadth(along, high) {
  const e = Math.min(1, Math.abs(along) / L), sheer = 0.50 * e ** 2.6, round = Math.max(0.30, (1 - e ** 3.2) ** 0.7); if (high > 0.42 + sheer) return Infinity;
  let s = 0.6; for (let i = 0; i < 3; i++) s = Math.acos(Math.min(1, Math.max(0.07, 1 - (high + 0.26 - sheer * (0.35 + 0.65 * s)) / 0.66))) / 1.5;
  return W * round * Math.sin(s * 1.5);
}
/** For cloth.js, `within`: keeps the point at o in p on this side of the planks. boat: ferryAt's; y: how high it rides. */
export const inBoat = (boat, y) => { const s = Math.sin(boat.facing), k = Math.cos(boat.facing); return (p, o) => {
  const x = p[o] - boat.x, z = p[o + 2] - boat.z, across = x * k - z * s, most = Math.max(0.12, breadth(x * s + z * k, p[o + 1] - y) - ROOM), over = Math.abs(across) - most;
  if (over > 0) { const d = Math.sign(across) * over; p[o] -= k * d; p[o + 2] += s * d; }
}; };
