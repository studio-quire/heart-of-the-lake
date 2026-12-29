// What a body does in a dance that guests have made up (shared/made.js says which steps there are, when, and where over the floor). Each step's written as the lake's own dance is (score.js): moments that a hand, or the trunk, goes through without stopping,
// by the count from the step's beginning. A dance is all its steps' moments on one path, so the way from any step into any other makes itself. What's between two of them is one swing of both arms, to the side
// that isn't to lead and down through the middle, with a step to each count (`JOIN`), as people go from one figure into the next; and no step has anything of its own from about count 6.2 to 1 (`flows`). If each ended with its hands low at its sides and began so, there'd be two seconds of standing about between every two, and it would look like exercises. What's more than a path (each other's hands, a knee down, a jump, a feather) is below, laid over it. Written for whoever leads with the right; the second time round it's all in a mirror. (Claude Opus 5.6, 28 December 2026.)
import { clamp, lerp, smooth, TAU } from "../maths.js";
import { STEPS, strung, sharing } from "/shared/made.js";
import { COUNT } from "/shared/dance.js";
import { keys, move, nudge, there } from "./time.js";
import { kneeling } from "./low.js";
import { landmark, pinch } from "./touch.js";
import * as v from "../vec.js";

// L, R: [count, to the left, up, ahead] from the breastbone, as shares of the body's height over 1.70 m. both: the same for either hand, the right one's turned over.
// body: [count, sink (m), hips to the left, lean to the left, bend ahead, twist to the left, nod, tilt to the left, smile]
const over = ([x, y, z]) => [-x, y, z], both = rows => ({ L: rows, R: rows.map(([c, x, y, z]) => [c + 0.08, -x, y, z]) });
const swung = [[1, -1, 0.00], [3, 1, 0.12], [5, -1, 0.17], [7, 1, 0.26]], SWUNG = { L: [], R: [], body: [] }; // the stepping song's: from the low middle to a side, that side's hand leading
for (const [c, s, y] of swung) { const lead = [c, s * 0.49, y, 0.12], late = [c + 0.12, s * 0.12, y - 0.09, 0.38]; SWUNG.L.push([c - 0.98, 0.17, -0.35, 0.26], s > 0 ? lead : late); SWUNG.R.push([c - 0.98, -0.17, -0.35, 0.26], s > 0 ? late : lead); SWUNG.body.push([c - 0.98, 0.12, 0, 0, 0.14, 0, 0.10, 0, 0.5], [c, 0.03, -1.0 * s, -0.09 * s, -0.02, 0.40 * s, -0.06, 0.12 * s, 0.65]); }

export const SCORE = {
  // An arm drawn up from the low middle, and three slow waves of a long sleeve against the sky, the whole body going with it and the hips the other way.
  sky: {
    R: [[0.9, -0.08, -0.35, 0.32], [2.0, -0.38, 0.16, 0.32], [2.9, -0.50, 0.58, 0.08], [4.2, 0.06, 0.70, 0.24], [5.5, -0.50, 0.58, 0.06], [6.5, -0.54, 0.10, 0.06], [7.4, -0.26, -0.28, 0.22]],
    L: [[0.9, 0.16, -0.35, 0.28], [2.3, 0.46, -0.10, 0.06], [3.2, 0.52, 0.04, -0.06], [4.4, 0.54, -0.10, -0.04], [5.7, 0.50, 0.06, 0.04], [7.2, 0.24, -0.30, 0.24]],
    body: [[0.9, 0.17, 0.3, 0, 0.18, 0.16, 0.14, 0, 0.45], [2.0, 0.03, 0.2, 0.02, -0.02, -0.10, -0.14, 0, 0.6], [2.95, 0.0, 1.1, -0.13, -0.06, -0.20, -0.22, -0.06, 0.8], [4.25, 0.05, -1.1, 0.13, -0.06, 0.16, -0.22, 0.08, 0.85], [5.55, 0.0, 1.1, -0.13, -0.07, -0.18, -0.20, -0.06, 0.85], [7.0, 0.09, 0, 0, 0.08, 0, 0.04, 0, 0.6]],
    lag: 0.8, looks: "R",
  },
  // The arms open to all of it, gather it in, and go down before you; and up the middle of the body again as the back straightens, the head last.
  bow: {
    ...both([[1.9, 0.58, 0.10, 0.06], [2.9, 0.46, 0.06, 0.28], [3.8, 0.17, -0.24, 0.50], [4.4, 0.20, -0.31, 0.46], [5.4, 0.11, 0.26, 0.40], [6.2, 0.44, 0.26, 0.18]]),
    body: [[1.9, -0.005, 0, 0, -0.12, 0, -0.16, 0, 0.7], [3.8, 0.12, 0, 0, 0.80, 0, 0.36, 0, 0.3], [4.4, 0.13, 0, 0, 0.80, 0, 0.40, 0, 0.3], [5.5, 0.01, 0, 0, -0.04, 0, -0.12, 0, 0.75], [6.1, 0.03, 0, 0, -0.03, 0, -0.06, 0, 0.8]],
  },
  round: { ...SWUNG, looks: "ahead" },
  // The wings go up as they breathe in, and are pressed down on the air; the third time they're held, and so is a foot.
  crane: {
    ...both([[0.6, 0.30, -0.32, 0.14], [1.6, 0.50, 0.44, 0.04], [2.7, 0.58, -0.14, 0.02], [3.7, 0.50, 0.52, 0.06], [4.8, 0.58, -0.10, 0.0], [5.8, 0.58, 0.34, -0.03], [6.4, 0.57, 0.24, -0.02], [7.5, 0.34, -0.20, 0.14]]),
    body: [[0.6, 0.14, 0, 0, 0.12, 0, 0.08, 0, 0.5], [1.6, 0.0, 0.5, 0.05, -0.08, 0.14, -0.14, 0, 0.7], [2.7, 0.12, 0, 0, 0.14, 0, 0.06, 0, 0.6], [3.7, 0.0, -0.5, -0.05, -0.09, -0.14, -0.16, 0, 0.8], [4.8, 0.11, 0, 0, 0.12, 0, 0.04, 0, 0.6], [5.8, -0.01, 0.8, 0.03, -0.06, 0.05, -0.14, 0.04, 0.8], [6.4, 0.0, 0.8, 0.02, -0.04, 0.05, -0.10, 0.06, 0.8], [7.6, 0.08, 0, 0, 0.08, 0, 0.05, 0, 0.6]],
    lag: 0.5, looks: "R",
  },
  // Down with the arms open, so that the sleeves settle round; the hands come together, held out; and the look goes up before they do.
  kneel: {
    ...both([[0.8, 0.28, -0.16, 0.24], [1.8, 0.58, 0.18, 0.02], [3.1, 0.58, -0.24, 0.12], [4.2, 0.26, -0.26, 0.40], [5.2, 0.09, 0.02, 0.44], [6.2, 0.36, 0.34, 0.28], [7.3, 0.36, -0.20, 0.20]]),
    body: [[0.8, 0.03, 0, 0, -0.03, 0, -0.04, 0, 0.5], [1.9, 0.0, 0, 0, 0.05, 0, 0.0, 0, 0.5], [3.1, 0.0, 0, 0, 0.16, 0.05, 0.24, 0, 0.35], [4.2, 0.0, 0, 0, 0.14, -0.04, 0.26, 0, 0.35], [5.2, 0.0, 0, 0, -0.03, 0, -0.16, 0, 0.7], [6.4, 0.0, 0, 0, 0.08, 0, -0.08, 0, 0.7], [7.4, 0.04, 0, 0, 0.03, 0, 0.04, 0, 0.55]],
    lag: 0.5, looks: "up",
  },
  jump: {
    ...both([[1.15, 0.26, -0.34, -0.12], [2.15, 0.40, 0.04, 0.30], [3.25, 0.30, -0.40, -0.32], [4.25, 0.28, 0.66, 0.24], [5.3, 0.50, 0.52, 0.10], [6.4, 0.60, 0.08, 0.06], [7.4, 0.32, -0.26, 0.20]]),
    body: [[1.2, 0.15, 0, 0, 0.24, 0, -0.08, 0, 0.5], [1.95, -0.02, 0, 0, 0.0, 0, -0.04, 0, 0.7], [2.55, 0.05, 0, 0, 0.08, 0, 0, 0, 0.7], [3.3, 0.25, 0, 0, 0.38, 0, -0.14, 0, 0.6], [3.95, -0.02, 0, 0, -0.05, 0, -0.20, 0, 0.9], [4.85, 0.02, 0, 0, -0.06, 0, -0.18, 0, 1], [5.2, 0.19, 0, 0, 0.16, 0, -0.04, 0, 0.9], [6.3, 0.01, 0, 0, -0.03, 0, -0.08, 0, 0.8], [7.4, 0.06, 0, 0, 0.05, 0, 0.04, 0, 0.6]],
  },
  // The near hand's in the others' (below). Down on one, up on two and three: the sleeve that's free is thrown out behind and floats.
  waltz: {
    L: [[0.9, 0.18, -0.20, 0.34], [1.8, 0.30, 0.10, 0.36], [6.2, 0.30, 0.10, 0.36], [7.35, 0.24, -0.26, 0.26]],
    R: [[0.9, -0.26, -0.30, 0.26], [2.0, -0.54, 0.16, 0.02], [3.4, -0.58, -0.02, -0.12], [4.7, -0.54, 0.24, -0.08], [6.1, -0.58, 0.02, -0.04], [7.3, -0.28, -0.28, 0.22]],
    body: [[0.9, 0.11, 0, 0, 0.08, 0, 0.04, 0, 0.6], [2.0, 0.0, -0.5, -0.05, -0.05, 0.12, -0.06, 0.05, 0.85], [3.1, 0.10, 0.4, -0.02, 0.02, 0.05, 0.0, 0.04, 0.85], [4.3, -0.005, -0.5, -0.06, -0.06, 0.12, -0.08, 0.06, 0.95], [5.4, 0.10, 0.4, -0.02, 0.02, 0.05, 0.0, 0.04, 0.85], [6.3, 0.0, -0.3, -0.04, -0.04, 0.08, -0.06, 0.04, 0.9], [7.4, 0.08, 0, 0, 0.08, 0, 0.04, 0, 0.6]],
    looks: "set",
  },
  // The same sleeve all through: up on the side the crane comes by, over the head as it goes round behind, and out on the other.
  sleeve: {
    L: [[1.8, 0.44, 0.50, 0.14], [2.9, 0.02, 0.66, 0.34], [3.9, -0.20, 0.58, 0.28], [4.9, 0.12, 0.72, 0.12], [6.2, 0.52, 0.34, 0.10]],
    R: [[0.8, -0.24, -0.32, 0.22], [2.2, -0.54, -0.04, -0.10], [3.7, -0.26, -0.24, 0.28], [5.0, -0.56, 0.06, -0.06], [6.5, -0.44, -0.16, 0.10], [7.45, -0.26, -0.29, 0.24]],
    body: [[0.8, 0.09, 0, 0, 0.08, 0, 0.0, 0, 0.5], [2.0, 0.0, -0.4, -0.08, -0.07, 0.16, -0.24, 0.06, 0.8], [3.8, 0.08, 0.4, 0.0, -0.02, 0, -0.18, 0, 0.8], [5.4, 0.0, 0.5, 0.09, -0.07, -0.14, -0.24, -0.06, 0.85], [6.6, 0.04, 0, 0.02, -0.02, 0, -0.10, 0, 0.7], [7.5, 0.08, 0, 0, 0.07, 0, 0.04, 0, 0.6]],
    looks: "bird", left: true,
  },
  wing: {
    R: [[0.9, -0.14, -0.32, 0.32], [1.9, -0.46, 0.28, 0.20], [3.0, -0.20, 0.66, 0.18], [4.5, 0.02, 0.60, 0.24], [5.6, -0.34, 0.54, 0.12], [6.6, -0.56, 0.12, 0.05], [7.45, -0.28, -0.27, 0.22]],
    L: [[0.9, 0.20, -0.32, 0.26], [2.1, 0.42, -0.24, -0.04], [3.7, 0.08, -0.20, 0.36], [5.3, 0.46, -0.08, 0.02], [6.5, 0.54, 0.04, 0.04], [7.4, 0.26, -0.29, 0.24]],
    body: [[0.9, 0.06, 0, 0, 0.06, 0, 0.05, 0, 0.5], [2.1, 0.08, 0.3, -0.04, 0.05, -0.10, -0.06, 0, 0.6], [3.7, 0.28, -0.7, 0.14, 0.27, 0.16, 0.18, 0.14, 0.65], [5.2, 0.15, -0.3, 0.08, 0.12, 0.16, 0.04, 0.08, 0.75], [6.3, 0.0, 0.3, -0.03, -0.09, -0.06, -0.16, 0, 0.9], [7.45, 0.06, 0, 0, 0.05, 0, 0.04, 0, 0.6]],
    looks: "R",
  },
  feather: {
    R: [[0.8, -0.18, -0.30, 0.27], [2.0, -0.14, 0.40, 0.42], [2.65, -0.10, 0.36, 0.43], [3.7, -0.05, 0.06, 0.38], [4.4, -0.07, 0.10, 0.34], [5.3, -0.22, 0.36, 0.14], [6.2, -0.24, 0.38, 0.12], [7.4, -0.28, -0.22, 0.24]],
    L: [[0.8, 0.20, -0.30, 0.26], [2.3, 0.32, -0.06, 0.32], [3.7, 0.05, -0.09, 0.35], [4.5, 0.12, -0.18, 0.33], [5.7, 0.36, -0.12, 0.20], [7.35, 0.25, -0.29, 0.24]],
    body: [[0.8, 0.06, 0, 0, -0.02, 0, -0.10, 0, 0.5], [2.0, -0.01, 0, 0, -0.07, -0.05, -0.26, 0, 0.7], [2.8, 0.05, 0, 0, 0.0, 0, -0.08, 0, 0.8], [3.8, 0.07, 0.3, 0.02, 0.07, 0, 0.24, 0.06, 0.65], [4.5, 0.05, 0.3, 0.02, 0.05, 0, 0.18, 0.04, 0.7], [5.4, 0.02, 0.6, 0.03, 0.0, 0.06, 0.02, -0.20, 0.8], [6.4, 0.0, 0.2, 0.0, -0.04, 0, -0.08, -0.06, 0.95], [7.4, 0.06, 0, 0, 0.04, 0, 0.02, 0, 0.7]],
    lag: 0.6,
  },
  turn: {
    R: [[0.9, -0.22, -0.26, 0.28], [2.1, -0.26, 0.30, 0.20], [3.8, -0.25, 0.36, 0.14], [5.6, -0.26, 0.32, 0.18], [7.3, -0.27, -0.24, 0.23]],
    L: [[0.9, 0.06, -0.28, 0.36], [2.3, 0.50, -0.08, 0.10], [3.8, 0.58, 0.06, -0.04], [5.4, 0.57, 0.02, 0.0], [6.4, 0.44, -0.14, 0.14], [7.4, 0.25, -0.29, 0.25]],
    body: [[0.9, 0.10, 0, 0, 0.08, -0.22, 0.05, 0, 0.55], [2.4, 0.01, -0.3, 0.05, -0.05, 0.20, -0.06, -0.08, 0.7], [4.2, 0.03, -0.2, 0.06, -0.06, 0.18, -0.08, -0.10, 0.75], [6.0, 0.01, 0, 0.02, -0.03, 0.06, -0.04, -0.04, 0.75], [7.4, 0.07, 0, 0, 0.05, 0, 0.04, 0, 0.6]],
  },
  hands: {
    ...both([[0.9, 0.32, -0.24, 0.28], [2.2, 0.50, -0.14, 0.18], [3.6, 0.50, -0.20, 0.18], [5.2, 0.44, 0.48, 0.20], [6.4, 0.58, 0.20, 0.10], [7.4, 0.30, -0.24, 0.25]]),
    body: [[0.9, 0.05, 0, 0, 0.04, 0, 0.03, 0, 0.6], [2.0, 0.08, 0.8, 0.03, 0.05, 0.05, 0.03, 0, 0.7], [3.6, 0.27, -0.9, -0.07, 0.30, -0.12, 0.18, 0.05, 0.75], [5.3, -0.01, 0, 0, -0.07, 0, -0.20, 0, 0.95], [6.2, 0.01, 0.4, 0.02, -0.04, 0, -0.12, 0, 0.9], [7.4, 0.07, 0, 0, 0.06, 0, 0.04, 0, 0.6]],
    looks: "across",
  },
  // From the hips, and the rest of them after: the hands lie behind like the two halves of a tail, and flick with it.
  carp: { L: [], R: [], body: [], looks: "ahead" },
  fins: { L: [], R: [], body: [], looks: "set" },
  // Hands about the lips, a breath in, and blown: three times.
  bubbles: {
    ...both([[0.8, 0.14, -0.06, 0.32], [1.7, 0.06, 0.14, 0.28], [2.3, 0.09, 0.14, 0.32], [3.0, 0.06, 0.14, 0.28], [3.7, 0.09, 0.14, 0.32], [4.4, 0.06, 0.14, 0.28], [5.2, 0.16, 0.24, 0.40], [6.2, 0.50, 0.46, 0.20], [7.35, 0.32, -0.20, 0.24]]),
    body: [[0.8, 0.05, 0, 0, 0.03, 0, 0.04, 0, 0.5], [1.7, 0.01, 0.3, 0, -0.07, 0, -0.04, 0, 0.3], [2.3, 0.08, 1.2, 0.05, 0.12, 0.14, -0.02, 0.09, 0.2], [3.05, 0.01, 0, 0, -0.06, 0, -0.12, 0, 0.6], [3.7, 0.08, -1.2, -0.05, 0.12, -0.14, -0.04, -0.09, 0.2], [4.45, 0.01, 0, 0, -0.06, 0, -0.14, 0, 0.6], [5.1, 0.09, 0, 0, 0.13, 0, -0.08, 0, 0.3], [6.2, -0.01, 0, 0, -0.08, 0, -0.26, 0, 0.95], [7.4, 0.06, 0, 0, 0.05, 0, 0.0, 0, 0.7]],
    lag: 0.8, looks: "bubble",
  },
  in: {
    ...both([[0.7, 0.32, -0.24, 0.24], [1.8, 0.07, -0.32, 0.36], [2.9, 0.06, 0.02, 0.42], [3.55, 0.17, 0.42, 0.28], [4.15, 0.22, 0.69, 0.28], [5.2, 0.42, 0.60, 0.16], [6.3, 0.62, 0.18, 0.04], [7.35, 0.42, -0.20, 0.16]]),
    body: [[0.7, 0.06, 0, 0, 0.05, 0, 0.03, 0, 0.6], [1.8, 0.23, 0, 0, 0.28, 0, 0.20, 0, 0.5], [3.0, 0.06, 0, 0, 0.04, 0, 0.0, 0, 0.7], [3.6, 0.085, 0, 0, -0.08, 0, -0.06, 0, 0.8], [4.15, -0.012, 0, 0, 0.0, 0, -0.20, 0, 1], [5.2, 0.0, 0, 0, -0.10, 0, -0.17, 0, 0.95], [7.3, 0.11, 0, 0, 0.09, 0, 0.06, 0, 0.7]],
    looks: "across",
  },
};
for (const [c, s] of [[1, 1], [2.1, -1], [3.2, 1], [4.3, -1], [5.4, 1], [6.5, -1]]) {
  SCORE.carp.L.push([c, 0.37 + 0.09 * s, -0.31 + 0.06 * s, -0.12 - 0.07 * s]); SCORE.carp.R.push([c + 0.1, -0.37 + 0.09 * s, -0.31 - 0.06 * s, -0.12 + 0.07 * s]);
  SCORE.carp.body.push([c - 0.3, 0.09, 1.5 * s, -0.07 * s, 0.17, -0.34 * s, -0.10, 0.10 * s, 0.75]);
}
SCORE.carp.L.push([7.5, 0.26, -0.33, 0.12]); SCORE.carp.R.push([7.5, -0.26, -0.33, 0.12]); SCORE.carp.body.push([7.4, 0.08, 0, 0, 0.09, 0, 0.03, 0, 0.6]);
SCORE.fins.L.push([0.8, 0.26, -0.30, 0.16]); SCORE.fins.R.push([0.8, -0.26, -0.30, 0.16]); SCORE.fins.body.push([0.8, 0.07, 0, 0, 0.07, 0, 0.04, 0, 0.6]);
for (let i = 0; i < 8; i++) { const c = 1.35 + i * 0.7, up = (i + 1) % 2; SCORE.fins.L.push([c, up ? 0.50 : 0.44, up ? 0.10 : -0.24, up ? -0.06 : -0.16]); SCORE.fins.R.push([c + 0.14, up ? -0.52 : -0.46, up ? 0.16 : -0.20, up ? -0.06 : -0.16]); if (up) SCORE.fins.body.push([c, 0.08, 0.5, 0.10, 0.12, 0.14, -0.04, 0.08, 0.85]); else SCORE.fins.body.push([c, 0.11, 0.2, 0.12, 0.15, 0.10, -0.04, 0.08, 0.85]); }
SCORE.fins.L.push([7.4, 0.27, -0.28, 0.24]); SCORE.fins.R.push([7.45, -0.27, -0.28, 0.24]); SCORE.fins.body.push([7.3, 0.06, 0, 0, 0.05, 0, 0.02, 0, 0.7]);

// ---- one path for the whole of a dance ----
// The hand that's to lead (s 1: the right) goes down and is on its way up again while the other's still coming: with both low together at the same moment, and nothing else begun, they stood there.
const JOIN = s => {
  const lead = d => [[-1.05, d * 0.30, -0.02, 0.32], [-0.30, d * -0.20, -0.33, 0.26]], late = d => [[-0.85, d * 0.50, 0.04, 0.10], [0.42, d * 0.12, -0.31, 0.32]], [L, R] = s > 0 ? [late(1), lead(1)] : [lead(-1), late(-1)];
  return { L, R, body: [[-1.0, 0.02, -0.9 * s, -0.07 * s, -0.03, 0.34 * s, -0.05, 0.10 * s, 0.7], [-0.05, 0.135, 0.2 * s, 0, 0.15, 0.04 * s, 0.10, 0, 0.6]] };
};
// k's own moments, and before them the swing that leads into it.
const flows = (k, n) => [...JOIN(SCORE[k].left ? -1 : 1)[n], ...SCORE[k][n].filter(([c]) => c >= 1 && c <= (n === "body" ? 6.1 : 6.3))];
const turned = p => [p[0], -p[1], -p[2], p[3], -p[4], p[5], -p[6], p[7]], kept = new Map();
function whole({ keys, made: { once } }) { const id = (once ? "once " : "") + keys.join(" "); let P = kept.get(id); if (!P) { if (kept.size > 120) kept.clear(); kept.set(id, (P = { L: strung(keys, k => flows(k, "L"), over, k => flows(k, "R"), once), R: strung(keys, k => flows(k, "R"), over, k => flows(k, "L"), once), body: strung(keys, k => flows(k, "body"), turned, undefined, once) })); } return P; }
/** Some steps go round the ring, each a little after the one before them: where one of them is in it, by their own count. part: how far round they are. They set out together, and are together again by its end; and never so late that their time would stand still. */
export function own(m, part = 0) { const lag = SCORE[m.key].lag; if (!lag) return m; const by = lag * (m.g > 0 ? part : 1 - part) * there(m.u, 0, 2.6, 5.0, 3.0); return { ...m, u: m.u - by, c: m.c - by }; }
/** The trunk of it, as score.js has the lake's own: hips before ribs, ribs before head. */
export function trunk(m) {
  const P = whole(m), { c } = m, at = d => { const p = P.body(c - d); return m.g > 0 ? p : turned(p); }, hips = at(-0.12), ribs = at(0.03), head = at(0.20);
  return { sink: hips[0], hip: hips[1], lean: ribs[2], bend: ribs[3], twist: ribs[4], nod: head[5], tilt: head[6], smile: Math.min(1, head[7] * 1.1) };
}
/** A hand's place and how fast it goes. */
export function hand(m, side) { const P = whole(m), { c } = m, f = P[m.g > 0 ? side : side === "L" ? "R" : "L"], at = d => (m.g > 0 ? f(c + d) : over(f(c + d))), p = at(0); return { at: p, going: v.mul(v.sub(at(0.05), at(-0.05)), 10 / COUNT) }; }
export const shares = (made, t) => sharing(made, t / COUNT);
const S = (m, s) => (m.g > 0 ? s : s === "L" ? "R" : "L"), sign = s => (s === "L" ? 1 : -1);

/** Feet to the counts, for the step that has most of it; undefined if that's the lake's own. */
const steps = (m) => { const s = STEPS[m.key]; return m.u < 1.2 || m.u > 6.8 ? "step" : s.treads && m.u < (s.until ?? 8) ? s.treads : null; }; // in place between any two, if they've nowhere to go
export function treads({ own, of }, all) { if (own > 0.5 || !of.length) return undefined; const s = steps(main(of)); return !s ? null : s === "slow" ? { at: all / 2, often: 0.5 / COUNT, high: 1.4 } : { at: all, often: 1 / COUNT, high: 2.4 }; }
export const main = of => of.reduce((a, b) => (b[1] > a[1] ? b : a))[0];
const each = (m) => (STEPS[m.key].treads ? 1 : 1 - smooth(0.9, 1.5, m.u) * (1 - smooth(6.6, 7.2, m.u)));
export const bounce = ({ of }, all) => of.reduce((b, [m, w]) => b + (STEPS[m.key].treads === "slow" && m.u > 1.2 && m.u < 6.8 ? 0.018 * Math.cos(TAU * (all / 2 - 0.14)) : 0.026 * Math.cos(TAU * (all - 0.14))) * each(m) * w, 0);
/** Where their feet rest: one drawn back to go down on. */
export function feet({ of }) { const out = { wide: 0.95 }; if (!of.length) return out; const m = main(of); if (m.key === "bow" && m.u > 2.0 && m.u < 5.2 || m.key === "hands" && m.u > 2 && m.u < 4.6) out[S(m, "R")] = { x: -sign(S(m, "L")) * 0.07, z: -0.24, tip: -0.55, yaw: -sign(S(m, "L")) * 0.3 }; return out; }

// ---- a knee, a jump, a foot held up ----
const GREAT = [3.9, 0.95, 0.44], SMALL = [1.9, 0.62, 0.17]; // the count its feet leave the ground, counts in the air, metres up
/** In the air or not, for a jump: {high, u: 0 to 1 through it, air}. */
export function leaps(m, c) { for (const [at, long, high] of [SMALL, GREAT]) { const u = (m.u - at) / long, k = lerp(1, 0.4, c.old); if (u > 0 && u < 1) return { high: 4 * u * (1 - u) * high * k * c.k, u, air: 1, great: high > 0.3 ? 1 : 0.3 }; } return { high: 0, u: 0, air: 0, great: 0 }; }
/** What's added to the trunk by them. Before it's shown, since the feet go by it. */
export function lower(c, shares) {
  c.j = null; for (const [m, w] of shares.of) {
    if (m.key === "kneel") { const u = m.u, a = keys(u, [[1.2, 0], [1.75, 0.3], [2.6, 1]]) * (1 - keys(u, [[5.35, 0], [5.8, 0.35], [6.75, 1]])) * w; kneeling(c, a * lerp(1, 0.96, c.old), 0, { first: S(m, "R") }); c.add({ pitch: 0.12 * nudge(u, 1.1, 2.8) + 0.20 * nudge(u, 5.0, 6.9) }); }
    if (m.key === "jump" && w > 0.6) { const j = leaps(m, c); c.j = j; c.add({ py: j.high }); }
    if (m.key === "crane") { const s = S(m, "R"), g = sign(s), up = there(m.u, 5.2, 0.7, 6.35, 0.7) * w * lerp(1, 0.4, c.old); if (up > 0.001) { c.rest = -g * 0.9; c.set({ ["f" + s]: smooth(0, 0.45, up), ["fx" + s]: g * lerp(c.m.joints["foot" + s][0], 0.05, up), ["fy" + s]: c.m.ankle + 0.36 * c.k * up, ["fz" + s]: -0.02 * up, ["fpitch" + s]: -0.9 * up, ["kx" + s]: 0.25 * up }); c.add({ px: -g * 0.055 * up }); } }
  }
}
export const legs = c => { const j = c.j; const tuck = Math.sin(Math.PI * j.u) * j.great; return { w: smooth(0, 0.12, j.high), L: [[0.06, -1, 0.42 * tuck], [0.03, -1, -0.30 * tuck - 0.1]], R: [[0.06, -1, -0.10 * tuck], [0.03, -1, -0.95 * tuck - 0.1]] }; };

// ---- each other's hands ----
// Who's at my left and right in the ring, and who's in it with me when we go two and two: bodies, or nothing where there's only a plain figure or the crane.
const bodyOf = (all, id) => all.find(([k]) => k === id)?.[1];
function clasps(c, m, w, q) {
  const go = there(m.u, 0.8, 1.0, 5.6, 1.4) * w; if (go <= 0 || q.n < 2) return; const { k } = c, high = keys(m.u, [[1.6, 0.86], [3.6, 0.66], [5.1, 1.50], [5.8, 1.42], [7.0, 1.10]]) * k;
  for (const s of ["L", "R"]) {
    const two = q.n === 2, o = q.order[(q.i + (two ? 1 : s === "L" ? -1 : 1) + q.n) % q.n]; if (!o?.given || o === c.me) continue; const S_ = c.me.rig.at("arm" + s), T = o.rig.at("arm" + (s === "L" ? "R" : "L")), far = Math.hypot(T[0] - S_[0], T[2] - S_[2]), here = go * smooth(1.30, 1.05, far); if (here <= 0) continue;
    const mid = v.mix(S_, T, 0.5), to = v.unit([T[0] - S_[0], 0, T[2] - S_[2]]), F = [Math.sin(c.me.heading), 0, Math.cos(c.me.heading)], G = [Math.sin(o.heading), 0, Math.cos(o.heading)], in_ = v.mul(v.add(F, G), two ? 0 : 0.045), first = c.me.rank < o.rank, y = (c.me.root[1] + o.root[1]) / 2 + high;
    c.hand(s, v.add([mid[0], y, mid[2]], v.add(in_, [-to[0] * 0.055, first ? 0.022 : -0.012, -to[2] * 0.055])), { frame: "world", elbow: [-to[0] * 0.2, -1, -to[2] * 0.2], dir: v.add(to, [0, 0.12, 0]), palm: [0, first ? -1 : 1, 0], hold: "clasp", w: here });
  }
}
function together(c, m, w, q) { // two, palm to palm at the height of the lower shoulder; three, their hands one on another in the middle
  const set = q.set; if (!set || set.them.length < 2) return; const go = there(m.u, 1.0, 0.9, 6.0, 1.0) * w; if (go <= 0) return; const all = set.them.map(id => bodyOf(q.all, id)).filter(o => o?.given), others = all.filter(o => o !== c.me); if (others.length !== c.memo.twos) { if (c.memo.twos > 0) c.me.changed = true; /* one of them has left: the hand comes away, and not at a stroke */ c.memo.twos = others.length; } if (!others.length) return;
  const mid = [set.hub.x, all.reduce((s, o) => s + o.root[1], 0) / all.length, set.hub.z] /* the middle they go round, which stays where it is if one of them leaves */, y = 0.79 * Math.min(...all.map(o => o.m.H)) - 0.06, to = v.unit(v.sub([mid[0], 0, mid[2]], [c.me.root[0], 0, c.me.root[2]])), far = Math.hypot(mid[0] - c.me.root[0], mid[2] - c.me.root[2]), s = S(m, "L"), here = go * smooth(0.98, 0.80, far); if (here <= 0) return;
  const three = set.them.length > 2, at = v.add(mid, [-to[0] * (three ? 0.075 : 0.020), y + (three ? 0.05 * (set.them.indexOf(q.id) - 1) : 0), -to[2] * (three ? 0.075 : 0.020)]);
  c.hand(s, at, { frame: "world", elbow: [-to[0] * 0.5, -1, -to[2] * 0.5], dir: v.add([0, 1, 0], v.mul(to, three ? 0.35 : -0.05)), palm: three ? v.add(to, [0, -0.5, 0]) : to, hold: "flat", w: here });
}

// ---- a feather, and bubbles ----
const PLACED = 6.0, CAUGHT = 2.55, BLOWN = [2.1, 3.5, 4.95];
const templeOf = (c, s) => { const j = c.m.joints.head, h = c.m.head, g = sign(s); return { at: c.me.rig.point("head", [j[0] + g * 80 * h, j[1] + 74 * h, j[2] - 12 * h]), out: v.mv(c.me.rig.turn("head"), [g, 0, 0]), up: v.mv(c.me.rig.turn("head"), v.unit([g * 0.55, 0.75, -0.45])), ahead: v.mv(c.me.rig.turn("head"), [0, 0, 1]) }; };
function tucks(c, m, w) { const go = there(m.u, 4.55, 0.9, 6.1, 0.9) * w; if (go <= 0) return; const s = S(m, "R"), T = templeOf(c, s), F = [Math.sin(c.me.heading), 0, Math.cos(c.me.heading)]; c.hand(s, v.add(T.at, v.add(v.mul(T.out, 0.085), v.add(v.mul(F, 0.075), [0, -0.075, 0]))), { frame: "world", elbow: v.add(v.mul(T.out, 1), [0, -0.35, 0]), dir: v.add(v.mul(T.out, -0.55), [0, 0.75, 0]), palm: v.add(v.mul(T.out, -0.8), v.mul(F, -0.4)), hold: "pinch", w: go }); }
function cups(c, m, w) { // about the lips, wherever this one's are
  const go = there(m.u, 0.7, 0.8, 4.95, 0.7) * w; if (go <= 0) return; const lips = landmark(c.me, "mouth"), h = c.me.heading, F = [Math.sin(h), 0, Math.cos(h)], L = [Math.cos(h), 0, -Math.sin(h)], blow = Math.max(...BLOWN.map(b => nudge(m.u, b - 0.35, b + 0.8, 0.4)));
  for (const s of ["L", "R"]) { const g = sign(s); c.hand(s, v.add(lips, v.add(v.mul(F, 0.085 + 0.07 * blow), v.add(v.mul(L, g * (0.052 + 0.05 * blow)), [0, -0.115 + 0.01 * blow, 0]))), { frame: "world", elbow: v.add(v.mul(L, g * 0.7), [0, -1, 0]), dir: v.add([0, 1, 0], v.add(v.mul(F, 0.25 + 0.5 * blow), v.mul(L, -g * 0.15))), palm: v.add(v.mul(L, -g), v.mul(F, -0.35)), hold: "cup", w: go }); }
}
/** Laid over the arms' own way. */
export function arms(c, shares, q) { for (const [m, w] of shares.of) { if (m.key === "hands") clasps(c, m, w, q); if (m.key === "waltz") together(c, m, w, q); if (m.key === "feather") tucks(c, m, w); if (m.key === "bubbles") cups(c, m, w); } }
export function face(c, shares) { for (const [m, w] of shares.of) if (m.key === "bubbles") { const p = Math.max(...BLOWN.map(b => nudge(m.u, b - 0.45, b + 0.7, 0.45))) * w; c.set({ pucker: 0.95 * p, smile: c.get("smile") * (1 - 0.7 * p), brows: 0.9 * p }); } }

const chance = (i, seed) => { const x = Math.sin((i + seed * 91.7) * 269.5) * 43758.5453; return x - Math.floor(x); };
/** What's in the air or in their hair: for props (../props.js). */
export function things(c, shares) {
  const out = []; for (const [m, w] of shares.of) {
    const f = m.keys.lastIndexOf("feather"), n = m.keys.indexOf("feather"); if (f >= 0) {
      const here = m.key === "feather", s = (m.i > f || here && m.i === f && m.u > PLACED || m.round && m.i < n) && !(here && m.u < PLACED), side = m.i < n && m.round || here && m.u < 1 ? S({ g: -m.g }, "R") : S(m, "R"), hair = (sd, k) => { const T = templeOf(c, sd); out.push({ kind: "feather", from: v.add(T.at, v.mul(T.out, 0.004)), along: T.up, face: v.add(T.out, v.mul(T.ahead, 0.5)), w: k * w }); };
      if (s || m.i > n && !here) hair(side, 1); else if (here && m.u < PLACED) {
        const h = S(m, "R"), at = pinch(c, h), u = m.u, falls = clamp((u - 0.2) / (CAUGHT - 0.2)), up = 1 - falls, sway = Math.sin(falls * 9.5 + c.seed), H = c.me.heading, side_ = [Math.cos(H), 0, -Math.sin(H)], ahead = [Math.sin(H), 0, Math.cos(H)];
        if (m.round && u < 0.9) hair(side, 1 - smooth(0.1, 0.9, u)); // last time's lets go
        if (u > 0.2) { const loose = smooth(0, 0.35, up), held = v.unit(v.add([0, 1, 0], v.add(v.mul(side_, sign(h) * 0.25), v.mul(ahead, 0.15)))), T = templeOf(c, h), near = smooth(5.3, PLACED, u); out.push({ kind: "feather", from: v.mix(v.add(at, v.add(v.mul(side_, 0.16 * sway * up), v.add([0, 1.05 * up, 0], v.mul(ahead, 0.10 * Math.cos(falls * 9.5) * up)))), T.at, near), along: v.unit(v.mix(v.mix(held, v.add(v.mul(side_, Math.cos(falls * 9.5 + c.seed)), [0, 0.35 * sway, 0]), loose), T.up, near)), face: v.mix(v.mix(ahead, [0, 1, 0.2], loose), T.out, near), w: smooth(0.2, 0.7, u) * w }); }
      }
    }
    if (m.key === "bubbles") { const y = 0.885 * c.m.H; BLOWN.forEach((b, i) => { for (let j = 0; j < 4; j++) { const age = (m.u - b - 0.10 * j) * COUNT, life = 1.7 + 0.9 * chance(i * 4 + j, c.seed); if (age <= 0 || age > life) continue; const x = (chance(i * 7 + j, c.seed + 0.3) - 0.5) * 0.30, out_ = 0.20 + 0.34 * (1 - Math.exp(-age * 1.7)), sway = 0.035 * Math.sin(age * 4 + j * 2 + i); out.push({ kind: "bubble", at: c.me.fromBody([x * (1 - Math.exp(-age * 2)) + sway, y + 0.36 * age - 0.02, out_ + 0.07 * j * age]), w: (0.55 + 0.75 * chance(j + i * 3, c.seed + 0.7)) * smooth(0, 0.25, age) * (1 - smooth(life - 0.10, life, age)) }); } }); }
  }
  return out;
}
/** Where they look, for the step that has most of it: a point, or null for ahead. Undefined if it's the lake's own dance. */
export function looks(c, shares, q) {
  if (shares.own > 0.5 || !shares.of.length) return undefined; const m = main(shares.of), how = SCORE[m.key].looks, faceOf = o => o?.face?.() ?? null, head = c.me.rig.at("head"), after = p => { c.led = true; return v.add(head, v.mul(v.unit(v.sub(p, head)), 3)); };
  if (how === "L" || how === "R") return m.u > 0.9 && m.u < 3.3 || m.u > 4.7 && m.u < 6.4 ? after(c.me.rig.at("hand" + S(m, how))) : q.n > 1 ? faceOf(q.order[(q.i + 1) % q.n]) : null;
  if (m.key === "feather") { if (m.u < 0.2 || m.u > 5.8) return null; const F = [Math.sin(c.me.heading), 0, Math.cos(c.me.heading)], up = v.add(pinch(c, S(m, "R")), [0, 1.05 * (1 - clamp((m.u - 0.2) / (CAUGHT - 0.2))), 0]); return after(v.mix(up, v.add(head, v.mul(F, 0.6)), smooth(4.0, 5.4, m.u))); }
  if (how === "bird") { const bird = c.more.ring?.bird?.(); if (bird) return after(bird); const a = (m.u / 4) * TAU * 0.5 * m.g + c.me.heading, b = q.middle ?? c.me.root; return after([b[0] + Math.sin(a) * 0.9, c.me.root[1] + 2.5 * c.k, b[2] + Math.cos(a) * 0.9]); }
  if (how === "bubble") return m.u > 2.6 ? after(c.me.fromBody([0, (0.90 * c.m.H) + 0.16 + 0.10 * (m.u - 2.6), 0.62])) : null;
  if (q.n < 2) return null; if (how === "set") { const o = q.set?.them.map(id => bodyOf(q.all, id)).filter(o => o?.given && o !== c.me) ?? []; return o.length ? faceOf(o[Math.floor(m.u / 3) % o.length]) : null; }
  if (how === "up") return m.u > 4.4 ? faceOf(q.order[(q.i + Math.floor(q.n / 2)) % q.n]) : null; if (how === "across") return faceOf(q.order[(q.i + Math.floor(q.n / 2)) % q.n]); if (how === "ahead") return Math.floor(m.u / 2) % 2 ? faceOf(q.order[(q.i + (m.g > 0 ? 1 : q.n - 1)) % q.n]) : null; return null;
}
