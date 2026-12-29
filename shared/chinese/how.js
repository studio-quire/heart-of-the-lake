// How Chinese counts, lists and quotes, for shared/said.js; and Simplified out of the Traditional everything here is written in.
import { language } from "../said.js";
import { numberZh } from "../zh.js";
import { SIMPLE } from "./simplified.js";
import { MAINLAND } from "./mainland.js";

/** A number before what it counts: 兩人, not 二人. */
export const several = n => (+n === 2 ? "兩" : numberZh(+n));
export const { holes, lists, phrases, Said, how } = language({
  list: xs => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join("、")}和${xs.at(-1)}`), steps: xs => `${xs.slice(0, -1).join("、")}，再${xs.at(-1)}`,
  others: (n, are) => `${/^p/.test(are) ? "" : "另外"}${several(n)}人`, you: "你", someone: "有人", another: "另一人", number: numberZh, several,
  quote: x => `「${x}」`, inside: x => x.replace(/「/g, "『").replace(/」/g, "』"),
  tidy: s => s.replace(/([。！？…!?.][」”])。/g, "$1"),                               // a sentence that ends inside its quotes has ended
  script: (s, which) => { if (which !== "Hans") return s; for (const [a, b] of MAINLAND) s = s.replaceAll(a, b); return [...s].map(c => SIMPLE[c] ?? c).join(""); },
});
