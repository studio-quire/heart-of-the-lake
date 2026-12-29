// The ring at the lower left of a phone, pushed with a thumb to walk: a little way walks, all the way and held gathers into a run (world/steering.js). It's there only when there's walking to be done.
// The rest of the screen stays for looking round and tapping, with the other thumb too. (Claude Opus 5.6.)
import { el } from "./dom.js";
import { PUSH } from "/world/steering.js";

const REACH = 40;                                                            // how far a thumb goes, in the page's pixels
export class Stick {
  constructor(ui) {
    this.ui = ui; this.knob = el("i"); this.e = el("div", { class: "stick", hidden: true, "aria-hidden": "true" }, this.knob); let from = null;
    const set = e => { let x = (e.clientX - from.x) / REACH, y = (e.clientY - from.y) / REACH; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.knob.style.transform = `translate(${(x * REACH).toFixed(1)}px, ${(y * REACH).toFixed(1)}px)`; ui.steer.tilt = [x, -y]; if (!from.pushed && l >= PUSH) { from.pushed = true; ui.steer.press(); } };
    this.drop = () => { from = null; ui.steer.tilt = null; this.knob.style.transform = ""; this.e.classList.remove("held"); };
    this.e.addEventListener("pointerdown", e => { if (from) return; e.preventDefault(); this.e.setPointerCapture(e.pointerId); document.activeElement?.blur?.(); const b = this.e.getBoundingClientRect(); from = { id: e.pointerId, x: b.left + b.width / 2, y: b.top + b.height / 2 }; this.e.classList.add("held"); if (ui.attending) ui.attended(); set(e); });
    this.e.addEventListener("pointermove", e => from?.id === e.pointerId && set(e)); for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) this.e.addEventListener(t, e => from?.id === e.pointerId && this.drop()); this.e.addEventListener("contextmenu", e => e.preventDefault());
  }
  /** Whether it's any use just now; asked a few times a second. */
  tell() {
    const { ui } = this, on = !!ui.guests.mine && ui.cam.mode === "self" && !ui.guests.held && !ui.sheet && !ui.rite && !ui.aiming && ui.me?.place !== "ferry" && document.activeElement !== ui.talk; if (on === !this.e.hidden) return;
    this.e.hidden = !on; ui.root.classList.toggle("ringed", on); if (!on) this.drop();
  }
}
