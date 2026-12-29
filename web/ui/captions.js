// Everything said, sung or told at the foot of the picture, in one small room: a fifth of a phone's height, a little more during a
// ceremony. What's for you comes first and is shown whole, a few lines at a time if it's long. The talk round you is a quiet line under
// it (beside the ring, on a phone) that turns over: with ten people talking you see one of them, mostly whoever's nearest or in talk
// with you, and the rest is in Chat. What's read out to whoever's listening to the page is listening.js's to say, and goes by the same lines. (Claude Opus 5.6.)
import { el, labelled } from "./dom.js";

// Who gives way to whom. "rite" is a ceremony, a story in the arbour, the hall's flight; "tome" is said to you; "note" answers what you did.
const RANK = { rite: 5, tome: 4, note: 3, sung: 2, song: 2, news: 1, how: 0 }, TIMED = new Set(["rite", "sung", "song"]), NOTES = new Set(["note", "news"]);
const CLASS = { rite: "sung", tome: "tome", note: "note", sung: "sung", song: "sung song", news: "note", how: "note how", hum: "" }, GAP = 5, WAITING = 5, EACH = 3;
// How long a line is to read: a Chinese character is about half a word, and kana near enough.
export const reading = s => s.length + (s.match(/[\u3040-\u30ff\u3400-\u9fff]/g)?.length ?? 0) * 1.4;
/** How much of the foot of a phone is taken by what's in reach and what's been said to you, one over the other beside the ring. */
export const nearBy = (root, near) => `${(near?.childElementCount ? near.offsetHeight + 8 : 0) + (parseFloat(root.style.getPropertyValue("--toyou")) || 0)}px`;

export class Captions {
  constructor(ui) {
    this.ui = ui; this.lines = []; this.fore = el("div", { class: "fore" }); this.hum = el("div", { class: "hum" });
    this.e = el("div", { class: "captions", role: "log", "aria-live": "off" }, this.fore, this.hum); labelled(this.e, "What's being said");
  }
  /** kind: above, or "hum" for talk that isn't yours ("tome" is Reeve's answer; what guests say to you is toyou.js's). by: who's speaking. want: of the talk waiting, the least is shown first (Infinity: it's shown elsewhere, or only in Chat). ms: how long it stays, if nothing needs the room. told: in the lake's own voice. seen: asked again and again, and while it says no the line isn't shown. yours: said to them. others: about somebody else, and not them. soon: news that doesn't wait for the hall to have flown. */
  add({ kind, told, who, words, ms, n, by, want = 0, seen, beside, yours, others, soon }) {
    this.ui.listening?.line({ kind, who, words, by, want, seen, yours, others }); if (want === Infinity) return null;
    const e = el("p", { class: `${CLASS[kind]}${told ? " told" : ""}${beside ? " beside" : ""} waiting`, "data-n": n }, who && [el("small", {}, who), " "], words);
    const long = reading(e.textContent), few = Math.min(long, this.phone ? 100 : 170), l = { kind, e, by, want, seen, soon, came: performance.now(), shown: null };
    l.ms = ms ?? (kind === "hum" ? 3500 + few * 70 : kind === "tome" ? 12_000 + long * 150 : 3200 + long * 55); l.least = kind === "hum" ? 1200 + few * 50 : kind === "tome" ? 4500 + long * 70 : l.ms;
    if (kind === "rite" && long > 150) e.classList.add("long"); if (kind === "tome") for (const t of ["pointerdown", "wheel"]) e.addEventListener(t, () => { l.hand = true; }, { passive: true });
    if (kind === "news") for (const old of this.lines.filter(l => l.kind === "news" && !l.shown && !l.soon).slice(0, 1 - WAITING)) this.end(old);
    if (kind === "hum") for (const old of this.lines.filter(l => l.kind === "hum" && !l.shown && l.want).slice(0, 1 - 2 * WAITING)) this.end(old);
    if (kind === "tome") for (const old of this.lines.filter(l => l.kind === "tome" && l.by === by && !l.shown).slice(0, 1 - EACH)) this.end(old);          // nobody can fill it by themselves; the rest is in Chat
    this.lines.push(l); (kind === "hum" ? this.hum : this.fore).append(e); queueMicrotask(() => this.turn()); return l;         // once the page's other language has had its say
  }
  end(l, slowly) { if (!l) return; this.lines = this.lines.filter(x => x !== l); if (!slowly) return l.e.remove(); l.e.classList.add("fading"); setTimeout(() => l.e.remove(), 750); }
  clear(...kinds) { for (const l of this.lines.filter(l => kinds.includes(l.kind))) this.end(l); }
  /** Something said was taken back. */
  gone(n) { for (const l of this.lines.filter(l => l.e.dataset.n === String(n))) this.end(l); }
  /** Which line of the talk round you is under a press: whatever's said near you can be answered so. The lines take no press themselves, since a finger there may be looking round. */
  at(x, y) { return this.lines.find(l => l.kind === "hum" && l.shown && l.by && l.by !== this.ui.live.me && (r => x > r.left && x < r.right && y > r.top && y < r.bottom)(l.e.getBoundingClientRect())); }
  /** Whether it's their words you're looking at: their name's lit. */
  speaks(id) { return this.lines.some(l => l.by === id && l.shown) || this.ui.toyou.speaks(id); }
  get phone() { return innerWidth <= 760; }

  /** Who has the room now. Asked for whenever there's something new, and a few times a second. A question to you comes before anybody's talk. With a panel over the lake on a phone, or nothing but the lake, what's said to you waits; with Chat open it's been read there. */
  turn() {
    const t = performance.now(), phone = this.phone, { root, sheet, turned } = this.ui, low = phone && innerHeight <= 480 && innerWidth > innerHeight, rite = this.lines.some(l => l.kind === "rite"), asked = phone && !!root.querySelector(":scope > .asked:not([hidden])");
    const over = phone ? Math.max(0, ...[...root.querySelectorAll(":scope > :is(.asking, .offered, .undo)")].map(e => e.offsetHeight && e.offsetHeight + 8)) : 0, room = Math.max(84, Math.min(122, innerHeight * 0.25), innerHeight * (rite ? 0.3 : phone ? 0.2 : 0.24) - over), panel = phone && !!sheet || low && asked && over > 0 || root.classList.contains("bare"); let left = room;
    if (phone) { root.style.setProperty("--near", nearBy(root, root.querySelector(":scope > .near"))); }          // with something offered, only the first thing in reach is there
    const fresh = this.lines.filter(l => l.kind === "hum" && !l.shown && l.want < Infinity).length > 2 ? 4000 : 12_000;                       // two people's talk is all seen; in a crowd what's old has gone by
    for (const l of this.lines) if (l.by && turned?.has(l.by) || l.kind === "tome" && phone && sheet?.kind === "chat" && !this.ui.chatOf?.id /* one person's talk hasn't got it: it waits */) this.end(l);
    for (const l of this.lines) { const from = TIMED.has(l.kind) ? l.came : l.shown; if (from !== null && t > from + l.ms + (l.hand ? 15_000 : 0)) this.end(l, !!l.shown); else if (l.kind === "hum" && !l.shown && t > l.came + (l.want === 0 ? 12_000 : fresh)) this.end(l); }
    this.e.style.setProperty("--room", `${Math.floor(room)}px`); this.e.style.setProperty("--rows", over && parseFloat(root.style.getPropertyValue("--near")) > 40 ? 2 : 3);                       // so what's offered above it, with its buttons, never moves

    const read = l => l.shown !== null && t > l.shown + l.least + (l.hand ? 15_000 : 0) && !TIMED.has(l.kind), rank = l => (l.kind === "tome" && read(l) ? 1.5 : l.kind === "note" && low ? 4.5 : RANK[l.kind]), turn = l => (read(l) ? 2 : l.shown ? 0 : 1); let first = true, noted = false;
    for (const l of this.lines.filter(l => l.kind !== "hum").sort((a, b) => rank(b) - rank(a) || turn(a) - turn(b) || a.came - b.came)) {
      const note = NOTES.has(l.kind); let ok = !(panel && (!note || sheet?.stays)) && !((this.ui.firstQuiet || this.ui.sleeves?.between || this.ui.flies && l.kind === "news" && !l.soon /* it waits till the sleeper's eyes are shut, and is in Chat */) && ["sung", "song", "news"].includes(l.kind)) && !(note && noted) && l.seen?.() !== false, h = 0; if (ok) { this.show(l); h = l.e.offsetHeight + GAP; ok = first || h <= left || l.kind === "note" && !low; }          // what answers you is short, and doesn't wait behind something long (held sideways, it goes before it)
      if (ok) { left -= h; first = false; noted ||= note; if (!l.shown) { l.shown = t; this.faded(); } this.pages(l, t, room); } else if (read(l)) this.end(l); else { this.hide(l); if (!TIMED.has(l.kind)) l.shown = null; }
    }

    const most = panel || rite || asked || this.ui.firstQuiet || this.ui.sleeves?.between || sheet?.kind === "met" || low && over ? 0 : phone ? 1 : 3, on = this.lines.filter(l => l.kind === "hum" && l.shown), next = this.lines.filter(l => l.kind === "hum" && !l.shown && l.want < Infinity).sort((a, b) => a.want - b.want || b.came - a.came);
    for (const l of on) { left -= l.e.offsetHeight + GAP; } while (on.length && (left < 0 || on.length > most)) { const l = on.shift(); left += l.e.offsetHeight + GAP; this.end(l); }
    for (const l of next) {
      const old = on.find(read) ?? (l.want < 0 ? on[0] : null), more = on.length < most; if (!most || !more && !old) break;       // your own words don't wait
      this.show(l); const h = l.e.offsetHeight + GAP, over = old ? old.e.offsetHeight + GAP : 0;
      if (more && h <= left) left -= h; else if (old && h <= left + over) { left += over - h; on.splice(on.indexOf(old), 1); this.end(old); } else { this.hide(l); break; }
      l.shown = t; on.push(l); this.faded();
    }
    root.style.setProperty("--hum", on.length ? `${this.hum.offsetHeight + 5}px` : "0px"); root.style.setProperty("--over", `${over}px`);
  }
  show(l) { l.e.classList.remove("waiting"); }
  hide(l) { l.e.classList.add("waiting"); }
  faded() { for (const e of this.e.querySelectorAll(".fading")) e.remove(); }
  // Too long for the room: its lines turn over as they're read, unless a finger's on them.
  pages(l, t, room) {
    const e = l.e; if (!l.paged && e.scrollHeight <= e.clientHeight + 4) return; if (!l.paged) { l.paged = true; e.classList.add("paged"); if (!TIMED.has(l.kind)) l.least *= 1.3; } if (l.hand) return;
    const line = parseFloat(getComputedStyle(e).lineHeight), over = (e.querySelector(":scope > small")?.offsetHeight ?? 0) + 3, step = Math.max(1, Math.floor((room - over) / line)) * line; e.style.maxHeight = `${step + over}px`; const n = Math.ceil((e.scrollHeight - e.clientHeight - 10) / step) + 1, i = Math.min(n - 1, Math.floor((t - l.shown) / l.least * n));
    if (i !== l.at) { l.at = i; e.scrollTop = i * step; } e.classList.toggle("last", i === n - 1);
  }
}
