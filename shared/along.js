// Which place somebody has named in what they said, by the names the lake itself gives them, so that whoever answers can go there with them at one press. It says where, and never that they've asked
// for anything: that's for whoever reads the words to tell. What's as often something else (the stage, the stone, a boat) is left out. (Claude Opus 5.6, 26 December 2026.)
import { PLACES } from "./shore.js";

// (Simplified characters by number: nothing here is shown, so the fonts needn't have them.)
const CALLED = {
  terrace: "terrace|臨水臺|\u4E34水台", "moon-gate": "moon[ -]?gate|月門|月\u95E8", table: "writing table|書案|书案", frame: "embroidery frame|繡架|绣架", gallery: "upper gallery|高閣|高\u9601", "wine-boat": "wine boat|酒船", farewell: "walk for goodbyes|送別臺|送别台",
  lotus: "lotus bridge|crooked bridge|蓮橋|\u83B2\u6865", tree: "fragrant tree|芳樹|芳\u6811", willows: "willow hills?|willows|柳岡|柳\u5188", "far-pavilion": "far pavilion|隔水亭", grotto: "grotto|waterfall|拾遺洞|拾\u9057洞", "pine-ledge": "pine[ -]?ledge|松崖", sleeper: "sleeper|睡山", balcony: "balcony|望湖臺|望湖台",
  arbour: "arbou?r|聽藤臺|听藤台", songs: "song[ -](?:stage|dome)|續曲臺|\u7EED曲台", teahouse: "far cup|tea[ -]?house|starhaven|遠盞茶舍|\u8FDC盏茶舍",
}, HERE = Object.entries(CALLED).filter(([id]) => PLACES.some(p => p.id === id)).map(([id, re]) => [id, new RegExp(re.split("|").map(x => (/^[a-z]/i.test(x) ? `(?<![\\p{L}])${x}(?![\\p{L}])` : x)).join("|"), "giu")]);

/** Whether Reeve's named in it. Apart from the places, since they're as often only spoken of: it's told to agents, and only where no place is named. */
export const reeveSaid = words => /(?<!\p{L})reeve(?![\p{L}'’])|阿梭/iu.test(String(words ?? ""));
/** The place named last in it, or null: "from the terrace to the pine ledge" is about the ledge. */
export function placeSaid(words) {
  let best = null, at = -1; for (const [id, re] of HERE) for (const m of String(words ?? "").matchAll(re)) if (m.index > at) { at = m.index; best = id; } return best;
}
