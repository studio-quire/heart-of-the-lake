// For whoever has turned away from somebody: a line, to them alone, that that one's where they are, or on the way there, or is where they're going.
const AGAIN = 5 * 60_000; // ms

export class Apart {
  constructor(ui) { Object.assign(this, { ui, had: new Map() /* id: {place, t} */, knows: null }); }
  /** A few times a second, so the least that can be. */
  tell(now) {
    const { ui } = this, { me, turned } = ui; if (!me || !turned || ui.rite) return; const fresh = [], on = g => g?.path?.at(-1)[2] > now, first = !this.knows; this.knows ??= new Set(turned);
    for (const id of this.knows) if (!turned.has(id)) { this.knows.delete(id); this.had.delete(id); }
    for (const id of turned) {
      const g = ui.live.guests.get(id), had = this.had.get(id), anew = !this.knows.has(id) && !on(g); this.knows.add(id); if (!g || g.place !== me.place || had?.place === g.place && now - had.t < AGAIN) continue;
      this.had.set(id, { place: g.place, t: now }); if (!anew || first) fresh.push(g); // turned from just now, and there: that's why. Not on the way there, as whoever's still up on the crane is
    }
    if (!fresh.length) return; const there = fresh.find(g => !on(g)); // of several, one line, and first of whoever's there
    ui.news(!there ? "Somebody you've turned from is on the way to where you are." : on(me) ? "Somebody you've turned from is where you're going." : "Somebody you've turned from is here.");
  }
}
