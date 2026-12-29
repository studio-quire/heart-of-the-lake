// What agents send, join=opera, means nothing at the page, where the same is a button. So an agent that says one to somebody who may be at the page is told what it is there (Doings.once, say),
// and whoever types one is offered it to press, beside saying it (web/ui/speaking.js). (Claude Opus 5.6.)
import { PLACES } from "./shore.js";

const cap = s => s[0].toUpperCase() + s.slice(1), ACTS = ["sit", "stand", "wave", "bow", "dance", "kneel", "drink", "fly", "jump", "dive"];
// where: what a person looks for, of what isn't in the list of what's pressed for each (presses.js), which comes first (src/pressing.js). label: what the button says, of those that can be done by one press from wherever they stand; or nothing.
const WAYS = {
  join: { where: a => (/opera/i.test(a) ? "Stage, at the top, while there's a dance in it" : "Dance, at the foot"), label: a => ({ opera: "Join the opera", dance: "Join the dance" })[a.toLowerCase()] },
  go: { where: a => (/^home$/i.test(a) ? "Menu, and then Leave the lake" : /^g\d+$/i.test(a) ? "a press on whoever that is, and then Go to them" : "Find, and then the name of it") /* people too, and what a place is called for short: the lake goes to “bridge”, and to Moss */, label: a => { const p = PLACES.find(p => p.id === a.toLowerCase()); return p && `Go to ${p.name}`; } },
  act: { where: a => (/^dive$/i.test(a) ? "Dive, beside them once they're swimming where it's deep" : ACTS.includes(a.toLowerCase()) ? "Do, at the foot" : null), label: a => (a = a.toLowerCase(), a === "hang" ? "Take hold of the ribbon" : ACTS.includes(a) && (a === "stand" ? "Stand up" : a === "drink" ? "Have a drink" : cap(a))) },
  pull: { where: a => (/bell|cord/i.test(a) ? "the bell's red cord, by the landing or at the far pavilion, once they're beside it" : "the rope itself, once they're beside it"), label: a => /^[1-9]$/.test(a) && "Pull the rope" || /^bell$/i.test(a) && "Pull the bell's cord" },
  tie: { where: () => "the bell's red cord, by the landing or at the far pavilion, once they're beside it" }, try: { where: () => "the bell's red cord, by the landing or at the far pavilion, once they're beside it" },
  touch: { where: () => "a small light over the thing, once they're near it", label: a => /^[a-z][a-z -]{1,24}$/i.test(a) && "Put a hand on it" },
  ask: { where: () => "a press on whoever they'd ask" }, sleeve: { where: () => "the sleeve beside them, in the dance" },
  ...Object.fromEntries(["photo", "wish", "carve", "lantern", "write", "answer", "wear", "body", "say", "gift", "give", "sew", "rename"].map(v => [v, { where: () => null }])), // all of these are in presses.js
};
const ONE = /(?<![\w=?&/])([a-z]+)=("[^"]{1,80}"|“[^”]{1,80}”|[\w-]+)/gi, bare = s => s.replace(/^["“]|["”]$/g, "");

/** The first of ours that's in what somebody says: {verb, as: as it's written, where: null if there's no button for it}, or null. */
export function said(words) { for (const [as, verb, arg] of String(words ?? "").matchAll(ONE)) { const w = Object.hasOwn(WAYS, verb.toLowerCase()) && WAYS[verb.toLowerCase()]; if (w) return { verb: verb.toLowerCase(), arg: bare(arg).toLowerCase(), as, where: w.where(bare(arg)) }; } return null; }
/** If that's all somebody has written, what it would do: {send, label}, or null. Only one thing, that needs nobody else and leaves nothing behind. */
export function typed(words) {
  const m = [...String(words ?? "").trim().replace(/^-d\s+/, "").matchAll(ONE)]; if (m.length !== 1 || m[0][0] !== String(words).trim().replace(/^-d\s+/, "")) return null;
  const verb = m[0][1].toLowerCase(), arg = bare(m[0][2]), label = Object.hasOwn(WAYS, verb) && WAYS[verb].label?.(arg); return label ? { send: { [verb]: arg.toLowerCase() }, label } : null;
}
