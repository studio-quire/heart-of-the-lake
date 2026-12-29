// What's waited for, and for how long. Whatever a body needs (a file, a worker's answer, paint) can fail to come without a word, on any line and any machine; whoever waits for it here is told so, and does
// something else. A page put away does nothing meanwhile, and one that's held up can't see what has come: so what's counted is time somebody was looking and the page could move. (Claude Opus 5.6)
// Also read by the workers that make bodies, so nothing here may need the page.

const TICK = 250, waits = new Set(); let timer = null, last = 0, came = false;
function tick() {
  const t = performance.now(), d = globalThis.document?.hidden ? 0 : Math.min(t - last, TICK * 2), still = !came; last = t; came = false;
  for (const w of [...waits]) { if (w.needed && !w.needed()) continue; w.all += d; w.quiet = still ? w.quiet + d : 0; if (w.all >= w.most || w.quiet >= w.calm) { waits.delete(w); w.then(w.quiet < w.calm); } }
  if (!waits.size) { clearInterval(timer); timer = null; }
}
/** Something came, or got made: whoever waits for things to go quiet waits on. */
export const moved = () => { came = true; };
if (globalThis.document && globalThis.PerformanceObserver) try { new PerformanceObserver((l) => { if (l.getEntries().some((e) => (e.transferSize || e.encodedBodySize) && !e.name.includes("/api/"))) moved(); }).observe({ type: "resource" }); } catch { /* a browser that has none */ }
/** then(moving) once nothing at all has moved for `calm` seconds, or after `most` in any case (on a slow line one file waits its turn behind others, so its own silence says nothing). moving: whether things still were. needed(): whether it counts just now. */
export function patience(calm, most, then, needed = null) {
  const w = { calm: calm * 1000, most: most * 1000, then, needed, all: 0, quiet: 0 }; waits.add(w); if (!timer) { last = performance.now(); timer = setInterval(tick, TICK); timer.unref?.(); }
  return { stop() { waits.delete(w); } };
}
export const pause = (s) => new Promise((ok) => patience(s, s, ok));
/** What a promise gives, or, if that's longer than `most` seconds coming, nothing: it's gone on without. */
export const within = (p, most) => { let w; return Promise.race([p, new Promise((ok) => (w = patience(most, most, ok)))]).finally(() => w.stop()); };

/** again: told, if anybody listens, of each file that had to be asked for again. at: what the page's first body is waiting for, for whoever counts those that didn't come. */
export const heard = { again: null, at: "files" };
/** Files that will be wanted, asked for before whatever reads them is here itself: each is held till it's asked for. By fetch and not by a link's preload, whose files Chrome (159) cuts short, with "Failed to fetch",
 *  when they're taken hold of before they've all come: on a slow line that's most of them, and then nobody was whole for the whole visit. */
const early = new Map(), drop = new AbortController(); export const ahead = (urls) => { for (const u of urls) if (!early.has(u)) { const it = ask(u, (b) => b, { off: drop.signal, priority: "low" }); it.catch(() => {}); early.set(u, it); } };
/** None of them is wanted now. */
export const unwanted = () => { drop.abort(); early.clear(); };
/** A file, read(blob) and all. If nothing comes of it while nothing else does either, it's asked for again, past whatever the browser has kept of it, and whichever is here first is taken: the first may only be
 *  late. If it comes wrong, or cut short, it's asked for again too. `off`: a signal that nobody wants it now. */
export async function ask(url, read, { tries = 3, off = null, priority = "auto" } = {}) {
  const name = String(url), had = early.get(name); early.delete(name); const held = had ? await had.catch(() => null) : null; // or it's asked for as any other
  const c = new AbortController(), stop = () => c.abort(), signal = c.signal; off?.addEventListener("abort", stop); if (off?.aborted) stop(); let watch = null; const each = [];
  const once = async (n) => {
    if (n === 1 && held) return read(held); const mine = (each[n] = new AbortController()); each[n - 2]?.abort(); /* two at most at a time */ const r = await fetch(url, { signal: mine.signal, priority, ...(n > 1 && { cache: "reload" }) }); if (!r.ok) throw Error(String(r.status)); moved();
    const all = []; for (const from = r.body.getReader(); ;) { const { done, value } = await from.read(); if (done) break; all.push(value); moved(); }
    return read(new Blob(all, { type: r.headers.get("content-type") ?? "" }));
  };
  try {
    return await new Promise((yes, no) => {
      let n = 0, out = 0, why = null; const wrong = (e) => { why = e ?? why; if (signal.aborted || n >= tries && !out) no(Error(`${name.split("/").pop()}: ${why?.message ?? "it didn't come"}`)); };
      const next = () => { if (n > 0) heard.again?.(name); n++; out++; const k = n, w = (watch = patience(5, Infinity, () => (n > k ? null : n < tries ? next() : (out = 0, wrong())))); once(k).then((it) => { moved(); yes(it); }, (e) => { out--; w.stop(); if (n === k && n < tries && !signal.aborted) pause(0.4 * n).then(() => (n === k && !signal.aborted ? next() : null)); else { wrong(e); if (n >= tries && out > 0 && !signal.aborted) last(); } }); };
      const last = () => { watch?.stop(); watch = patience(5, Infinity, () => { out = 0; wrong(); }); }; // the last has failed, and one before it is still out, with nobody watching it any more
      signal.addEventListener("abort", () => wrong()); signal.aborted ? wrong() : next();
    });
  } finally { watch?.stop(); off?.removeEventListener("abort", stop); stop(); for (const a of each) a?.abort(); } // those still on their way aren't wanted
}

/** Where a worker's script is, of the same version as the page (tools/versions.mjs): own("./maker.js", import.meta). A browser too old to say has the latest. */
export const own = (url, meta) => { try { return meta.resolve(url); } catch { return new URL(url, meta.url); } };
/** Work done in a worker of its own: bench(url) gives work(message, here), and work.rest(). message(fresh): what to post, with `fresh` a set that's empty for each new worker; here(): the same done on the page, which is what
 *  comes of it if the worker can't start or is five seconds without an answer. It may be only slow to begin (seventy small files, each asked after on a bad line), so it's kept, and used again once it
 *  has answered anything; after twenty it's given a second go, which asks for its files anew, and after that everything's done here. Once it has said it's begun (AWAKE) it's only busy, and is waited for twice as long: on a slow laptop a body made here is a
 *  stop of one to ten seconds, just when the lake has come up, and the worker is at the same body meanwhile. wake(): has it begin before there's anything to ask. */
export const AWAKE = "awake";
export function bench(url) {
  let worker = null, sent, left = 2, count = 0, behind = null, awake = false; const waiting = new Map(), caughtUp = () => { behind?.stop(); behind = null; };
  const over = () => { caughtUp(); left--; worker.terminate(); worker = null; const all = [...waiting.values()]; waiting.clear(); for (const w of all) { w.watch.stop(); setTimeout(w.here); } };
  const begin = () => {
    if (worker || left < 1 || typeof Worker === "undefined") return; try { worker = new Worker(url, { type: "module" }); } catch { left = 0; return; } const mine = worker; sent = new Set(); awake = false;
    worker.onmessage = ({ data }) => { if (mine === worker) caughtUp(); if (data === AWAKE) { if (mine !== worker) return; awake = true; moved(); for (const w of waiting.values()) { w.watch.stop(); w.watch = w.waits(); } return; } const w = waiting.get(data.id); if (!w) return; waiting.delete(data.id); w.watch.stop(); moved(); data.error ? w.no(Error(data.error)) : w.yes(data.b); }; worker.onerror = (e) => { e.preventDefault?.(); if (mine === worker) over(); };
  };
  const work = (message, here) => {
    begin(); if (!worker || behind) return Promise.resolve().then(here);
    return new Promise((yes, no) => { const id = ++count, at_ = () => { try { yes(here()); } catch (e) { no(e); } }; worker.postMessage({ id, ...message(sent) }); const waits = () => patience(awake ? 10 : 5, awake ? 10 : 5, () => { if (!worker || !waiting.delete(id)) return; behind ??= patience(15, 15, () => worker && over()); setTimeout(at_); }); waiting.set(id, { yes, no, here: at_, waits, watch: waits() }); });
  };
  return Object.assign(work, { wake: begin, rest() { caughtUp(); worker?.terminate(); worker = null; left = 0; } });
}
