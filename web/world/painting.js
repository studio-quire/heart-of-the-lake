// The flowers in the moon gate, on the page: asked for and made a little before their minute, only by a page that's near enough to see them, and gone
// again after it. Nothing says that they're coming, and nothing that they're there but themselves; there's a button by whoever's standing at them, as at anything here.
import { gateAt } from "/shared/painting.js";
import { MOON_GATE as GATE } from "/shared/shore.js";

const SEEN = 75, NEAR = 3.4, AHEAD = 9000 + Math.random() * 14_000;                                    // metres; and ms ahead, not all the pages at once
const dist = (p, x = GATE.x, z = GATE.z) => Math.hypot(p.x - x, p.z - z);

export class Painting {
  constructor(place, live, guests, ui) {
    Object.assign(this, { place, live, guests, ui, from: 0, asked: null }); place.hush = 0;
    live.addEventListener("flower", e => this.up && place.bloom?.touched(e.detail.flower));
    live.addEventListener("flowers", e => { if (this.up && e.detail.flowers) { place.flowering(e.detail.flowers); this.asked = null; } });
    live.addEventListener("yours", e => { if (place.bloom) place.bloom.yours = new Set(e.detail); });
  }
  get up() { return !!this.from; }
  async fetch(from) { const f = await fetch("/api/flowers").then(r => (r.ok ? r.json() : null)).catch(() => null); if (this.from === from && f?.from === from) await this.place.flowering(f); }
  // Nobody going out to say goodbye has lights running up beside them, nor has anybody who's to be left in peace.
  quiet() { return !!this.ui.easy || [...this.live.ceremonies.values()].some(c => c.kind === "farewell" && ["farewell", "moon-gate"].includes(c.place)); }
  tell(now, dt) {
    const g = gateAt(now), { place } = this;
    if (this.from && (this.from !== g.from || now > g.until + 500)) { this.from = 0; this.asked = null; place.flowering(null); }
    if (!this.from && now > g.from - AHEAD && now < g.until - 5000 && !document.hidden && place.made && !place.apart && dist(place.camera.position) < SEEN) { this.from = g.from; this.fetch(g.from); }
    if (!this.from) return; const hush = this.quiet() ? 1 : 0; place.hush += (hush - place.hush) * Math.min(1, dt * 0.8);
    if (g.on && place.bloom && this.live.me && this.asked !== this.live.me) { this.asked = this.live.me; this.live.send({ type: "flowers" }); }
  }
  /** Pressed on one: what that does, or null. before: whoever else that press could mean, who has it if they're nearer. */
  pressed(ray, before) {
    const m = this.guests.mine, now = this.live.now(); if (!m || !gateAt(now).on || !this.place.bloom || dist(m) > 9 || m.y > 2.6) return null;
    const f = this.place.bloom.under(ray), eye = this.place.camera.position; if (before?.pos && dist(before.pos, eye.x, eye.z) < dist(eye)) return null; return f && (() => this.hand(f.word));
  }
  hand(word) { return this.ui.do({ touch: word ? `flower ${word}` : "flower" }); }
  /** The button for whoever's standing at them. */
  beside(m) { const b = this.place.bloom, g = gateAt(this.live.now()); if (!g.on || !b?.flowers.some(f => !f.bud) || this.ui.easy || m.y > 2.6 || dist(m) > NEAR || g.until - this.live.now() < 5000) return []; const yours = b.yours.size > 0; return [["The paper flowers", yours ? "Put a hand to yours" : "Put a hand to one", () => this.hand(), "flowers"]]; }
}
