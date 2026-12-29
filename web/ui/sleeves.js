// The page's part in sleeves (src/sleeve.js, web/world/ribbons.js): what there is between you and whoever's at your side in the dance, and what a press does about it. Nothing of its own lies on the screen. That a sleeve's held out to you is said by the silk,
// which lights towards you; and what can be done with somebody stands in small letters under their own name, where the lake says whatever else it says of them. The same things are on their card and under Do, for whoever goes by the keyboard or by ear.
// (Claude Opus 5.6.)
import { besideIn, floorOf } from "/shared/dance.js";
import { CRANE } from "/shared/crane.js";
import { el, nameOf, aName } from "./dom.js";

const HUSH = 9000, AGAIN = 600_000, SETTLES = 3500, SAID = 30_000; // ms: how long what others say waits for one that's held out; before one can be held out to the same person again; how long they've danced before anything's offered them; how long it's said under somebody's name that you could hold one out to them

export class Sleeves {
  constructor(ui) { this.ui = ui; this.beside = []; this.bird = false; this.under = new Map(); this.ons = new Map(); this.held = new Map(); this.at = new Map(); this.knots = new Set(); this.came = new Map(); this.end = null; }
  get R() { return this.ui.guests.ribbons; }

  /** Take one that's held out, or hold one out. */
  async take(id) { if (this.R?.taking?.id === id && this.ui.live.now() - this.R.taking.t < 1500) return; /* the finger has come down, and now it's been lifted */ if (this.R) this.R.taking = { id, t: this.ui.live.now() }; this.put(); navigator.vibrate?.(14); const r = await this.ui.do({ sleeve: id }, { quiet: true }); if (!r.ok && this.R) this.R.taking = null; return r; }
  async offer(id) { const { live } = this.ui; live.aimedAt = id; /* where the lake says only that it's out, we still see to whom */ const r = await this.ui.do({ sleeve: id }, { quiet: true }); if (r.ok) this.held.set(id, live.now()); }
  back(id) { if (this.ui.live.now() - this.held.get(id) < 1500) return; /* the same finger, twice */ this.ui.do({ sleeve: "back" }, { quiet: true }); }
  let(id) { this.held.set(id, this.ui.live.now()); this.ui.do({ sleeve: `no ${id}` }, { quiet: true }); }
  danceOn(id) { const until = this.ui.live.guests.get(id)?.act?.sleeve?.until; this.ons.set(id, until); if (this.R) this.R.past = until; /* the camera has done with it too, and the silk no longer lights */ this.put(); this.ui.do({ sleeve: "no" }, { quiet: true }); }

  /** Whether somebody's sleeve is out to us, and we've not danced on from it. */
  out(id, now) { const { ui } = this, x = ui.live.guests.get(id)?.act?.sleeve; return x?.to === ui.live.me && x.until > now && this.ons.get(id) !== x.until && !ui.turned?.has(id) ? x : null; }
  /** Who has one out to us, if anybody: whose it is, and since when. */
  coming(now) { for (const g of this.ui.live.guests.values()) { const x = g.act?.sleeve && this.out(g.id, now); if (x) return { id: g.id, since: x.until - 120_000 }; } return null; }

  /** A press on the lake: on the silk itself, or on whoever's holding theirs out. What it does, or null. */
  pressed(ray, person) {
    const { ui } = this, me = ui.me, now = ui.live.now(); if (me?.act?.ring === undefined) return null; const id = this.R?.pick(ray, me.id) ?? (person && this.out(person.g.id, now) ? person.g.id : null); if (!id || id === "crane") return null;
    return this.out(id, now) ? () => this.take(id) : me.act.tied?.includes(id) ? () => ui.do({ sleeve: id }, { quiet: true }) : null;
  }

  // Each frame: what a finger finds at the end of it, a thumb wide and not to be seen. It goes where the silk goes, but gently.
  follow(now) {
    const { ui } = this, c = ui.place.camera, x = !ui.sheet && ui.cam.mode === "self" ? this.coming(now) : null, p = x && now - x.since > 700 ? this.R?.endFor(x.id, ui.live.me)?.project(c) : null; if (!p || p.z > 1 || Math.abs(p.x) > 1 || Math.abs(p.y) > 0.95) return this.put();
    const X = (p.x * 0.5 + 0.5) * innerWidth, Y = (0.5 - p.y * 0.5) * innerHeight; if (this.end?.id !== x.id) { this.put(); const g = ui.live.guests.get(x.id), e = el("button", { type: "button", class: "silk", onpointerdown: () => this.take(x.id), onclick: () => this.take(x.id) }, el("span", { class: "unseen" }, "Take ", aName(nameOf(g)), "'s sleeve")); ui.names.after(e); /* it can't be seen, so whatever can be lies over it */ this.end = { id: x.id, e, x: X, y: Y, t: 0 }; }
    const l = this.end, t = performance.now(), k = 1 - Math.exp(-(t - l.t) / 95); l.t = t; l.x += (X - l.x) * k; l.y += (Y - l.y) * k; l.e.style.transform = `translate(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px) translate(-50%, -50%)`;
  }
  put() { this.end?.e.remove(); this.end = null; }

  /** What there is between us and one at our side: "held" theirs is out to us, "tied", "out" ours is out to them, "free" ours could be, "beside" nothing just now. */
  how(id, now) {
    const { live } = this.ui, a = this.ui.me?.act, o = live.guests.get(id), tied = a?.tied ?? [], aimed = a?.sleeve?.until > now ? a.sleeve.to ?? live.aimedAt : null; if (!o) return null;
    return tied.includes(id) ? "tied" : this.out(id, now) ? "held" : o.away ? "away" : aimed === id ? "out" : aimed || tied.length > 1 || o.act?.tied?.length > 1 || this.held.get(id) > now - AGAIN || this.ons.has(id) || this.ui.turned?.has(id) || now - a.since < SETTLES ? "beside" : "free";
  }
  /** What there is to do about it, in words and what they do: for their card, and for Do. The first is what stands under their name. */
  choices(id, now = this.ui.live.now()) {
    if (!this.beside.includes(id)) return []; return { held: [["Take their sleeve", Object.assign(() => this.take(id), { now: true })], ["Dance on without it", () => this.danceOn(id)]], out: [["Draw your sleeve back", () => this.back(id)]], free: [["Hold out a sleeve", () => this.offer(id)]], tied: [["Give the ribbon a pull", () => this.ui.do({ sleeve: id }, { quiet: true })], ["Let the ribbon go", () => this.let(id)]] }[this.how(id, now)] ?? [];
  }

  /** The same for a panel, which may have been open a while: what's pressed is only done if it can be still. Drawing one's sleeve back, once they'd taken it, let go of every ribbon one had. */
  buttons(id, make) { return this.choices(id).map(([words], i) => make(words, () => { this.ui.close(); this.choices(id).find(([w]) => w === words)?.[1](); }, i)); }

  /** A few times a second. */
  tell(now) {
    const { ui } = this, { live, guests } = ui, me = ui.me, a = me?.act, g = id => live.guests.get(id), D = guests.mine && a?.ring !== undefined && a.since <= now && !ui.rite && !ui.attending ? guests.dancers(floorOf(a)).filter(d => !(d.act.until < now) && (d.act.since ?? 0) <= now /* somebody still on the way isn't at our side */) : [];
    const ids = (this.beside = (D.length ? besideIn(D.filter(d => d.id !== CRANE), me.id) : []).filter(g)) /* the tame crane makes way for a sleeve, so whoever's beyond it is beside us, as the lake has it (beside, src/sleeve.js) */, other = D.find(d => d.id !== me?.id && !ids.includes(d.id) && g(d.id) && (this.out(d.id, now) || a.tied?.includes(d.id))); if (other) ids[ids.length > 1 ? 1 : ids.length] = other.id;
    const bird = ui.place.cranes?.userData?.tame, floor = live.floor; this.bird = !ids.length && !!D.length && floor?.how === "alone" && floor.id === me.id && bird?.how === "dances" && now - a.since > SETTLES && !(floor.sleeve?.lets > now - 45_000); // alone with the tame crane, it takes the end of one as anybody would
    if (this.dance !== a?.since) { this.dance = a?.since; this.ons.clear(); this.came.clear(); }
    const x = this.coming(now); if (x && this.heard !== x.id + x.since) { this.heard = x.id + x.since; ui.heardOnly(aName(nameOf(g(x.id))), " is holding out a sleeve to you."); } // once, and whether or not the silk's in the picture or a panel's open: it's for whoever goes by ear
    // That you could hold one out is said to begin with, and to a mouse that's over them, and never beside one that's out to us; otherwise it's on their card. A dance goes on for minutes, and it's for looking at.
    const said = id => { if (!this.came.has(id)) this.came.set(id, now); return now - this.came.get(id) < SAID || ui.over === id; };
    this.under = new Map(ids.map(id => [id, this.how(id, now)]).map(([id, how]) => [id, how === "free" && (!said(id) || this.coming(now)) ? null : (how === "tied" || how === "beside" && this.held.has(id)) ? (ui.unfinished.greeting(id) || ui.unfinished.greeted(id) ? null : ["Say hello", () => ui.unfinished.hello(id)]) : this.choices(id, now)[0]]).filter(([, x]) => x));
    const tied = a?.tied ?? []; for (const id of tied) if (!this.knots.has(id) && live.aimedAt === id && g(id)) { live.aimedAt = null; navigator.vibrate?.(14); ui.news(aName(nameOf(g(id))), " has taken your sleeve."); } this.knots = new Set(tied);
    for (const id of tied) { const p = g(id)?.act?.pull; if (p?.to === me.id && this.at.get(id) !== p.t) { this.at.set(id, p.t); if (now - p.t < 3000) setTimeout(() => navigator.vibrate?.(9), 500); } }
  }
  /** While a hand is held out, and as they look at one another: whatever's said that isn't to us would lie across it, so it waits (captions.js). Only for a while: what others say goes by, and a sleeve nobody takes is out for two minutes. */
  get between() { const a = this.ui.me?.act, now = this.ui.live.now(); return !!this.end && now - this.coming(now)?.since < HUSH || a?.ring !== undefined && Object.entries(a.knots ?? {}).some(([id, t]) => a.tied?.includes(id) && now - t < 7500); }
  /** Whether there's anything between us and somebody just now, or about to be: then nothing else is offered beside it. */
  get busy() { const a = this.ui.me?.act; return !!(a?.ring !== undefined && (a.sleeve || a.tied?.length || this.end || this.beside.some(id => this.out(id, this.ui.live.now())))); }
}
