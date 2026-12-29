// How much this device is asked to hold. A phone ends a page that takes too much memory, without a word to it, however quick its frames are: so a phone never climbs past what's set here, and one
// whose page has died comes back on a lighter footing by itself. (Claude Opus 5.6)
import { kind, phone, held, inside, visitor, tell as say } from "/world/far.js";
import { FIGURES, REACH, figured } from "/shared/figures.js";
export { kind, phone, held };

const Q = new URLSearchParams(location.search), said_ = document.querySelector('meta[name="lake-figures"]')?.content;
/** Whether far-off people are drawn as themselves here, and not as pegs (shared/figures.js). ?figures=yes or no asks for one or the other. */
export const figures = Q.has("figures") ? Q.get("figures") !== "no" : figured(REACH.includes(said_) ? said_ : FIGURES, held);

const OPEN = "lake.open", LIGHT = "lake.light", TRY = figures ? 3 : 2, WEEK = 6048e5; // TRY: BOTH TWO MORE WHENEVER A LIGHTER PAGE GOES UP, and everybody starts from the usual footing again; or phones that died stay at 6 or 3 whole bodies till their week is out
const kept = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* a private window */ } } };

// Every page that's open and looked at has a mark here. A phone looks at one page at a time, and one that's put away takes its mark off: so a mark found on opening is a page that ended without leaving.
// A computer may have two side by side, so there a mark counts only if nothing holds its lock, which goes with the page, a few seconds late.
const id = Math.random().toString(36).slice(2, 10), all = () => kept.get(OPEN) ?? {}, put = m => { const A = all(); if (m) A[id] = m; else delete A[id]; kept.set(OPEN, Object.keys(A).length ? A : null); };
const take = from => { const A = all(), gone = Object.keys(from).filter(k => A[k]).map(k => { const m = A[k]; delete A[k]; return m; }).sort((a, b) => b.at - a.at); kept.set(OPEN, Object.keys(A).length ? A : null); if (!gone[0]) return null; const { at, ...m } = gone[0]; return { ...m, gap: opened - at }; }, opened = Date.now(), found = visitor ? all() : {};
/** The page that ended here without leaving, on a phone, if one has: what its mark last said, and `gap`, how many ms ago. */
export const died = held && Object.keys(found).length ? take(found) : null;

// Which time today it has ended on this device: one that fails over and over is one device, and looked like many.
const nth = why => { if (why !== "died" && why !== "lost") return; const w = kept.get("lake.ends"), n = (w && Date.now() - w.t < 864e5 ? w.n : 0) + 1; kept.set("lake.ends", { n, t: Date.now() }); return n; };
const tell = (why, m) => say({ why, nth: nth(why), ...m });
const was = kept.get(LIGHT), now = Date.now(); let L = was?.v === TRY && now - was.t < WEEK ? was : { v: TRY, n: 0, times: [] };
/** Whether this browser has said this for its half already today: it's counted once (src/half.js). */
const had = why => { const w = kept.get("lake.halved") ?? {}; if (Date.now() - (w[why] ?? 0) < 864e5) return true; kept.set("lake.halved", { ...w, [why]: Date.now() }); return false; };
/** One step lighter from the next opening on. */
function lighter() { L = { v: TRY, n: Math.min(2, L.n + 1), t: Date.now(), times: [...(L.times ?? []), Date.now()].slice(-6) }; kept.set(LIGHT, L); }
const portraits = m => !!m?.fresh && !Q.has("new"); // it was the portraits that were too much, and those are given up for the storybook (folk.js), which it has held before: that comes back as it was
if (died) { tell("died", died); if ((!inside || died.gap < 180_000) && !portraits(died)) lighter(); }
else if (!held && Object.keys(found).length && navigator.locks) setTimeout(async () => { const live = new Set((await navigator.locks.query()).held.map(l => l.name)), m = take(Object.fromEntries(Object.entries(found).filter(([k]) => !live.has(OPEN + k)))); if (m) tell("died", m); }, 8000);
/** 0 as usual, 1 lighter, 2 the least there is. ?light=1 asks for one. */
export const light = Q.has("light") ? Math.min(2, +Q.get("light") || 0) : held ? L.n : 0;
/** Whether to go straight back ashore: they were, a moment ago, and it hasn't kept happening. */
export const straightBack = died?.ashore != null && died.gap < 180_000 && L.times.filter(t => now - t < 6e5).length < 3;

/** How many bodies are drawn whole, at most and at least, and how many more may keep theirs a while (`spare`); how much finer than the page's own pixels (`most`), and for a photograph; and whether
 *  a flight's own things are left out (`plain`). A whole body is about 3 MB, and 1.75 over 1.35 about 6: what everybody would see is little of what's saved, so the first step takes little of it.
 *  Without figures that look like people past them (figures.js) it's 14, as it was before those; with them whoever's in the picture comes first (guests.js, order), and fewer do. */
export const footing = !phone && !light ? null : [
  { bodies: figures ? [8, 5] : [14, 6], spare: 2, most: 1.75, photo: 2.25 }, { bodies: [6, 4], spare: 1, most: 1, photo: 1.5 }, { bodies: [3, 2], spare: 1, most: 1, photo: 1.35, plain: true }][light];

// Kept from the moment the page opens, and often: a page that's too heavy goes within seconds of coming ashore.
let how = () => ({}); const said = () => ({ seconds: Math.round((Date.now() - opened) / 1000), light, figures, ...how() }), write = () => visitor && put(document.hidden ? null : { at: Date.now(), ...said() });
if (visitor) { navigator.locks?.request(OPEN + id, () => new Promise(() => {})).catch(() => {}); write(); setInterval(() => document.hidden || write(), 2500); document.addEventListener("visibilitychange", write); addEventListener("pagehide", () => put(null)); addEventListener("pageshow", e => e.persisted && write()); }
// How phones fare altogether, for those that die to be counted against: how quick the pictures are once it's been looked at for half a minute. (That one opened: world/far.js.)
// And once more after two minutes ("still"), only while two kinds of people are held against each other (src/half.js): by then everybody's made, and what's left is what they cost to draw.
if (visitor) { let looked = 0; const each = setInterval(() => { if (document.hidden) return; looked++; if (looked === 12) tell("stayed", { ...said(), ...(how().half && { had: had("stayed") }) }); if (looked === 48) { clearInterval(each); if (how().half) tell("still", { ...said(), had: had("still") }); } }, 2500); }
/** What this page's mark says of it, from its first picture on. */
export function mark(say) { how = say; write(); }
/** The graphics card took the picture away. A phone does that to any page it has put away, so only one that was looked at says it was too heavy. */
export function lost() { tell(document.hidden ? "away" : "lost", said()); if (held && !document.hidden && !portraits(said())) lighter(); }
