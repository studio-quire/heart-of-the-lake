// Every song that was made at the song stage, to be heard there one after another (src/songs.js, forShelf): in the order they were made, the newest first, and found by what they're called or who's in them. And those that aren't finished,
// which anybody can go on with. Fetched when it's first opened. (Claude Opus 5.6.)
import { clock } from "/shared/clock.js";
import { el } from "./dom.js";
import { plain } from "./grotto.js";
import { goesBy, people, hearFrom, hearing, listening, onward, next, open } from "./songs.js";

const when = t => { const c = clock(t); return `Year ${c.of}, century ${c.century}`; };
export const line = (ui, x, does, says) => { const { called, by } = goesBy(ui, x), who = by.length ? people(by) : el("span", {}, "A song"); return el("button", { type: "button", class: "spot", "data-song": x.id, onclick: does }, el("span", { class: "grow" }, called.length ? called.map((e, i) => (i ? el("span", {}, e) : e)) : who, el("small", {}, called.length ? [who, " · "] : null, el("span", {}, says ?? when(x.t))))); };

/** q: begins with that in the field. waiting: begins at those that aren't finished. */
export function shelf(ui, { q = "", waiting = false, back } = {}) {
  let list = [], more = false, turn = 0, soon, open_ = waiting, p = null; const field = ui.field("songsought", { type: "search", placeholder: "Its name, or somebody in it", "aria-label": "Its name, or somebody in it", oninput: () => { clearTimeout(soon); soon = setTimeout(() => load(), 250); } }); if (q) field.value = q;
  const now = ui.live.song, hangs = now?.state === "open" && now.lines.some(l => !l.gone) ? el("div", { class: "list" }, line(ui, { ...now, t: now.lines.findLast(l => !l.gone)?.t ?? now.t }, () => hearFrom(ui, [now], 0), "Hanging there now")) : null;
  const spot = el("div", { class: "list" }), none = el("p", { class: "soft", hidden: true }), rest = el("button", { type: "button", class: "btn", hidden: true, onclick: () => load(true) }, "More of them"), foot = el("div", { class: "row" });
  const asks = after => { const words = field.value.trim(), open = open_; return ui.live.songsMade({ ...(words && { q: words }), ...(after && { after }), ...(open && { open }) }); }, further = () => { const q = field.value.trim(); return list_ => ui.live.songsMade({ ...(q && { q }), after: list_.at(-1)?.id }); };
  const from = i => { const all = [...list], on = further(); hearFrom(ui, all, i, more ? () => on(all) : null); };
  // One that isn't finished is heard by itself: what's wanted there is somebody to go on with it.
  const goesOn = async x => { const r = await ui.live.songsMade({ id: x.id }); if (r?.song?.lines.length < 13) open(ui, { of: r.song }); else { ui.note("Somebody has finished it meanwhile."); load(); } };
  const draw = () => {
    ui.keeps(spot, () => spot.replaceChildren(...list.map((x, i) => (!open_ ? line(ui, x, () => from(i)) : el("div", { class: "goes-on" }, line(ui, x, () => hearFrom(ui, [x], 0)), plain("Go on with it", () => goesOn(x)))))));
    if (hangs) hangs.hidden = open_ || !!field.value.trim(); none.hidden = list.length > 0; none.textContent = field.value.trim() ? "None that goes by that." : open_ ? "None is waiting just now. Whoever begins one leaves it here for somebody to go on with." : "None has been finished yet."; rest.hidden = !more; marks(); feet();
  };
  const marks = () => { const id = hearing.of()?.song.id; for (const b of p?.scroll.querySelectorAll(".spot") ?? []) b.dataset.song === id ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"); };
  const feet = () => { const run = listening(), main = (words, f) => el("button", { type: "button", class: "main", onclick: f }, words), is = `${!!run} ${onward()} ${!!hearing.of()} ${open_} ${list.length > 0}`; if (is === foot.is) return; foot.is = is; ui.keeps(foot, () => foot.replaceChildren(...(run || hearing.of() ? [el("button", { type: "button", class: "btn", onclick: () => { hearing.stop(); marks(); feet(); } }, "Stop"), onward() && main("The next one", () => { next(ui); })] : [!open_ && list.length > 0 && main("Hear them one after another", () => from(0))]).filter(Boolean))); };
  const load = async on => { const mine = ++turn, r = await asks(on ? list.at(-1)?.id : null); if (mine !== turn || ui.sheet !== p) return; if (!r) { none.hidden = false; none.textContent = "The lake didn't answer. Try again in a moment."; return; } const had = list.length; list = on ? [...list, ...r.list] : r.list; more = r.more; draw(); if (!on && field.value.trim()) ui.listening.here(list.length ? `${list.length}${more ? " or more" : ""} found` : "None that goes by that"); else if (on && !ui.handed) ui.moves(spot.querySelectorAll(".spot")[had]); };
  const tabs = [["Finished", false], ["Not finished", true]].map(([words, v]) => el("button", { type: "button", role: "tab", class: "tab", onclick: () => { if (open_ === v) return; open_ = v; tab(); list = []; load(); } }, el("span", {}, words))), tab = () => tabs.forEach((b, i) => b.setAttribute("aria-selected", String(!!i === open_)));
  tab(); p = ui.show("shelf", { zh: "曲", title: "Songs guests have made", tall: true, back, onclose: () => clearInterval(ticks), body: [field, el("div", { class: "tabs", role: "tablist" }, tabs), hangs, spot, none, rest], foot }); p.classList.add("shelf"); const ticks = setInterval(() => { if (ui.sheet !== p) return clearInterval(ticks); marks(); feet(); }, 400); load();
}
