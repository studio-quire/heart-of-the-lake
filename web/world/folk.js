// Which people this page draws. The lake says (shared/people.js), and a device that can't hold the new ones has the ones before them from then on, by itself: when the graphics card has taken the
// picture away, when a phone's page has died while it was being looked at (a phone that runs out of memory shuts it without a word), or when it says it has 2 GB or less.
// Where both can be had, somebody may choose in the Menu (ui/faces.js), and that's kept here and goes before the lake's word and the coin. ?new and ?old ask for one or the other, whatever's said, chosen or kept. When the lake says "half", a computer goes by its browser's coin, and says which side it's on with how it fares, whatever it came to draw.
import { PEOPLE, WAYS, drawnOn, either } from "/shared/people.js";
import { phone, held, kind, figures, died, lost, mark } from "/world/footing.js";
import { coin, tried, inside, visitor as somebody } from "/world/far.js";
import { patience, pause, within, ask, ahead, unwanted, moved, heard } from "/people/sure.js";

const Q = new URLSearchParams(location.search), GIVEN = "lake.people", LOST = "lake.lost", AGAIN = "lake.redrawn", ANEW = "lake.anew", CHOSEN = "lake.faces", LIGHT = 2; // LIGHT: one more, when the new ones have been made lighter, and everybody tries them again
const box = (s) => ({ get(k) { try { return JSON.parse(s().getItem(k)); } catch { return null; } }, set(k, v) { try { v === null ? s().removeItem(k) : s().setItem(k, JSON.stringify(v)); return true; } catch { return false; } } }), kept = box(() => localStorage), here = box(() => sessionStorage);
const asked = Q.has("new") ? "new" : Q.has("old") ? "old" : null, said = document.querySelector('meta[name="lake-people"]')?.content, way = WAYS.includes(said) ? said : PEOPLE;
/** Whether there's anything to choose here, for somebody looking: a guest's own eyes (?eyes) see as the lake has it. */
export const offered = somebody && either(way);
/** What was chosen in the Menu on this device, "new" or "old", or null. */
export const chosen = () => { const k = kept.get(CHOSEN); return k === "new" || k === "old" ? k : null; };
const choice = offered ? chosen() : null, side = way === "half" && !held && !asked && !choice /* whoever has chosen is in neither half */ ? (coin("folk") ? "new" : "old") : null, wanted = asked ?? choice ?? drawnOn(way, held, side);
/** Which half this browser is counted in while it's tried on half, or null. One a program is driving is in neither, and nor is one that was asked for its side (?folk=yes). */
export const half = tried && !Q.has("folk") ? side : null;
const visitor = !["photo", "sight", "tool"].some((k) => Q.has(k)); // the lake's own browsers draw what they're told

/** So that the lake doesn't send the new ones' files ahead to a device that won't use them, and does to a phone that has chosen them (src/index.js, front). null: it's as the lake has it. */
const jar = (k) => { document.cookie = `lake-people=${k ?? "old"}; path=/; samesite=strict; max-age=${k ? 31536000 : 0}`; };
/** From now on this device has the people before. why: "lost", "died" or "small". */
function give(why) { kept.set(GIVEN, { v: LIGHT, why }); jar("old"); say({ why }); }
const say = (x) => fetch("/api/plainly", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(x), keepalive: true }).catch(() => {});
function decide() {
  if (choice === "old" && !asked) jar("old"); // it runs out in a year
  if (wanted === "old" || asked || !visitor) return wanted;
  if (kept.get(GIVEN)?.v === LIGHT) return "old"; if (choice === "new") jar("new"); else if (/lake-people=/.test(document.cookie)) jar(null);
  const why = phone && navigator.deviceMemory <= 2 && choice !== "new" /* they've asked to see for themselves */ ? "small" : died?.fresh && (!inside || died.gap < 180_000) /* a phone or a tablet, with the new ones on: a page that died as it was before says nothing of them */ ? "died" : null; if (!why) return "new";
  give(why); return "old";
}
/** "new" or "old": which the page draws. It may go from the first to the second while the page is open (always). */
export let folk = decide();
// Chosen in the Menu on a phone that keeps nothing: it's for this opening alone. If the page dies of it nothing can say so, and whatever opens it again, the browser by itself or they, would have them over and over.
if (Q.get("new") === "once") { const u = new URL(location.href); u.searchParams.delete("new"); history.replaceState(history.state, "", u); }
mark(() => ({ fresh: folk === "new", half })); // from the first moment, till main.js has more to say: a phone that died while they were being made said nothing of it, so it tried them again every time, and was counted as one with today's
// again: today's once more, under another name (tools/build.mjs). A script that never comes can't be asked for a second time under its own, and most of today's are also the new ones'.
const FILE = { new: "/people-new/person.js", old: "/people/person.js", again: "/people.again/person.js" }; // each is named ahead by tools/build.mjs, and only the one that's wanted is left in the page (src/index.js)
const bring = (f) => import(FILE[f]).then((m) => m.makePerson);
/** What the new ones are made of, named in the page (tools/build.mjs), is on its way while their scripts are. */
const sendAhead = () => ahead([...document.querySelectorAll("link[rel=ahead]")].map((l) => l.href));
/** Why the people couldn't be brought, if they couldn't. */
export let trouble = null;
const missed = (e) => { trouble = String(e?.message ?? e); console.warn("people:", trouble); return null; };
export const people = () => (folk === "new" && sendAhead(), bring(folk)).catch((e) => { missed(e); return folk === "new" ? bring("old") : null; }).catch(missed);

/** People for a page somebody's looking at, so that there's always somebody: { make, ready }. The first body is made of the people this page draws; if nothing of it has moved for seven seconds, or it's
 *  fifteen in all, today's are begun on beside them, and then today's once more by another name. Whoever has a body first, that's who everybody is from then on, and the rest is let go of. It says nothing
 *  of the device, so the next page tries the new ones again. dress: what's done to a makePerson for this page. ready: kept once anybody's files are in, or none are to be had. as(): the key of whoever's ashore. busy(): whether there's something before them that beginning anew would take away. */
export function always(dress, as = () => null, busy = () => false) {
  const ways = folk === "new" ? ["new", "old", "again"] : ["old", "again"], come = new Map(), asking = new Set(), first = folk; let open = 0, sure = null, clock = null, bad = 0, there, late = null; const ready = new Promise((ok) => (there = ok));
  if (visitor) heard.again = () => { heard.again = null; say({ why: "again" }); };
  const missing = () => asking.size > 0 || !come.get(ways[open - 1])?.in; // before the lake can be seen nobody asks for a body, and then only the files are waited for
  /** One more way. */
  function widen(slow = false) {
    clock?.stop(); if (sure) return; if (open) late ??= { at: heard.at, slow }; const k = ways[open++]; if (!k) { there(); if (visitor) { say({ why: "nobody", at: heard.at, kind }); anew(() => !sure, as, busy); } return; } if (k !== first) console.warn(`people: nobody yet (${heard.at}), so today's are tried`);
    const way = { in: false, make: bring(k).then((make) => { way.in = true; moved(); if (heard.at === "files") heard.at = "parts"; there(); return dress(make); }) }; come.set(k, way); way.make.catch((e) => { missed(e); if (ways[open - 1] === k) widen(); });
    clock = patience(...(k === first ? [7, 15] : [5, 10]), widen, missing); for (const q of asking) q.by(k);
  }
  function settle(k) {
    if (sure) return; sure = k; clock?.stop(); if (k === first) return; if (visitor) say({ why: "late", ...late, of: first, kind, figures, half }); if (first === "new") { folk = "old"; unwanted(); come.get("new").make.then(() => Promise.all(["load", "make"].map((n) => import(`/people-new/${n}.js`)) /* named by pieces, so that they aren't asked for ahead with the page's own: tools/build.mjs */)).then(([load, make]) => { load.forget(); make.rest(); }).catch(() => {}); }
  }
  /** One body, by the way that's settled on; thirty seconds is longer than any of its own waits, and then it's refused, whatever holds it. */
  const one = async (k, q) => { const work = come.get(k).make.then((m) => m(q)); const p = await within(work, 30); if (p) return p; work.then((late) => late.dispose?.(), () => {}); throw Error("it was too long coming"); };
  const make = (q) => sure ? one(sure, q) : new Promise((yes, no) => {
    let on = 0; const me = { by(k) { on++; come.get(k).make.then((m) => m(q)).then((p) => { if (sure && sure !== k) { p.dispose?.(); me.end.stop(); if (asking.delete(me)) one(sure, q).then(yes, no); } else { settle(k); me.end.stop(); asking.delete(me) ? yes(p) : p.dispose?.(); } }, (e) => {
      on--; if (sure && sure !== k) { me.end.stop(); if (asking.delete(me)) one(sure, q).then(yes, no); return; } if (come.get(k).in && !sure && ++bad > 2 && ways[open - 1] === k) widen(); if (!on && asking.delete(me)) { me.end.stop(); no(e); } // one that can't be made may be only that one: three, and it's all of them
    }); }, end: patience(30, 30, () => asking.delete(me) && no(Error("it was too long coming")), () => !!sure) }; asking.add(me); for (const k of come.keys()) me.by(k);
  });
  make.soon = (next) => sure && come.get(sure).make.then((m) => m.soon?.(next)); // whoever's next in line, for the people who fetch something for each. Not till it's settled who they are: the first body has the line to itself
  if (first === "new") sendAhead(); widen(); return { make, ready };
}

/** Nobody could be had in any way, as when a line goes dead in the middle of it all: scripts that were on their way then never come. Once files do again the page is begun anew, unless there's somebody by then,
 *  or words half written that would be lost, or a panel open (where to turn, for somebody who may mean their own life, is one; a key told once another); and not twice in ten minutes. */
async function anew(still, as, busy) {
  while (still()) {
    await pause(4); if (!await ask("/people/person.js?" + Date.now(), () => true, { tries: 1 }).catch(() => false) || !still() || document.hidden || busy() || [...document.querySelectorAll("input, textarea")].some((e) => e.value)) continue;
    if (Date.now() - (here.get(ANEW) ?? 0) < 6e5 || !here.set(ANEW, Date.now())) return; here.set(AGAIN, { as: as(), quietly: true }); return location.reload();
  }
}

/** Whether this device was given the ones before because it couldn't hold the new. */
export const couldnt = () => kept.get(GIVEN)?.v === LIGHT;
/** Kept from now on; the page has them when it's next opened (openAgain). The new ones on a device that couldn't hold them are tried once more, and if it can't, it's given the ones before as anybody's is: that goes before what's chosen. */
export function choose(k) {
  const had = chosen(), once = couldnt(); kept.set(CHOSEN, k); if (k === "new") kept.set(GIVEN, null); jar(k); if (tried && had !== k) say({ why: "chose", to: k, had, from: folk, held, ...(once && { couldnt: true }) });
}
/** That somebody has had the choice in front of them, once for each browser: how many chose says little without it (src/faces.js). */
export function shown() { if (!tried || chosen() || couldnt() || kept.get(CHOSEN + ".shown")) return; if (kept.set(CHOSEN + ".shown", 1)) say({ why: "offered", from: folk, held }); }
/** Whether a page opened again would know anything of this one: with storage shut off it wouldn't, and whoever's ashore would be nobody, with no key. */
export const carries = () => here.set(AGAIN, {}) && here.set(AGAIN, null);
/** The page once more, with whom they've chosen. with_: what's to be put back as it was (begunAgain). */
export function openAgain(k, with_) {
  here.set(AGAIN, { ...with_, faces: k }); const u = new URL(location.href); u.searchParams.delete("new"); u.searchParams.delete("old"); u.search = u.search.replace(/=(?=&|$)/g, ""); if (chosen() !== k) u.searchParams.set(k, k === "new" && held ? "once" : ""); // nothing can be kept here
  u.href === location.href ? location.reload() : location.replace(u);
}
/** Whether the page has just been begun again by itself, or for the faces they chose, said once: { as, plainly: with the people before, quietly: with nothing to say of it, faces: which they chose, and what openAgain was given }. */
export function begunAgain() { const a = here.get(AGAIN); here.set(AGAIN, null); return a; }
/** Watches the picture. with_(): what the next page is to have of this one, as for openAgain: the key of whoever's ashore, to go straight back as, and what they were writing. A lost one never came back by itself: the page is begun again, at most three times in ten minutes; after that
 *  ask(again) is called instead, and they say when. */
export function watch(canvas, with_ = () => ({}), ask = () => {}) {
  canvas.addEventListener("webglcontextlost", () => {
    lost(); const t = Date.now(), all = [...(kept.get(LOST) ?? []).filter((x) => t - x < 864e5), t]; const keeps = kept.set(LOST, all.slice(-6)), often = keeps ? all.filter((x) => t - x < 6e5).length > 3 : asked === "old" /* begun again once already, and it doesn't help */;
    // A phone or a tablet in somebody's hand that lets go of it can't hold it. One that's put away does that to any page, and a computer's card starts over now and then: those have to do it twice in a day.
    const plainly = folk === "new" && (!keeps /* ?new is only how it was chosen, and nothing counts how often: once is enough */ || !asked && (held && !document.hidden || all.length > 1)); if (plainly) give("lost");
    const go = () => { here.set(AGAIN, { plainly, ...with_() }); const u = new URL(location.href); if (!keeps || plainly && kept.get(GIVEN)?.v !== LIGHT) { u.searchParams.delete("new"); u.searchParams.set("old", ""); } /* nothing can be kept here */ u.href === location.href ? location.reload() : location.replace(u); };
    if (document.hidden) document.addEventListener("visibilitychange", go, { once: true }); else if (often) ask(go); else setTimeout(go, 400);
  });
}
