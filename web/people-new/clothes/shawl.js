// The gauze shawl: its cloth, and how it moves and is pleated, are people/shawl.js's.
import { SHAWL } from "../nets.js";
import { KIND, NET } from "../kinds.js";
import { SCARF } from "../../people/shawl.js";

export function shawl({ mesh, k }) {
  mesh.grid(SCARF.rows, SCARF.cols, (r, c) => { const { at, on, edge } = SCARF.point(r, c, SHAWL.cols, k); return { net: NET.shawl, kind: KIND.shawl, p: [...at, 0], n: [0, 0, 1], tex: [on[0], 0.42 - on[1], edge, 1] }; }, { steps: [...SCARF.steps.slice(0, 2), null], sheer: true });
}
