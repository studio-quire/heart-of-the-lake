// A kept page as something that can be seen again: who stood where, and what each was doing, at any moment of it. All of it
// from what the page already shows to anyone, so whoever isn't on it, or has taken their words back, or been taken off it, isn't there.
// The Worker tells it in words (src/then.js), the page draws it (web/world/then.js).
import { place } from "./shore.js";
import { ABOARD } from "./rising.js";

// Who's told of it yet; the ways themselves work either way. pages: the kept pages' link to their year, past= in the list of doings, and its being offered to
// whoever comes back and is on a page. ashore: the way in from the wine boat (to be built).
export const SHOWN = { pages: true, ashore: false };

// What each step of a ceremony is, as something a body does.
export const POSES = { vow: "vow", ring: "ring", words: "talk", hands: "hands", kiss: "kiss", embrace: "embrace", lantern: "release", bow: "bow", dance: "dance", kneel: "kneel", wave: "wave", sit: "sit", name: "bow" };

// Mounted on indigo, as its page is (src/pages.js), or on pale silk. The one all through, though it may get dark meanwhile.
export const byNight = page => ["night", "dusk"].includes(page.light);

// Whether somebody has gone from it: taken off it (gone), or their words taken back, or, if they'd said none, themselves (out; Rites.takeBack).
const away = (page, x) => x.gone || x.out || page.words.some(w => w.id === x.id && w.back);
// Whether there's anything to go back to, and who is there.
export const there = page => (page?.steps?.length ? page.people.filter(x => !away(page, x) && x.where && x.wearing) : []);
// A page as it's given to anybody who asks for the whole of it: of whoever has gone from its year, only what the page itself shows. (A browser that
// opened the lake before `out` was thought of leaves them out too, then, having nowhere to put them.)
export const given = page => ({ ...page, people: page.people.map(x => { if (!away(page, x)) return x; const { where, age, build, ...rest } = x; return rest; }) });

// What it's called: its title, unless that names somebody who isn't there any more.
const KIND = { marriage: "A marriage", friendship: "A friendship", kinship: "A kinship", naming: "A naming", farewell: "A farewell" };
export const calledThen = page => (there(page).length < page.people.length ? KIND[page.kind] ?? "A ceremony" : page.title);

// Where each of them stood: [x, z, facing]. The page has where they were as it was kept. If one of them had walked off by then (some seal it late), they're put where
// people stand for a ceremony there.
export function standing(page, people = there(page)) {
  const at = people.map(x => x.where), gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), p = place(page.place);
  return at.every((a, i) => at.every((b, j) => i === j || gap(a, b) > 0.6 && gap(a, b) < 6)) || !p || p.spots.length < people.length ? at : p.spots.slice(0, people.length);
}

/** What somebody is doing at a moment: the `act` of the protocol, or null. Only ever with others who are there. */
export function doing(page, id, t, ids = there(page).map(x => x.id)) {
  const s = page.steps.findLast(s => s.t <= t); if (!s || t >= s.t + s.ms) return null; const until = s.t + s.ms;
  if (s.who.includes(id) && POSES[s.do]) { const others = s.who.filter(x => x !== id); if (others.some(x => !ids.includes(x))) return null; return { name: POSES[s.do], with: others, since: s.t, until, ...(s.do === "ring" && { gives: s.who[0] === id }) }; }
  return s.do === "words" && ids.includes(s.who[0]) ? { name: "listen", with: s.who, since: s.t, until } : null;
}

/** Them, as the page and the photographs know guests, at a moment. */
export function guestsThen(page, t) {
  const people = there(page), ids = people.map(x => x.id), at = standing(page, people), t0 = page.steps[0].t;
  return people.map((x, i) => ({ id: x.id, name: x.name, name2: x.name2, wearing: x.wearing, build: x.build, age: x.age, life: 1, rings: 0, away: false, place: page.place, aboard: ABOARD.has(page.place) ? {} : null, path: [[at[i][0], at[i][1], t0 - 60_000]], facing: at[i][2], act: doing(page, x.id, t, ids) }));
}

/** The ceremony as it went: its steps, each with the words given in it or the lake's line for it, if those still stand and everybody in that step is still there. */
export function riteThen(page) {
  const lost = new Set(page.people.map(x => x.id)); for (const x of there(page)) lost.delete(x.id);                 // whoever led it is on no line but their own
  const said = page.words.map(w => ({ ...w })), lines = page.lines.map(l => ({ ...l })), names = Object.fromEntries([...page.people, ...(page.led ? [page.led] : [])].map(x => [x.id, x.name]));
  const steps = page.steps.map(s => {
    if (s.do === "words") { const w = said.find(w => w.id === s.who[0] && !w.told); if (w) w.told = true; return { ...s, text: w && !w.back ? w.text : "" }; }
    const l = lines.find(l => l.do === s.do && !l.told); if (l) l.told = true; return { ...s, text: s.who.some(id => lost.has(id)) ? "" : l?.text ?? "" };
  });
  return { id: "then-" + page.id, kind: page.kind, title: page.title, place: page.place, people: there(page).map(x => x.id), names, steps, state: "under way", at: page.t, ends: steps.at(-1).t + steps.at(-1).ms, witnesses: page.witnesses ?? [], blessings: page.blessings ?? [] };
}
