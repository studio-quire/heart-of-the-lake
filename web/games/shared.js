// What the three panels share.
import { el, tongue } from "/ui/dom.js";

export const han = (text, cls) => el("span", { lang: "zh-Hant", translate: "no", class: cls }, text);
// A word as it stands on paper or silk: character, how it's said, what it means.
export const word = (w, props = {}, tag = "button") => el(tag, { class: "gword", ...(tag === "button" && { type: "button" }), ...props }, el("b", { lang: "zh-Hant", translate: "no" }, w.zh), w.pinyin && el("i", {}, w.pinyin), el("span", {}, w.en));
export const GAP = "＿";

// Asks the lake, and gives back what the games answered with.
export async function ask(live, fields) {
  if (!live.me) return { ok: false, text: "Step in first, and it's yours to try." };
  const r = await live.do(fields), d = r.did?.find(x => x.game) || r.did?.at(-1);
  return { ok: r.ok, text: d?.text ? tongue.told?.(d.text) ?? d.text : r.text || "", game: d?.game || {} };
}
// A panel that's kept between openings: `opened` runs each time it comes back into view, or the line to the lake does.
export class Panel {
  constructor(ui) { this.ui = ui; this.live = ui.live; this.el = el("div", { class: "games" }); ui.live.addEventListener("you", () => { if (this.seen && !this.waiting) this.opened?.(); }); }
  tell(now) { const seen = this.el.isConnected; if (seen && !this.seen) { this.el.closest(".panel")?.classList.add("tall"); this.opened?.(); } this.seen = seen; if (seen) this.moving?.(now); }
  // Keeps the reader where they were on the page, and says aloud what changed.
  draw(...kids) { const s = this.el.closest(".body"), y = s?.scrollTop; this.el.replaceChildren(...kids.flat(3).filter(Boolean)); if (s) s.scrollTop = y; }
  async busy(f) { if (this.waiting) return; this.waiting = true; this.el.classList.add("waiting"); try { await f(); } finally { this.waiting = false; this.el.classList.remove("waiting"); } }
}
