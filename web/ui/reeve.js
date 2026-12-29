// Telling Reeve, the lake's own, what's wrong or what's wished for: from the menu, ashore or not, and by going up to them.
// It goes by an ordinary request and not the socket, since the line to the lake may be the very thing that's broken. What the page knows
// of how it's doing goes along, and is there to be seen and left out. Where there's no script at all, /tell is the same.
import { browserOf } from "/shared/browser.js";
import { el, zh, btn, fold, theirWords } from "./dom.js";
import { menu } from "./panels.js";
import { answered } from "./care.js";

const HELD = "lake.talk", held = () => { try { return JSON.parse(localStorage.getItem(HELD) || "null"); } catch { return null; } }, hold = x => { try { localStorage.setItem(HELD, JSON.stringify(x)); } catch { /* private window: the talk lasts as long as the page */ } ours = x; };
let ours = null;
// Whose talk it is: the guest's, ashore or known to this browser, or one known only by its own secret.
const whose = ui => { const key = ui.live.as ?? ui.live.key()?.key; return key ? { key } : { talk: (ours ?? held())?.talk }; };
const ask = (ui, more) => ui.live.post("tell", { ...whose(ui), ...more });

export function circumstances(ui) {
  const q = ui.place?.q, ms = ui.place?.frame, me = ui.me, wrong = (window.wrong ?? []).slice(-3);
  return [`${browserOf(navigator.userAgent)}, ${innerWidth} by ${innerHeight}${devicePixelRatio > 1 ? ` at ${Math.round(devicePixelRatio * 10) / 10}` : ""}`, ms && `${Math.round(1000 / ms)} pictures a second${q ? `, detail ${q.detail}` : ""}`, me ? `at ${ui.placeName(me.place)}, ${ui.steer.how === "walk" ? "on foot" : ui.steer.how === "fly" ? "flying" : "swimming"}` : "not ashore", ui.live.ws?.readyState !== 1 && "no line to the lake", /^zh/.test(document.documentElement.lang) && `lang ${document.documentElement.lang}`, ...wrong.map(w => `error: ${w}`)].filter(Boolean).join("; ").slice(0, 500);
}

const WORD = { mended: "Mended", no: "Staying as it is", "looked at": "Being looked at" };
const line = l => (l.who === "guest" ? el("p", { class: "soft", dir: "auto" }, l.words) : el("div", { class: "said" }, theirWords(l.words, { dir: "auto" }), el("small", {}, `Reeve${l.by ? `, by ${l.by}` : ""}`)));
const outcome = c => el("div", { class: "said" }, el("span", {}, `${WORD[c.state]}: `, theirWords(c.line, { dir: "auto" })), el("small", {}, theirWords(`“${c.words}”`, { dir: "auto" })));

export async function tellReeve(ui, back) {
  const list = el("div", { class: "part" }), about = circumstances(ui), tick = el("input", { type: "checkbox", checked: true });
  const t = ui.field("reeve", { rows: 3, maxlength: 1500, placeholder: "What went wrong, or what you'd like", "aria-label": "What you'd like to tell Reeve", dir: "auto" });
  const p = ui.show("reeve", { zh: "阿梭", title: "Tell Reeve", tall: true, back: back ?? (() => menu(ui)), body: [
    el("p", { class: "soft" }, "Reeve belongs to the lake, and is a language model. Say it in any language. The builders can read it; nobody else here can."), list,
    fold("What goes along with it", () => [el("p", { class: "soft" }, about), el("label", { class: "tick" }, tick, "Send this too")]),
  ], foot: [t, el("button", { type: "button", class: "main", onclick: () => send() }, "Tell them")] }), b = p.querySelector("footer .main"), end = () => { p.scroller().scrollTop = 1e6; };
  const send = async () => {
    const words = t.value.trim(); if (!words) return t.focus();
    const mine = line({ who: "guest", words }), wait = el("p", { class: "soft", role: "status" }, "…"); list.append(mine, wait); t.value = ""; b.disabled = true; end();
    const r = await ask(ui, { words, ...(tick.checked && { page: about }) }); b.disabled = false; wait.remove();
    if (r.care) { t.sent(); return answered(ui, r.care); }
    if (!r.ok) { mine.remove(); t.value = words; return ui.note(r.text); } // still theirs to send again
    t.sent(); if (r.talk) hold({ talk: r.talk, seen: Date.now() }); list.append(line({ who: "rep", ...r.says })); end();
  };
  if (!matchMedia("(pointer: coarse)").matches) t.focus({ preventScroll: true });
  const w = whose(ui), had = (w.key || w.talk) && await ask(ui, {}); if (had?.ok && !list.children.length) { list.append(...[...(had.came ?? []).map(c => [c.t, outcome(c)]), ...(had.lines ?? []).map(l => [l.t, line(l)])].sort((a, b) => a[0] - b[0]).map(x => x[1])); if (list.children.length) end(); }
}

// Reeve's answer to something said in the ordinary way, or to their name: at the foot, for whoever said it.
export const spoke = (ui, { words, by }) => { ui.air.add({ kind: "tome", who: `Reeve${by ? `, by ${by}` : ""}`, words: [theirWords(words, { dir: "auto" })] }); ui.logs({ kind: "told", ours: true, t: ui.live.now(), text: `Reeve: ${words}` }); };

// Somebody who told them something without ever coming ashore hears what came of it here.
export async function word(ui) {
  const x = held(); if (!x?.talk || ui.live.key()) return; const r = await ask(ui, {}), fresh = r.ok && r.came?.filter(c => c.t > x.seen); if (!fresh?.length) return;
  hold({ ...x, seen: Date.now() }); ui.note(`Reeve has word of what you told them. ${fresh.map(c => `${WORD[c.state]}: ${c.line}`).join(" ")}`);
}
