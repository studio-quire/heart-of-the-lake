// Names guests have given spots at the lake, on the map in the Far Cup, wherever the page finds somebody a way (src/spots.js). They're strangers' words: so they stand apart from the lake's own
// places and after them, in quotes, with whose they are and where that is. (Claude Opus 5.6.)
import { called, whereabouts } from "/shared/onmap.js";
import { calledIt, hearFrom, shelf } from "./songs.js";
import { el, part, aName, theirWords } from "./dom.js";

export const CALL = "What guests call spots here", SONGS = "Songs guests made here"; const NONE = "Nobody and nothing goes by that here just now.";
export const quoted = w => theirWords(`“${w.replace(/[“”"]/g, "'")}”`), rest = m => { const c = called(m.words); return m.words.startsWith(c) ? m.words.slice(c.length).replace(/^[\s.:;,!?。，：；！？、—–-]+/u, "") : c.endsWith("…") ? m.words : ""; };
/** One of them, to be pressed: the name, what's written after it, and whose. */
export const row = (m, does) => el("button", { type: "button", class: "spot", onclick: does }, el("span", { class: "grow" }, quoted(called(m.words)), rest(m) && el("span", { class: "soft" }, theirWords(rest(m))), el("small", {}, aName(m.name), ` calls it that · ${whereabouts(m)}`)));
/** Those the page has: the newest, the nearest first. None for whoever has asked for no strangers' words. */
export const shown = ui => { const me = ui.guests.mine, far = m => (me ? Math.hypot(m.x - me.x, m.z - me.z) : 0); return ui.quiet ? [] : (ui.live.marks ?? []).filter(m => !ui.turned?.has(m.by)).sort((a, b) => far(a) - far(b)); };

/** For Find: a part of its own that fills as somebody types, by any word written of them, however old they are. Gives {e, look(words)}. goes(m): a press. */
export function sought(ui, goes) {
  const list = el("div", { class: "list" }), none = el("p", { class: "soft", hidden: true }, NONE), e = el("div", { hidden: true }, part(CALL, list)), tunes = el("div", { class: "list" }), sung = el("div", { hidden: true }, part(SONGS, tunes)); let turn = 0, soon, heard = "";
  const look = (words, others) => {
    clearTimeout(soon); const mine = ++turn, q = words.trim(); none.hidden = true; if (ui.quiet || [...q].length < 2) { e.hidden = sung.hidden = true; return; }
    soon = setTimeout(async () => {
      const r = await fetch(`/api/marks?${new URLSearchParams({ q })}`).then(r => (r.ok ? r.json() : null)).catch(() => null); if (mine !== turn) return;
      // Whoever's ashore finds them by who's in them too, and has them played at the stage; whoever only looks on, by what they're called, and each has a page.
      const made = ui.live.me ? await ui.live.songsMade({ q, any: true }) : null, line = made && (await import("/ui/" + "shelf.js")).line; if (mine !== turn) return;
      const xs = (r?.found ? r.list : []).filter(m => !ui.turned?.has(m.by)), songs = made?.list ?? (r?.songs ?? []).filter(x => calledIt(ui, x).length);
      ui.keeps(e, () => list.replaceChildren(...xs.map(m => row(m, () => goes(m))))); e.hidden = !xs.length; none.hidden = !r?.found || xs.length > 0 || songs.length > 0 || others();
      ui.keeps(sung, () => tunes.replaceChildren(...(made ? [...songs.slice(0, 4).map((x, i) => line(ui, x, () => hearFrom(ui, [...songs], i), x.whole ? undefined : "Not finished")), songs.length > 4 && el("button", { type: "button", class: "spot", onclick: () => shelf(ui, { q }) }, el("span", { class: "grow" }, "More of these songs"))].filter(Boolean) : songs.map(x => el("a", { class: "spot", href: `/song/${x.id}`, target: "_blank" }, el("span", { class: "grow" }, calledIt(ui, x).flatMap(n => [quoted(n.words), el("small", {}, aName(n.name), " calls it that")]))))))); sung.hidden = !songs.length;
      // For whoever goes by ear, who has no way to know that something has come below what they're typing in: once for each lot of them.
      const told = [[CALL, xs.slice(0, 4).map(m => called(m.words))], [SONGS, songs.slice(0, 4).map(x => calledIt(ui, x)[0]?.words).filter(Boolean)]].filter(([, all]) => all.length), key = none.hidden ? [...xs, ...songs].map(m => m.id).join() : "none";
      if (key && key !== heard) for (const [t, all] of none.hidden ? told : [[NONE]]) ui.heardOnly(...(all ? [`${t}: `, ...all.flatMap((w, i) => [i ? ", " : "", quoted(w)])] : [t])); heard = key;
    }, 250);
  };
  return { e: [e, sung], none, look };
}
