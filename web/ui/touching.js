// The small things by the lake that answer being touched: where each is, for a light to hang over it (metres; h over the floor there).
// What's found is the lake's to say. A light goes out once you've had a hand on it, till what's to be found there is something else.
import { TEN, RING } from "/shared/touching.js";
import { ferryAt, SLEEPER, FALL, GROTTO_OPEN, ARBOUR, SONGS_OPEN } from "/shared/shore.js";
import { STANDS, at } from "/shared/songstage.js";
import { BELL_OPEN, ENDS } from "/shared/bell.js";
import { SUPPER_OPEN, HATCH, DIAL } from "/shared/supper.js";
import { TEAHOUSE_OPEN, STOVE, POLE, out as tea } from "/shared/teahouse.js";

const T = (place, thing, name, x, z, h, more) => ({ place, thing, name, x, z, h, ...more });
export const TOUCH = [
  T("terrace", "rope", "The rope", RING.x, RING.z, 0.35), T("terrace", "crane", "The crane", 0, 0, 1.1, { crane: true }), T("terrace", "lantern", "The big lantern", 12.0, -4.3, 2.5),
  T("terrace", "step", "The steps", 14.6, 6.6, 0.1),
  T("stage", "ring", "The gold ring", 2.97, -2.97, 0.2), T("stage", "boards", "The floorboards", -1.6, 2.2, 0.15), T("stage", "echo", "The roof", 0, 0, 2.9),
  T("moon-gate", "rim", "The gate's rim", -4.3, 1.25, 1.1), T("moon-gate", "marks", "The marks in the rim", -4.4, -0.98, 0.5), T("moon-gate", "bird", "The painted birds", -4.3, -1.75, 2.3),
  T("table", "stone", "The green stone", -7.5, 3.45, 0.98), T("table", "brushes", "The brushes", -7.5, 4.65, 1.05), T("table", "lattice", "The lattice", -9.2, 4.0, 1.25),
  T("frame", "needle", "The needle", -6.2, -5.86, 0.9), T("frame", "scissors", "The scissors", -4.96, -8.5, 0.5), T("frame", "cloth", "The pile of cloth", -4.96, -9.3, 0.85),
  T("gallery", "eaves", "The eaves", -3.6, 3.0, 2.0, { up: true }), T("gallery", "tiles", "The faces on the tiles", -3.6, -3.0, 2.0, { up: true }), T("gallery", "rail", "The rail", -3.5, 0.3, 1.05, { up: true }),
  T("stone", "edge", "The worn edge", 6.75, 12.0, 1.25), T("stone", "back", "The back of the stone", 7.25, 12.95, 1.2),
  T("wine-boat", "jar", "The words on the jars", 14.4, 18.75, 0.75), T("wine-boat", "cups", "The cups", 15.95, 19.8, 0.75),
  T("farewell", "box", "The box of lanterns", -28.42, 1.83, 0.42), T("farewell", "boards", "The worn boards", -29.7, -0.7, 0.15), T("farewell", "water", "The water", -30.2, 0.7, 0),
  T("lotus", "leaf", "A lotus leaf", 3.5, 30.85, 0.3), T("lotus", "frog", "Something small and green", 0.9, 31.1, 0.25), T("lotus", "rail", "The bridge's rail", 2.9, 28.4, 0.95),
  T("tree", "branch", "The low branch", 11.97, 51.52, 1.5), T("tree", "roots", "The roots", 12.0, 53.4, 0.25), T("tree", "bark", "The trunk", 12.9, 51.8, 1.1),
  T("willows", "room", "Under the willow", 34.3, 53.75, 0.85), T("willows", "grass", "The flattened grass", 39.5, 51.5, 0.2),
  T("far-pavilion", "jetty", "The end of the jetty", 54.3, 12.7, 0.15), T("far-pavilion", "cup", "The cup on the rail", 63.6, 14.49, 0.95), T("far-pavilion", "post", "One of the posts", 65.4, 17.9, 1.5), ...(GROTTO_OPEN ? [] : [T("far-pavilion", "waterfall", "The waterfall", FALL.x + 0.25, FALL.z + 0.1, 1.55)]),
  ...(!GROTTO_OPEN ? [] : [T("grotto", "water", "The back of the waterfall", 72.6, 13.4, 1.5), T("grotto", "lamps", "One of the small lamps", 75.3, 12.0, 1.0), T("grotto", "rock", "The wall of rock", 74.2, 15.2, 1.5)]),
  ...(!TEAHOUSE_OPEN ? [] : [T("teahouse", "stove", "The kettle", ...tea(STOVE.x, STOVE.z), 0.8), T("teahouse", "cups", "The cups on the shelf", ...tea(-2.4, -1.0), 1.55), T("teahouse", "shutters", "The shutters", ...tea(3.0, 1.2), 1.1), T("teahouse", "house", "The house next door", ...tea(-3.0, 1.2), 1.2), T("teahouse", "cloth", "The blue cloth", ...tea(POLE[0] + 0.3, POLE[1] - 0.2), 1.9)]),
  ...(BELL_OPEN ? Object.entries(ENDS).map(([at, e]) => T(at, "bell", "The small bell", e.x, e.z, 1.75)) : []),
  T("pine-ledge", "pine", "The pine", 105.1, -46.5, 1.45), T("pine-ledge", "rock", "The rock", 99.9, -50.6, 0.15),
  ...(SLEEPER ? [T("sleeper", "floor", "The black floor", 0.9, -84.5, 0.15), T("sleeper", "sign", "The signboard", 0, -103.1, 2.6), T("sleeper", "stair", "The foot of the stair", 18.4, -89.6, 0.5), ...(SUPPER_OPEN ? [T("sleeper", "little door", "The small square door", 14.2, HATCH.z + 0.1, 1.35), T("sleeper", "peg", "The peg in the wall", DIAL.x, DIAL.z + 0.3, 1.55)] : []), T("balcony", "moustache", "The moustache", 1.6, -92.4, 1.7, { up: true }), T("balcony", "rail", "The balcony's rail", -1.4, -90.0, 0.95, { up: true })] : []),
  T("arbour", "bench", "One of the benches", ARBOUR.x + Math.cos(ARBOUR.out - 0.72) * 4.35, ARBOUR.z + Math.sin(ARBOUR.out - 0.72) * 4.35, 0.75), ...(SONGS_OPEN ? [T("songs", "stands", "One of the stands", ...at(STANDS.at(-1).a + 0.2, STANDS[0].r), 0.4)] : []),
  T("ferry", "tiller", "The tiller", -2.4, 0, 0.9, { afloat: true }), T("ferry", "bench", "The bench", 0.9, 0.7, 0.4, { afloat: true }),
];
/** Where one is this moment: {x, z}, or null if it's nowhere to be seen. */
export function whereabouts(t, now, tame) {
  if (t.crane) return tame ? { x: tame.x, z: tame.z } : null;
  if (t.afloat) { const f = ferryAt(now), s = Math.sin(f.facing), k = Math.cos(f.facing); return { x: f.x + s * t.x + k * t.z, z: f.z + k * t.x - s * t.z }; }
  return t;
}
export const decade = now => Math.floor(now / TEN);
