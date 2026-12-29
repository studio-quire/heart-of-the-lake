// Making somebody's body, some fifty milliseconds' work, away from the page's own thread, so that nothing stops when a guest arrives. The same file is the
// worker and the way to ask it; where there's no worker it's done on the spot. Nothing here or in what it imports may need three.js or the page.
import { bench, own, AWAKE } from "../people/sure.js";
import { fillBuild } from "../../shared/body.js";
import { chosen } from "./choices.js";
import { measure } from "./shape.js";
import { form } from "./form.js";
import { Mesh } from "./mesh.js";
import { setHead, settle, theirs, SPARE } from "./faces/index.js";
import { setHands, setRings } from "./hands/index.js";
import { setHair, kindOf } from "./hair/index.js";
import { surface } from "./hair/lie.js";
import { setJewels } from "./jewels/index.js";
import { dress } from "./clothes/index.js";

const FULL = { slight: -0.3, lean: 0.1, willowy: 0, middling: 0.3, athletic: 0.5, curved: 0.3, sturdy: 0.9, broad: 1, soft: 0.9, ample: 1.3 };
/** What was asked for, whole, and what makes each of it. */
export function plan(asked, name) { const build = fillBuild(asked, name); const made = chosen(build, asked.as); made.face = theirs(made.face, build); return { build, made }; }

/** Everything about a body that's plain data: its mesh, and what its makers found out for whoever moves it. head, hand, face: parts/ as load.js reads them. */
export function body({ asked, name }, { head, hand, face }) {
  const { build, made } = plan(asked, name), m = measure(build, name, face), mesh = new Mesh(), { cut } = made;
  setHead(mesh, m, face, head, cut.under, SPARE[made.face.file]); setHands(mesh, m, hand, (FULL[build.figure] ?? 0) + ((build.bones ? build.bones === "strong" : build.beard !== "none") ? 0.5 : 0)); setRings(mesh, m, hand);
  const shape = form(mesh, m, head); settle(mesh, m, head, shape); const clothes = dress(mesh, m, hand, shape, cut, made.shoes), lies = surface(mesh, m); // hair last, as it lies on all the rest
  const strand = asked.as?.strand ?? kindOf(build), { L, net: hair } = setHair(mesh, m, face, head, made.hair, name, strand, lies, made.ornament.veil); made.beard.make(mesh, m, face, head, made.beard.is, name, { lies, strand });
  setJewels(mesh, m, hand, made.ornament, made.jewels, { L, form: shape }, name);
  clothes.gauzy ||= !!made.ornament.veil; // or it's only drawn while water sleeves are out (person.js)
  return { mesh: mesh.data(), clothes, hair, found: { joints: m.joints, hand: m.hand, sleeve: m.sleeve } };
}

const inWorker = typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope, KEPT = { faces: {} };
if (inWorker) self.onmessage = ({ data: { id, ask, file, more } }) => {
  try { if (more.head) Object.assign(KEPT, { head: more.head, hand: more.hand }); if (more.face) KEPT.faces[file] = more.face; const b = body(ask, { ...KEPT, face: KEPT.faces[file] }); self.postMessage({ id, b }, Object.values(b.mesh).filter(ArrayBuffer.isView).map((a) => a.buffer)); } catch (e) { self.postMessage({ id, error: String(e?.stack ?? e) }); }
};
if (inWorker) self.postMessage(AWAKE);

const work = inWorker ? null : bench(own("./maker.js", import.meta)); work?.wake(); // it has its files to fetch while everybody's own are coming
/** parts: { head, hand, face }; file: which face that is. Each goes to a worker once. */
export const make = (ask, parts, file) => work((sent) => { const more = {}; if (!sent.size) Object.assign(more, { head: parts.head, hand: parts.hand }); if (!sent.has(file)) { more.face = parts.face; sent.add(file); } return { ask, file, more }; }, () => body(ask, parts));
/** Nobody else is wanted of it: the worker goes, with all it was told. */
export const rest = () => work.rest();
