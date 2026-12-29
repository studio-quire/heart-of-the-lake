// The seven instruments of the song stage, each on its own stand, turned to whoever comes in. (Claude Opus 5.6.)
import { V } from "../small/kit.js";
import { at } from "/shared/songstage.js";
const WOOD = [.30, .135, .065], DARK = [.115, .055, .040], PALE = [.66, .47, .27], BAMBOO = [.60, .44, .20], GOLD = [.74, .50, .19], IVORY = [.86, .82, .73], RED = [.44, .07, .045], BLACK = [.05, .032, .030];
export function stand(k, { inst, a, r }, { S, low }) {
  const [x, z] = at(a, r), n = low ? 7 : 12; k.frame(V(x, S.y, z), V(-Math.sin(a), 0, Math.cos(a)), V(-Math.cos(a), 0, -Math.sin(a))); const G = 1.24; for (const v of [k.x, k.y, k.z]) v.multiplyScalar(G);          // x along it, z toward the middle; a little larger than life, to be made out from the steps
  const w = (...p) => p, wood = col => ({ col, kind: 5 }), legs = (l, d, h) => { for (const e of [-1, 1]) { for (const s of [-1, 1]) k.bar([e * l, 0, s * d], [e * l * .96, h, s * d * .9], .05, .04, wood(RED)); k.bar([e * l, h * .45, -d], [e * l, h * .45, d], .035, .03, wood(RED)); } };
  // a long soundboard, bowed a little across its back
  const board = (L, W0, W1, h, thick, col) => { const o = (s, t) => { const q = -L + 2 * L * t, W = W0 + (W1 - W0) * t, u = s * 2 - 1; return k.w(q, h + thick * (1 - .75 * u * u), u * W); }; k.grid((s, t) => o(s, t), low ? 6 : 10, 6, { col, kind: 5 }); for (const s of [0, 1]) k.quad(...(s ? [[-L, h - thick * .5, W0], [L, h - thick * .5, W1], [L, h + thick * .25, W1], [-L, h + thick * .25, W0]] : [[L, h - thick * .5, -W1], [-L, h - thick * .5, -W0], [-L, h + thick * .25, -W0], [L, h + thick * .25, -W1]]).map(p => k.w(...p)), wood(col)); for (const s of [0, 1]) { const q = s ? L : -L, W = s ? W1 : W0; k.quad(...(s ? [[q, h - thick * .5, W], [q, h - thick * .5, -W], [q, h + thick * .5, -W], [q, h + thick * .5, W]] : [[q, h - thick * .5, -W], [q, h - thick * .5, W], [q, h + thick * .5, W], [q, h + thick * .5, -W]]).map(p => k.w(...p)), wood(DARK)); } };
  const strings = (count, L, W, h) => { for (let i = 0; i < count; i++) { const u = (i / (count - 1) * 2 - 1) * W; k.bar([-L, h, u], [L, h, u], .005, .005, { col: IVORY, kind: 2, noends: true }); } };
  const rest = h => { k.turned([0, 0, 0], [[.17, 0], [.17, .025], [.04, .06], [.024, .10], [.018, h]], n, wood(RED)); };
  if (inst === "qin") { board(.61, .10, .075, .60, .05, BLACK); strings(low ? 4 : 7, .60, .062, .652); legs(.44, .12, .575); for (let i = 0; i < 7; i++) k.ball([-.38 + i * .12, .646, .078], [.007, .004, .007], 6, 3, { col: IVORY, kind: 2 }); }
  else if (inst === "zheng") { board(.80, .165, .15, .62, .07, WOOD); strings(low ? 7 : 13, .78, .13, .712); legs(.56, .17, .59); for (let i = 0; i < (low ? 7 : 13); i++) { const u = i / (low ? 6 : 12) * 2 - 1; k.bar([-.25 + u * .34, .68, u * .13], [-.25 + u * .34, .715, u * .13], .018, .008, { col: IVORY, kind: 2 }); } }
  else { const base = { pipa: .42, erhu: .40, sheng: .62, xiao: .34, dizi: .87 }[inst]; if (inst !== "dizi") rest(base); else for (const e of [-1, 1]) { k.turned([e * .16, 0, 0], [[.09, 0], [.09, .025], [.02, .05], [.013, .86]], 8, wood(RED)); k.cord([[e * .16, .86, -.03], [e * .16, .84, 0], [e * .16, .87, .03]], .009, RED, { n: 4, sides: 4, kind: 5 }); }
    k.o = k.w(0, base, 0); held(k, inst, low); }
}
/** One of the five that are held, by itself: its foot at the origin of k's frame, y up along it (the dizi lies along x, its mouth-hole to -x), z the way it faces. On its stand here, and in somebody's hands (people/props.js). */
export function held(k, inst, low) {
  const n = low ? 7 : 12, wood = col => ({ col, kind: 5 }), ivory = { col: IVORY, kind: 2, noends: true };
  if (inst === "pipa") {
    k.grid((s, t) => { const W = .165 * Math.sin(Math.min(1, t * 1.02) ** .62 * Math.PI) ** .8 + .022 * t, A = s * Math.PI * 2; return k.w(Math.cos(A) * W, t * .52, Math.sin(A) * W * .30 + .02 - t * .05); }, n + 2, 9, { col: WOOD, kind: 5, round: true, flip: true }); k.bar([0, .48, -.02], [0, .82, -.05], .045, .035, wood(DARK)); k.bar([0, .82, -.05], [0, .92, -.12], .055, .03, wood(DARK));
    for (let i = 0; i < 4; i++) { const y = .75 + i * .035; k.bar([i % 2 ? .02 : -.02, y, -.05], [i % 2 ? .10 : -.10, y + .01, -.055], .014, .014, { col: IVORY, kind: 2 }); } for (let i = 0; i < 4; i++) k.bar([(i - 1.5) * .014, .08, .062], [(i - 1.5) * .009, .82, -.026], .004, .004, ivory); for (let i = 0; i < 6; i++) k.bar([-.03, .38 + i * .055, .030 - i * .012], [.03, .38 + i * .055, .030 - i * .012], .010, .010, { col: IVORY, kind: 2 });
  } else if (inst === "erhu") {
    k.bar([0, 0, -.06], [0, .82, -.02], .022, .022, wood(DARK)); k.cord([[0, .80, -.02], [0, .87, -.015], [0, .89, .05]], .012, DARK, { n: 5, sides: 5, kind: 5 }); k.grid((s, t) => { const A = s * Math.PI * 2, R = .052; return k.w(Math.cos(A) * R, .055 + Math.sin(A) * R, -.09 + t * .14); }, 6, 1, { col: WOOD, kind: 5, round: true }); k.grid((s, t) => { const A = s * Math.PI * 2, R = .052 * t; return k.w(Math.cos(A) * R, .055 + Math.sin(A) * R, .05); }, 6, 1, { col: [.52, .50, .40], kind: 2, round: true });
    for (const y of [.66, .74]) k.bar([0, y, -.10], [0, y + .01, .03], .016, .016, wood(DARK)); for (const e of [-1, 1]) k.bar([e * .006, .10, .055], [e * .006, .70, 0], .003, .003, ivory); if (!k.inHand) bow(k);
  } else if (inst === "sheng") {
    k.turned([0, 0, 0], [[.02, 0], [.095, .04], [.11, .10], [.10, .15], [0, .155]], n, { col: GOLD, kind: 3 }); k.bar([0, .07, .06], [0, .10, .19], .022, .022, { col: GOLD, kind: 3 }); const m = low ? 9 : 15; for (let i = 0; i < m; i++) { const A = i / m * Math.PI * 2, h = .30 + .20 * Math.abs(Math.cos(A * .5 + .2)); k.bar([Math.cos(A) * .058, .11, Math.sin(A) * .058], [Math.cos(A) * .050, .11 + h, Math.sin(A) * .050], .023, .023, { col: BAMBOO, kind: 5 }); } k.turned([0, .30, 0], [[.080, 0], [.083, .015], [.080, .03]], n, { col: GOLD, kind: 3 });
  } else {
    const up = inst === "xiao", P = up ? [[0, 0, 0], [0, .80, -.05]] : [[-.33, 0, 0], [.33, 0, 0]], c = [0, 1, 2].map(i => (P[0][i] + P[1][i]) / 2), at = t => [0, 1, 2].map(q => P[0][q] + (P[1][q] - P[0][q]) * t); k.cord([P[0], c, P[1]], up ? .017 : .014, up ? [.25, .12, .055] : BAMBOO, { n: 4, sides: 8, kind: 5 });
    for (let i = 0; i < 7; i++) { const p = at(.18 + i * .1); if (up) p[2] += .015; else p[1] += .012; k.ball(p, [.006, .006, .006], 5, 3, { col: BLACK, kind: 2 }); } for (const t of [.1, .5, .9]) { const p = at(t), q = [...p], a = up ? 1 : 0; p[a] -= .012; q[a] += .012; k.bar(p, q, .038, .038, { col: RED, kind: 2 }); }
  }
}
/** The erhu's bow, leaning against it. */
export function bow(k) { k.cord([[.07, .02, .03], [.13, .32, .05], [.12, .64, .03]], .006, BAMBOO, { n: 8, sides: 4, kind: 5 }); k.bar([.07, .025, .04], [.12, .635, .04], .012, .003, { col: IVORY, kind: 2, noends: true }); }
/** The bow by itself, in a hand: along x from where it's held. */
export function bowAlone(k) { k.cord([[-.05, .010, 0], [.30, .045, 0], [.66, .008, 0]], .006, BAMBOO, { n: 8, sides: 4, kind: 5 }); k.bar([-.02, 0, 0], [.65, 0, 0], .012, .003, { col: IVORY, kind: 2, noends: true }); }
