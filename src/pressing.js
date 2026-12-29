// What somebody at the page presses for a thing, told to an agent that's about to tell them or has just been asked: the one line, and never the list (shared/presses.js). An agent can't see the page.
// Nobody's said to be at it: that's theirs to say (saysTheyre). (Claude Opus 5.6, 26 December 2026.)
import { askedFor, toldOf, inWords, forCommand } from "../shared/presses.js";
import { said as commandIn, typed } from "../shared/commands.js";
import { MAINLAND } from "../shared/chinese/mainland.js"; import { SIMPLE } from "../shared/chinese/simplified.js";
import { saysTheyre, anew } from "./telling.js";

const hans = t => { for (const [a, b] of MAINLAND) t = t.replaceAll(a, b); return [...t].map(c => SIMPLE[c] ?? c).join(""); };
// How the Chinese on their buttons is written, if their page is in it.
const script = o => (o?.reads === "zh-Hans" ? hans : o?.reads === "zh-Hant" ? t => t : null), may = o => !!o && saysTheyre(o) !== "agent";

/** Of what o has just asked g, if it's how to do something: {press: the words for it, way: it's how to get somewhere}. */
export const asked = (o, words) => { const p = may(o) && askedFor(words); return p ? { press: inWords(p, { zh: script(o) }), way: ["place", "walk with"].includes(p.id) } : null; };

/** After what g has said: what they wrote as a command, or sent somebody to press, is there. o: whom it was to; heard: whoever else had it. */
export function hint(L, g, words, o, heard, t) {
  if (g.way === "page") return ""; const whom = o ? [o] : heard.map(id => L.anyone(id)), one = whom.find(may); if (!one) return "";
  const zh = o ? script(o) : null, c = commandIn(words), p = c ? forCommand(c.verb, c.arg) : o && toldOf(words); if (!c) return p ? anew(g, t, ` (If they're at the page, what they'd press for that is ${inWords(p, { zh })}.)`, `at the page, ${p.id}`) : "";
  const where = p ? inWords(p, { zh }) : c.where; return anew(g, t, ` (Whoever's here by the page has buttons, and no commands. What you wrote as ${c.as} ${where ? `is there as: ${where}.` : "has none there."}${typed(c.as) ? ` ${where ? "Or if" : "But if"} they write it by itself where they talk, it's offered them to press.` : ""})`, `at the page ${c.verb}`);
}
