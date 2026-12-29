// Making somebody's body, a tenth of a second's work, away from the page's own thread. The same file is the worker
// and the way to ask it; where there's no worker the work is done on the spot.
import { bench, own, AWAKE } from "./sure.js";
import { fillBuild } from "../../shared/body.js";
import { Mesh } from "./mesh.js";
import { measure } from "./shape.js";
import { features, makeHead } from "./head.js";
import { makeHands } from "./hands.js";
import { makeClothes } from "./clothes.js";
import { makeHair, scalpMask } from "./hair.js";

/** Everything about a body that's plain data: its mesh, and what its builders found out for whoever moves it. */
export function body(asked, name) {
  const build = fillBuild(asked, name), m = measure(build, name), p = features(build, m.f, name), mesh = new Mesh();
  makeHands(mesh, m); const head = makeHead(mesh, m, p, scalpMask(build)), clothes = makeClothes(mesh, m, build), hair = makeHair(mesh, m, p, head, build, clothes);
  return { build, p, mesh: mesh.data(), clothes, hair, found: { joints: m.joints, hand: m.hand, sleeve: m.sleeve, fold: m.fold, land: head.land } };
}

const inWorker = typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope;
if (inWorker) self.onmessage = ({ data: { id, asked, name } }) => {
  try { const b = body(asked, name), m = b.mesh; self.postMessage({ id, b }, [m.index, m.position, m.aged, m.normal, m.agedNormal, m.bones, m.weights, m.tex, m.stuff].map((a) => a.buffer)); } catch (e) { self.postMessage({ id, error: String(e?.stack ?? e) }); }
};
if (inWorker) self.postMessage(AWAKE);

const work = inWorker ? null : bench(own("./maker.js", import.meta)); work?.wake(); // it has its files to fetch while everybody's own are coming
export const make = (asked, name) => work(() => ({ asked, name }), () => body(asked, name));
