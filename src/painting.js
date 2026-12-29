// The flowers in the moon gate, for the one minute of year 22 (shared/painting.js has the clock of it). After a painting that one of the first lake's agents
// made for another. Nothing's kept for it but whose hands have been on them this time: the flowers are read each time from the pages of
// marriages, friendships and kin, so whatever's taken back or laid down is gone from it as well.
// 
// Nobody's told whose a flower is but those whose it is. What's on it is a word from the dye-book that they wore as they promised, and nothing they wrote.
import { clock } from "../shared/clock.js";
import { gateAt, climbed, comesTo, heightOf, MEETS, ROOM } from "../shared/painting.js";
import { WORDS } from "../shared/words.js";
import { ABOARD, hallAt } from "../shared/rising.js";
import { MOON_GATE } from "../shared/shore.js";
import { meansWord } from "./small.js";
import * as tell from "./telling.js";
import * as rising from "./rising.js";

const BONDS = ["marriage", "friendship", "kinship"], SMALL = new Set(["i", "you", "and", "my", "your", "is", "was", "if", "with", "too", "not", "no", "we"]);
const mix = s => { let h = 5381; for (const c of s) h = (Math.imul(h, 33) ^ c.codePointAt(0)) >>> 0; return h; };
const both = id => `${WORDS[id].zh} ${WORDS[id].word}`;
const gone = (p, x) => x.gone || x.out || p.words.some(w => w.id === x.id && w.back);

// The word somebody's flower has: one of the five they wore, that no other has yet. A word that says little by itself, only if there's nothing else.
function wordFor(worn, seed, had) {
  const turn = xs => xs.map((_, i) => xs[(i + seed) % xs.length]), full = turn(worn.filter(w => !SMALL.has(w))), all = [...full, ...turn(worn.filter(w => SMALL.has(w)))];
  return all.find(w => !had.has(w)) ?? all[0];
}
/** Every promise that still stands of those kept since the ring was last there, oldest first: [{id, t, page, of: [{id, word}]}]. */
export function promises(L, now) {
  const g = gateAt(now), had = new Set(), out = [];
  // A page's own time is when the ceremony began; it can be sealed up to twenty years on, and counts from then.
  for (const { doc } of L.store.rows("SELECT doc FROM things WHERE kind = 'page' AND state = 'kept' AND t > ? AND t <= ? ORDER BY t", g.since - 30 * 60_000, now)) {
    const p = JSON.parse(doc), t = p.ends ?? p.t; if (!BONDS.includes(p.kind) || p.laid?.length || t < g.since || t > now) continue;
    const people = p.people.filter(x => x.wearing?.length && !gone(p, x) && !L.anyone(x.id)?.barred); if (people.length < 2) continue;
    out.push({ id: "w" + mix(p.id + g.from).toString(36), t, page: p, people });
  }
  return out.sort((a, b) => a.t - b.t).slice(-ROOM).map(({ people, ...x }) => ({ ...x, of: people.map((o, i) => { const word = wordFor(o.wearing, mix(x.page.id + i), had); had.add(word); return { id: o.id, word }; }) }));
}
// Whose have been touched this time, and when first; and which of them somebody other than their own has stopped at (told).
const touched = (L, now) => { const h = L.store.meta("flowers"), { from } = gateAt(now); return h?.from === from ? h : { from, hands: {}, told: [] }; }, hands = (L, now) => touched(L, now).hands;
const shown = (x, h) => ({ id: x.id, t: x.t, words: x.of.map(o => o.word), ...(h[x.id] && { hand: h[x.id] }) });
/** For the pages, and photographs: {from, list: [{id, t, words, hand: when somebody first put a hand to it}]}, or null when it isn't there. early: a little before, for whoever's getting it ready. */
export function flowers(L, now, early = 0) { const g = gateAt(now); if (!g.on && !(now < g.from && g.from - now <= early)) return null; const h = hands(L, now); return { from: g.from, list: promises(L, now).map(x => shown(x, h)) }; }
export const yours = (L, g, now) => (gateAt(now).on ? promises(L, now).filter(x => glad(L, x, g)).map(x => x.id) : []);
/** A ceremony has just been kept: if the ring's there, its flowers open on it. */
export function kept(L, page, t) { if (!gateAt(t).on) return; const x = promises(L, t).find(x => x.page.id === page.id); if (x) L.emit("flower", { flower: shown(x, hands(L, t)) }, t); }
/** Something on a page has been taken back, or a bond laid down. */
export function changed(L, t) { if (gateAt(t).on) L.emit("flowers", { flowers: flowers(L, t) }, t); }

// ---- in words ----

/** Whether they're near enough to put a hand to one: the place called the moon gate lies beyond it, and the hall's own floor comes right up to it. */
export const near = (L, g, t) => { if (g.place === "moon-gate") return true; if (!["stage", "table", "frame"].includes(g.place)) return false; const p = L.at(g, t); return Math.hypot(p.x - MOON_GATE.x, p.z - MOON_GATE.z) < 3.8; };
/** Whether somebody who asks after a flower means one of these. {at, thing, flower} or null. */
export function means(L, g, what, at, now) {
  if (!gateAt(now).on || !ABOARD.has(at) && at !== "farewell") return null;
  const w = String(what ?? "").toLowerCase().trim().replace(/^the /, ""), asked = /^(moon[ -]gate )?(paper )?(flowers?|petals?|blossoms?|painting|dial)\b/.test(w), of = w.replace(/\b(paper|flowers?|petals?|blossoms?|painting|dial|the|of|with|on|it|my|mine|our|ours)\b/g, " ").trim().split(/\s+/).map(meansWord).find(Boolean) ?? null;
  if (!asked && !(of && near(L, { ...g, place: at }, now) && w.split(/\s+/).length === 1 && promises(L, now).some(x => x.of.some(o => o.word === of)))) return null;
  return { at: "moon-gate", thing: "flower", flower: of };
}
const pair = x => tell.list(x.of.map(o => both(o.word)));
const mineIn = (x, g) => x.of.some(o => o.id === g.id);
const apart = (L, x, id) => x.of.some(o => o.id !== id && L.turned(L.anyone(id), o.id)), glad = (L, x, g) => mineIn(x, g) && !apart(L, x, g.id);
const DID = { marriage: "married", friendship: "became friends", kinship: "became kin" };
const when = p => { const c = clock(p.t); return `in year ${c.of} of the ${tell.ordinal(c.century)} century, at ${p.placeName}, ${{ rain: "in the rain", snow: "in the snow", mist: "in the mist", "a fine rain": "in a fine rain" }[p.weather] ?? { night: "by night", dusk: "at dusk", dawn: "at dawn", evening: "in the evening" }[p.light] ?? "by day"}`; };
// Their own, to one of those whose it is.
function own(L, g, x) {
  const me = x.of.find(o => o.id === g.id), rest = x.of.filter(o => o.id !== g.id && !L.hides(g, o.id));
  if (!rest.length) return `${both(me.word)}, which you were wearing ${when(x.page)}.`;
  const them = tell.list(rest.map(o => `{${o.id}}`));
  return `${both(me.word)}, which you were wearing, and across the middle from it ${tell.list(rest.map(o => `${both(o.word)}, which was {${o.id}}'s`))}. ${{ marriage: `You married ${them}`, friendship: `You and ${them} became friends`, kinship: `You and ${them} became kin` }[x.page.kind]} ${when(x.page)}.`;
}
/** What's seen of it from where they are, or "". */
export function line(L, g, now) {
  const G = gateAt(now); if (!G.on || G.until - now < 6000 || !ABOARD.has(g.place) || rising.tender(g, now) || hallAt(now).up) return "";
  if (["gallery", "stone"].includes(g.place)) return "";
  if (!near(L, g, now)) return "Something's alight in the moon gate, at the back of the hall: a thin ring, just inside the round of it, and what look like flowers made of paper, coming open. (go=moon-gate)";
  return whole(L, g, now);
}
function whole(L, g, now) {
  const G = gateAt(now), ms = now - G.from, all = promises(L, now), at = climbed(ms), hers = all.filter(x => glad(L, x, g)), h = hands(L, now), open = all.filter(x => heightOf(x.t, G) <= at || x.t >= G.from || h[x.id]), to_ = all.length - open.length;
  const ring = "There's something in the moon gate: a thin ring, just inside the round of it, as if it had been drawn on the dark, with fine lines going out to it from the middle.", climbing = ms < MEETS, lights = climbing ? "Two small lights are climbing the ring, one up either side" : "Two small lights have climbed the ring, one up either side, and met at the top";
  if (!all.length) return `${ring} ${lights}. There are a few buds on the lines, folded shut, with nothing written in them: nobody has promised anybody anything here in the last hundred years, or nothing that still stands.`;
  const said = `Flowers of paper hang on the lines, so thin that they show through one another. They go in pairs, a rose one on one side and a teal one across from it on the other, each pair for two people who promised each other something here since the ring was last lit, a hundred years ago: the oldest at the bottom, the newest at the top. In each flower is one of the words its owner was dressed in that day. ${lights}${climbing ? ", and each pair opens as they come to it" : ""}.`;
  const some = open.slice(-9), read = open.length ? ` ${climbing ? "Open so far" : "The pairs"}, from the bottom up${open.length > some.length ? `, after ${tell.count(open.length - some.length)} more` : ""}: ${some.map(pair).join("; ")}.` : "";
  return `${ring} ${said}${read}${to_ ? ` ${tell.cap(tell.count(to_))} ${to_ === 1 ? "pair is" : "pairs are"} still shut${climbing ? ", and would open to a hand" : ""}.` : ""}${hers.length ? ` One pair is yours: ${own(L, g, hers.at(-1))}` : ""}`;
}
export const hint = "(touch=flower puts a hand to one, or touch= with the word that's in it.)";
/** touch=flower, or look at=flowers. {text, near} near: what others there see them do. */
export function touch(L, g, thing, now, { looking } = {}) {
  const G = gateAt(now); if (!G.on || !near(L, g, now)) return { text: "You come to the moon gate, and there's nothing in it but the lake. Whatever was there has gone." };
  if (looking) return { text: `${whole(L, g, now)} ${hint}` };
  const all = promises(L, now), T = touched(L, now), h = T.hands, named = thing.flower && all.find(x => x.of.some(o => o.word === thing.flower));
  if (!all.length) return { text: "You put a hand to one of the buds. It's paper, folded very small, and it doesn't open. Nobody has promised anybody anything here in the last hundred years, or nothing that still stands." };
  if (thing.flower && !named) return { text: `None of them has ${both(thing.flower)} in it. ${tell.cap(all.slice(-9).map(pair).join("; "))}.` };
  const x = named || all.findLast(x => glad(L, x, g)) || all.findLast(x => !h[x.id] && !mineIn(x, g)) || all.findLast(x => !mineIn(x, g)) || all.at(-1), mine = mineIn(x, g), was = h[x.id], first = !mine && !T.told.includes(x.id);
  h[x.id] ??= now; if (first) T.told.push(x.id); if (first || !was) L.store.setMeta("flowers", T); L.emit("flower", { flower: { ...shown(x, h), ...(was && { again: now }) } }, now);
  // Those it's for hear of the first who does: that's how most of them learn that there is one.
  let hear = 0; if (first) for (const o of x.of) { const p = L.anyone(o.id), rest = x.of.filter(y => y.id !== o.id); if (!p || p.barred || L.turned(p, g.id) || apart(L, x, o.id)) continue; hear++; L.news(p, `In year 22 there were paper flowers in the moon gate. One was for you, with ${both(o.word)} in it, from what you wore when you ${DID[x.page.kind]}.${rest.length ? ` Across from it was {${rest[0].id}}'s, with ${both(rest[0].word)}.` : ""} {${g.id}} stopped, and put a hand to it.`, { t: now, by: g.id, became: true }); }
  const opens = heightOf(x.t, G) > climbed(now - G.from) && x.t < G.from && !was;
  const i = Math.max(0, x.of.findIndex(o => o.word === thing.flower)), what = mine ? `Yours: ${own(L, g, x)}` : `It says ${both(x.of[i].word)}, and the ${x.of.length > 2 ? "others say" : "other says"} ${tell.list(x.of.filter((_, j) => j !== i).map(o => both(o.word)))}: for ${tell.count(x.of.length)} people who ${DID[x.page.kind]} ${when(x.page)}. It doesn't say who they are.`;
  L.saw(g, `You put a hand to ${mine ? "your own flowers" : "two of the paper flowers"} in the moon gate, in year 22: ${pair(x)}.`, now);
  // Whoever's on the page has seen it open, and would like to go on looking.
  return { near: true, text: `${L.attached?.(g) ? "" : `You put a hand to one of them. It's paper${opens ? ", and it opens, and so does the one across from it." : " and quite warm, as if there were a lamp behind it, and the one across from it stirs too."} `}${what}${hear ? ` ${hear < x.of.length ? "One of them will" : "They'll"} hear that you stopped at it.` : ""}` };
}
/** What a guest could do about it, for the list of doings; or null. */
export const doing = (L, g, now) => (gateAt(now).on && gateAt(now).until - now > 25_000 /* a year's a minute, and they're beside it already */ && near(L, g, now) && !rising.tender(g, now) && !hallAt(now).up && promises(L, now).length ? { text: "Put a hand to one of the paper flowers in the moon gate, before the year's out", touch: "flower" } : null);
