// The Tuesday Bell on the page (the sound itself: shared/bellsound.js, which has its own lake and hills round it). Each pull is reckoned anew, so no two are alike, and there's nothing to fetch; nobody hears it but whoever pulled. (Claude Opus 5.6.)
import { played } from "/shared/bellsound.js"; import { own } from "/people/sure.js";

const RATE = 24000, LOUD = 2.6, BEFORE = 0.12;
/** How long before the first beat it wants to be told, in ms: what comes before the stroke, and a pair of wireless earbuds. */
export const LEAD = 250;
// Reckoned by a worker, and here only if there's none to be had, or it hasn't answered in a second and a half; and then it isn't asked again, or every pull would be that late. It's sent home after half a minute with nothing to do.
let worker = null, none = false, n = 0, rest = 0; const waiting = new Map();
const give = (id, x) => { waiting.get(id)?.(x); waiting.delete(id); }, gone = () => { worker?.terminate(); worker = null; for (const id of [...waiting.keys()]) give(id, null); };
async function sound(strokes, how) {
  if (!none && typeof Worker !== "undefined") {
    try { if (!worker) { worker = new Worker(own("./bellwork.js", import.meta), { type: "module" }); worker.onmessage = ({ data }) => give(data.id, data); worker.onerror = e => { e.preventDefault(); none = true; gone(); }; } } catch { none = true; }
    if (worker) { const id = ++n, x = await new Promise(ok => { waiting.set(id, ok); worker.postMessage({ id, strokes, rate: RATE, how }); setTimeout(() => { if (waiting.has(id)) { none = true; gone(); } }, 1500); }); clearTimeout(rest); rest = setTimeout(gone, 30_000); if (x) return x; }
  }
  return played(strokes, RATE, how);
}
/** Reckons it, and gives what plays it: play(from), from being performance.now() of the first beat. The beat's chosen only once it's reckoned: with a time set beforehand, a phone wasn't ready by then, nor anybody at their first pull
(these files are fetched for it), and the first stroke was cut off. strokes: as score() has them. at: whose cord was pulled, which is the near one. */
export async function reckon(d, strokes, { at, lasts }) {
  const c = d.c, { L, R } = await sound(strokes, { seed: 1 + Math.floor(Math.random() * 1e6), lasts, before: BEFORE, at }), b = c.createBuffer(2, L.length, RATE), s = c.createBufferSource(), g = c.createGain(); b.copyToChannel(L, 0); b.copyToChannel(R, 1); s.buffer = b; g.gain.value = LOUD; s.connect(g).connect(d.near); s.onended = () => { s.disconnect(); g.disconnect(); };
  return from => { const wait = (from - performance.now()) / 1000 - BEFORE - (c.outputLatency ?? 0); s.start(c.currentTime + Math.max(0, wait), Math.max(0, -wait)); };
}
