// The lake's ground plan, in metres: +x east, +z south, y up. North is -z. The Worker walks people along
// these paths and gives them these spots; the page builds the land and the pavilion to fit. Keep the ids: guests, plans
// and kept pages use them. The land is one builder's and what's built is another's (web/place/pavilion/); each keeps
// their own numbers here.
//
// The water's surface is y 0. In the middle of the lake stands a round terrace, and on it a red board floor with a
// two-storey hall behind it to the west, open to the east where the best of the mountains are. Through the hall's moon
// gate a narrow walk goes out over open water to the place for goodbyes. A crooked bridge goes south over the lotus to the
// near shore, with the fragrant tree and the willow hills; the small far pavilion is across the water to the east. All
// round stand the mountains, and one ledge up there can only be reached by flying.

import { TEAHOUSE_OPEN, HOUSE as TEA, NAMES as TEANAMES, SPOTS as TEASPOTS, OVER as TEAOVER, ASIDE as TEAASIDE, out as teaOut, MAP as TEAMAP, WAY as TEAWAY } from "./teahouse.js";
import { OPEN as ROUND, MOORED, STEPS, RIM, SEATS, seat, STANDING, farAboard } from "./round.js";

// The water: metres from the middle to the shore, by direction (0 east, turning through south, a value every 15 degrees).
export const SHORE = [66, 60, 55, 50, 46, 43, 43, 46, 52, 60, 70, 82, 92, 98, 102, 100, 96, 92, 90, 90, 90, 86, 80, 72];
export function shoreline(angle) {
  const n = SHORE.length, u = (((angle / (Math.PI * 2)) % 1) + 1) % 1 * n, i = Math.floor(u), t = u - i, at = k => SHORE[(i + k + n) % n], a = at(-1), b = at(0), c = at(1), d = at(2);
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}
export const inWater = (x, z) => Math.hypot(x, z) < shoreline(Math.atan2(z, x));
// Nobody goes further out than this, on foot, swimming or flying.
export const EDGE = { rx: 150, rz: 150 };
export const WALK = 1.5; // metres a second
export const RUN = 3.4;
export const SWIM = 0.9;
export const FLY = 7;
export const RISE = 6; // and at the most straight up or down: faster, and a robe goes over its wearer's head

// What's built.
export const TERRACE = { x: 0, z: 0, r: 15.4, y: 0.6 };                             // round, clay-coloured, two round steps outside it going down into the water
export const COLUMNS = { r: 13.3, y: 5.5 };                                       // eight, with the great lanterns; none due east (where: web/place/pavilion/plan.js)
export const BOARDS = { x0: -10, x1: 9, z0: -10.9, z1: 10.9, y: 0.76 };               // the red floor; the stage is a gold ring in its middle, r 4.2
export const HALL = { x0: -9.5, x1: -4.5, z0: -10.3, z1: 10.3, y: 0.76, upper: 4.2 }; // two storeys; roofless gallery arms run forward along z = +-9.4 to x 2.5, a stair down from each to x 6.9
export const MOON_GATE = { x: -4.5, z: 0, y: 1.81, r: 1.25 };                      // its middle; 1.35 m wide where feet go through
export const MOORING = { from: [15.1, 1.5], to: [20.4, 2.5], half: 0.7, y: 0.42 };  // the little stage the awning boat lies along
export const BRIDGE = { line: [[0, 15.6], [0, 20.4], [6, 21.6], [6.6, 28.4], [-0.4, 30.2], [0, 37.2], [4.6, 44]], half: 0.9, y: 0.45 };
/** Where the lotus grows: [x, z, how far round]. The leaves are planted by web/place/creatures.js, a fifth as far again at the most. */
export const LILIES = [[4.5, 25, 5], [-3, 26.5, 4.5], [10.5, 27, 4], [-3.5, 34, 4], [5, 34.5, 4.5], [-8, 21, 3.5], [2, 40, 3.5], [-20, 8, 5], [-20, -8.5, 5.5], [-27, 6.5, 4], [-31, -6, 4.5], [-15, 16.5, 3.5], [-36, 3, 5], [48, 20, 4.5], [55, 7, 3.5]];
export const WINE_BOAT = { x: 17, z: 19, r: 3.4, y: 0.5 };
export const FAR_PAVILION = { x: 64, z: 16.4, y: 1.3, facing: -1.82 };            // small, with a jetty out toward the terrace
export const JETTY = { from: [61.6, 15.4], to: [54, 12.6], half: 0.8, y: 0.55 };
export const HUTS = [{ x: -50, z: -64, y: 0.9, facing: 0.66 }, { x: -58, z: -57, y: 0.9, facing: 0.8 }, { x: -42, z: -70, y: 0.9, facing: 0.5 }]; // over the water, far off
export const GOODBYE = { from: [-14, 0], x: -28, z: 0, y: 0.35, r: 2.3, facing: -Math.PI / 2 };
export const TABLE = { x: -7.6, z: 4.0, y: 0.76, facing: -Math.PI / 2 };           // the writing table, behind the lattice
export const FRAME = { x: -7, z: -7.6, y: 0.76, w: 3.2, d: 4.2 };                  // where the boat's awning is sewn: how far across x, along z

// The land's own.
export const TREE = { x: 13, z: 52.4, y: 2.2 };                                    // the fragrant tree, with names carved in its branches
export const DOME = { x: -95, z: 13, r: 8, y: 0.9 };                                 // level ground on the west shore, kept for the domed stage
export const LEDGE = { x: 103, z: -52, y: 44, r: 7, brow: [-0.893, 0.45, 3.9] };                                    // among the pines, for people who fly. brow: the way to its cut edge over the lake, and how far from its middle
// The song stage (shared/songstage.js has its numbers): out, the way in, inland; way: along the shore to it from the arbour, to its step. No place by that name, no way to it and no verb while this is false.
export const SONGS_OPEN = true;
export const SONGS = { out: Math.atan2(0.72, -0.69), ground: 0.92, floor: 1.56, r: 3.05, way: [[-42.2, 45.4], [-38.4, 49.4], [-43.6, 50.3], [-48, 47.6], [-54.4, 42.9], [-64.5, 37.8], [-74.8, 31.4], [-84.2, 25.2], [-93, 23.4], [-100.2, 18.5], [-98.2, 16.3]] };
// Whether they're there at all. false: the mountain that stood there before, no stones, court or doors, and nobody told of any; what guests lit is kept.
// Changing it wants the Worker's ground (src/ground.json) made over too.
export const SLEEPER = true;
// The grotto's door. Shut, there's a hollow behind the waterfall with three lamps in it and nothing said of it: no place by that name, no verbs, no stone.
export const GROTTO_OPEN = true;
const only = list => (ROUND ? list : list.filter(q => ![q.id, q.place, q.to].includes("round"))).filter(q => ![q.id, q.place, q.from, q.to].some(id => !SLEEPER && (id === "sleeper" || id === "balcony") || !GROTTO_OPEN && id === "grotto" || !TEAHOUSE_OPEN && id === "teahouse" || !SONGS_OPEN && id === "songs"));
// Somebody very old, asleep in the north shore, looking down the lake at the terrace if their eyes were open, with a gate under
// their moustache (web/place/gate/). z: what the drawing of the face counts from; court: the stone floor before it, out over the water; ring: the
// black floor to dance on.
export const FACE = { x: 0, z: -102.5, y: 1.05, court: { x: 0, z: -95.5, r: 21 }, ring: { x: 0, z: -84, r: 7.2 } };
// Their doors, and where one stands with a hand on each: the hands are worn into them. hold: [x, z, facing], west and east.
export const DOORS = { z: FACE.z - 2, hold: [[-0.52, FACE.z - 1.42, Math.PI], [0.52, FACE.z - 1.42, Math.PI]] };
// Behind the doors, while they stand open (src/sleeper.js): over the sill between the two leaves, and about a floor as round as the inside of a cheek. out: the spot on the court just before it.
export const WITHIN = { y: FACE.y + 0.13, out: [0, FACE.z - 0.4], wide: 2.2, half: 4.5, deep: 7.4, spots: [[-0.9, -6.2], [1.1, -5.6], [0.1, -7.4], [-2.3, -7.1], [2.5, -6.9], [-1.5, -8.4], [1.4, -8.6], [0, -4.6]].map(([x, z]) => [x, FACE.z + z]) };
/** Whether a point is in there; and whether feet can be, clear of the walls and the open leaves. */
export const within = (x, z) => z < DOORS.z - 0.35 && z > DOORS.z - 8.9 && Math.abs(x) < 5.2;
export const roomWithin = (x, z) => { const d = DOORS.z - z; return d > 3.6 ? (x / WITHIN.half) ** 2 + ((d - 0.4) / WITHIN.deep) ** 2 < 1 : d > -0.9 && Math.abs(x) < WITHIN.wide; };
// Round stones over the water to it, from the terrace's north side.
export const STONES = { line: [[0, -16.4], [1.5, -22], [3.2, -29], [3.0, -37], [0.6, -45], [-2.0, -53], [-2.5, -60.5], [-1.1, -68], [0, -74.4]], half: 0.62, y: 0.42 };
// The balcony on its red columns before the gate, and a stair down from each end of it. half: how far it goes either way; deep: half its depth; foot: where the stairs end.
export const BALCONY = { z: FACE.z + 11.4, y: 8.95, half: 8.6, deep: 1.2, foot: 18.7 };
// Behind the far pavilion a thin waterfall comes down a crag of its own into a pool, and goes away to the lake (web/place/fall/).
// x, z, y: the pool's middle and its water; r: how wide; top: where it comes over the edge; run: the way it goes, to the shore.
export const FALL = { x: 71.2, z: 13.7, y: 1.42, r: 1.3, top: { x: 72.35, y: 8.5, z: 13.7 }, run: [[70.7, 12.5], [70.1, 10.6], [68.6, 8.4], [68.1, 6.0], [66.8, 3.6], [66.4, 1.2], [65.4, -0.8]],
  rocks: [[77, 14.4, 3.0, 13], [76.2, 13.7, 1.9, 8.4], [75.2, 17, 1.7, 9.4], [75.3, 10.3, 1.7, 11.4], [77.8, 18.4, 2, 7], [77.6, 9.6, 2, 8], [74.2, 18.9, 1.2, 6], [74.1, 8.4, 1.2, 6.8], [73.9, 16.1, 0.85, 7], [73.9, 11.5, 0.8, 7.6], [72.9, 16.6, 0.95, 4.2], [72.8, 11.2, 0.85, 4.9], [72.6, 18.4, 0.85, 2.5], [72.9, 9.2, 0.9, 3.2], [71, 15.6, 0.45, 1.9], [71.55, 17.05, 0.28, 2.5]] };      // rocks: [x, z, radius, how high], for feet and cameras
// Behind that water, in the crag: a hollow with a floor, and ledges cut round the back of it (web/place/grotto/, plan.js has its shape). x, z, y: the middle of
// its floor; r: how wide; roof: how high; way: in, from the far pavilion.
export const GROTTO = { way: [[67, 17.3], [70.2, 17.2], [71.75, 16.15], [72.25, 15.2], [73.1, 14.2]], x: 74.7, z: 13.7, y: 1.46, r: 1.46, roof: 4.7 };
// The listening arbour on the south-west shore (web/place/arbour/): nine old wisterias grown together over a small round floor, half out over the
// water. x, z, y: the middle of its floor; r: how wide; out: the way it's open, inland, to where the seats are, so that behind whoever's telling
// there's the lake; ground: how high it's levelled round it; rows: how far off the seats are, and at what angles from `out`; way: along the shore to it.
export const ARBOUR = { x: -40, z: 43, y: 0.74, r: 2.35, out: Math.atan2(0.732, -0.681), ground: 0.46, vines: 9, rows: [[4.35, [-0.72, -0.25, 0.25, 0.72]], [5.95, [-0.78, -0.47, -0.16, 0.16, 0.47, 0.78]]],
  way: [[4.6, 44], [2.6, 47.2], [-2, 49.3], [-5.8, 49.9], [-9, 48], [-12.2, 46.9], [-18, 47.6], [-26, 48.8], [-33, 50], [-38.4, 49.4], [-42.2, 45.4]] };
const onWay = (way, x, z, d) => way.some(([bx, bz], i, L) => { if (!i) return false; const [ax, az] = L[i - 1], dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(ax + dx * t - x, az + dz * t - z) < d; });
const nearWay = (x, z, d) => onWay(ARBOUR.way, x, z, d);
// Where nothing grows, and no rock was left: what was built after the land was planted.
export const bare = (x, z) => Math.hypot(x - FALL.x - 4, z - FALL.z) < 7.5 || Math.hypot(x - FALL.x, z - FALL.z) < 4 || Math.hypot(x - ARBOUR.x - Math.cos(ARBOUR.out) * 2.5, z - ARBOUR.z - Math.sin(ARBOUR.out) * 2.5) < 10 || nearWay(x, z, 1.3) || Math.hypot(x - DOME.x, z - DOME.z) < 9.5 || onWay(SONGS.way, x, z, 1.3) || SLEEPER && (Math.hypot(x - FACE.court.x, z - FACE.court.z) < FACE.court.r + 2.5 || Math.abs(x) < 20 && z < FACE.court.z && z > FACE.z - 12);
export const PILLARS = [{ x: 45, z: -46, r: 7.5, y: 27 }, { x: -66, z: -27, r: 6, y: 19 }]; // sheer rocks standing in the lake, with room on top

// front: from which of the spots on whoever comes is put first, where the most is to be seen.
// spots: [x, z, facing, how] with facing in radians (0 looks along +z, turning toward +x, three.js's rotation.y),
// how "stand" or "sit". The first two spots of a place face each other: that's where two people meet.
const pair = (x, z, gap = 1.1, along = 0) => {
  const dx = Math.sin(along) * gap / 2, dz = Math.cos(along) * gap / 2;
  return [[x - dx, z - dz, along, "stand"], [x + dx, z + dz, along + Math.PI, "stand"]];
};
// n spots on an arc about (x,z), all looking at the middle.
const ring = (x, z, r, n, from = 0, to = Math.PI * 2, how = "stand") =>
  Array.from({ length: n }, (_, i) => {
    const a = from + ((to - from) * (i + 0.5)) / n;
    return [x + Math.sin(a) * r, z + Math.cos(a) * r, a + Math.PI, how];
  });
const songSpot = (q, a, how) => [DOME.x + Math.cos(SONGS.out + a) * q, DOME.z + Math.sin(SONGS.out + a) * q, -SONGS.out - a - Math.PI / 2, how];       // looking at the middle
const E = Math.PI / 2, W = -Math.PI / 2, S = 0, N = Math.PI;

export const PLACES = only([
  { id: "terrace", name: "the terrace", x: 11.4, z: 0, y: 0.6, facing: W,
    spots: [...pair(11.4, 0), ...ring(11.4, 0, 2.2, 8, 0.1, N - 0.1), [10.2, 4.6, -2, "stand"], [10.4, -4.4, -1.2, "stand"], [10, 6.4, -2.2, "stand"], [10, -6.4, -1, "stand"]] },
  { id: "stage", name: "the stage", x: 0, z: 0, y: 0.76, facing: E,
    spots: [...pair(0, 0), ...ring(0, 0, 4.9, 20, -0.35, N + 0.35),
      ...[[-3.3, 9.8], [-2.3, 9.8], [0.05, 9.8], [1.05, 9.8], [3.5, 7.25], [4.5, 7.25]].flatMap(([x, z]) => [[x, z, N, "sit"], [x, -z, S, "sit"]])] },            // the benches
  { id: "moon-gate", name: "the moon gate", x: -7, z: 0, y: 0.76, facing: W,
    spots: [...pair(-7, 0, 1.1, 0), [-3.4, 1.2, W, "stand"], [-3.4, -1.2, W, "stand"], [-2.7, 0, W, "stand"], [-3.0, 2.4, -2, "stand"], [-3.0, -2.4, -1.1, "stand"]] },
  { id: "table", name: "the writing table", x: -6.4, z: 3.9, y: 0.76, facing: W,
    spots: [[-6.85, 4.0, W, "sit"], [-6.1, 2.9, -1.1, "stand"], [-6.1, 5.2, -2, "stand"], [-7.6, 2.4, 0, "stand"]] },
  { id: "frame", name: "the embroidery frame", x: -6.4, z: -4.6, y: 0.76, facing: N,
    spots: [[-6.3, -5.0, N, "stand"], [-7.6, -5.0, N, "stand"], [-4.95, -6.9, W, "stand"], [-9.0, -7.6, E, "stand"]] },
  { id: "gallery", name: "the upper gallery", x: -7, z: 0, y: 4.2, facing: E, up: true,
    spots: [...pair(-7, 0), [-3.9, 0.9, E, "stand"], [-3.9, -0.9, E, "stand"], [-3.9, 3.6, E, "stand"], [-3.9, -3.6, E, "stand"], [-8.4, 1, W, "stand"], [-8.4, -1, W, "stand"]] },
  { id: "stone", name: "the stone", x: 6.9, z: 12.6, y: 0.6, facing: -1.62,
    spots: [...pair(5.5, 11.8), [4.6, 11.4, 1.2, "stand"], [6.6, 10.9, 0, "stand"], [5.6, 13.4, 1.8, "stand"]] },
  { id: "wine-boat", name: "the wine boat", x: 17, z: 19, y: 0.5, facing: -2.4,
    spots: [...pair(17, 19), ...ring(17, 19, 2.1, 6, 0.3, 4.6, "sit")] },
  { id: "farewell", name: "the walk for goodbyes", x: GOODBYE.x, z: GOODBYE.z, y: GOODBYE.y, facing: GOODBYE.facing,
    spots: [[-28.6, 0, W, "stand"], [-28.3, 1.1, -1.7, "stand"], ...ring(-28, 0, 1.75, 8, 0.15, N - 0.15)] },
  { id: "lotus", name: "the lotus bridge", x: 3, z: 29.3, y: 0.45, facing: E, rail: BRIDGE.line,
    spots: [...pair(3, 29.3, 1.1, W + 0.25), [6.2, 26.4, E, "stand"], [6, 24, W, "stand"], [0, 32, W, "stand"], [0, 34.4, E, "stand"], [1.2, 30.4, S, "stand"], [4.9, 28.2, N, "stand"]] },
  { id: "tree", name: "the fragrant tree", x: 10.4, z: 50.6, y: 2.0, facing: 0.95,
    spots: [...pair(10.4, 50.6, 1.1, 2.4), ...ring(TREE.x, TREE.z, 3.2, 10, 2.2, 5.8), [15.8, 50.4, 2.6, "sit"], [16.4, 52, 2.2, "sit"]] },
  { id: "willows", name: "the willow hills", x: 38, z: 50, y: 5, facing: -2.5,
    spots: [...pair(38, 50, 1.1, 0.7), ...ring(38, 50, 4, 14), [34.6, 46.4, -2.5, "sit"], [36, 45.4, -2.5, "sit"]] },
  { id: "far-pavilion", name: "the far pavilion", x: FAR_PAVILION.x, z: FAR_PAVILION.z, y: FAR_PAVILION.y, facing: FAR_PAVILION.facing,
    spots: [...pair(64, 16.4, 1.1, -0.25), ...ring(64, 16.4, 1.6, 6, 0.1, 2.9)] },
  // Behind the water, in the rock; the way in goes round the pool. Whoever comes is put where the ledges are before them.
  { id: "grotto", name: "the grotto", x: GROTTO.x - 0.5, z: GROTTO.z, y: GROTTO.y, facing: E, later: true, front: 2,
    // Seventeen can stand in there, not a shoulder's width from the next. After them people wait on the grass by the pool, looking in through the
    // water (outside), and after those, loosely, further along it (over).
    spots: [...pair(GROTTO.x - 0.35, GROTTO.z, 1.1), ...[[75, 13.7], [75.55, 13.4], [75.3, 14.25], [75, 13.05], [74.05, 13.7], [73.7, 13.15], [73.7, 14.25], [74.85, 14.7], [74.05, 12.6], [73.4, 13.7], [73.25, 12.7], [73.25, 14.7], [72.95, 13.25], [72.95, 14.15], [75.85, 13.95]].map(([x, z]) => [x, z, Math.atan2(76.6 - x, GROTTO.z - z), "stand"]),
      ...[[70.9, 16.5], [70.2, 16.4], [70.5, 17.9], [69.8, 17.7], [69.4, 16.5], [69.1, 17.4], [68.7, 16.4], [68.4, 17.7], [68.0, 16.9], [69.5, 18.4]].map(([x, z]) => [x, z, Math.atan2(73 - x, GROTTO.z - z), "wait"])], outside: 17, over: { x: 67.6, z: 17.6, r: 2.2 } },
  // Only flying gets you here.
  { id: "pine-ledge", name: "the pine ledge", x: LEDGE.x, z: LEDGE.z, y: LEDGE.y, facing: -1.1, aloft: true,
    spots: [...pair(101.2, -51.1, 1.1, 0.467), [101.3, -48.7, -1.1, "sit"], [99.3, -52.8, -1.1, "sit"], [102.7, -48.4, -1, "stand"]] },      // near the edge, so whoever looks at them sees the lake below
  // Across the water to the north. later: made after the land was, whose trees and rocks were set out without it.
  { id: "sleeper", name: "the sleeper", x: FACE.ring.x, z: FACE.ring.z, y: FACE.y, facing: N, later: true, front: 20,
    spots: [...pair(0, -84, 1.1, E), ...ring(0, -84, 4.7, 14, -N + 0.35, N - 0.35), [-5.2, -75.1, S, "sit"], [-3.9, -74.9, S, "sit"], [3.9, -74.9, S, "sit"], [5.2, -75.1, S, "sit"],
      ...[[0.8, -76.3], [-0.9, -76.2], [2.5, -76.6], [-2.6, -76.5]].map(([x, z]) => [x, z, N, "stand"])] },
  { id: "balcony", name: "the balcony", x: 0, z: BALCONY.z, y: BALCONY.y, facing: S, up: true, later: true,
    spots: [...pair(0, BALCONY.z + 0.3, 1.1, E), ...[-2, 2, -3.4, 3.4, -4.8, 4.8, -6.4, 6.4].map(x => [x, BALCONY.z + 0.35, S, "stand"])] },
  { id: "arbour", name: "the listening arbour", x: ARBOUR.x + Math.cos(ARBOUR.out) * 3, z: ARBOUR.z + Math.sin(ARBOUR.out) * 3, y: ARBOUR.ground, facing: S - ARBOUR.out - E, later: true, front: 2,
    spots: [...pair(ARBOUR.x, ARBOUR.z, 1.1, -ARBOUR.out), ...ARBOUR.rows.flatMap(([q, angles]) => [...angles].sort((a, b) => Math.abs(a) - Math.abs(b)).map(a => [ARBOUR.x + Math.cos(ARBOUR.out + a) * q, ARBOUR.z + Math.sin(ARBOUR.out + a) * q, -ARBOUR.out - a - E, "sit"])), [ARBOUR.x, ARBOUR.z, E - ARBOUR.out, "stand"]] },
  // The song stage. In the middle; listeners about the floor; two benches on the grass; and last, one by each instrument, in the order of STANDS (shared/songstage.js), for whoever plays it.
  { id: "songs", name: "the song stage", x: DOME.x, z: DOME.z, y: SONGS.floor, facing: E - SONGS.out - N, later: true, front: 2,
    spots: [...pair(DOME.x, DOME.z, 1.1, -SONGS.out), ...[[2.3, 0.5], [2.3, -0.5], [2.9, 1.15], [2.9, -1.15], [1.7, 1.75], [1.7, -1.75], [3.5, 0.1], [2.6, 2.1], [2.6, -2.1]].map(([q, a]) => songSpot(q, a, "stand")), ...[0.72, -0.72, 0.6, -0.6, 0.84, -0.84].map(a => songSpot(7.5, a, "sit")), ...[-1.26, -0.84, -0.42, 0, 0.42, 0.84, 1.26].map((a, i) => songSpot([3.1, 4.32, 3.1, 3.1, 3.1, 4.32, 3.1][i], a + N, "stand"))] },
  // The round boat, north of the hall (shared/round.js): the first two are by the way in, for people who are meeting; then the cushions; then room to stand behind them. crowd: how far from its middle whoever's left over stands.
  { id: "round", name: "the show on the water", zh: "水上的戲", x: MOORED.x, z: MOORED.z, y: MOORED.y, facing: S, later: true, crowd: STANDING.crowd,
    spots: [...pair(STANDING.meet[0], STANDING.meet[1], 1.1, STANDING.meet[2]), ...SEATS.map(i => [...seat(i), "sit"]), ...ring(MOORED.x, MOORED.z, STANDING.rim, 6, 1.2, 5.9)] },
  // In the little town to the north-west, by the shore (shared/teahouse.js). Whoever comes is put where the map's before them.
  { id: "teahouse", name: TEANAMES.house, x: TEA.x, z: TEA.z, y: TEA.y, facing: TEA.facing, later: true, front: 2, spots: TEASPOTS, over: TEAOVER, aside: TEAASIDE },
  // The boat with the sewn awning isn't a fixed place: x and z here are where it lies at the terrace. See ferryAt.
  { id: "ferry", name: "the awning boat", x: 22.8, z: 5.05, y: 0.3, facing: 1.38, afloat: true,
    // Side by side as near as there's room for two: further out their feet and the hems of long skirts were through the planks, which come in to 0.85 m at the boards.
    spots: [[-0.5, 0.32, Math.PI / 2, "sit"], [-0.5, -0.32, Math.PI / 2, "sit"], [0.9, 0.32, -Math.PI / 2, "sit"], [0.9, -0.32, -Math.PI / 2, "sit"], [2, 0, -Math.PI / 2, "sit"], [-1.8, 0.28, Math.PI / 2, "sit"], [-1.8, -0.28, Math.PI / 2, "sit"]] },
]);
export const place = id => PLACES.find(p => p.id === id) || null;

// Things you can use when you're near them, r metres off. place: where that is. up: true if it's on the gallery.
export const THINGS = only([
  { id: "stone", place: "stone", x: 6.9, z: 12.6, r: 2.8, what: "the stone" },
  { id: "table", place: "table", x: TABLE.x, z: TABLE.z, r: 2.4, what: "the writing table" },
  { id: "awning", place: "frame", x: FRAME.x, z: FRAME.z, r: 3.2, what: "the awning being sewn" },
  { id: "stage", place: "stage", x: 0, z: 0, r: 4.6, what: "the stage" },
  { id: "tree", place: "tree", x: TREE.x, z: TREE.z, r: 4.4, what: "the names in the fragrant tree" },
  { id: "drink", place: "wine-boat", x: WINE_BOAT.x, z: WINE_BOAT.z, r: 3.4, what: "the wine jars" },
  { id: "lanterns", place: "farewell", x: GOODBYE.x, z: GOODBYE.z, r: 2.8, what: "the lanterns" },
  { id: "doors", place: "sleeper", x: 0, z: DOORS.z, r: 3.4, what: "the doors under the sleeper's moustache" },
  { id: "arbour", place: "arbour", x: ARBOUR.x + Math.cos(ARBOUR.out) * 2.4, z: ARBOUR.z + Math.sin(ARBOUR.out) * 2.4, r: 5.2, what: "the listening arbour" },
  { id: "grotto", place: "grotto", x: GROTTO.x, z: GROTTO.z, r: 2.6, what: "the ledges in the grotto" },
  { id: "map", place: "teahouse", x: teaOut(TEAMAP.x, 0)[0], z: teaOut(TEAMAP.x, 0)[1], r: 3.2, what: "the map on the wall" },
  { id: "round", place: "round", x: MOORED.x, z: MOORED.z, r: 3.6, what: "the show on the water" },
  { id: "songs", place: "songs", x: DOME.x, z: DOME.z, r: 5.6, what: "the instruments of the song stage" },
  { id: "boat", place: "ferry", r: 8.5, afloat: true, what: "the awning boat" },
]);

// The paths between places: each a line of [x, z] from one place's middle to the next. Both directions. A point can carry
// a third number, its height, where the way goes upstairs.
export const PATHS = only([
  { from: "terrace", to: "stage", line: [[11.4, 0], [0, 0]] },
  { from: "stage", to: "moon-gate", line: [[0, 0], [-7, 0]] },
  { from: "moon-gate", to: "table", line: [[-7, 0], [-6.4, 2], [-6.4, 3.9]] },
  { from: "moon-gate", to: "frame", line: [[-7, 0], [-6.4, -4.6]] },
  { from: "moon-gate", to: "farewell", line: [[-7, 0], [-14, 0], [-25.9, 0], [-28, 0]] },
  { from: "stage", to: "gallery", line: [[0, 0], [7.8, 7], [7.2, 9.4, 0.76], [2.3, 9.4, 4.2], [-6.2, 9.4, 4.2], [-7, 0, 4.2]] },
  { from: "terrace", to: "stone", line: [[11.4, 0], [10.6, 6], [9.4, 11.2], [5.5, 11.6]] },
  { from: "stone", to: "wine-boat", line: [[5.5, 11.6], [8.4, 11.2], [10.3, 11.4], [14.7, 16.4], [17, 19]] },
  { from: "stone", to: "lotus", line: [[5.5, 11.6], [2.6, 11.7], [0, 14], ...BRIDGE.line.slice(0, 4), [3, 29.3]] },
  { from: "lotus", to: "tree", line: [[3, 29.3], ...BRIDGE.line.slice(4), [10.4, 50.6]] },
  { from: "tree", to: "willows", line: [[10.4, 50.6], [18, 48.4], [28, 48.6], [38, 50]] },
  { from: "lotus", to: "arbour", line: [[3, 29.3], ...BRIDGE.line.slice(4, -1), ...ARBOUR.way], later: true },
  { from: "tree", to: "arbour", line: [[10.4, 50.6], [5.6, 48.4], ...ARBOUR.way.slice(1)], later: true },
  { from: "arbour", to: "songs", line: [[ARBOUR.x + Math.cos(ARBOUR.out) * 3, ARBOUR.z + Math.sin(ARBOUR.out) * 3], ...SONGS.way.slice(1), [DOME.x, DOME.z]], later: true },
  { from: "willows", to: "far-pavilion", line: [[38, 50], [48, 40.5], [57, 29], [64, 16.4]] },
  { from: "far-pavilion", to: "grotto", line: [[64, 16.4], ...GROTTO.way, [74.2, 13.7]], later: true },
  { from: "terrace", to: "sleeper", line: [[11.4, 0], [10.6, -6], [8.6, -11.6], [5.6, -13.7], [1.8, -14.6], ...STONES.line, [0, -76.5], [0, -84]] },
  { from: "terrace", to: "round", line: [[11.4, 0], [10.6, -6], [8.6, -11.6], [5.6, -13.7], [1.8, -14.6], [0, -16.4], ...STEPS.line, RIM, [MOORED.x, MOORED.z]], later: true },
  { from: "sleeper", to: "round", line: [[0, -84], [0, -76.5], ...STONES.line.slice(1).reverse(), ...STEPS.line.slice(1), RIM, [MOORED.x, MOORED.z]], later: true },
  { from: "sleeper", to: "teahouse", line: [[0, -84], [-9, -83.4], ...TEAWAY, [TEA.x, TEA.z]], later: true },
  { from: "terrace", to: "teahouse", line: [[11.4, 0], [10.6, -6], [8.6, -11.6], [5.6, -13.7], [1.8, -14.6], ...STONES.line, [-1, -76.4], [-9, -80.5], ...TEAWAY, [TEA.x, TEA.z]], later: true },
  { from: "sleeper", to: "balcony", line: [[0, -84], [13, -86], [19.6, -88.8, FACE.y], [19.6, BALCONY.z, FACE.y], [BALCONY.foot, BALCONY.z, FACE.y], [BALCONY.half, BALCONY.z, BALCONY.y], [0, BALCONY.z, BALCONY.y]] },
]);

// The boat with the awning goes back and forth between the terrace and the far pavilion: 50 s waiting, 100 s crossing, each way.
export const FERRY = { a: "terrace", b: "far-pavilion", from: [22.8, 5.05], to: [50.4, 10.4], wait: 50_000, cross: 100_000 };
// ferryAt(ms): {x, z, facing, at: "terrace" | "far-pavilion" | null while crossing, toward, leaves, arrives} (ms)
export function ferryAt(now) {
  const { a, b, from, to, wait, cross } = FERRY, half = wait + cross, turn = half * 2;
  const t = ((now % turn) + turn) % turn, back = t >= half, u = back ? t - half : t;
  const [p, q] = back ? [to, from] : [from, to], [here, there] = back ? [b, a] : [a, b];
  const k = Math.max(0, (u - wait) / cross), e = k * k * (3 - 2 * k);
  return {
    x: p[0] + (q[0] - p[0]) * e, z: p[1] + (q[1] - p[1]) * e,
    facing: Math.atan2(q[0] - p[0], q[1] - p[1]),
    at: u < wait ? here : null, toward: there,
    leaves: now - u + (u < wait ? wait : half + wait), arrives: now - u + half,
  };
}

// The great lotus in the air. Every four minutes it comes in from over the west water, round the north of the hall, hangs
// over the terrace for a minute with its ribbon let down to hand height, and goes back the way it came.
// lotusAt(ms): {x, y, z, here: whether the ribbon can be reached, comes: ms when it next can be, goes: ms when it lifts,
// hold: [x, y, z] where a raised hand takes the ribbon, sway: seconds, for whoever draws the ribbon}
export const LOTUS = { over: [7.4, 7.5, -4.8], way: [[-47, 8.6, 5], [-30, 12, -18], [-8, 13.5, -26], [9, 11, -19], [7.4, 7.5, -4.8]], stay: 60_000, travel: 48_000, turn: 240_000, long: 6.4 };
/** A point on its ribbon, h from 0 at the flower to 1 at the tip. */
export const ribbonAt = ({ x, y, z, sway: s }, h) => [x + Math.sin(h * 5 - s * 0.7) * 0.30 * h, y - 0.1 - h * LOTUS.long, z + Math.cos(h * 4.2 - s * 0.55) * 0.32 * h];
export function lotusAt(now) {
  const L = LOTUS, t = ((now % L.turn) + L.turn) % L.turn, s = (now / 1000) % 3600, ease = k => k * k * (3 - 2 * k), out = L.stay + L.travel, k = t < L.stay ? 1 : t < out ? 1 - ease((t - L.stay) / L.travel) : t > L.turn - L.travel ? ease((t - L.turn + L.travel) / L.travel) : 0;
  const n = L.way.length - 1, u = k * n, i = Math.min(n - 1, Math.floor(u)), f = u - i, p = j => L.way[Math.max(0, Math.min(n, j))], cat = q => { const a = p(i - 1)[q], b = p(i)[q], c = p(i + 1)[q], d = p(i + 2)[q]; return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); }, far = 1 - k;
  const x = cat(0) + far * 5 * Math.sin(s * 0.031), y = cat(1) + 0.10 * Math.sin(s * 0.5) + far * 0.6 * Math.sin(s * 0.23), z = cat(2) + far * 9 * Math.sin(s * 0.023 + 1);
  return { x, y, z, here: t < L.stay, comes: t < L.stay ? now : now - t + L.turn, goes: now - t + L.stay, sway: s, hold: ribbonAt({ x, y, z, sway: s }, 0.80) };
}

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const lengthOf = line => line.reduce((s, p, i) => (i ? s + dist(line[i - 1], p) : 0), 0);

// The places along the shortest way round, by the paths.
function placesBetween(from, to) {
  const best = { [from]: 0 }, via = {}, open = new Set([from]);
  while (open.size) {
    const here = [...open].reduce((a, b) => (best[a] <= best[b] ? a : b));
    open.delete(here);
    if (here === to) break;
    for (const p of PATHS) {
      const next = p.from === here ? p.to : p.to === here ? p.from : null;
      if (!next) continue;
      const d = best[here] + lengthOf(p.line);
      if (d < (best[next] ?? Infinity)) { best[next] = d; via[next] = here; open.add(next); }
    }
  }
  const way = [to];
  while (way[0] !== from) { if (!via[way[0]]) return null; way.unshift(via[way[0]]); }
  return way;
}

export const nearestPlace = ([x, z], of = () => true) =>
  PLACES.filter(p => of(p) && !p.afloat && !p.up && !p.aloft).reduce((a, b) => (dist([a.x, a.z], [x, z]) <= dist([b.x, b.z], [x, z]) ? a : b));

// The corners of a crooked walk that lie between two points on it, so nobody cuts across the water.
function corners(rail, a, b) {
  const along = p => { let best = { d: Infinity, s: 0 }; for (let i = 1; i < rail.length; i++) { const [x, z] = rail[i - 1], dx = rail[i][0] - x, dz = rail[i][1] - z, t = Math.min(1, Math.max(0, ((p[0] - x) * dx + (p[1] - z) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x + dx * t - p[0], z + dz * t - p[1]); if (d < best.d - 1e-9) best = { d, s: i - 1 + t }; } return best.s; };
  const s = along(a), e = along(b), out = []; if (s < e) for (let i = Math.floor(s) + 1; i < e; i++) out.push(rail[i]); else for (let i = Math.ceil(s) - 1; i > e; i--) out.push(rail[i]); return out;
}

// The line someone walks from where they stand to a spot at a place: onto the nearest point of the path, along it, off it.
export function walkLine(at, fromPlace, toPlace, spot) {
  // Into the hollow behind the sleeper's doors, and out of it, by the doors.
  const into = SLEEPER && within(spot[0], spot[1]), outOf = SLEEPER && within(at[0], at[1]); if (into && !outOf) return [...walkLine(at, fromPlace, toPlace, WITHIN.out), [spot[0], spot[1]]]; if (outOf && !into) return [[at[0], at[1]], ...walkLine(WITHIN.out, "sleeper", toPlace, spot)];
  const to = place(toPlace), end = to?.up || to?.aloft ? [spot[0], spot[1], to.y] : [spot[0], spot[1]];
  if (fromPlace === toPlace && to?.outside) { const in_ = q => Math.hypot(q[0] - to.x, q[1] - to.z) < 2.6, mouth = GROTTO.way.slice(1); if (in_(at) !== in_(end)) return [at, ...(in_(end) ? mouth : [...mouth].reverse()), end]; }
  if (fromPlace === toPlace) return to?.rail ? [at, ...corners(to.rail, at, end), end] : [at, end];
  const way = placesBetween(fromPlace, toPlace);
  if (!way) return [at, end];
  let line = [];
  for (let i = 1; i < way.length; i++) {
    const p = PATHS.find(q => (q.from === way[i - 1] && q.to === way[i]) || (q.to === way[i - 1] && q.from === way[i]));
    const l = p.from === way[i - 1] ? p.line : [...p.line].reverse();
    line = line.length ? line.concat(l.slice(1)) : [...l];
  }
  // To somewhere outside a place that has a mouth, only as far along the way in as it's near.
  if (to?.outside && Math.hypot(end[0] - to.x, end[1] - to.z) > 2.6 && line.length > 2) { let k = 0; line.forEach((q, i) => { if (dist(q, end) < dist(line[k], end)) k = i; }); line = line.slice(0, k + 1).concat([line[k]]); }
  // Nobody walks into a place and straight back out on the way to another.
  for (let i = 1; i < line.length - 1; ) {
    if (line[i - 1][0] === line[i + 1][0] && line[i - 1][1] === line[i + 1][1]) { line.splice(i, 2); i = Math.max(1, i - 1); } else i++;
  }
  // Join at the nearest point of the line, and leave it a little before the place's middle.
  let near = 0;                                                              // on the same storey: a stair may pass overhead
  for (let i = 1; i < line.length - 1; i++) if (dist(line[i], at) < dist(line[near], at) && !(at[2] === undefined && line[i][2] > 2)) near = i;
  line = line.slice(near === 0 && line.length > 2 ? 1 : near, -1); const from = place(fromPlace), first = line[0], last = line[line.length - 1];
  return [at, ...(from?.rail && first ? corners(from.rail, at, first) : []), ...line, ...(to?.rail && last ? corners(to.rail, last, end) : []), end];
}

// A line with a time (ms) at each corner, walked at a steady pace: the `path` of the protocol. A corner with a height keeps it, last.
export function timed(line, start, pace = WALK) {
  let t = start;
  return line.map((p, i) => {
    if (i) t += Math.max((ROUND && farAboard(line[i - 1], p, t) || dist(line[i - 1], p)) / pace, p.length > 2 && line[i - 1].length > 2 ? Math.abs(p[2] - line[i - 1][2]) / RISE : 0) * 1000;
    return p.length > 2 ? [round(p[0]), round(p[1]), Math.round(t), round(p[2])] : [round(p[0]), round(p[1]), Math.round(t)];
  });
}
const round = n => Math.round(n * 100) / 100;

// Where someone on a path is at a moment: {x, z, facing, speed, and y where the path has heights}; before it starts and after it ends, its ends.
export function along(path, now, facing = 0) {
  const last = path[path.length - 1], high = q => (q.length > 3 ? { y: q[3] } : {});
  if (path.length === 1 || now >= last[2]) return { x: last[0], z: last[1], facing, speed: 0, ...high(last) };
  if (now <= path[0][2]) return { x: path[0][0], z: path[0][1], facing, speed: 0, ...high(path[0]) };
  const i = path.findIndex(p => p[2] > now), a = path[i - 1], b = path[i], span = b[2] - a[2] || 1, k = (now - a[2]) / span;
  return {
    x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k,
    facing: Math.atan2(b[0] - a[0], b[1] - a[1]), speed: (dist(a, b) / span) * 1000,
    ...(a.length > 3 && b.length > 3 && { y: a[3] + (b[3] - a[3]) * k }),
  };
}
