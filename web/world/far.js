// What this device is, and how far whoever opened the page gets with it: each step told once as it's reached, so that a page which goes without a word has still said how far it came. It tells the kind of device, and whether somebody has been here before in this browser; nothing of who. It's the page's first script, with no others to wait for. (Claude Opus 5.6.)
const Q = new URLSearchParams(location.search), ua = navigator.userAgent;
export const kind = /iPhone|iPod|iPad/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1 /* what an iPad says it is */ ? "iPhone" : /Android/.test(ua) ? "Android" : "other";
// held: a device whose pages can die for want of memory. An iPad is one, but has a computer's footing till it happens there.
export const phone = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 900, held = phone || kind === "iPhone";
// Inside another app the page may go with the app's window, with no goodbye, and look as if it had died: told apart, and only taken for a death if it's opened again at once.
export const inside = kind !== "other" && /Twitter|FBAN|FBAV|Instagram|Line\/|MicroMessenger|; wv\)/.test(ua) || kind === "iPhone" && !/Safari\//.test(ua);
/** Somebody looking, and not one of the lake's own browsers. */
export const visitor = !["photo", "sight", "tool", "eyes"].some(k => Q.has(k));
const been = () => { try { return !!localStorage.getItem("lake.me") || (localStorage.getItem("lake.selves") ?? "[]") !== "[]"; } catch { return false; } }, again = been();

export const tell = body => fetch("/api/ended", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: kind === "other" && held ? "phone" : kind, inside, ...body }), keepalive: true }).catch(() => {});

// A coin tossed once for each browser and kept: half have a thing one way and half the other, at the same hours, so that a count can tell what it does; two evenings beside
// each other differ by more than anything we change. "met": whom you'll be is one card and not a form (ui/dress.js). "calm": the first moments ashore have less over them (ui/ui.js). "folk": everybody's drawn the new way, while the switch says half of computers (world/folk.js; counted apart, by src/half.js). ?met=yes or no asks for one side. A browser a program is driving,
// an agent's or our own tools', has everything as it was and is counted in neither half.
const COINS = ["met", "calm", "folk"], kept = (() => { try { return JSON.parse(localStorage.getItem("lake.coins")) ?? {}; } catch { return {}; } })(), tossed = Object.fromEntries(COINS.map(k => [k, kept[k] ?? Math.random() < 0.5]));
export const tried = visitor && !navigator.webdriver, coin = k => (Q.has(k) ? Q.get(k) !== "no" : tried && tossed[k]);
if (tried && COINS.some(k => !(k in kept))) try { localStorage.setItem("lake.coins", JSON.stringify(tossed)); } catch { /* a private window: tossed again next time */ }

// Seconds it has been looked at since it was asked for. An app may open a page before anybody has touched its link: that one is hidden, and its clock begins when it's shown.
let had = 0, from = document.hidden ? null : 0; const looked = () => (had + (from === null ? 0 : performance.now() - from)) / 1000, told = new Set(); let drawn = Infinity;
/** They've got as far as this: "drawn" the first picture, "choosing" who to be, "ashore", "walked" a few steps; and how that went: "entered" (ready to go, on the card), "shut" it, "altered" themselves soon after coming ashore, "spoke",
 *  "missed" (below). "gone": put away or left, once ashore; a page that dies never says so, so among iPhones in a browser of their own, those ashore and never gone are about those that died. */
export function far(step, more) {
  if (!visitor || told.has(step)) return; told.add(step); if (step === "drawn") more = { seconds: drawn = looked() }; if (step === "walked" || step === "spoke") more = { seconds: ashoreFor() };
  tell({ why: "far", step, again, ...(tried && !COINS.some(k => Q.has(k)) && { coins: COINS.filter(coin) }), ...more }); if (step !== "ashore") return; landed = looked(); document.addEventListener("visibilitychange", () => document.hidden && far("gone")); addEventListener("pagehide", () => far("gone"));
}
let landed = null, came = 0; const ashoreFor = () => (landed === null ? 0 : looked() - landed);
/** A press of theirs that came to nothing, in their first two minutes ashore: a tap on nowhere, a way that couldn't be walked, something the lake wouldn't do. */
export function missed() { if (landed === null || ashoreFor() > 120) return; came++; if (came === 1) far("missed"); if (came === 3) far("missed thrice"); }
/** They've dressed or named themselves anew, within three minutes: so the card hadn't given them somebody they were content to be, or they hadn't seen that they could choose. */
export const altered = () => { if (landed !== null && ashoreFor() < 180) far("altered"); };
/** Seconds it's been looked at. */
export const lookedAt = looked;
if (visitor) {
  if (!document.hidden) told.add("seen"); far("opened", { seen: !document.hidden });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { from ??= performance.now(); far("seen"); } else if (from !== null) { had += performance.now() - from; from = null; } });
  for (const [step, s] of [["four", 4], ["twelve", 12]]) { const wait = setInterval(() => { if (looked() < s) return; clearInterval(wait); far(step, { drawn: drawn <= s }); }, 250); } // still looking after so long, and whether there was a picture by then
}
