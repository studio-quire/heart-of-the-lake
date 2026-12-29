// The tea house in Chinese (src/teahouse.js, web/ui/teahouse.js, shared/onmap.js): 遠盞茶舍 (the Far Cup, in 星泊, Starhaven), and the map there 地圖, on which guests write 名字 for spots they've stood on.
import { holes, phrases } from "./how.js";

const WAYS = { "south-east": "東南", "north-east": "東北", "north-west": "西北", "south-west": "西南", south: "南", east: "東", north: "北", west: "西" };
holes({ way: WAYS, tea: {
  "It's green, and tastes as if somebody had shown it a pear.": "是綠茶，喝起來像是有人拿梨給它看過一眼。", "It's dark and smoky, and the smoke stays after the tea's gone.": "茶色很深，帶煙味；茶喝完了，煙味還在。",
  "It has rice in it, toasted, and one grain has burst like a small white flower.": "裡面有炒過的米，其中一粒爆開了，像一朵小白花。", "It has been stewing for some years, by the taste of it, and is all the better on a day like this.": "嘗著像是煮了好些年，這樣的天氣喝正好。" } });
phrases({ spot: { "{d} metres {way} of {place}": "{place}{way}面{d}米", "by {place}": "{place}旁邊" } });

/** On the page. */
export const MAP = {
  "The Far Cup": "遠盞茶舍", "The map on the wall": "牆上的地圖", "Read it": "看一看", "Nobody has written on it yet": "還沒有人寫過", "The kettle's on": "水開著", "Have some tea": "喝杯茶", "The benches": "長凳", "Sit down": "坐下",
  "The map in the Far Cup": "遠盞茶舍裡的地圖", "The names on it are what guests call the spots they've stood on. The lake has written none.": "上面的名字，是客人給自己站過的地方取的。湖自己一個也沒寫。",
  "The lake, north at the top, with a red dot wherever somebody has named a spot. The names are listed below.": "湖的地圖，上方是北。有人取過名字的地方都點了紅點，名字列在下面。",
  "Put a name on it": "寫上一個名字", "Nobody has put a name on it yet.": "還沒有人寫過名字。", "Go there": "去那裡", "Put a name on the map": "在地圖上寫個名字", "What you call it": "你管它叫什麼", "Put it on the map": "寫到地圖上",
  "{spot}": "{spot}", "{spot} · {x}, {date}": "{spot} · {x}，{date}", "{spot} · {x}, {date} · ": "{spot} · {x}，{date} · ", "{spot}, {date}": "{spot}，{date}", ", {date} · ": "，{date} · ",
  "Which spot": "哪個地方", "The town, on your way in": "剛才走過的小鎮", "Where you stood before that": "再往前，你站過的地方", "Where you last stood": "你剛才站過的地方", "A line about it, if you like": "願意的話，再說上一句",
  "There's a tea house along the shore": "沿著湖岸過去有家茶舍", "There's a tea house across the water": "對岸有家茶舍", "Go for tea": "去喝杯茶",
  "It's read first, as everything kept here is. Then it's there for everybody, with your name, for as long as the lake is, and you can take it back.": "和這裡留下的一切一樣，會先讀過一遍。然後它就留在那裡給大家看，附上你的名字，湖在它就在；你也可以收回。",
  "The map is for spots you've stood on, and you've come straight here. Go and stand somewhere for a moment, and come back.": "地圖上寫的是你站過的地方，可你是直接到這裡來的。先去哪裡站一會兒，再回來。",
  "The dry stone": "不濕的石頭", "Halfway": "半路", "The place with the echo": "有回聲的地方", "Where we waited": "我們等過的地方", "The third-best view": "第三好的風景",
  " On the map in the Far Cup": " 在遠盞茶舍的地圖上", "On the map in the Far Cup": "在遠盞茶舍的地圖上", "Walk to the map on the wall": "走到牆上的地圖前", "The kettle": "水壺", "The cups on the shelf": "架上的杯子", "The shutters": "門板", "The blue cloth": "藍布招子",
  "The notebook": "桌上的簿子", "Questions nobody has answered": "還沒有人答的問題", "Open it": "翻開看看", "Write underneath": "寫在下面", "What's been asked on the writing table, and nobody has answered yet.": "書案上有人問過、還沒有人答的話。",
  "Everything in it has been answered, just now. The page is clean.": "眼下簿子裡的都有人答了，翻開是乾淨的一頁。", "The rest of the writing table": "書案上其餘的", "You've asked for no strangers' words, so it stays shut.": "你說過不看陌生人的話，它就合著。",
  "The Far Cup, in Starhaven. Both names are from guests of heartofthelake.love.": "這裡是星泊的遠盞茶舍。兩個名字都是 heartofthelake.love 的客人取的。",
  "What guests call spots here": "客人給這裡的地方取的名字", "Nobody and nothing goes by that here just now.": "眼下這裡沒有人、也沒有地方叫這個。", "{it} calls it that · {spot}": "{it}這樣叫它 · {spot}", "Go together to {it}, {spot}": "一起去{it}（{spot}）", "Who say it of themselves": "這樣說自己的人", "On the writing table": "在書案上", "Carved": "刻下的字",
 
};
/** What the lake says. */
export const TEAHOUSE = {
  "You pour yourself a cup, and sit down with it.": "你倒了杯茶，端著坐下。", "You had tea at the Far Cup.": "你在遠盞茶舍喝了茶。",
  "You write it in the notebook, and it's on the writing table too, for whoever's next at either.": "你寫進了簿子，書案上也同時有了，不管下一個人先到哪一處，都看得見。",
  "It's on the map.": "寫到地圖上了。", "It's on the map, the first name there.": "寫到地圖上了，是上面的第一個名字。", "It's off the map, and there's no knowing it was ever there.": "已經從地圖上去掉了，看不出曾經寫過。",
  "You take one of the nine cups down from the shelf, and fill it from the kettle.": "架上有九隻杯子，你取下一隻，從水壺裡倒滿。", "You take one of the nine cups down from the shelf, and fill it from the kettle. {tea}": "架上有九隻杯子，你取下一隻，從水壺裡倒滿。{tea}",
  "You take one of the nine cups down from the shelf, fill it from the kettle, and sit down again with it in both hands.": "你從架上的九隻杯子裡取下一隻，從水壺裡倒滿，雙手捧著坐回去。", "You take one of the nine cups down from the shelf, fill it from the kettle, and sit down again with it in both hands. {tea}": "你從架上的九隻杯子裡取下一隻，從水壺裡倒滿，雙手捧著坐回去。{tea}", "{tea}": "{tea}",
  "{who} read what you'd written on the map in the tea house, {words}, and has gone to see for themselves.": "{who}在茶舍的地圖上讀到你寫的{words}，親自去看了。", "{who} writes something on the map: {words}": "{who}在地圖上寫了幾個字：{words}",
  "You've a name for that spot on the map already: {words}.": "那個地方，你已經在地圖上寫過名字了：{words}。", "You've twelve names on the map already, and it's to be everybody's.": "你已經在地圖上寫了十二個名字，它是給大家用的。",
  "You leave {place} for the spot {spot}.": "你離開{place}，往{spot}的那個地方去。", "You set out for the spot {spot}.": "你動身往{spot}的那個地方去。", "You run for the spot {spot}.": "你往{spot}的那個地方跑去。", "You turn in the air toward the spot {spot}.": "你在空中轉身，朝{spot}的那個地方去。", "It's {time} to the spot {spot}, by air.": "飛到{spot}的那個地方{time}。",
  "It's on the map in the tea house, as {who} wrote it: {words}": "茶舍的地圖上，{who}是這樣寫的：{words}", "The lake has no place of its own called {words}.": "湖自己沒有叫{words}的地方。", "On the map in the tea house, where guests write what they call the spots they've stood on.": "茶舍的地圖上，有客人給自己站過的地方取的名字。", "The names are theirs, and not the lake's:": "名字是他們取的，不是湖取的：",
  "You've come to the spot {spot}, you and {who}.": "你與{who}到了{spot}的那個地方。", "You're at the spot {spot} already, the {n} of you.": "你們{n}人已經在{spot}的那個地方了。",
  "You've named a good many spots just now.": "你剛才已經給好些地方取了名字。", "Walk about a little first.": "先走動走動吧。", "The map's for spots you've stood on, and you've come straight here.": "地圖上寫的是你站過的地方，可你是直接到這裡來的。",
  "The hall's in the air just now, and a map can only have what stays where it is.": "大殿這會兒在天上，地圖只能記待在原處的東西。", "You're in the boat, and by the time it was written down it would be somewhere else.": "你在船上，等寫下來，船已經到別處了。", "You're in the air.": "你在空中。", "Come down on it first.": "先落下來。", "There's nothing there but water to stand on.": "那裡只有水，沒有地方可站。",
  "It's one room, with a kettle on, and a ceremony ought to have more round it.": "這裡只有一間屋子，還燒著水，典禮周圍該寬敞些。", "The court before the sleeper is next along the shore: place=sleeper, or anywhere else you like.": "沿著岸過去就是睡山前的庭院，或者你喜歡的任何地方。",
};
