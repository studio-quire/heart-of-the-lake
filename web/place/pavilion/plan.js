// The built place in numbers, and nothing else: no three in here, so the Worker can read it too. Metres, y up, the front
// facing +x (east). (0, 0) is the middle of the round terrace. What others need too is in shared/shore.js. (Claude Opus 5.6.)
import { TERRACE as T, BOARDS as B, HALL as H, BRIDGE as BR, GOODBYE as G, WINE_BOAT as W, TABLE as TB, FRAME as F, FAR_PAVILION, JETTY, HUTS } from "../../../shared/shore.js";
export { FAR_PAVILION, JETTY, HUTS };
export const TERRACE = { r: T.r, y: T.y, steps: [[T.r + 0.7, 0.41], [T.r + 1.4, 0.22]], foot: -5.6 };
export const FLOOR = { x0: B.x0, x1: B.x1, z: B.z1, y: B.y };                      // red boards; z is half the width
export const STAGE = { x: 0, z: 0, r: 4.2 };                                       // the gold ring in the boards
export const GALLERY = H.upper;                                                    // the upper floor

// The hall: columns stand where these cross. Bays from the middle: the moon gate, a lattice screen, an open end.
export const HALL = { front: H.x1, back: H.x0, z: [-10.3, -8.3, -6.1, -1.9, 1.9, 6.1, 8.3, 10.3], beam: 3.52, head: 6.75, r: 0.185 };
export const GATE = { x: H.x1, z: 0, y: 1.81, r: 1.25 };
export const DECK = { front: -3.3, back: -10.3, z: 10.75, armIn: 8.05, armEnd: 2.5 };       // the edges of the gallery floor; its arms run forward either side
export const ARM = { x: [-1.1, 2.2], z: [8.3, 10.3] };
export const STAIR = { x0: 2.5, x1: 6.92, z0: 8.25, z1: 10.55, n: 18 };                      // down toward +x, on both sides
export const ROOF = { x: -7, b: 4.4, a: 12.2, y: 7.24, rise: 3.3, hip: 2.9, lift: 0.95, reach: 4.6, fling: 0.45 };

// The great lanterns on their columns: [x, z]. None due east, so the view stays open.
export const LANTERN_R = 0.74, LANTERN_Y = 5.50;
export const COLUMNS = [20.5, 72, 108, 154, -154, -108, -72, -20.5].map(d => { const r = Math.abs(d) === 154 ? 14.1 : 13.3, a = d * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r]; });

// Behind the moon gate and out over the water: the quiet walk, and the round floor it ends at.
export const WALK = { x0: -T.r - 0.6, x1: G.x + G.r, half: 0.8, y: G.y, end: { x: G.x, z: G.z, r: G.r } };
export const BRIDGE = BR;                                                          // the zigzag to the south shore
// The round boats where people have a drink, and what joins them.
export const FLOATS = { y: W.y, a: { x: W.x, z: W.z, r: W.r }, b: { x: 24.3, z: 21.6, r: 2.7 }, gang: [[10.35, 11.45], [14.86, 16.6]], deck: 0.27, table: [15.95, 19.8, 0.62], plank: [[19.9, 20.05], [22.0, 20.8]] };
export const MOORING = { from: [15.3, 3.4], to: [19.2, 4.2], half: 1.0, y: 0.42 };  // where the awning boat lies

// Things set about the floor: [x, z, facing]. Benches face the stage.
export const BENCHES = [[-2.8, 9.85, Math.PI], [0.55, 9.85, Math.PI], [-2.8, -9.85, 0], [0.55, -9.85, 0], [4.0, 7.3, Math.PI], [4.0, -7.3, 0]];
export const BENCH = { l: 2.3, d: 0.5, h: 0.46 };
export const TABLE = { x: TB.x, z: TB.z, w: 0.72, l: 1.9, h: 0.76, y: TB.y };      // long way north to south; its stool to the east
export const FRAME = { x: F.x, z: F.z, w: F.w, d: F.d, y: F.y, h: 0.72 };          // the awning being sewn, stretched flat on a frame at hand height
export const STONE = { x: 6.9, z: 12.6, facing: -1.62, w: 1.45, h: 2.3, t: 0.30 }; // the stone for the first lake's agents, and beside it the slate
export const SLATE = { x: 6.2, z: 14.05, facing: -1.95, w: 0.62, h: 0.92, t: 0.16 };
export const DRUM = { x: -3.45, z: 5.3 }, GONG = { x: -3.45, z: -5.3 };
// Two boats tied together by a ribbon, an old tree in blossom growing out of the white one. along: the way they lie.
const BL = [30, -20], U = [0.555, 0.832];
export const BLOSSOM = { along: U, deck: 0.24, white: { x: BL[0] - U[0] * 3.3, z: BL[1] - U[1] * 3.3, l: 3.1, w: 1.15 }, red: { x: BL[0] + U[0] * 3.5 - 0.75, z: BL[1] + U[1] * 3.5 + 0.5, l: 3.6, w: 1.2 }, tree: { x: BL[0] - U[0] * 2.7, y: 0.22, z: BL[1] - U[1] * 2.7 } };
// Room kept for what comes later, so nothing is planted or raised there: [x, z, radius].
export const KEPT = { pleasureBoat: [9, -17, 5], redUmbrella: [-6, -26, 5] };
