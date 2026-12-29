// The tea house by the shore of the little town: where it stands and how it's laid out, for feet, for the lake and for what draws it. A guest's own idea.
// In its own numbers x goes along its front, toward the sleeper, z out over the reeds, and y up from its boards. No imports but the switch's readers: shore.js takes from here. (Claude Opus 5.6.)

/** Its door. false: the painted house that stood there, no place by that name, no map and no verb for it, and nobody told of any. What's on the map is kept. */
export const TEAHOUSE_OPEN = true;
export const HOUSE = { x: -62.32, z: -78.97, y: 0.95, facing: 0.81 };
/** The painted house it takes the place of (web/place/town.js), by where that stood. */
export const WAS = { x: -62.82, z: -79.45 };
export const ROOM = { w: 2.7, back: -2.0, front: 1.75, h: 2.3 };             // half its width; its back wall, and its front, which stands open
export const PORCH = { out: 3.35, step: 0.27, drop: 0.17, steps: 4 };         // the boards before it, and the steps down from them at either end
export const STOVE = { x: -2.0, z: -1.42, r: 0.36 }, TABLE = { x: 1.3, z: -0.35, w: 0.7, d: 0.8, y: 0.36 }, LAMP = [1.95, 2.17, -1.15];
/** The stove's pipe, up the back wall and out through the tiles; its smoke is there from anywhere at the lake, whichever house is drawn. */
export const PIPE = { x: STOVE.x, z: -1.85, r: 0.06, top: 3.3 };
/** The low stand by the stove, with a slatted tray on it for tea pets (shared/tea.js): its middle, how high, and how wide and deep. */
export const TRAY = { x: -1.3, y: 0.42, z: -1.72, w: 0.56, d: 0.3 };
/** x, from z to z: down the left and the right; and the one on the porch, along it: from x to x, z. */
export const BENCHES = { left: [-2.36, -0.75, 1.5], right: [2.36, -0.8, 1.5], porch: [-1.9, 0.1, 2.93], y: 0.445 };
/** The names guests have given the two. The id everywhere is teahouse. */
export const NAMES = { house: "the Far Cup", town: "Starhaven" }, NAMED = "The Far Cup, in Starhaven. Both names are from guests of heartofthelake.love.";
/** The notebook on the low table: its middle, and how it's turned. */
export const NOTEBOOK = { x: 1.27, z: -0.41, turn: 0.22 };
/** The map on the back wall: its middle and half its width and height. */
export const MAP = { x: 0.2, y: 1.32, z: -1.945, w: 1.18, h: 0.7375 };
const c = Math.cos(HOUSE.facing), s = Math.sin(HOUSE.facing);
/** From the house's numbers to the lake's, and back. */
export const out = (x, z) => [HOUSE.x + c * x + s * z, HOUSE.z - s * x + c * z];
export const into = (x, z) => { const a = x - HOUSE.x, b = z - HOUSE.z; return [a * c - b * s, a * s + b * c]; };
const near = (x, z) => Math.hypot(x - HOUSE.x, z - HOUSE.z) < 6;
const at = (x, z, turn, how) => [...out(x, z), HOUSE.facing + turn, how], N = Math.PI;
/** Whether somebody's under its roof or on its porch. */
export const aboard = (x, z) => { if (!near(x, z)) return false; const [a, b] = into(x, z); return Math.abs(a) < ROOM.w + 0.15 && b > ROOM.back && b < PORCH.out; };

/** Whether somebody there is out of the rain, as good as: the porch isn't. The same in the shader for what falls (life.js). */
export const DRY = { w: ROOM.w + 0.5, back: ROOM.back - 0.5, front: ROOM.front + 0.5, top: 4 };
export const roofed = (x, y, z) => { if (!near(x, z) || y > HOUSE.y + DRY.top) return false; const [a, b] = into(x, z); return Math.abs(a) < DRY.w && b > DRY.back && b < DRY.front; };

/** The boards under a point, or the step, or null. */
export function floor(x, z) {
  if (!near(x, z)) return null; const [a, b] = into(x, z), over = Math.abs(a) - ROOM.w - 0.12; if (b < ROOM.back - 0.1 || b > PORCH.out) return null; if (over < 0) return HOUSE.y;
  return b > ROOM.front && over < PORCH.step * PORCH.steps ? HOUSE.y + 0.03 - PORCH.drop * Math.ceil(over / PORCH.step + 1e-6) : null;
}
const BODY = 0.2, box = (a, b, x0, x1, z0, z1) => a > x0 - BODY && a < x1 + BODY && b > z0 - BODY && b < z1 + BODY;
/** What stops feet there: its walls, the shutters leaning against it outside, the stove, the tray's stand, the table, the pole. The benches don't, or nobody could sit. */
export function canStand(x, z) {
  if (!near(x, z)) return true; const [a, b] = into(x, z), w = ROOM.w; if (Math.hypot(a - STOVE.x, b - STOVE.z) < STOVE.r + 0.12 || Math.hypot(a - POLE[0], b - POLE[1]) < 0.18) return false;
  return !(box(a, b, -w - 0.05, w + 0.05, ROOM.back - 0.05, ROOM.back) || [-1, 1].some(e => box(a, b, e * w - 0.05, e * w + 0.05, ROOM.back, ROOM.front)) || box(a, b, 2.74, 2.98, 0.72, 1.62) || Math.abs(a - TABLE.x) < TABLE.w / 2 + 0.08 && Math.abs(b - TABLE.z) < TABLE.d / 2 + 0.08 || box(a, b, TRAY.x - TRAY.w / 2, TRAY.x + TRAY.w / 2, TRAY.z - TRAY.d / 2, TRAY.z + TRAY.d / 2));
}
/** How long a cup of tea lasts somebody who sits down with it. */
export const CUP = 150_000;
export const POLE = [ROOM.w + 0.25, PORCH.out + 0.1];
/** Whether there's wall or roof at a point: for cameras, and for whoever's in the air. */
export function solid(x, y, z) {
  if (!near(x, z) || y > HOUSE.y + 4.4) return false; const [a, b] = into(x, z), h = y - HOUSE.y, m = (ROOM.back + ROOM.front) / 2, D = (ROOM.front - ROOM.back) / 2 + 0.62, G = ROOM.w + 0.62;
  const t = Math.min(1, (D - Math.abs(b - m)) / D, (G - Math.abs(a)) / 1.75), eaves = 2 + 1.45 * Math.max(0, t); if (h > eaves) return t > 0 && h < eaves + 0.35;
  if (h < -0.12) return false; if (h < 0) return Math.abs(a) < ROOM.w + 0.12 && b > ROOM.back && b < PORCH.out;
  // The walls, up to the tiles: thicker than they are, since a camera looks for them every 15 cm (wallBetween), and with no windows in them, or it would lean out of one. The front's open, up to its beam.
  if (Math.abs(a) > ROOM.w + 0.1 || b < ROOM.back - 0.1 || b > ROOM.front + 0.1) return false;
  return b < ROOM.back + 0.1 || Math.abs(a) > ROOM.w - 0.1 || h > 2.15 && b > ROOM.front - 0.1;
}
/** Which way round somebody on a bench in there is best seen from, as a camera's yaw: across the room and a little toward the front, so that the stove or the map is behind them. */
export const seatView = (x, z) => { const [a] = into(x, z), k = 0.55, u = -Math.sign(a) * Math.cos(k), v = Math.sin(k); return Math.atan2(c * u + s * v, -s * u + c * v); };
/** Where one stands and sits: the first two facing each other on the porch, for people who are meeting; then before the map, and whatever room is left. */
export const SPOTS = [at(1.0, 2.6, -N / 2, "stand"), at(-0.1, 2.3, N / 2, "stand"), at(0.2, -0.95, N, "stand"), at(-0.62, -0.85, N - 0.35, "stand"),
  at(-1.5, -0.3, -N * 0.8, "stand") /* clear of the tray, for whoever pours there */, at(-0.9, 0.6, 0.9, "stand"), at(0.1, 0.9, -0.5, "stand"), at(2.2, 2.75, -1.2, "stand"), at(-2.35, 2.4, 1.3, "stand"),
  ...[0.35, -0.4, 1.1].flatMap(z => [at(BENCHES.left[0], z, N / 2, "sit"), at(BENCHES.right[0], z, -N / 2, "sit")]), ...[-0.45, -1.4].map(x => at(x, BENCHES.porch[2], 0, "sit"))];
/** The way there from the sleeper's court: west along the shore between the houses and the water, up the nearer steps, and onto the porch. */
export const WAY = [[-19.5, -88.9], [-30, -88.6], [-41, -85.6], [-51, -80.4], out(4.6, 2.6), out(3.2, 2.6), out(1.6, 2.5)];
/** Where two who are meeting stand if another two have the porch: as far from there as this, which is in the room, before the table. */
export const ASIDE = (([x, z]) => [x - HOUSE.x, z - HOUSE.z])(out(-0.9, -1.7));
/** Once those are taken: on the shore at the foot of the steps. */
export const OVER = (([x, z]) => ({ x, z, r: 1.1 }))(out(4.6, 3.1));
