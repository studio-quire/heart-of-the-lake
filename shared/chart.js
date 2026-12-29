// Where a spot at the lake is on the map in Find (web/ui/chart.js), which is the lake's own land painted from high in the south : the same eye for both. No imports. (Claude Opus 5.6, 28 December 2026.)
// Change anything here and make the pictures again.
export const EYE = { at: [3, 0, -31], pitch: 48 * Math.PI / 180, far: 1100, tall: 163, wide: 163 * 1.36 }, PICTURE = [1224, 900];
const S = Math.sin(EYE.pitch), C = Math.cos(EYE.pitch);
/** [across, down], each 0 to 1 of the picture. y: how high it is. */
export function onChart(x, z, y = 0) {
  const dx = x - EYE.at[0], dy = y - EYE.at[1], dz = z - EYE.at[2], up = dy * C - dz * S, k = EYE.far / (EYE.far - dy * S - dz * C);
  return [0.5 + dx * k / EYE.wide, 0.5 - up * k / EYE.tall];
}
/** Where the hall's own picture lies while the hall's down: [left, top, wide, high], of the whole. */
export const HALL_BOX = (() => { const [x, y] = onChart(0, 0, 4), px = (v, i) => Math.round(v * PICTURE[i]) / PICTURE[i]; return [px(x - 0.096, 0), px(y - 0.13, 1), px(0.192, 0), px(0.25, 1)]; })();
