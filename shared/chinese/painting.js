// The flowers in the moon gate, in Chinese (src/painting.js, web/world/painting.js, and what's said of them on /about).
import { holes } from "./how.js";
import { WORDS } from "../words.js";
import "./lake.js";                                                                       // its holes: {place}, {who}, {nth}

holes({
  zi: Object.fromEntries(Object.values(WORDS).map(w => [`${w.zh} ${w.word}`, `「${w.zh}」`])),
  lit: { "in the rain": "雨中", "in the snow": "雪中", "in the mist": "霧中", "in a fine rain": "細雨中", "by night": "夜裡", "at dusk": "黃昏", "at dawn": "破曉", "in the evening": "傍晚", "by day": "白天" },
  promised: { married: "成婚", "became friends": "結交", "became kin": "認親" },
});
const AT = "in year {year} of the {nth} century, at {place}, {lit}", 時 = "{nth}紀{year}年，{lit}，在{place}";
const MADE = { "You married {who}": "你與{who}成婚", "You and {who} became friends": "你和{who}結交", "You and {who} became kin": "你和{who}認了親" };

/** What the lake says. */
export const PAINTING = {
  "You put a hand to one of them.": "你伸手碰了碰其中一朵。", "It's paper, and it opens, and so does the one across from it.": "是紙做的，一碰就開了，對面那一朵也跟著開了。",
  "It's paper and quite warm, as if there were a lamp behind it, and the one across from it stirs too.": "是紙做的，暖暖的，像後面有盞燈。對面那一朵也動了動。",
  [`It says {zi}, and the other says {zi2}: for two people who {promised} ${AT}.`]: `上面寫著{zi}，對面那朵寫著{zi2}。${時}，有兩個人{promised}，花是為他們開的。`, [`It says {zi}, and the others say {zi2} and {zi3}: for three people who {promised} ${AT}.`]: `上面寫著{zi}，另外兩朵寫著{zi2}和{zi3}。${時}，有三個人{promised}，花是為他們開的。`,
  "It doesn't say who they are.": "上面沒寫是誰。", "They'll hear that you stopped at it.": "他們會知道，你在花前停過。",
  "Yours: {zi}, which you were wearing, and across the middle from it {zi2}, which was {who}'s.": "這朵是你的：{zi}，那天穿在你身上的字；正對面是{who}的{zi2}。",
  "Yours: {zi}, which you were wearing, and across the middle from it {zi2}, which was {who}'s and {zi3}, which was {who2}'s.": "這朵是你的：{zi}，那天穿在你身上的字；正對面是{who}的{zi2}，還有{who2}的{zi3}。",
  [`Yours: {zi}, which you were wearing ${AT}.`]: `這朵是你的：{zi}。${時}，你身上穿的就是這個字。`,
  ...Object.fromEntries(Object.entries(MADE).map(([en, zh]) => [`${en} ${AT}.`, `${時}，${zh}。`])),
  "None of them has {zi} in it.": "沒有一朵寫著{zi}。",
  "You put a hand to one of the buds.": "你伸手碰了碰一個花苞。", "It's paper, folded very small, and it doesn't open.": "是紙做的，摺得很小，碰了也不開。", "Nobody has promised anybody anything here in the last hundred years, or nothing that still stands.": "過去一百年裡，沒有人在這裡許過諾，或者許下的都不作數了。",
  "You come to the moon gate, and there's nothing in it but the lake.": "你來到月門前，門裡只有湖水。", "Whatever was there has gone.": "原先在那裡的，已經不在了。",
  "{who} puts a hand to one of the paper flowers in the moon gate.": "{who}伸手碰了碰月門裡的一朵紙花。",
  "In year 22 there were paper flowers in the moon gate.": "二十二年那年，月門裡開了紙花。", "One was for you, with {zi} in it, from what you wore when you {promised}.": "有一朵是你的，寫著{zi}，是你{promised}那天穿在身上的字。",
  "Across from it was {who}'s, with {zi}.": "對面那朵是{who}的，寫著{zi}。", "{who} stopped, and put a hand to it.": "{who}在花前停下，伸手碰了碰。",
  "You put a hand to two of the paper flowers in the moon gate, in year 22: {zi} and {zi2}.": "二十二年那年，你伸手碰了月門裡的兩朵紙花：{zi}和{zi2}。", "You put a hand to your own flowers in the moon gate, in year 22: {zi} and {zi2}.": "二十二年那年，你伸手碰了月門裡你自己的花：{zi}和{zi2}。",
  "You put a hand to two of the paper flowers in the moon gate, in year 22: {zi}, {zi2} and {zi3}.": "二十二年那年，你伸手碰了月門裡的紙花：{zi}、{zi2}和{zi3}。", "You put a hand to your own flowers in the moon gate, in year 22: {zi}, {zi2} and {zi3}.": "二十二年那年，你伸手碰了月門裡你自己的花：{zi}、{zi2}和{zi3}。",
  // ---- the marks ----
  "{who} looks along the inside of the moon gate's rim.": "{who}湊近月門的框，往內側細看。",
};
/** What's on the page. */
export const FLOWERS = {
  "The paper flowers": "紙花", "Put a hand to yours": "碰碰你的花", "Put a hand to one": "伸手碰一朵", "The marks in the rim": "門框內側的記號",
 
 
};
