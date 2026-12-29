// A year that's gone, in Chinese (web/ui/then.js, web/world/then.js): 往年.
import { holes } from "./how.js";
holes({
  light: { dawn: "破曉", morning: "上午", midday: "正午", afternoon: "午後", evening: "傍晚", dusk: "黃昏", night: "夜裡" },
  weather: { snow: "雪", rain: "雨", "a fine rain": "細雨", "a flying wind": "大風", mist: "霧", wind: "有風", "low cloud": "低雲", "broken cloud": "碎雲", clear: "晴" },
  inseason: { "early spring": "早春", spring: "春", "late spring": "暮春", "early summer": "初夏", summer: "夏", "late summer": "夏末", "early autumn": "初秋", autumn: "秋", "late autumn": "深秋", "early winter": "初冬", winter: "冬", "late winter": "殘冬" },
});
export const THEN = {
  "A year that's gone": "往年", "The lake today": "今日的湖", "Again": "再看一遍", "The page": "那一頁", "See it as it was": "回到那一年",
  "to year {year}, {inseason}": "回到{year}年，{inseason}", "It's year {year}, {inseason}": "現在是{year}年，{inseason}", "{bare}, {light}, {weather}": "{bare}，{light}，{weather}",
  "Year {year} of the {nth} century, {inseason}": "{nth}紀{year}年，{inseason}", "Kept at Heart of the Lake, a small lake where a minute is a year.": "留在湖心：一片小湖，這裡一分鐘就是一年。",
  "A marriage": "婚書", "A friendship": "金蘭", "A kinship": "一家", "A naming": "命名", "A farewell": "送別", "A ceremony": "成禮",
  "There's nothing of that to be seen. It may have been taken away.": "那一年已經看不到了，也許是收回了。", "Nothing to see": "看不到了",
  "That can't be seen just now. Its page may have been taken away.": "現在看不到了。那一頁也許已經撤下。",
  "One year at a time.": "一年一年來。", "They'll all still be there.": "它們都還會在。",
};
