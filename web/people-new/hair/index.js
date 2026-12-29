// Ways of wearing hair, and beards. A style is a file in styles/: a function given Hair (kit.js) for the head it's on, which lays it.
//   falls: how long the loose of it is, metres, on the net that swings (nets.js, HAIR); none for hair that's all up, or short.
//   net: where the net is let go and how wide (net.js), if not low on the back of the head. bare: no hair painted on the scalp either. least: straight hair won't do for it.
//   with: what the function's given besides.
import { Hair } from "./kit.js";
import { KINDS, kindOf } from "./ways.js";
export { kindOf };
import { hairNet, TOP } from "./net.js";
import { HAIR } from "../nets.js";
import { setBeard } from "./beard.js";
import piled from "./styles/piled.js";
import halfUp from "./styles/half-up.js";
import loose from "./styles/loose.js";
import cornrows from "./styles/cornrows.js";
import cropped from "./styles/cropped.js";
import lowKnot from "./styles/low-knot.js";
import topknot from "./styles/topknot.js";
import crownBraid from "./styles/crown-braid.js";
import longBraid from "./styles/long-braid.js";
import highTail from "./styles/high-tail.js";
import twoBraids from "./styles/two-braids.js";
import twinLoops from "./styles/twin-loops.js";
import waves from "./styles/waves.js";
import fringe from "./styles/fringe.js";
import swept from "./styles/swept.js";
import locs from "./styles/locs.js";
import bald from "./styles/bald.js";
import curls from "./styles/curls.js";
import cloud from "./styles/cloud.js";
export { setBeard };

/** A braid's net: narrow, and as wide below as above. */
const BRAID = { top: (u) => [-u * 40, 146 - 6 * u * u, -52], wide: [40, 40] };
const WIDE = { top: (u) => [-u * 87, 164 - 90 * u * u, 2 - 8 * u * u], wide: [90, 140] }; // from ear to ear, over the edge of what's combed down
const HALF = { top: (u) => [-u * 78, 138 - 42 * u * u, -56 + 8 * u * u], wide: [80, 134] };
const ROWS = { top: (u) => [-u * 56, 141 - 34 * u * u, -30] }; // from where the rows end, and clear of a collar: let go at the nape, the plaits went down inside it
const TAIL = { top: (u) => [-u * 44, 184 - 8 * u * u, -20], wide: [60, 60] }; // from behind the head, where the tail has turned over
/** Every style that can be chosen, and what stands in for it till it's made (choices.js). */
export const STYLES = {
  "half up": { make: halfUp, falls: 0.88, net: HALF },
  loose: { make: loose, falls: 0.95, net: WIDE }, cornrows: { make: cornrows, falls: 0.80, net: ROWS }, cropped: { make: cropped }, cloud: { make: cloud }, "high tail": { make: highTail, falls: 1.0, net: TAIL }, "twin loops": { make: twinLoops, falls: 0.88, net: HALF }, "long braid": { make: longBraid, falls: 0.92, net: BRAID }, "two braids": { make: twoBraids }, waves: { make: waves, least: "waving", falls: 0.98, net: WIDE }, fringe: { make: fringe, falls: 0.95, net: WIDE }, locs: { make: locs, falls: 0.90, net: { ...WIDE, wide: [84, 128] } },
  topknot: { make: topknot }, "low knot": { make: lowKnot }, "crown braid": { make: crownBraid }, swept: { make: swept }, curls: { make: curls }, bald: { make: bald, bare: true },
  // ours, and nobody can choose them by name
  piled: { make: piled, falls: 0.88 }, "piled high": { make: piled, with: { fall: false, puff: 1.35, big: 1.12 } },
};
export const BEARDS = {
  none: { make() {} }, shadow: { make() {} }, // a shadow's only paint
  full: { make: setBeard }, moustache: { make: setBeard }, trimmed: { make: setBeard }, long: { make: setBeard },
};

/** Hair for somebody. Gives { L, net }: the head it's on, which knows where its knot or tie is (jewels/seat.js), and the net the loose of it hangs on, or null. kind: straight to
 *  coiled (kindOf). veiled: there'll be a veil, which wants a net whatever the style. */
export function setHair(mesh, m, face, head, style, seed, kind, lies, veiled) {
  const L = new Hair(mesh, m, face, head, seed), own = style.net ?? {}, slim = veiled && own.wide?.[0] < 80 && own.top(0), net = slim ? { top: (u) => [-u * 100, slim[1] - 60 * u * u, slim[2]], wide: [120, 120] } : own, // a veil is wider than a braid or a tail
     falls = style.falls ?? (veiled ? 1.05 : 0); Object.assign(L, { of: KINDS[kind === "straight" && style.least || kind], lies, falls: style.falls, top: style.falls ? net.top ?? TOP : VEIL.top }); m.on = L.on; if (falls) L.row = (falls * m.k) / (HAIR.rows - 1); if (net.wide && net.wide[0] === net.wide[1]) L.across = (net.wide[0] * 1.07e-3 * 2) / (HAIR.cols - 1);
  style.make(L, style.with); const low = !style.falls && L.knot && L.knot.N[2] < 0.3; if (low) L.top = LOW.top; return { L, net: falls ? hairNet(m, L.on, { long: falls, lies, ...(style.falls ? net : low ? LOW : VEIL) }) : null };
}
/** A veil's own net, over hair that's all up. */
const VEIL = { top: (u) => [-u * 84, 158 - 70 * u * u, -20], wide: [96, 165] }, LOW = { top: (u) => [-u * 84, 206 - 110 * u * u, -58], wide: [96, 165] };
