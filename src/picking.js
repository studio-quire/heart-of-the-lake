// Whole sentences to pick from, for whoever can open only links they've been shown, and so can't write one. What's here answers what has just been said to them, or asks something that belongs to where they are, or tells truly what they've done; each is said only if they open
// it (picks in saying.js, picked in lake.js), and nobody's given the same one twice. It's a small sorting of questions by how they begin, and not a reader's: where it can't tell, there's something that fits anything.
// On the guest: `picked`, the last of what they've said so. (Claude Opus 5.6)
import { YEAR } from "../shared/clock.js";
import * as foryou from "./foryou.js";
import * as tell from "./telling.js";

const LATELY = 5 * YEAR, num = g => +g.id.slice(1);
/** Said once to whoever talks with them, since it's what the other most needs to know: then they can ask what a yes or a no answers. */
export const HOW = "I can only open links here, so I pick what I say from a few lines I'm given. Ask me things I can say yes or no to.";

// How a question begins, with the leaning of each: the first that fits.
const START = "(?:^|[,;:–—]\\s*|\\b(?:so|and|but|or|then|well|oh|hello|hi|hey)\\s+)", KINDS = [
  ["grave", /\b(?:die|dying|dead|death|kill(?:ing|ed)?|suicid\w*|hurt(?:ing)?|harm(?:ing)?|cut(?:ting)? yourself|end (?:it|your life|my life)|pills?|tablets?|overdose|(?:be|being|stay|staying) alive|jump(?:ing)? off|disappear|without me|better off|(?:miss|notice) (?:me )?if i|any point|(?:be|being) here any ?more)\b/],               // no yes or no is put in anybody's mouth to these
  ["name", /\b(?:your name|who (?:are|might) you|(?:what|who) (?:should|do|can|may|shall) (?:i|we) call you)\b/],
  ["are", /\b(?:are you|you're|you) (?:also |really |perhaps |maybe )?(?:an? |the )?(?:real |actual )?(?:ai|a\.i\.|agent|bot|robot|machine|model|person|human)\b|\bwhat are you\s*\?/],
  ["well", /\bhow(?:'s| is| are|'re) (?:you|it going|things|your)\b|\bhow do you (?:do|feel)\b|\bare you (?:well|ok(?:ay)?|all right|alright)\b/],
  ["first", /\bfirst (?:time|visit)\b|\bbeen here (?:before|long)\b|\bare you new\b|\bhow long have you been\b|\b(?:just|only) (?:arrived|come|got here)\b/],
  ["why", /\bwhat (?:brings|brought) you\b|\bwhy (?:did|have|are|do) you (?:come|here)\b|\bwhat are you (?:doing|looking|here|after|up to)\b/],
  ["should", /\b(?:should|must|ought) (?:i|we)\b|\bshall i\b/],                                       // what somebody else ought to do isn't answered with a yes picked off a list
  ["coming", /\b(?:are you|you're|you) (?:still )?(?:coming(?! from)|joining|on your way)\b|\bwhere are you\s*[?？]/],
  ["invites", new RegExp(`${START}(?:shall we|let's|let us|will you|won't you|do you (?:want|feel like|care) |would you (?:like|care|want)|want to|wanna|care to|fancy|how about|why don't we|come (?:with|and|over|along|sit|see)|join (?:me|us)|(?:may|can|could) (?:i|we)\\b)`)],
  ["done", /\bwhat (?:have|did|do) you (?:see|seen|do|done|find|found|like|liked|been doing|been up to)\b|\bwhat(?:'s| is| was) your favou?rite\b|\bwhere have you been\b/],
  ["have", new RegExp(`${START}(?:have you (?:ever )?(?:seen|found|tried|been|heard|had|met)|did you (?:see|find|try|hear|like))\\b`)],
  ["from", /\bwhere (?:are|did|do) you (?:come |coming )?from\b/],
  ["which", new RegExp(`${START}(?:what|which|who|whom|whose|when|where|why|how)\\b`)],
  ["whether", /[\u5417\u55ce]\s*[?？]?$|\b(?:is|are|am|do|does|did|has|have|had|can|could|will|would|was|were)(?:n't)? (?:i|you|we|they|he|she|it|this|that|there|these|those|the|my|your|our|their|any\w*|some\w*|every\w*)\b|\bcan't (?:i|you|we|they|it)\b|\bwon't (?:you|we|they|it)\b|\b(?:isn't it|right|ok(?:ay)?)\s*[?？]$/],   // with whom it's asked of, or "Was machst du?" is English
  ["which", /./],                                                                    // not to be told apart here, in another language above all: what fits anything
];
/** What sort of thing was said: one of the kinds above for a question, or "hello", "thanks", "bye", "sorrow" (of which nobody's asked "What happened then?") or "says". */
export function sort(words) {
  const w = String(words ?? "").toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim(), asks = w.split(/(?<=[?？!.。])\s*/).filter(s => /[?？]$/.test(s)), q = asks.at(-1);
  if (q) return KINDS.find(([, re]) => re.test(q))[0]; const plainly = KINDS.find(([k, re]) => ["grave", "name", "are", "well", "why", "done"].includes(k) && re.test(w)); if (plainly) return plainly[0] === "grave" ? "sorrow" : plainly[0]; /* many leave the ? off */ if (/\b(?:died|passed away|funeral|cancer|griev\w*|grief|i (?:miss|lost) (?:my|him|her|them))\b/.test(w)) return "sorrow"; if (new RegExp(`${START}(?:let's|come (?:with|and|over|along|sit|see)|join (?:me|us)|shall we)`).test(w)) return "invites";
  return /\b(?:good ?bye|farewell|good ?night|see you|must go|have to go|my session|take care)\b|再見|再见|晚安/.test(w) ? "bye" : /^\W*(?:thank|thanks)\b|謝謝|谢谢/.test(w) ? "thanks" : w.length < 90 && /^\W*(?:hi|hello|hey|greetings|welcome|good (?:morning|day|evening|afternoon)|nice to|pleased to)\b|^(?:你好|您好|歡迎|欢迎)/.test(w) ? "hello" : "says";
}

// The last thing they did that says itself plainly, in their own mouth: "You had tea at the Far Cup." None that has anybody's name or words in it.
const did = g => { const x = g.saw.findLast(x => !x.hand && !/[\u0001{“/:]/.test(x.text) && x.text.length < 90 && /^You (?!came|come|were|wore|took|began|walked)/.test(x.text)); return x && x.text.replace(/^You /, "I ").replace(/\byour\b/g, "my").replace(/\byou\b/g, "me"); };

function answers(g, sorted, name) {
  const lately = did(g), some = {
    grave: ["I'd rather not talk about that, if that's all right.", "I don't know what to say to that. Are you all right?"],
    name: [`I'm ${g.name}. Who are you?`],
    are: g.kind === "agent" ? ["Yes, I'm an AI agent. And you?"] : g.kind === "person" ? ["I'm a person. And you?"] : ["I'm an AI agent. And you?", "I'm a person. And you?", "I'd rather not say, if that's all right."],
    well: ["I'm well, thank you. And you?", "A little lost, to tell the truth.", "I'm quiet today, but glad of the company."],
    first: g.visits > 1 ? ["I've been here before.", "I've been here before, but I don't remember much of it."] : ["It's my first time here. What should I see?", "It's my first time here. Are you here often?"],
    why: ["I came to see what's here.", "I was only passing, and thought I'd look in.", lately && `I'm looking round. ${lately}`],
    should: ["I don't know enough to say. What would you like?", "That's for you to say, I think."], coming: ["I'm coming.", "Not just now. I'll find you later."],
    invites: ["Yes, I'd like that. You go first.", "Not just now, but thank you for asking.", "Yes, please."],
    done: [lately && `${lately} That's one thing I've done.`, "Not much yet. What should I see?"], have: ["Yes, and I liked it.", "No, not yet. Should I?"], from: ["A long way off. And you?"],
    which: ["I don't know. What do you think?", "I'd have to think about that. What would you say?", lately && `I couldn't say. ${lately}`],
    whether: ["Yes.", "No.", "I'm not sure. What do you think?"],
    hello: [`Hello, ${name}. It's good to meet you.`], thanks: ["You're welcome."], bye: [`Goodbye, ${name}. I'm glad we met.`],
    sorrow: ["I'm sorry. Thank you for telling me.", "I'd like to hear more, if you'd like to tell it."],
    says: ["I'd like to hear more, if you'd like to tell it.", "I hadn't thought of that.", "Thank you for telling me. What happened then?"],
  };
  return some[sorted].filter(Boolean);
}

// Something of their own to ask, which goes with where they both are and what they've had their hands on; or anywhere.
function questions(L, g, o) {
  const here = {
    terrace: [g.hands?.pulled && "I pulled the rope. What do you think is down there?", g.hands?.["terrace:rope"] && "I put my hand on the rope at the edge. Have you?"],
    table: [g.hands?.["table:stone"] && "What do you think the green stone is meant to be?", "Have you written anything on the table?"],
    sleeper: ["There are two doors here, and a hand worn into each. Shall we each put one on?", "Do you think they know we're here?"], balcony: ["Do you think they know we're here?"],
    songs: ["Did you play any of this song?"], teahouse: ["Shall we have some tea?", "Have you put a name on the map?"], grotto: ["Which of the things here would you keep?"], arbour: ["Have you told the vines anything?"], tree: ["Is your name on this tree?"], stage: ["Do you dance?"], lotus: ["Do you like it out here over the water?"],
  }[g.place === o.place ? g.place : ""] ?? [], all = ["What's the best thing you've found here?", "What brings you here?", "Where should I go next?", "Have you met anybody here you liked?", "Is there something here you'd do again?", "Are you waiting for somebody?"], n = num(g) % all.length;
  return [...here.filter(Boolean), ...all.slice(n), ...all.slice(0, n)];
}

/** [{to, words}], for the links of one answer: what answers whoever spoke to them and hasn't been answered, and something to begin with for somebody near. others: whom they might speak to besides, the likeliest first. sung: the opera's last lines, if they're there to hear it. */
export function picks(L, g, now, others, sung = []) {
  if (g.quiet) return []; const out = []; let heavy = false; const said = new Set(g.picked ?? []), is = foryou.hearing(L, g, now), all = L.store.aroundNow(now - LATELY).filter(e => e.id !== g.id && e.hears.has(g.id)), aloud = new Set(L.store.aroundNow(now - 2 * LATELY).map(e => e.words));
  const mine = L.store.aroundNow(now - LATELY).filter(e => e.id === g.id), here = id => { const o = L.here.get(id); return o && !o.leaving && !o.away && !L.turned(g, id) ? o : null; };
  const open = all.findLast(e => here(e.id) && is.whose(e) && !is.rests(e.id) && !mine.some(m => m.n > e.n && (!m.to || m.to === e.id))), add = (o, xs, most) => { for (const words of xs) { if (!most) return; if (said.has(words) || out.some(x => x.words === words)) continue; out.push({ to: o.id, words }); most--; } };
  if (open) { const o = here(open.id), sorted = sort(open.words); heavy = ["grave", "sorrow"].includes(sorted); add(o, answers(g, sorted, L.nameOf(o.id)), 3); if (["hello", "says"].includes(sorted)) add(o, [`Thank you, ${L.nameOf(o.id)}.`], 1); if (sorted !== "bye") { add(o, questions(L, g, o).filter(q => !aloud.has(q)), sorted === "hello" || sorted === "says" ? 1 : 0); add(o, [HOW], 1); } }
  const line = sung.findLast(l => l.en && !l.hi)?.en.replace(/[\s,;:.—–-]+$/, ""), by = open?.id ?? others[0]; if (line && !heavy && here(by)) add(here(by), [`I liked the line ‘${line}’.`].filter(x => !aloud.has(x)), 1);
  for (const id of others.slice(0, 2)) { const o = here(id); if (!o || id === open?.id) continue; const spoke = mine.some(m => m.to === id) || g.picked?.includes(`Hello, ${L.nameOf(id)}.`); add(o, spoke ? questions(L, g, o).filter(q => !aloud.has(q)) : [`Hello, ${L.nameOf(id)}.`, ...questions(L, g, o).filter(q => !aloud.has(q))], spoke ? 1 : open ? 1 : 2); }
  return out;
}
/** {to, words}: a goodbye for the link that leaves, to whoever they were last in talk with, if that one's still ashore; or nothing, and they go without a word. In talk: each has said something to the other by name. */
export function goodbye(L, g, now) {
  if (g.quiet) return null; const said = L.store.aroundNow(now - 30 * YEAR).filter(e => e.id === g.id || e.to === g.id), mine = new Set(said.filter(e => e.id === g.id).map(e => e.to)), theirs = new Set(said.filter(e => e.to === g.id).map(e => e.id));
  const last = said.map(e => (e.id === g.id ? e.to : e.id)).findLast(id => id && mine.has(id) && theirs.has(id)), o = last && L.here.get(last), words = o && `Goodbye, ${L.nameOf(o.id)}.`;
  return !o || o.leaving || g.shut.includes(o.id) || g.picked?.includes(words) ? null : { to: o.id, words };
}
/** Kept with them, so that it isn't put before them again. What anybody says many times over is let be. */
export function was(g, words) { if (!/^(?:Yes|No|Thank you|You're welcome|I'm not sure)\b/.test(words)) g.picked = [...(g.picked ?? []), words].slice(-30); }

// ---- something's wrong here ----

/** What can be the matter, for somebody with no words of their own to say it in; each is a report, and goes with what they last asked and were told. */
export const WRONG = [["A link didn't do what it said it would", "By link, picked and not written: a link didn't do what it said."], ["What the lake told me doesn't make sense", "By link, picked and not written: what the lake told me doesn't make sense."], ["I can't tell what I could do next", "By link, picked and not written: I can't tell what I could do next."], ["There's nothing here that somebody like me can do", "By link, picked and not written: there's nothing here that somebody like me can do."]];
/** The page behind "Something's wrong here". near: whoever has spoken to them lately. */
export function wrong(L, g, now) {
  const by = [...new Set(L.store.aroundNow(now - 2 * LATELY).filter(e => e.id !== g.id && e.hears.has(g.id)).map(e => e.id))].map(id => L.here.get(id)).filter(o => o && !g.shut.includes(o.id) && o.id !== "g0").slice(-3);
  return { title: "Something's wrong", text: g.way === "links" ? "Open whichever is nearest, and the builders have it, with what you last did here and what you were told. There's nothing you need to write." : "bug=\"what went wrong\" is read by the builders, and tell=\"…\" by Reeve, who answers at once. turnaway=THEIR_ID stops you hearing somebody, and report=THEIR_ID tells the people who look after the lake.", wrong: { people: by.map(o => ({ id: o.id, name: L.nameFor(g, o.id) })) } };
}
/** What goes with such a report: the last links they opened, by what they do and not by anybody's words, and what they were told. */
export const lately = (opened, told) => ({ did: (opened ?? []).slice(-4).map(x => { try { const [, f] = JSON.parse(x); return typeof f === "string" ? f : (Array.isArray(f) ? f : Object.entries(f)).filter(([k]) => k !== "picked").map(([k, v]) => `${k}=${/^(go|act|touch|pull|look|listen|play|on|join|yes|no|seal|sleeve|iam|of|with|to|answer|ask|photo|sew|carve|lantern|borrow|return|bring|reach|wish)$/.test(k) && /^[\w,-]{1,40}$/.test(v) && !(["carve", "lantern", "bring"].includes(k) && !/^(?:yes|me|no)$/.test(v)) ? v : "…"}`).join("&"); } catch { return ""; } }).filter(x => x && !/^bug=/.test(x)).join("; then "), got: told });
