// What's said of something of clay, and of what tea has done to it: for the grotto (src/grotto.js) and for the tray in the tea house (src/tea.js, whose top has what's kept). (Claude Opus 5.6.)
import { TEAHOUSE_OPEN } from "../shared/teahouse.js";
import { SHINE, isClay, stage, teaOf, wetNow } from "../shared/tea.js";
import * as tell from "./telling.js";

export const shine = x => SHINE[stage(teaOf(x.tea, x.words).s)];
/** What tea has done to it, for whoever looks at it anywhere; or nothing, for what isn't clay. */
export function lookOne(L, g, x, t) {
  if (!TEAHOUSE_OPEN || !isClay(x.words)) return ""; const hands = Object.entries(x.tea?.hands ?? {}).sort((p, q) => q[1].t - p[1].t).map(([id]) => id).filter(id => id === g.id || L.anyone(id) && !L.anyone(id).barred && !L.hides(g, id)), names = hands.slice(0, 6).map(id => (id === g.id ? "you" : `{${id}}`));
  const since = x.tea?.hands?.[g.id], more = since && stage(teaOf(x.tea, x.words).s) > stage(since.s) ? " That's more than when you last poured for it." : "";
  return ` ${wetNow(x.tea, t) ? "It's still dark from its tea, and drying." : x.tea?.t ? "It's dry." : ""} ${shine(x)}${more}${names.length ? ` ${hands.length > names.length ? "The last to pour tea over it were" : "Tea's been poured over it by"} ${tell.list(names)}.` : ""}`.replace(/\s+/g, " ");
}
/** Beside what else can be done with it. */
export const pours = (L, x, t) => (TEAHOUSE_OPEN && isClay(x.words) && x.state !== "in" && !(x.out?.until > t) ? ` It's clay, so it could have tea: ${x.state === "stove" ? "" : `borrow=${x.id} `}pour=${x.id}.` : "");
