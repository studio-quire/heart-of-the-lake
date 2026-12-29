// Room for a show of your own beside the opera, with a place on the water to have it, and the way to it already in shared/shore.js ("round"). There isn't one: with OPEN false nothing's drawn, no path goes there, and nobody's told of any.
// What the rest of the code asks of one is here and in src/round.js, all of it answering no. (Claude Opus 5.6)
export const OPEN = false;
/** Where it's moored: metres, and how high its boards are; and the stepping stones to it. */
export const MOORED = { x: -6, z: -26, r: 3.5, y: 0.21 }, STEPS = { line: [[1.5, -22], [0.35, -22.35], [-0.8, -22.75], [-1.95, -23.2]], half: 0.5, y: 0.40 }, RIM = [-3.05, -23.7];
/** Where people would sit, by number, and stand. */
export const SEATS = [], seat = () => [MOORED.x, MOORED.z, 0], STANDING = { meet: [MOORED.x, MOORED.z + 2.9, 0], crowd: [2.9, 3.1], rim: 2.9 };
export const floor = () => null, carried = () => null, farAboard = () => null, backTo = () => false;
