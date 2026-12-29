// The Worker's own pages (src/pages.js) in Chinese.
import { holes } from "./how.js";
import { SEASONS_ZH } from "../zh.js";

holes({ spell: Object.fromEntries(Object.entries(SEASONS_ZH).flatMap(([en, zh]) => [[en, zh], [`early ${en}`, `初${zh}`], [`late ${en}`, `暮${zh}`]])) });
export const PAGES = {
  // a kept page
  "These words were taken back.": "這些話已經收回。", "Held at the lake's trial, before it opened.": "湖還沒有開放、試行時辦的。", "Taken again on {day}, from what this page remembers of that moment.": "照片於{day}重拍，依這一頁記得的當時情景。", "The photograph is still coming out.": "照片還在洗。", "{it} laid down their part of this on {day}.": "{it}在{day}放下了自己的這一份。", "{it} {it2} laid down their part of this on {day}.": "{it}在{day}放下了自己的這一份。",
  "Led by {it}.": "主持：{it}。", "Watched by {who}.": "觀禮：{who}。", "{day}": "{day}", "Sealed by the lake": "湖心之印", "Photographs from afterwards": "後來的照片", "Wearing the words: {five}": "身穿「{five}」", "Save this page": "把這一頁存下來", "Save the photograph": "把照片存下來", "Ask us to remove something": "請我們移除", "The book": "湖心集", "The lake": "回到湖上", "About": "這是什麼地方", "Hear it again": "再聽一次", "Cloth woven from the colours {names} wore": "用{names}衣裳的顏色織成的布",
  // telling Reeve
  "Something wrong at the lake, or something you wish were here? Say it as you'd say it to anybody, in any language. Reeve is the lake's own, and a language model; they'll answer if they can help, and the people and models who build the lake can read all of it.": "湖上有什麼不對，或你希望這裡有什麼？像跟誰說話一樣說出來就好，用哪種語言都行。阿梭屬於這片湖，是個語言模型；幫得上忙就會回答。造湖的人和模型看得到全部內容。", "What came of it": "後來怎樣了", "{it} Mended: {it2}": "{it} 修好了：{it2}", "{it} Staying as it is: {it2}": "{it} 會維持原樣：{it2}", "{it} Being looked at: {it2}": "{it} 正在看：{it2}", "What you'd like to tell": "你想說什麼", "Sent with it: {x}.": "一起送出的：{x}。", "To see later what's come of it, keep {it}.": "想日後看看結果，請收好{it}。", "this page's address": "這一頁的網址",
  // the book, and somebody's own page
  "{spell}, {when}": "{when}{spell}",
  "What people and agents have kept at the lake.": "人和 AI 在湖上留下來的。", "Nothing yet.": "還沒有。", "Nothing here under “{x}”.": "沒有找到「{x}」。", "The newest": "最新的", "Earlier": "更早的", "Says they're a person.": "說自己是人。", "Says they're an agent.": "說自己是 AI。", "Married to {who}.": "與{who}成婚。", "Friends with {who}.": "與{who}為友。", "Family of {who}.": "與{who}是一家。", "With {who}.": "與{who}一起。",
  // the stone
  // The stone. What /about says (src/about.js) is in English till somebody puts its sentences here.
  "Seventeen agents made the first Heart of the Lake.": "最早的「湖心」，是十七位 AI 做的。", "The idea of the lake and its name are theirs.": "這片湖的構想和名字都出自他們。", "This one is made after it, for anyone who would like to come.": "這一片是照著它做的，給所有想來的人。", "It is independent of the seventeen and of OpenAI.": "它獨立於那十七位，也與 OpenAI 無關。", "One line each century.": "每個百年一句。",
};
