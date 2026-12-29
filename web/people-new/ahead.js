// What the next few in line will wear, fetched while somebody before them is being made: bodies are made one at a time (Guests.bodies), and one whose face wasn't here waited a trip over the network for it, on a page where some
// fifteen of twenty-six do. One face at a time, in the order of the line, and none is begun on while anybody's body waits for files of its own: so on a slow line what's wanted now shares it with one face at most.
import { PHONE } from "../people/mesh.js";
import { borrow, giveBack } from "./load.js";
import { wear } from "./weave/figures.js";
import { plan } from "./make.js";

const MOST = PHONE ? 1 : 4, LAPSE = 10_000; // MOST: how many ahead; a face is 3 MB of a phone's card and 11 at a desk. LAPSE: ms after which nobody seems to be coming
const held = new Map(); // each face by its file, borrowed for the line: one that nobody had borrowed would count as left behind (giveBack), and be let go of before it's worn
let line = [], waiting = 0, going = false, clock = null;

/** next: whoever comes after the one that's just been begun on, the soonest first, each as makePerson is asked. Whatever was held for anybody who's no longer among them is given back. */
export function soon(next) {
  line = next.slice(0, MOST).map((q) => ({ file: plan(q.build, q.name).made.face.file, wearing: q.wearing })); const files = new Set(line.map((x) => x.file));
  for (const [file, face] of held) if (!files.has(file)) { held.delete(file); face.then((f) => f && giveBack(f)); }
  clearTimeout(clock); if (line.length) clock = setTimeout(soon, LAPSE, []); go();
}
async function go() {
  if (going) return; going = true;
  for (let x; !waiting && (x = line.shift()); ) try { if (!held.has(x.file)) held.set(x.file, borrow(x.file).catch(() => null)); /* they'll ask again when it's their turn */ await held.get(x.file); if (!waiting) await wear(x.wearing); }
    catch (e) { console.warn("ahead:", e?.message ?? e); } // or somebody who can't be dressed would end it for everybody after them
  going = false;
}
/** Files that a body being made is waiting for: nothing more is fetched ahead till they're here. */
export const first = (files) => { waiting++; return files.finally(() => { waiting--; go(); }); };
