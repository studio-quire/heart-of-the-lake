// The guests' songs as they're played in the song stage: from there, for whoever's near enough, and by the lake's own clock, so that everybody hears the same (Claude Opus 5.6).
// web/ui/songs.js says what's to be played; this sounds each note as its moment comes, and nothing of it is fetched till somebody's there to hear it.
import { Players } from "./players.js";
import { STAGE } from "/shared/songstage.js";
const AHEAD = 0.45, HEARS = 60, AT = { x: STAGE.x, y: STAGE.y + 1.4, z: STAGE.z };
export class SongSound {
  constructor(desk) { this.d = desk; this.of = null; }
  // p: {key, from, until, notes} from perform(), or null. now: the lake's, in ms.
  tell(p, now) {
    const d = this.d, far = Math.hypot(d.ear.x - AT.x, d.ear.z - AT.z); if (this.of && this.of !== p?.key) { this.players?.hush(); this.of = null; } if (!p || far > HEARS || now > p.until) return;
    // Out over the grass it's small; under the dome it's all round, and the mountains have a little of it.
    if (!this.players) { const place = (this.place = d.at(AT, { near: 7, fall: 1.5, hills: .22, hall: .10, to: d.songs })), near = d.c.createGain(); near.connect(place.in); near.hall = place.hall; this.players = new Players({ c: d.c, get bank() { return d.bank; }, index: () => d.index(), file: n => d.file(n), near }); }
    if (this.of !== p.key) { this.of = p.key; this.next = 0; this.players.ready([...new Set(p.notes.map(n => n.inst))]).catch(() => {}); }
    if (!(this.moved > d.c.currentTime - .25)) { this.moved = d.c.currentTime; this.place.move(AT); }
    const at = (now - p.from) / 1000, c = d.c.currentTime; for (let n; (n = p.notes[this.next]) && n.at < at + AHEAD; this.next++) if (n.at > at - .12) this.players.note(n, c + Math.max(0, n.at - at));
  }
}
