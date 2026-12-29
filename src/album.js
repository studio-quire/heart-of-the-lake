// Somebody's photographs, found again without an id: those they had taken, and those of them, whoever had them taken. (Claude Opus 5.6, 25 December 2026.)
// A photograph has more than one person in it, so:
//   it's theirs if they asked for it or it's *of* them (`whom`), and not because they were passing behind; in both people's it's the one picture, and taking it away takes it from both
//   what was taken back, or put out of sight with its page, isn't here (its state, and `held`); nor is any that's of somebody, or was taken by somebody, whom they've turned away from, or whom the keeper has
//   turned away; nor one where somebody they've turned away from is only behind. That's asked each time, so it's back if they turn back. (Whoever has kept its id can still open it, as anybody can.)
//   each is told of it once at most: whoever asked for it, when it comes out, and whoever's in it with them, then or when they're next here (`tell`). Somebody photographed by a person who isn't
//   in the picture isn't told, only finds it here, with who had it taken if that was after there was this: before, nobody who took one had been told it would be known; and nor is anybody told of one from before there was this.
// Kept as small rows beside the photographs, {id: "i" + the photograph's + the guest's, state: the guest, t, of}, so that nothing has to read them all.
import { PLACES } from "../shared/shore.js";
import { ago } from "./small.js";
import * as tell from "./telling.js";

const DAY = 864e5, HERE = PLACES.map(p => [p.id, `at ${p.name}`]);
/** Whom it's of. Those from before this was kept say so in what's told of them: "{g1}, dancing with {g3}, in “…” and {g2} in “…”, at the stage, with {g4}, close to", where each begins what's told or comes after another's clothes, and
 *  g3 and g4 are only spoken of. A page's picture taken again tells its title alone, and is of everybody in it. */
export const whom = x => x.of ?? (x.page ? x.in ?? [] : [...String(x.told ?? "").matchAll(/(?:^|”(?:,| and) )\{(g\d+)\}/g)].map(m => m[1]));
const row = (L, x, id) => L.store.put("album", { id: `i${x.id}${id}`, state: id, t: x.t, of: x.id });
/** It has come out, so it's in the album of each whose it is. */
export function keep(L, x) { for (const id of new Set([x.by, ...whom(x)])) if (id) row(L, x, id); }
// Those that came out before there were rows, or while an older version was up: once for each version.
function ready(L) {
  if (L.albumReady) return; L.albumReady = true; const v = L.env.COMMIT ?? "", was = L.store.meta("album"); if (was?.v === v) return;
  for (const r of L.store.rows("SELECT doc FROM things WHERE kind = 'photo' AND state = 'ready' AND t > ?", (was?.t ?? 0) - DAY)) keep(L, JSON.parse(r.doc)); L.store.setMeta("album", { v, t: Date.now() });
}
const apart = (L, g, id) => id && id !== g.id && (!!L.anyone(id)?.barred || L.hides(g, id));
/** Whether it may be put before them. coming: also one that hasn't come out yet. off: whether somebody's apart from them, for whoever asks of many at once. */
export const may = (L, g, x, coming, off = id => apart(L, g, id)) => !!x && !x.held && (x.state === "ready" || !!coming && x.state === "waiting") && ![x.by, ...(x.view === "eyes" ? x.in ?? [] : whom(x))].some(off) && !x.in?.some(id => g.shut.includes(id));
const byWhom = (g, x) => (x.by && x.by !== g.id && (x.of || whom(x).includes(x.by)) ? x.by : null);

/** Theirs, newest first: {list, more}. before: {t, id} of the one to go on from; two asked for together are of one moment, so the time alone would pass one over. */
export function theirs(L, g, most = 12, before) {
  ready(L); const list = [], asked = new Map(), off = id => (asked.has(id) || asked.set(id, apart(L, g, id)), asked.get(id)), BATCH = 100;
  for (let from = before ?? { t: 9e15, id: "" }, rows; list.length <= most && (!rows || rows.length === BATCH);) {
    rows = L.store.rows("SELECT doc FROM things WHERE kind = 'album' AND state = ?1 AND t <= ?2 AND (t < ?2 OR id < ?3) ORDER BY t DESC, id DESC LIMIT ?4", g.id, from.t, `i${from.id}`, BATCH).map(r => JSON.parse(r.doc));
    for (const { id, of, t } of rows) { from = { t, id: of }; const x = L.store.thing(of, "photo"); if (!x || x.state === "hidden") { L.store.drop(id); continue; } if (may(L, g, x, false, off) && list.push(x) > most) break; }
  }
  return { list: list.slice(0, most), more: list.length > most };
}
const at = x => HERE.find(([, s]) => String(x.told).includes(`${s},`))?.[0] ?? null;
/** For the page: who's in it, where and when. saw: what it's of if it's of nobody: a place's name, or "" for what was in front of them. */
export const forPage = (L, g, most, before) => { const { list, more } = theirs(L, g, most, before); return { list: list.map(x => { const of = whom(x); return { id: x.id, t: x.t, place: at(x), me: of.includes(g.id), with: of.filter(id => id !== g.id).map(id => ({ id, name: L.nameFor(g, id) })), ...(byWhom(g, x) && { by: { id: x.by, name: L.nameFor(g, x.by) } }), ...(!of.length && { saw: x.view === "eyes" ? "" : x.title }) }; }), more }; };

// "you and Wren, at the fragrant tree"
const says = (g, x) => { const of = whom(x), p = PLACES.find(p => p.id === at(x)); return `${of.length ? tell.list([...(of.includes(g.id) ? ["you"] : []), ...of.filter(id => id !== g.id).map(id => `{${id}}`)]) : x.view === "eyes" ? "what you saw" : x.title}${p && of.length ? `, at ${p.name}` : ""}`; };
const line = (L, g, x, now) => `- ${x.id}: ${says(g, x)}, in ${tell.when(x.t)}, ${ago(now - x.t)} ago${byWhom(g, x) ? `, which {${x.by}} had taken` : ""}. ${L.url(`/photo/${x.id}.jpg`)}`;
/** look at=photographs, and at="photographs before p2x9k". Null if that isn't what they said. */
export function look(L, g, what, now) {
  const m = what.match(/^(?:my |our )?(?:photographs|photos|pictures|album)(?:\s+before\s+(p[a-z0-9]{4}))?$/); if (!m) return null;
  const from = m[1] && L.store.thing(m[1], "photo"); if (m[1] && !from) return { title: "Your photographs", text: `There's no photograph called ${m[1]} to go back from. look at=photographs begins with the newest.` };
  const { list, more } = theirs(L, g, 12, from);
  return { title: "Your photographs", text: L.render(list.length ? `Those you've had taken, and those of you, newest first.${more ? ` look at="photographs before ${list.at(-1).id}" goes on from the last of these.` : ""}\n\n${list.map(x => line(L, g, x, now)).join("\n")}\n\nlook at=ID tells what's in one. takeback=ID takes it away, for everyone who's in it.${g.shut.length ? " Any with somebody in it whom you've turned away from is left out, till you turn back." : ""}` : m[1] ? "There are none from before that." : "There are none yet. photo=me has one taken where you are, and photo=us of you and whoever you're with.", g) };
}
/** For the chest, in words. */
export function inChest(L, g, now) { const { list, more } = theirs(L, g, 3); return list.length ? L.render(`Photographs${more ? ", the latest of them (look at=photographs has the rest)" : ""}:\n${list.map(x => line(L, g, x, now)).join("\n")}`, g) : ""; }

/** It has come out: whoever's in it with the one who asked for it hears, now or when they're next here, unless they were told as it was taken (`knows`). Several from one person, and it's of the last. */
export function tellOf(L, x) {
  const of = whom(x); if (!x.by || !of.includes(x.by)) return;
  for (const id of of) {
    const g = id !== x.by && !x.knows?.includes(id) && L.anyone(id); if (!g || !may(L, g, { ...x, state: "ready" })) continue;
    g.became = g.became.filter(n => n.told || !n.photo || n.by !== x.by);
    L.news(g, `{${x.by}} had a photograph taken with you in it: ${L.url(`/photo/${x.id}.jpg`)} (look at=photographs has all of yours.)`, { by: x.by, became: true, photo: x.id, wake: L.attached(g) });
  }
}
