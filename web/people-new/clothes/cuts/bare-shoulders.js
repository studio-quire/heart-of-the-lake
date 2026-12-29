// A gown off the shoulders: a fold of the third word's silk round breast and arms, sleeves begun at the arm, an overskirt caught up in front, and a gauze shawl.
import { B } from "../../shape.js";
import { skirts } from "../skirts.js";
import { sleeves } from "../sleeves.js";
import { shawl } from "../shawl.js";
import { lerp, smooth, bump, TAU } from "../../../people/maths.js";
import { KIND } from "../../kinds.js";

export default {
  waist: 1.095, flare: 1.05, shawl: true, back: 0.030, thick: 0.024, under: 0.004,
  make(T) {
    const { mesh, m, k, waist, flatCut, form } = T, top = (a) => (1.292 + 0.012 * Math.cos(a) - 0.012 * smooth(1.4, 3.1, Math.min(a, TAU - a))) * k;
    skirts(T, { open: 1.35, ribbons: [3.6, 3.1] }); T.breast({ round: true });
    flatCut(14, 65, (r, c) => { const a = (c / 64) * TAU; return { a, y: lerp(top(a), waist - 0.02 * k, r / 13), out: 0.011 }; }, KIND.over, (t) => lerp(0.85, 1, smooth(0, 0.3, t)), [[1, 1], [2, 2], [5, 4]]);
    const sx = Math.abs(m.joints.armL[0]), limb = lerp(1, m.f.limb, 0.8);
    mesh.grid(7, 97, (r, c) => { // the fold, round breast and arms alike
      const a = (c / 96) * TAU, x = Math.abs(Math.sin(a)), side = Math.sin(a) > 0 ? "L" : "R", t = r / 6, arm = smooth(0.70, 0.97, x), w = 0.070 * k, y = top(a) + 0.014 * k - t * w - 0.012 * arm * k, b = form.at(y, a, 0.020 + 0.012 * Math.sin(t * Math.PI)), out = sx + (0.098 - 0.010 * t + 0.010 * Math.sin(t * Math.PI)) * limb;
      return { p: [lerp(b[0], Math.sign(b[0]) * out, arm), y, lerp(b[2], b[2] * 1.15 - 0.01, arm)], bones: [[B.chest, 1 - arm * 0.72], [B["arm" + side], arm * 0.52], [B["clav" + side], arm * 0.20]], kind: KIND.collar, tex: [a * 0.19, t, 0, 0.8 + 0.2 * Math.sin(t * Math.PI)] };
    }, { flip: true, steps: [[1, 1], [2, 2], [6, 4]] });
    T.sash(0.036); sleeves(T, { cut: "fallen" }); shawl(T);
  },
};
