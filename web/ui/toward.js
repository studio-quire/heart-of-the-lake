// Looking at whoever one has been brought to, or is speaking to.
const NEAR = 14, SPEAKS = 12;                                     // metres: how far off somebody is still whom they've come to; and is spoken to face to face

export class Toward {
  constructor(ui) { this.ui = ui; }
  /** They've asked to be taken to somebody (a guest's id), or to a place because there are people there (joins). */
  sets(to, joins) { this.spoke = null; this.to = /^g\d+$/.test(to) || joins ? { id: joins ? null : to, t: this.ui.live.now() } : null; }
  far(b) { const m = this.ui.guests.mine; return b && m && b.aboard === this.ui.guests.all.get(this.ui.live.me)?.aboard ? Math.hypot(b.pos.x - m.x, b.pos.y - m.y /* under the crane isn't beside */, b.pos.z - m.z) : Infinity; }
  /** Whether they're well in the picture as it is. */
  sees(b) { const p = this.ui.guests.head(b.g.id)?.project(this.ui.place.camera); return !!p && p.z < 1 && Math.abs(p.x) < 0.8 && Math.abs(p.y) < 0.95; }
  /** Somebody they've just said something to: their own body turns as well, if it's doing nothing else. The look comes round only if that one's out of the picture, not again once they've looked elsewhere since (they may be talking to a friend and watching the rain), and not in the air, where there's that to see. */
  speaks(id) {
    const { ui } = this, b = ui.guests.all.get(id), m = ui.guests.mine, S = ui.steer; if (!(this.far(b) < SPEAKS) || ui.rite || ui.cam.mode !== "self") return;
    if (!ui.me?.act && !ui.guests.lakeWalks && !ui.guests.held && !S.goal && S.how === "walk" && !m.air && !(m.speed > 0.05) && ui.me?.place !== "ferry" && this.far(b) > 0.3) { m.facing = Math.atan2(b.pos.x - m.x, b.pos.z - m.z); S.turned(); }
    if (ui.place.hallNow.up || ui.riding || this.sees(b) || this.spoke?.id === id && (ui.cam.dragged ?? -99) > this.spoke.t) return; this.spoke = { id, t: ui.cam.t }; this.looks(b);
  }
  /** Round to somebody, no further than it must, so that they're in the picture beside one's own back: straight at whoever's a step away, they'd be behind it. settles: and out again, if they are. */
  looks(b, settles) {
    const { cam } = this.ui, m = this.ui.guests.mine, d = Math.max(0.5, this.far(b)), beside = Math.min(0.7, 0.14 * (1 + Math.min(cam.dist, 5.5) / d)), to = Math.atan2(m.x - b.pos.x, m.z - b.pos.z), off = Math.atan2(Math.sin(to - cam.yaw), Math.cos(to - cam.yaw));
    if (cam.t - (cam.dragged ?? -99) < 6 /* they're looking about */ || !settles && Math.abs(off) < beside + 0.1) return; cam.glances = { to: cam.yaw + off - (off < 0 ? -1 : 1) * beside, t: cam.t };
  }
  /** A few times a second. */
  tell(now) {
    const { ui } = this, T = this.to, g = ui.me; if (!T) return; if (!g || g.stepped && T.off || ui.riding || now > T.t + 240_000) return void (this.to = null); // they've gone off by themselves, or up on the crane
    if (g.path.at(-1)[2] > now - 300) { T.off ||= g.path.length > 1; return; } if (!T.off && now < T.t + 2500 /* the lake's answer is here before word that they've set off */) return;
    this.to = null; if (ui.cam.mode !== "self" || ui.rite) return; const all = T.id ? [ui.guests.all.get(T.id)] : [...ui.guests.all.values()].filter(b => b.g.id !== g.id && !b.g.own && !b.g.away && !b.g.still && !ui.turned?.has(b.g.id)), b = all.filter(b => this.far(b) < NEAR).sort((p, q) => this.far(p) - this.far(q))[0]; if (b) this.looks(b, this.far(b) < 4);
  }
}
