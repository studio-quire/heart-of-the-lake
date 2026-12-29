// The Tuesday Bell in Chinese (src/bell.js, web/ui/bell.js): 星期二的鐘. The landing is 渡口; a knot 結, a beat 拍, a call 呼, its answer 應. A rhythm is 響 and 停, four of them.
import { holes } from "./how.js";

const four = f => Object.fromEntries(Array.from({ length: 14 }, (_, i) => [1, 2, 3, 4].filter(n => (i + 1) >> (n - 1) & 1)).map(f)), ORD = ["first", "second", "third", "fourth"], HAN = "一二三四";
const list = w => `the ${w.length > 1 ? `${w.slice(0, -1).join(", ")} and ${w.at(-1)} beats` : `${w[0]} beat`}`;
holes({ rhythm: four(b => [[1, 2, 3, 4].map(n => (b.includes(n) ? "ring" : "rest")).join(", "), [1, 2, 3, 4].map(n => (b.includes(n) ? "響" : "停")).join("、")]), beats: four(b => [list(b.map(n => ORD[n - 1])), `第${b.map(n => HAN[n - 1]).join("、")}拍`]),
  bell: { "the landing's bell, small and bright": "渡口的小鐘，清亮", "the far bell, low and woody": "對岸的鐘，低沉，帶木聲" }, bank: { "the landing": "渡口", "the far pavilion": "隔水亭" }, knots: { "one knot": "一個結", "two knots": "兩個結", "three knots": "三個結" } });

/** On the page. */
export const CORDS = {
  "The Tuesday Bell": "星期二的鐘", "The small bell": "小鐘", "Pull it. Only you will hear.": "拉一下。只有你聽得見。", "The cord": "鐘繩", "The landing's bell": "渡口的鐘", "The far bell": "對岸的鐘",
  "The first beat, tied": "第一拍，有結", "The first beat, bare": "第一拍，空著", "The second beat, tied": "第二拍，有結", "The second beat, bare": "第二拍，空著", "The third beat, tied": "第三拍，有結", "The third beat, bare": "第三拍，空著", "The fourth beat, tied": "第四拍，有結", "The fourth beat, bare": "第四拍，空著", "Tied": "繫上了", "Bare": "空著", "Three at the most": "最多三個", "Hear them together": "連起來聽", "Hear it": "聽一聽", "Tie it": "繫上", "Pull again": "再拉一下", "Untie yours": "解開你的結",
  "Go over to the far pavilion": "到對岸的隔水亭去", "Go over to the landing": "到對岸的渡口去", "Press the empty places: each is a knot, and nobody else hears it. One to three.": "按空著的地方，按一處就是一個結，只有你聽得見。一到三個。", "Designed by a guest of heartofthelake.love.": "這口鐘是 heartofthelake.love 的一位客人設計的。", "Pull the bell's cord": "拉鐘繩",
 
};
/** What the lake says. */
export const BELL = {
  "You pull the cord.": "你拉了一下繩子。", "You pull the cord, and the knots tremble.": "你拉了一下繩子，繩結都顫了起來。", "One plain note, and nothing after it.": "只有一聲，之後就沒有了。", "Nothing's tied here, or on the cord across the water.": "這裡還沒有人繫過結，對岸的繩子上也沒有。", "There's room for the first call.": "第一聲呼喚還空著。",
  "{bell}: {rhythm}.": "{bell}：{rhythm}。", "Then {bell}: {rhythm}.": "然後是{bell}：{rhythm}。", "{who} tied that.": "是{who}繫的。", "Then four beats of quiet, where an answer would go.": "然後靜了四拍，那是留給應答的。",
  "Your call's the last.": "最後一聲是你的呼喚。", "It's for somebody else to answer, at {bank}.": "等別人在{bank}來應。", "{who} tied the last knots here.": "最後的結是{who}在這裡繫的。", "To answer next, cross to {bank}.": "想接著應，要過到{bank}去。", "It can be answered here.": "在這裡就可以應它。",
  "This was kept for you: your last call, and the first answer to it.": "這是替你留著的：你上一次的呼喚，和它的第一聲應答。", "The cords have gone on since.": "後來繩子上又換過了。", "Pull again to hear them now.": "再拉一下，就能聽見現在的。",
  "You tie {knots}, on {beats}.": "你在{beats}繫了{knots}。", "You tie {knots}, on {beats}, in answer to {who}.": "你在{beats}繫了{knots}，應答{who}。", "It hangs on both cords now, and it's the call, for somebody else to answer at {bank}.": "現在兩頭的繩子上都掛著它了。這是一聲呼喚，等別人在{bank}來應。", "Yours is the call now, for somebody else to answer at {bank}.": "現在輪到你的成了呼喚，等別人在{bank}來應。",
  "You won't be told when they do: you'll hear it when you next pull the cord.": "有人應了，不會通知你；下次拉繩子，你就會聽見。", "This had been kept for you till you next pulled: your last call, and the first answer to it.": "還有這個，本來是替你留到下次拉繩子的：你上一次的呼喚，和它的第一聲應答。",
  "Nothing's tied yet, since you haven't heard what you'd be answering.": "還沒有繫上，因為你還沒聽過要應的是什麼。", "You pull the cord first.": "你先拉了一下繩子。", "Nothing's tied: the call has changed since you heard it.": "沒有繫上：你聽過之後，呼喚已經換了。", "Nothing's tied: the call you heard has been untied since.": "沒有繫上：你聽過的那聲呼喚，後來被解開了。",
  "The call on the cords is yours, and it's for somebody else to answer, at {bank}.": "繩子上的呼喚是你自己的，要等別人在{bank}來應。", "That call was tied at this end, so it's answered from {bank}.": "這聲呼喚是在這一頭繫的，要到{bank}去應。",
  "The cords are at the landing and the far pavilion, and you're at neither.": "鐘繩一條在渡口，一條在隔水亭，你現在兩頭都不在。", "The call that hangs there now is answered from {bank}.": "現在掛著的呼喚，要到{bank}去應。", "They're bare, so the first call can be tied at either.": "兩條都還空著，第一聲呼喚在哪一頭繫都行。",
  "Only you hear it, and nothing's tied.": "只有你聽得見，什麼也沒有繫上。", "You're at neither bell, so yours is rung from {bank}, where this call is answered.": "你現在不在鐘旁，所以你的這一段從{bank}響起，那正是應這聲呼喚的地方。", "You're at neither bell, so yours is rung from {bank}.": "你現在不在鐘旁，所以你的這一段從{bank}響起。", "Your knots are out.": "你的結解開了。", "Pull the cord to hear what hangs there now.": "拉一下繩子，就能聽見現在掛著什麼。", "If no one answered you, the cords are bare again.": "要是沒有人應過你，繩子就又空了。", "If no one answered you, {who}'s call may still be there.": "要是沒有人應過你，{who}的呼喚也許還在。", "{who} tied the call that hangs there now, for somebody to answer at {bank}.": "現在掛著的呼喚是{who}繫的，等人在{bank}來應。", "{who} tied the call that hangs there now, by itself, for somebody to answer at {bank}.": "現在只掛著一聲呼喚，是{who}繫的，等人在{bank}來應。", "One to three knots, on any of four beats, and the rest left bare: ": "四拍裡繫一到三個結，其餘空著：",
  "Somebody ties a knot in the faded red cord of the small bell.": "有人在小鐘褪色的紅繩上繫了一個結。", "The bells are at the landing and the far pavilion, and you're at neither.": "鐘一口在渡口，一口在隔水亭，你現在兩頭都不在。", "Slowly. Let it finish ringing.": "慢一點，讓它響完。", "Let it finish ringing.": "讓它響完。",
  "Your fingers want a rest.": "手指該歇一歇了。", "Give it a few months, and somebody else a turn.": "過幾個月再來，也讓別人試試。",
  "You pulled the cord of the Tuesday Bell. It was bare.": "你拉了「星期二的鐘」的繩子。上面是空的。", "You pulled the cord of the Tuesday Bell.": "你拉了「星期二的鐘」的繩子。", "It was bare.": "上面是空的。", "You pulled the cord of the Tuesday Bell, and heard what was tied there.": "你拉了「星期二的鐘」的繩子，聽見了繫在那裡的。", "You pulled the cord of the Tuesday Bell, and your last call had been answered, by {who}.": "你拉了「星期二的鐘」的繩子，你上一次的呼喚有人應了，是{who}。",
  "Your last call on the cord of the Tuesday Bell had been answered, by {who}.": "你上一次在「星期二的鐘」繩子上的呼喚有人應了，是{who}。", "Your call was: {rhythm}.": "你的呼喚是：{rhythm}。", "The answer was: {rhythm}.": "應答是：{rhythm}。",
  "You tied {knots}, on {beats}, on the cord of the Tuesday Bell at {bank}.": "你在{bank}「星期二的鐘」的繩子上，於{beats}繫了{knots}。", "You tied {knots}, on {beats}, in answer to {who}, on the cord of the Tuesday Bell at {bank}.": "你在{bank}「星期二的鐘」的繩子上，於{beats}繫了{knots}，應答{who}。",
};
