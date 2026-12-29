// What hangs, each a net of points (cloth.js, silk.js), and where each keeps its points in the picture the vertex shader reads somebody's pose from:
// bones on row 0, three texels each; every net in columns of its own on the rows under it, `at` the first. Round every net goes one more row and column, `edged`:
// the net carried on straight, so that the shader, laying a smooth sheet through it, need never ask whether it's at an edge.
export const POSE_WIDTH = 192, POSE_ROWS = 12;
export const SKIRT = { cols: 16, rows: 7, at: 0 }, CAPE = { cols: 14, rows: 6, at: 17 }, HAIR = { cols: 11, rows: 8, at: 33 }, SHAWL = { cols: 18, rows: 3, at: 46 }, SLEEVE = { cols: 7, rows: 6, at: { L: 66, R: 75 } }, WATER = { cols: 4, rows: 9, at: { L: 84, R: 90 } };
/** Where in the picture's numbers knot (i, j) of a net is. */
export const knot = (at, i, j) => ((j + 2) * POSE_WIDTH + at + i) * 4;
/** The rows and columns round a net, once its own are in. ring: it joins side to side, and has none there. */
export function edged(out, at, cols, rows, ring = false) {
  const on = (to, a, b) => { for (let k = 0; k < 3; k++) out[to + k] = 2 * out[a + k] - out[b + k]; };
  for (let i = 0; i < cols; i++) { on(knot(at, i, -1), knot(at, i, 0), knot(at, i, 1)); on(knot(at, i, rows), knot(at, i, rows - 1), knot(at, i, rows - 2)); }
  if (!ring) { for (let j = 0; j < rows; j++) { on(knot(at, -1, j), knot(at, 0, j), knot(at, 1, j)); on(knot(at, cols, j), knot(at, cols - 1, j), knot(at, cols - 2, j)); } for (const [i, c] of [[-1, 0], [cols, cols - 1]]) { on(knot(at, i, -1), knot(at, i, 0), knot(at, c, 1)); on(knot(at, i, rows), knot(at, i, rows - 1), knot(at, c, rows - 2)); } }
}
