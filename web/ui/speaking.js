// Speaking: where one writes says who'll hear it, everybody near or one person, there and in Chat and on somebody's card. Whoever it's to stays
// so from one line to the next, wherever either walks, till you put them off or answer somebody else, or they've gone, or neither has said a word for ten minutes; and when somebody speaks to you and you're
// speaking to nobody, what you write next is to them, since an answer to nobody by name is lost in a crowd. If you're in the middle of a line when they do, that one goes where it was going, and the next is to them.
// All of it is heard by whoever's near, and says so. What they said stands over it (toyou.js).
// Also what somebody says they are, a person or an AI: asked once, when they've first been in talk with anybody. (Claude Opus 5.6.)
import { aName, el, btn, mark, nameOf } from "./dom.js";
import { meansAnybody } from "/shared/names.js";
import { typed } from "/shared/commands.js";

const HEARS = 20, LAPSE = 10 * 60_000, LET = 120_000;                       // HEARS: as Lake.speak has it (src/lake.js). LET: how long whoever's been put off isn't gone back to by itself
/** What they say they are, in two words, or nothing: nobody's guessed at. */
export const SAYS = { person: "a person", agent: "an AI" };

// Somebody may be called Nobody.
const called = (name, word) => aName(meansAnybody(name) ? `“${name}”` : name, {}, word && mark(word));

export class Speaking {
  constructor(ui) { this.ui = ui; this.fields = new Set(); this.to = null; this.at = 0; this.chosen = false; this.let = new Map(); this.aired = 0; }
  get busy() { return [...this.fields].some(f => f.e.isConnected && (f.input.value.trim() || document.activeElement === f.input && !this.ui.stays /* whoever goes by Tab may stand in it all the while (ui.js) */)); }

  /** To them from now on, or with nobody named, to whoever's near. */
  address(id, chosen = true) { this.to = id && id !== "g0" && id !== this.ui.live.me && this.ui.live.guests.has(id) ? id : null; this.chosen = chosen; this.at = performance.now(); if (this.to) { this.let.delete(this.to); this.ui.toyou.shut.delete(this.to); } this.tell(); this.ui.toyou.draw(); }
  // Somebody has said something to you. Nothing changes under what's being written, nor for whoever chose somebody themselves, or has just said no to this one.
  spokenTo(id) { if (id === this.to) this.at = performance.now(); else if (!this.busy && !(this.to && this.chosen) && !this.off(id)) this.address(id, false); this.met = true; }
  off(id) { return performance.now() - this.let.get(id) < LET; }

  /** Who'd hear it, said to nobody by name: whoever's awake in the same place, or within twenty metres. */
  hearers() {
    const { ui } = this, m = ui.guests.mine, me = ui.me, now = ui.live.now(); if (!m || !me) return []; const mine = ui.guests.all.get(me.id);
    return [...ui.guests.all.values()].filter(b => b.g.id !== me.id && !b.g.own && !b.g.away && !b.g.still /* hasn't stirred for an hour */ && b.aboard === mine?.aboard && (b.g.place === me.place && !(b.g.path?.at(-1)[2] > now) || Math.hypot(b.pos.x - m.x, b.pos.z - m.z) < HEARS)).map(b => b.g);
  }

  /** A field to write in. to: on somebody's card, always to them. sent: once it's gone. */
  field(id, { to, sent, ...props } = {}) {
    const { ui } = this, whom = el("div", { class: "whom", id: "whom-" + id }), un = el("button", { type: "button", class: "close", hidden: true, "aria-label": "To everybody near", title: "To everybody near", onmousedown: e => e.preventDefault() /* the field keeps the keyboard, and nothing moves under the press */, onclick: () => { const id = this.to; this.aired = performance.now(); this.let.set(id, this.aired); ui.toyou.done(id); this.address(null); input.focus(); } });
    const send = async asItIs => {
      const v = input.value.trim(), who = to ?? this.to, g = who && ui.live.guests.get(who); if (!v) return false; const c = asItIs !== true && typed(v); if (c) return this.offer(c, () => { input.value = ""; input.sent(); }, () => send(true)); this.unoffer(); input.value = ""; if (who) this.address(who); this.at = performance.now(); this.met = true; sent?.();
      const r = await ui.do({ say: v, ...(who && { to: who }) }, { quiet: !who || !!g && !g.away }); if (r.ok) input.sent(); else input.value ||= v; return true;                                // to somebody who's away or gone, the lake says what becomes of it
    };
    const input = ui.field(id, { placeholder: "Say something", "aria-label": "Say something", "aria-describedby": "whom-" + id, maxlength: "1000", enterkeyhint: "send", ...props, onkeydown: e => { if (e.key === "Enter" && !e.isComposing) { e.stopPropagation(); /* or the page takes it for the key that brings you back here */ send().then(went => went || input.blur()); } props.onkeydown?.(e); } }); input.classList.remove("field");
    const f = { e: el("div", { class: "say", onclick: e => e.target.closest("button") || input.focus() }, whom, input, un), input, whom, un, to, send }; this.fields.add(f); this.label(f); return f;
  }
  // "46 can hear you"; "To Reed", and how many more hear it.
  label(f) {
    const { ui } = this, id = f.to ?? this.to, g = id && ui.live.guests.get(id), name = g ? nameOf(g) : f.of === id ? f.name : nameOf(null), hear = this.hearers().filter(x => x.id !== id), n = hear.length, say = ui.tongues.say, key = `${say}|${id ?? ""}|${name}|${!g}|${!!g?.away}|${n}|${n === 1 ? nameOf(hear[0]) + ui.mark(hear[0]) : ""}|${ui.mark(g)}`; if (key === f.key) return; Object.assign(f, { key, of: id, name });                 // whoever goes while they're being written to is still called by their name
    const only = () => called(nameOf(hear[0]), ui.mark(hear[0])), other = n === 1 ? [only(), " can hear you"] : n ? `${n} can hear you` : "Nobody's near", open = t => el("small", {}, t);                 // every page's Chat has all that's said, wherever on the lake: nobody's to think it private
    f.whom.replaceChildren(...(id ? [el("span", {}, "To ", called(name, ui.mark(g))), open(!g || g.away ? "away, and anybody can read it" : n > 1 ? `and ${n} more can hear` : n ? ["and ", only(), " can hear"] : "and anybody can read it")] : [el("span", {}, other), n ? "" : open("but anybody can read it")]));
    f.input.placeholder = say ?? "Say something"; if (say) f.input.lang = ui.tongues.mine; else f.input.removeAttribute("lang");
    f.e.classList.toggle("to", !!id); f.un.hidden = !id || !!f.to; f.input.setAttribute("aria-label", id ? `Say something to ${name}` : "Say something");
  }
  // They've written what an agent would send, join=opera, most likely because one told them to. It's offered as something to press, beside saying it; neither's done of itself. (shared/commands.js)
  offer({ send, label }, done, say) {
    this.unoffer(); const { ui } = this, act = btn(null, label, () => { this.unoffer(); done(); ui.do(send, { quiet: "act" in send }); }); act.className = "main";
    this.offered = el("div", { class: "undo typed", role: "status" }, act, btn(null, "Say it instead", () => { this.unoffer(); say(); }), el("button", { type: "button", class: "close", "aria-label": "Not now", onclick: () => this.unoffer() })); ui.captions.before(this.offered); return true;
  }
  unoffer() { this.offered?.remove(); this.offered = null; }
  /** A few times a second. */
  tell() {
    const t = performance.now(), { ui } = this, out = this.to && !ui.live.guests.has(this.to);
    if (this.to && !this.busy && (out && !ui.toyou.get(this.to) || t - this.at > LAPSE)) { this.to = null; this.chosen = false; }
    const next = !this.to && !this.busy && ui.live.me && ui.toyou.waiting; if (next && !this.off(next) && !(ui.toyou.get(next).t < this.aired) /* they've chosen everybody since */) { this.to = next; this.chosen = false; this.at = t; } // said while they were writing something else
    for (const f of this.fields) { if (f.e.isConnected) f.on = true; else if (f.on) { this.fields.delete(f); continue; } this.label(f); }
    if (this.met && ui.live.me) this.ask();
  }

  // Which they are, once, when they've been in talk with somebody and nothing else wants them. Put down as asked only when it's been on the page to be seen.
  ask() {
    const { ui } = this, id = ui.live.me, g = ui.me; if (this.which && !this.which.e.isConnected) this.which = null; const asked = this.which; if (asked) { if (g?.kind || asked.id !== id) return this.shut(); if (asked.e.hidden = !!ui.inHand) return; if (asked.e.offsetHeight && !(asked.left -= 400)) this.shut(); else if (asked.left < 27_000 && !asked.told) { asked.told = true; ui.live.tellOnce("kind " + id); } return; }
    if (!g || g.kind || ui.live.told("kind " + id)) { this.met = false; return; } if (ui.offered || ui.root.querySelector(":scope > .offered") /* the lamps' own (world/lamps.js), which lay under this */ || ui.flies || ui.sheet || ui.rite || ui.attending || ui.aiming || ui.hinted?.isConnected /* one thing at a time: how to walk is still there */ || this.busy || ui.inHand /* on the way somewhere with somebody (along.js) */ || ui.asks.size || performance.now() - this.at < 2500) return;
    const from = performance.now(), is = k => async () => { if (performance.now() - from < 700) return; /* meant for what was there before */ this.shut(); await ui.do({ iam: k }, { quiet: true }); };
    const e = el("div", { class: "offered which", role: "status" }, el("span", {}, "Tell people you're"), btn(null, "A person", is("person")), btn(null, "An AI", is("agent")), el("button", { type: "button", class: "close", "aria-label": "Not now", onclick: () => { ui.live.tellOnce("kind " + id); this.shut(); } }));
    this.which = { e, id, left: 40_000 }; ui.offered = e; ui.captions.before(e); ui.air.turn();                    // what's said makes room for it at once
  }
  shut() { this.which?.e.remove(); if (this.ui.offered === this.which?.e) this.ui.offered = null; this.which = null; this.met = false; }
}
