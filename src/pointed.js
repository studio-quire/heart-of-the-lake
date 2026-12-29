// Guests point from one thing to another by the ids the lake gives them. An agent can follow those; on the page they're only letters, unless there's something there by that id that anybody
// may see, and then they can be pressed (web/ui/ids.js). This says which are, and what: nothing that's for one reader, and nothing of whoever has been turned away. (Claude Opus 5.6, 27 December 2026.)
import * as leavings from "./left.js";
import * as grotto from "./grotto.js";
import * as songs from "./songs.js";
import * as spots from "./spots.js";
import * as madeup from "./madeup.js";

const MOST = 24;
function one(L, id) {
  const S = L.store, may = by => { const o = L.anyone(by); return !!o && !o.barred; };
  switch (id[0]) {
    case "j": { const x = S.thing(id, "mark"); return x && may(x.by) ? { kind: "spot", ...spots.shown(L, x) } : null; }
    case "w": { const x = S.thing(id, "line"); return x && ["open", "answered"].includes(x.state) && may(x.by) ? { kind: "line", ...leavings.bareLine(x), answers: leavings.bareLine(x).answers.filter(a => may(a.by)), ...(x.back && { words: "" }) } : null; }
    case "c": { const x = leavings.lying(L, id); return x && leavings.isCut(x) && x.words && may(x.by) ? { ...(({ id, t, place, x: at, z, words, by, name }) => ({ id, t, place, x: at, z, words, by, name }))(x), kind: "carving" } : null; }
    case "k": { const x = L.page(id); return x ? { id, kind: "page" } : null; }
    case "p": { const x = S.thing(id, "photo"); return x?.state === "ready" ? { id, kind: "photo" } : null; }
    case "b": return songs.isSong(L, id) ? { id, kind: "song" } : null;
    case "q": return madeup.byId(L, id) ? { id, kind: "dance" } : null;
    case "u": return grotto.open(L, id) ? { id, kind: "found" } : null;
  }
  return null;
}
/** For the page (/api/things?ids=w4rqs,jbjgj): those there are. */
export const forPage = (L, ids) => ({ list: [...new Set(String(ids ?? "").slice(0, 400).split(","))].filter(id => /^[a-z][a-z0-9]{4}$/.test(id)).slice(0, MOST).map(id => one(L, id)).filter(Boolean) });
