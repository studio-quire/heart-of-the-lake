// Long earrings of gold and jade.
import * as v from "../../people/vec.js";

export default function earrings(S) {
  const { m, card } = S, at = m.ear;
  for (const g of [1, -1]) {
    const near = m.skin.reduce((a, q, i) => { const d = v.dist(q, [g * at[0], at[1], at[2]]); return d < a[0] ? [d, i] : a; }, [1e9, -1])[1];
    S.withSkin(near, () => { for (const [t, l] of [[0, [0, 1]], [1.57, [0]]]) card("ear", [g * (at[0] + 3), at[1] - 6, at[2] - 24], [g * Math.sin(1.2 + t), -Math.cos(1.2 + t), 0], 15, { dome: 0.06, levels: l }); });
  }
}
