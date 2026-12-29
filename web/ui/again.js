// Coming back as yourself: the link that does it from anywhere, offered once there's something to come back to, and who this
// browser has been before. The key travels after a # so that it's never sent in an address; index.html takes it out of the
// address bar before anything else runs.
import { el, btn, fold, copyText, tongue, aName } from "./dom.js";
import { menu } from "./panels.js";
import { stepIn } from "./dress.js";

export const linkOf = key => `${location.origin}/#me=${key}`;
/** Their name without its other script, for a button. */
export const short = name => String(name ?? "").replace(/^(.*[a-z].*?)\s+[\u3400-\u9fff]+$/i, "$1");
export const keyIn = text => String(text ?? "").match(/lake(?:-[a-z0-9]{4}){4}(?![a-z0-9])/i)?.[0].toLowerCase() ?? null;

/** changed: it's a new one, just now, and what the lake says besides. */
export function wayBack(ui, changed) {
  const L = ui.live, key = L.as; if (!key) return; ui.offered?.remove(); ui.offered = null; const name = ui.me?.name ?? L.key()?.name ?? "yourself", link = linkOf(key);
  const copy = el("button", { type: "button", class: "main", onclick: async () => { copy.textContent = await copyText(link) ? "Copied" : "Select it and copy"; setTimeout(() => (copy.textContent = "Copy my link"), 2500); } }, "Copy my link");
  const send = navigator.share ? btn(null, "Send it to myself", () => navigator.share({ title: tongue.say(`Heart of the Lake, as ${name}`), url: link }).catch(() => {})) : null;
  const change = btn(null, "Change my link", async () => { change.disabled = true; const r = await L.rekey(); change.disabled = false; if (r.ok) { if (ui.sheet?.kind === "again") wayBack(ui, r); else ui.note("Your link has been changed. The new one is in the menu."); } else ui.note(r.lost ? "The lake can't be reached just now. If your link did change, this browser has the new one as well." : r.text); });
  ui.show("again", { zh: "歸", title: "Your way back", back: () => menu(ui), body: [
    changed && el("p", { role: "status" }, changed.still ? "This is your new link. Keep it in place of the one you had." : "This is your new link. The one you had opens nothing now, so keep this in its place."), changed?.still && el("p", {}, "The one you had has stood in an address, where others may have seen it, and the lake can't tell which of you this is. So it goes on for a month, doing only what a link does. If somebody else has it, tell Reeve, and we'll end it."), changed?.more && el("p", { class: "soft" }, changed.more),
    el("p", {}, "This link brings you back as ", aName(name), ", on any phone or computer. Keep it somewhere you'll find it."),
    el("p", { class: "keyword" }, link),
    el("p", { class: "soft" }, "It's a secret: anyone who has it can be you. We can't send it to you again if you lose it."),
    changed ? null : fold("Has somebody else seen it?", () => [el("p", {}, "You can have a new one. This one then stops working, wherever it's kept."), change]),
    fold("Using somebody else's computer?", () => [el("p", {}, "This browser remembers you, so the next person to use it could come back as you. Keep your link first, then have it forget."), btn(null, "Forget me in this browser", async () => { await L.forget(key); await L.leave(); ui.close(true); ui.outside(); ui.note("This browser has forgotten you."); })]),
  ], foot: [send, copy] });
}

/** Said once to anybody, when they've first made or been part of something that stays. */
export function offerWayBack(ui) {
  const id = ui.live.me; if (!id || ui.offered || ui.live.told(id)) return; if (ui.flies) return void setTimeout(() => offerWayBack(ui), 20_000); ui.live.tellOnce(id);
  const shut = () => { ui.offered?.remove(); ui.offered = null; };
  ui.offered = el("div", { class: "offered", role: "status" }, el("span", {}, "Keep a link that brings you back to this"), btn(null, "My link", () => wayBack(ui)), el("button", { type: "button", class: "close", "aria-label": "Not now", onclick: shut })); ui.captions.before(ui.offered);
  setTimeout(shut, 60_000);
}

/** Everybody this browser has been, to come back as. */
export function selves(ui, back) {
  ui.otherwise();
  ui.show("selves", { zh: "歸", title: "Come back as", body: el("div", { class: "list" }, ui.live.selves().map(s => el("button", { type: "button", onclick: () => back(s) }, aName(s.name, { class: "grow" })))), foot: btn(null, "Someone new", () => stepIn(ui)) });
}
