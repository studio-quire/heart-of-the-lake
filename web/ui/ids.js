// An id in somebody's words can be pressed, if there's something there by it that anybody may see: a spot on the guests' map, a line on the table, something carved, a page, a photograph, a
// song, a thing in the grotto. The lake says which (src/pointed.js), once for each: most of what looks like one is a word of English ("water"). Only in a panel, where words stand still to be read; not in the lines in
// the air, where a finger may be looking round. (Claude Opus 5.6.)
import { el, theirWords } from "./dom.js";
import { line, cut } from "./things.js";
import { map } from "./teahouse.js";
import { one } from "./grotto.js"; import { madeUp } from "./madeup.js";

const ID = /(?<![\p{L}\p{N}_/-])[wjckpbuq][abcdefghjkmnpqrstuvwxyz2-9]{4}(?![\p{L}\p{N}_-])/gu, IS = { spot: "a spot on the guests' map", line: "a line on the writing table", carving: "something carved", page: "a page", photo: "a photograph", song: "a song", found: "something in the grotto", dance: "a dance somebody made up" };
const HREF = { page: id => `/kept/${id}`, photo: id => `/photo/${id}.jpg`, song: id => `/song/${id}` }, BACK = new Set(["table", "chat", "chest", "tree", "map", "grotto", "find"]);

export function ids(ui) {
  const known = new Map(); let wait = [], soon;                                                     // id: what it is, or null
  const open = x => { const from = ui.sheet?.kind, back = BACK.has(from) ? () => ui.open(from) : undefined; return x.kind === "spot" ? map(ui, x.id, { also: x, back }) : x.kind === "line" ? line(ui, x, back) : x.kind === "carving" ? cut(ui, x, back) : x.kind === "dance" ? madeUp(ui, x.id, { back }) : one(ui, x.id, back); };
  const button = x => { const p = { class: "plain id", translate: "no", "aria-label": `${x.id}, ${IS[x.kind]}` }; return HREF[x.kind] ? el("a", { ...p, href: HREF[x.kind](x.id), target: "_blank", onclick: e => e.stopPropagation() }, x.id) : el("button", { ...p, type: "button", onclick: e => { e.stopPropagation(); open(x); } }, x.id); };
  const put = ({ e, words, found }) => {
    const xs = found.map(id => known.get(id)).filter(x => x && !(x.by && ui.turned?.has(x.by))); if (!xs.length || !e.isConnected || !e.closest(".panel") || ui.quiet) return;
    // Words that are themselves something to press can't have a button in them, for whoever listens to the page: it stands after them.
    if (e.closest("button, [role=button]")) { const at = e.closest("button, [role=button]"); if (at === e) e.after(...xs.flatMap(x => [" ", button(x)])); return; }
    const by = new Map(xs.map(x => [x.id, x])); let last = 0; const out = []; for (const m of words.matchAll(ID)) if (by.has(m[0])) { out.push(words.slice(last, m.index), button(by.get(m[0]))); last = m.index + 5; } e.replaceChildren(...out, words.slice(last));
  };
  const ask = async () => {
    const some = wait; wait = []; const live = some.filter(x => x.e.isConnected && x.e.closest(".panel")), want = [...new Set(live.flatMap(x => x.found))].filter(id => !known.has(id));
    for (let i = 0; i < want.length; i += 24) { const few = want.slice(i, i + 24), r = await fetch(`/api/things?ids=${few.join(",")}`).then(r => (r.ok ? r.json() : null)).catch(() => null); if (!r?.list) continue; for (const id of few) known.set(id, null); for (const x of r.list) known.set(x.id, x); if (known.size > 2000) known.clear(); }
    live.forEach(put);
  };
  theirWords.look = (e, words) => { const found = String(words ?? "").match(ID); if (!found) return; wait.push({ e, words: String(words), found: [...new Set(found)] }); clearTimeout(soon); soon = setTimeout(ask, 60); };
}
