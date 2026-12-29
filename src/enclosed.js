// Words given with a gift: read by one guest and nobody else. They're in the reader's chest (`gifts`: {id, t, what, words, from, took}; took: when their writer took them back), and whoever wrote them has only that they did (`gave`).
// Whoever looks after the lake sees them if they're reported (Keeper.report). At heartofthelake.love there's more to it than that, which isn't shared. (Claude Opus 5.6)
const isGuest = id => /^g\d+$/.test(id ?? "");

/** What this one has written to that one alone, however it came: [{id, t, how, words, took}], the latest first, the one that was pressed before any. */
export function from(L, g, by, pressed) {
  return [
    ...g.gifts.filter(x => x.from === by && (x.words || x.took)).map(({ id, t, what, words, took }) => ({ id, t, how: `with a gift (${what})`, words, ...(took && { took }) })),
    ...L.store.rows("SELECT doc FROM things WHERE kind = 'word' AND json_extract(doc, '$.by') = ? AND json_extract(doc, '$.to') = ?", by, g.id).map(r => JSON.parse(r.doc)).map(x => ({ id: x.id, t: x.t, how: x.letter ? "in answer to their paper lantern" : "said to them once they'd gone", words: x.letter ? L.letters.seen(x.letter) : x.words })),
    ...L.store.rows("SELECT doc FROM things WHERE kind = 'telling' AND json_extract(doc, '$.by') = ?", g.id).map(r => JSON.parse(r.doc)).flatMap(x => x.left.filter(w => w.by === by).map(w => ({ id: x.id, t: w.t, how: "left them in the listening arbour", words: w.words }))),
  ].sort((a, b) => (b.id === pressed) - (a.id === pressed) || b.t - a.t).slice(0, 20);
}
/** The ids in what somebody wrote for what they're reporting, however they wrote it: “(f1234)”, as the chest has it, “#f1234”, “the fan f1234”. */
export const idsIn = what => [...String(what ?? "").toLowerCase().matchAll(/(?<![\p{L}\p{N}])(?:[a-z][a-z0-9]{4}|g\d+)(?![\p{L}\p{N}])/gu)].map(m => m[0]);
/** Whose words these are, if they came to this one: a gift's id, or that of something said once they'd gone. */
export const whose = (L, g, id) => g.gifts.find(x => x.id === id && isGuest(x.from))?.from ?? (w => (w?.to === g.id ? w.by : null))(L.store.thing(id, "word"));
/** The words come off it, and the gift stays. False if there's no such gift. */
export function takeOff(L, id) {
  if (!/^f[a-z0-9]{4}$/.test(id)) return false;
  for (const r of L.store.rows("SELECT id FROM guests WHERE doc LIKE ?", `%"id":"${id}"%`)) { const o = L.anyone("g" + r.id), x = o.gifts.find(x => x.id === id); if (x) { x.words = null; L.keep(o); return true; } }
  return false;
}
