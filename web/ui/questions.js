// What's asked of you, one question at a time, in a card at the foot. A card is made once and stays that one till it's answered: only what has changed in it is changed, so
// it never goes and comes back. A yes that can't be taken yet (rites.js, `waits`) is kept here, said in the card, and goes by itself the moment it can; it's only ever in
// this page, so nobody's taken anywhere after they've closed it. (Claude Opus 5.6.)
import { el, btn, nameOf, aName, labelled } from "./dom.js";
import { asked, ASKING, RITES } from "./rites.js";

const STAYS = 5000; // how long a card that has nothing more to ask says why

export class Questions {
  // yeses: by question, {more: what goes with it, going: the lake's being told, why: what it's waiting for}. left: questions whose asker went home while a yes to them waited.
  constructor(ui) {
    Object.assign(this, { ui, yeses: new Map(), left: new Set(), card: null }); const on = (t, f) => ui.live.addEventListener(t, e => f(e.detail));
    on("guest", ({ g, changed }) => { if ("act" in changed) { if (g.id === ui.live.me) this.look(); this.still(); } }); on("ceremony", c => { if (["gathering", "under way"].includes(c.state) && ui.taken) for (const id of [...this.yeses.keys()]) if (this.waiting(id)) this.yeses.delete(id); /* theirs has begun: nobody's led off from beside whom they've just married by a yes from before it, so it's a question again */ this.look(); this.still(); });
    on("leave", g => { for (const a of [...ui.asks.values()]) if (a.from === g.id && this.waiting(a.id)) { this.left.add(a.id); this.over(a.id, " has gone."); } });
  }
  waiting(id) { const y = this.yeses.get(id); return !!y && !y.going; }
  clear() { this.yeses.clear(); this.left.clear(); clearTimeout(this.soon); clearTimeout(this.again); this.down(); }

  // ---- the card ----

  // The one that's up, unless there's nothing more to do about it and somebody else is asking.
  next() { const all = [...this.ui.asks.values()], up = all.find(a => a.id === this.card?.of); return up && !this.waiting(up.id) ? up : all.find(a => !this.yeses.has(a.id)) ?? up ?? all[0]; }
  draw() {
    const { ui } = this, taken = ui.taken; if (this.card?.last && !taken) return; const a = taken ? null : this.next();
    if (this.card && this.card.of !== a?.id) this.down(); if (a) { this.card ??= this.make(a.id); this.fill(this.card, a, this.yeses.get(a.id)); this.card.e.hidden = !!ui.sheet?.kind.startsWith("ask"); }
    this.send();
  }
  make(id) {
    const { ui } = this, c = { of: id, says: el("p"), why: el("p", { class: "why" }) }, press = f => e => c.calm(() => this.yeses.get(id)?.going || f())(e);
    c.no = btn(null, "", press(() => (this.yeses.has(id) ? this.back(id) : ui.refuse(ui.asks.get(id))))); c.row = el("div", { class: "row" }, c.no, c.yes = el("button", { type: "button", class: "main", onclick: press(() => { const a = ui.asks.get(id); if (this.yeses.has(id)) this.answer(id, null, true); else if (c.read) asked(ui, a); else this.answer(id); }) }));
    c.e = ui.askCard = labelled(el("div", { class: "asked", role: "alertdialog", "aria-live": "assertive" }, c.says, c.row), "A question for you");
    c.size = new ResizeObserver(() => c.e.offsetHeight && ui.root.style.setProperty("--ask", `${c.e.offsetHeight}px`)); c.size.observe(c.e); return c;
  }
  fill(c, a, y) {
    c.e.classList.toggle("sent", !!y?.going); y?.going ? c.yes.setAttribute("aria-busy", "true") : c.yes.removeAttribute("aria-busy"); const why = y?.why ?? null, is = JSON.stringify([a.name, ASKING(a), why]); if (c.is === is) return; const first = !c.is; c.is = is;
    c.calm = this.ui.calm(a.id + (why ? " waits" : "")); c.read = RITES.has(a.what) || a.what === "picture"; const q = a.name + ASKING(a); if (c.q !== q) { c.q = q; c.says.replaceChildren(aName(a.name), ` ${ASKING(a)}`); }
    const words = (b, w) => b.textContent !== w && b.replaceChildren(w); words(c.no, why ? "Take it back" : "No, thank you"); words(c.yes, why ? "Stop, and say yes" : !c.read ? "Yes" : a.what === "picture" ? "See it and answer" : "Read and answer");
    const other = !why || ["you", "rite"].includes(why) ? null : nameOf(this.ui.live.guests.get(why)), stop = !why || why === "you"; if (!stop && document.activeElement === c.yes) c.no.focus(); c.yes.hidden = !stop;
    c.why.replaceChildren(...(other ? [aName(other), " is in a ceremony. Your yes will go when it's over."] : ["You're in the middle of something. Your yes will go when it's over."])); if (!why) c.why.remove(); else if (!c.why.isConnected) c.says.after(c.why);
    if (first) { this.ui.captions.before(c.e); this.ui.listening.say(...this.ui.listening.where()); setTimeout(() => c.row.setAttribute("aria-live", "off"), 1000); } // read out whole when it comes; after that only what's new in it, and not the buttons
  }
  down() { const c = this.card; if (!c) return; clearTimeout(c.last); c.size.disconnect(); c.e.remove(); this.card = this.ui.askCard = null; this.ui.held(); }

  // ---- answering ----

  // more: words and a kiss, for a ceremony. stop: leaving what they're in for it. True if it went, or waits.
  async answer(id, more, stop) {
    const { ui } = this; if (!ui.asks.has(id) || this.yeses.get(id)?.going) return false; const y = this.yeses.get(id) ?? {}; y.going = true; if (more) y.more = more; this.yeses.set(id, y); this.draw();
    const waits = () => ui.asks.get(id)?.waits, r = await ui.do({ ...(stop && { letgo: "yes" }), yes: id, ...y.more }, { unless: waits }), went = r.did?.at(-1)?.ok ?? r.ok, kept = !went && !r.care && this.yeses.get(id) === y && !!waits(); /* care: what they wrote was answered, and mustn't be sent again by itself */ if (went) ui.drafts.delete("yes" + id);
    if (this.yeses.get(id) === y) { if (kept) { y.going = false; y.why = waits(); this.look(5000); } else { this.yeses.delete(id); if (went) ui.asks.delete(id); else ui.live.news(); } ui.drawAsk(); }
    return went || kept;
  }
  back(id) { this.yeses.delete(id); this.ui.drawAsk(); }
  // The first of those waiting that can go now. Whatever else was waiting then waits for that.
  send() { if (this.ui.taken || [...this.yeses.values()].some(y => y.going)) return; for (const id of this.yeses.keys()) if (!this.ui.asks.get(id)?.waits) return void this.answer(id); }
  // Asks the lake how things stand, while a yes waits: when something has changed that we can see, and every few seconds besides.
  look(ms = 150) { const ask = () => { if ([...this.yeses.keys()].some(id => this.waiting(id))) { this.ui.live.news(); this.look(5000); } }, k = ms > 1000 ? "again" : "soon"; clearTimeout(this[k]); this[k] = setTimeout(ask, ms); }

  // ---- what the lake says of them ----

  told(r) {
    const { ui } = this, open = new Set();
    for (const a of r.asks) {
      if (ui.refusing.has(a.id)) continue; if (this.left.has(a.id)) { if (!ui.live.guests.has(a.from)) continue; this.left.delete(a.id); } else if (this.waiting(a.id) && !ui.live.guests.has(a.from)) { this.left.add(a.id); this.over(a.id, " has gone."); continue; } /* they went while our line was down */
      if (!ui.asks.has(a.id) && a.from && !ui.taken && !ui.toyou.isOff(a.from)) ui.sound.calls?.heard(ui.live.guests.get(a.from) ?? { id: a.from }, true);
      open.add(a.id); ui.asks.set(a.id, { ...ui.asks.get(a.id), waits: undefined, ...a, name: a.name ?? nameOf(ui.live.guests.get(a.from)) }); if (a.waits && this.waiting(a.id)) this.yeses.get(a.id).why = a.waits;
    }
    for (const id of [...ui.asks.keys()]) if (!open.has(id)) { if (this.yeses.get(id)?.going && r.rite && !r.rite.begun) ui.promise(); this.over(id); }
    ui.drawAsk();
  }
  // Answered, taken back, or too late. If a yes was waiting for it, they're told.
  over(id, why = " isn't asking any more.") {
    const { ui, card: c } = this, a = ui.asks.get(id), told = this.waiting(id); ui.asks.delete(id); this.yeses.delete(id); if (!told) return;
    const words = [aName(a.name), why]; if (c?.of !== id || c.e.hidden) return ui.news(words);
    c.e.style.minHeight = `${c.e.offsetHeight}px`; c.e.classList.add("over"); c.e.replaceChildren(el("p", {}, words)); c.last = setTimeout(() => { this.down(); ui.drawAsk(); }, STAYS);
  }

  // ---- what you've asked somebody ----

  // Whether they're seen to be doing something with somebody, so that an answer may be a while.
  busy(id) { const L = this.ui.live, act = L.guests.get(id)?.act; return !!act?.with?.length && act.ring === undefined && !(act.until < L.now()) || [...L.ceremonies.values()].some(c => ["gathering", "under way"].includes(c.state) && (c.people?.includes(id) || c.led === id || c.led?.id === id)); }
  still() { const s = this.ui.asking; if (!s) return; const says = s.willing ? `${s.who} would like to, once they're free` /* they've said so (meansYes, src/rites.js) */ : `Waiting for ${s.who}${s.to && this.busy(s.to) ? ", who's busy" : ""}`; if (s.says !== says) s.firstChild.replaceChildren(s.says = says); }
}
