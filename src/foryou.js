// Whom words were for, as far as the lake can tell. In a crowd an answer carries a great many people's, and what was said to its reader has to come
// first in it. (Claude Opus 5.6.)
// Most lines from the page say nobody's name, so what's likely an answer is told too, as only likely; and what can hardly be anything else is told as what they said next.
import { YEAR } from "../shared/clock.js";
import { alike } from "../shared/apart.js";
import { saysTheyre } from "./telling.js";

const LATELY = 5 * YEAR, NOT_A_NO = 3 * YEAR, A_MOMENT = 10 * YEAR, BEFORE = 30_000; // the last: a question to the air, that long before one's own, may be what they're answering
export const SHOWN = 8, KEPT = 60;      // of what wasn't for them: how many are in the words, and in the JSON
const ENOUGH = 10;                      // lines to one other in ten minutes, and answering them is no longer offered
const MOST = 400;                       // and how far back what was for them is looked for

/** What g has heard since event `after`, each with whom it was for in `forYou`: "to", "ceremony", "name", "alone" (nobody else could hear), "next" (the first thing they've said since being spoken to, with nobody else about it could be for), "perhaps", or nothing. */
export function heard(L, g, after, now, is = hearing(L, g, now)) {
  return L.store.heardBy(g.id, after, now, MOST).filter(e => e.line || !g.shut.includes(e.id) && L.wordsOf(e)).map(e => ({ ...e, ...(!e.line && { forYou: is.whose(e) }) }));
}

/** The same for somebody's page, which has every word as it's said, and does its own telling apart (ui.js). */
export const plainly = (L, g, after, now) => L.store.heardBy(g.id, after, now).filter(e => e.line || !g.shut.includes(e.id) && L.wordsOf(e));

/** Things to ask of the talk round g just now; each looks once, and only if it has to. */
export function hearing(L, g, now) {
  let around, rites, asked, spoken;
  const talk = () => (around ??= L.store.aroundNow(now - 2 * LATELY).filter(e => e.id === g.id || e.to === g.id || e.hears.has(g.id)));
  const sole = e => (e.near?.length === 1 ? e.near[0] : null), someone = id => L.here.get(id);
  // Whether it speaks to them: said to them, or with nobody else to hear, or with their name in it. And whom something speaks to, if to anybody.
  const speaksTo = (e, o) => (e.to ? e.to === o.id : sole(e) === o.id || L.calls(e.words, o)), aimed = e => (e.aim !== undefined ? e.aim : (e.aim = e.to ?? sole(e) ?? e.near?.find(id => someone(id) && L.calls(e.words, someone(id))) ?? null)); // (kept on the line itself, which is kept in memory: a name looked for once in each, not for every line heard)
  const ours = () => (rites ??= L.store.rows("SELECT doc FROM things WHERE kind = 'rite' AND t > ?", now - 30 * YEAR).map(r => JSON.parse(r.doc)).filter(r => r.people.includes(g.id)));
  const together = e => ours().some(r => r.people.includes(e.id) && e.t >= r.t && e.t <= (r.ends ?? (r.state === "on" ? now : r.t)) + YEAR);
  const asks = () => (asked ??= L.offersOf(g, "open").filter(o => o.from === g.id));
  const own = () => (spoken ??= talk().filter(x => x.id === g.id).map(x => ({ n: x.n, t: x.t, id: aimed(x) })).filter(x => x.id));
  // An answer, perhaps: they'd asked something of whoever says it, or spoken to them, a little before; and nobody else has spoken to that one since. Once they've said something, a line of anybody's that names nobody may have been to them too, and what they say next is an answer to that, or one hello to a newcomer would have all they said to others for five minutes told as perhaps an answer to it.
  const answers = e => {
    const by = someone(e.id); if (!by) return ""; if (asks().some(o => o.to.includes(e.id) && o.t < e.t && e.t - o.t < LATELY)) return "perhaps";
    const mine = own().findLast(x => x.id === e.id && x.n < e.n && x.t > e.t - LATELY); if (!mine) return "";
    const since = talk().filter(x => x.n > mine.n && x.n < e.n); const answered = since.some(x => x.id === by.id); if (since.some(x => x.id !== by.id && x.id !== g.id && (aimed(x) ?? (answered ? by.id : null)) === by.id)) return "";
    // As good as certain only if there's nothing else it could be: they're in talk with nobody else, no question of anybody's is open to them, and nothing has been said to the air in their hearing. (All they've heard is looked at, and not only what g has.)
    if (answered || e.t - mine.t > NOT_A_NO || L.offersOf(by, "open").some(o => o.to.includes(by.id))) return "perhaps";
    const theirs = L.store.aroundNow(now - 2 * LATELY).filter(x => x.n < e.n && x.t > e.t - LATELY && (x.id === by.id || x.to === by.id || x.hears.has(by.id)));
    return theirs.some(x => (x.id === by.id ? ![null, g.id].includes(aimed(x)) : x.id !== g.id && (aimed(x) === by.id || aimed(x) === null && x.t > mine.t - BEFORE))) ? "perhaps" : "next";
  };
  const whose = e => {
    if (e.rite) return together(e) ? "ceremony" : undefined;
    if (e.to) return e.to === g.id ? "to" : undefined;
    const others = () => (e.near ?? []).map(someone).filter(o => o && o.id !== g.id && o.id !== e.id);
    if (L.calls(e.words, g)) return others().some(o => alike(o, g)) ? "perhaps" : "name";       // two are called that
    if (sole(e) === g.id) return "alone"; if (L.hails(e.words, g)) return "perhaps";
    const kind = together(e) ? "ceremony" : answers(e) || undefined; return kind && !others().some(o => L.calls(e.words, o)) ? kind : undefined;
  };
  /** Whom they've spoken to or asked something of a moment ago, and who hasn't answered, so far as can be told, wherever that one has got to since: the last of them, {id, t, moment: when they asked for one}, or null. */
  const waitedOn = (is = () => true) => {
    const asked = asks().filter(o => o.to.length === 1).map(o => ({ id: o.to[0], t: o.t })), said = own().filter(x => !talk().some(e => e.id === x.id && e.n > x.n && whose(e)));
    const all = [...asked, ...said].map(x => ({ ...x, ...(g.moments?.[x.id] > x.t && { moment: g.moments[x.id] }) })).filter(x => now - x.t < (x.moment ? A_MOMENT : NOT_A_NO) && !L.hides(g, x.id) && is(someone(x.id))); return all.sort((a, b) => a.t - b.t).at(-1) ?? null;
  };
  /** The same, of those who are there to answer. */
  const awaited = () => { const still = L.stillness(now); return waitedOn(o => o && !o.away && !o.leaving && !still(o)); };
  /** The last that was said to them, by that one or by anybody, that they've said nothing back to since: or undefined. */
  const open = id => talk().findLast(e => e.id !== g.id && (!id || e.id === id) && !g.shut.includes(e.id) && now - e.t < 2 * LATELY && whose(e) && !own().some(m => m.n > e.n && m.id === e.id));
  /** Everybody they've had words with just now, either way. */
  const withWhom = (since = LATELY) => new Set([...own().filter(x => now - x.t < since), ...talk().filter(x => x.id !== g.id && now - x.t < since && speaksTo(x, g))].map(x => x.id));
  /** Whether answering that one has been offered long enough. Small models do what's offered first, so two of them would go on without end. They can go on by themselves. Not of somebody with a page open, who may be a person and slow, unless they say they're an agent: some of those have one for eyes. */
  const rests = id => { const o = someone(id); return !!o && own().filter(x => x.id === id && now - x.t < 2 * LATELY).length >= ENOUGH && (saysTheyre(o) === "agent" || !L.attached(o)); };
  return { whose, awaited, waitedOn, open, withWhom, rests };
}
