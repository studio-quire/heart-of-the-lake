// On their way somewhere they've asked to be taken: where to, how long it still is, and a line that fills as they go, under the year. A press opens the map, with the way on it. Nothing of it's there for a few steps, nor once they've taken
// themselves off somewhere else. (Claude Opus 5.6.)
import { place } from "/shared/shore.js";
import { el } from "./dom.js";

const LONG = 8000, YES = 60_000;                                                  // ms: a way shorter than this is over before it's read; and how long somebody who goes with them may take to say yes
const left = s => (s > 90 ? `${Math.round(s / 60)} minutes` : `${Math.max(1, Math.ceil(s / 5) * 5)} seconds`);
export class OnWay {
  constructor(ui) { this.ui = ui; this.on = false; this.words = el("span"); this.bit = el("i", { "aria-hidden": "true" }); this.e = el("button", { type: "button", class: "btn onway", hidden: true, onclick: () => ui.open("find") }, this.words, this.bit); }
  /** They've asked to be taken somewhere, and the lake has said yes: they set off now, or once whoever they're asking to come has said so too. */
  sets(to) { this.to = { to, t: this.ui.live.now(), off: false }; }
  stops() { this.to = null; this.on = false; this.e.hidden = true; }
  /** A few times a second. */
  tell(now) {
    const { ui } = this, m = ui.me, end = m?.path?.at(-1)[2] ?? 0, from = m?.path?.[0][2] ?? 0, T = this.to, taken = !!m && (ui.guests.lakeWalks || ui.steer.inTow(m, now)); if (T && (!m || (T.off ? now > end || !taken : now > T.t + YES))) this.to = null;
    this.on = !!this.to && taken && from > T.t - 3000 && m.path.length > 1 && now < end - 400 && end - from > LONG && m.place !== "ferry"; if (this.on) T.off = true; const shows = this.on && !ui.rite && !ui.aiming; if (this.e.hidden === shows) this.e.hidden = !shows; if (!shows) { this.said = ""; return; }
    this.bit.style.transform = `scaleX(${Math.min(1, Math.max(0, (now - from) / (end - from))).toFixed(3)})`; const g = ui.live.guests.get(T.to), said = [g?.id ?? m.place, left((end - now) / 1000)]; if (said.join() === this.said) return; this.said = said.join();
    this.words.replaceChildren(...(g ? ["To ", ui.called(g), `: ${said[1]}`] : [`To ${place(m.place)?.name ?? "the terrace"}: ${said[1]}`]));
  }
}
