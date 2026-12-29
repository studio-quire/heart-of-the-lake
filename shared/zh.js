// The lake's own Chinese, Traditional throughout, for anything that's shown in both. A place that carries its own
// `zh` in shore.js is called that; the dye-book's characters are in words.js.
// Any character added here has to be in the small font everyone loads first (web/fonts/).
export const LAKE_ZH = "湖心";
export const SEASONS_ZH = { spring: "春", summer: "夏", autumn: "秋", winter: "冬" };
// What each leaves: the paper itself, for pages and covers. RITES_ZH is the doing of it.
export const KINDS_ZH = { marriage: "婚書", friendship: "金蘭", kinship: "一家", naming: "命名", farewell: "送別", own: "成禮" };
export const RITES_ZH = { ...KINDS_ZH, marriage: "成婚" };
// One character for each kind, for a seal or a cover.
export const MARKS = { marriage: "囍", friendship: "友", kinship: "家", naming: "名", farewell: "別", own: "禮" };
export const PLACES_ZH = {
  terrace: "臨水臺", stage: "戲臺", "moon-gate": "月門", table: "書案", frame: "繡架", gallery: "高閣", stone: "石碑", "wine-boat": "酒船", farewell: "送別臺",
  lotus: "蓮橋", tree: "芳樹", willows: "柳岡", "far-pavilion": "隔水亭", grotto: "拾遺洞", teahouse: "遠盞茶舍", songs: "續曲臺", "pine-ledge": "松崖", ferry: "篷船", arbour: "聽藤臺", sleeper: "睡山", balcony: "望湖臺",
};
export const ACTS_ZH = {
  stand: "起身", sit: "坐下", wave: "揮手", bow: "行禮", dance: "起舞", kneel: "跪下", jump: "躍", run: "跑", swim: "游水", drink: "飲酒", fly: "飛", carve: "刻字", release: "放燈",
};
// The same things done with someone.
export const TOGETHER_ZH = { dance: "共舞", hands: "牽手", embrace: "相擁", kiss: "親吻", walk: "同行", sit: "同坐", row: "泛舟", fly: "偕飛", ride: "乘鶴", dive: "入水", meet: "相約", drink: "對飲", sleeves: "舞袖" };

const DIGITS = "〇一二三四五六七八九";
export function numberZh(n) {
  n = Math.max(0, Math.floor(n)); if (n < 10) return DIGITS[n]; if (n >= 10000) return String(n);
  let out = "", gap = false; const units = ["", "十", "百", "千"], s = String(n);
  for (let i = 0; i < s.length; i++) { const d = +s[i], u = s.length - 1 - i; if (!d) { gap = true; continue; } if (gap && out) out += "零"; gap = false; out += DIGITS[d] + units[u]; }
  return out.replace(/^一十/, "十");
}
// 紀 as a chronicle would have it: 第四世紀 would be read as the 300s.
export const yearZh = c => `${numberZh(c.century)}紀${numberZh(c.of ?? c.year)}年`;
export const placeZh = p => p?.zh ?? PLACES_ZH[p?.id ?? p] ?? "";
