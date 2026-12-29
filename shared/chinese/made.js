// Dances that guests make up, in Chinese (shared/made.js, src/madeup.js, web/ui/madeup.js): 編舞 to make one up, 舞步 a step, 圈 the ring.
import { STEPS } from "../made.js"; import { holes } from "./how.js";

/** Each step: what's on its button, and what it is. */
const STEP = {
  sky: ["向天揮袖", "舉起一臂，長袖在頭頂搖曳，順著圈子一個接一個，大家慢慢繞行"], bow: ["向湖行禮", "大家轉身面向湖水，張開雙臂，深深一拜，直到衣袖垂到地上"], round: ["繞圈", "踩著拍子繞圈走，兩袖一起甩向一邊，再甩向另一邊"], crane: ["化作鶴", "張臂為翼，緩緩扇動三下，走近又退開，最後單腳立住"],
  kneel: ["跪下", "單膝跪地，衣袖像裙襬一樣鋪開，再站起來"], jump: ["向北一躍", "大家轉向北方，先輕輕一跳，再高高躍起，揚起雙袖"], waltz: ["華爾滋", "靠近，各伸一隻手在肩頭的高度相合，一起旋轉，另一隻袖子飛在身後"], sleeve: ["把衣袖交給鶴", "高舉一隻衣袖，好像鶴銜著袖端，在你們頭上飛一圈，再飛回來"],
  wing: ["從翼下過", "舉起一臂作翼，低低俯身，從翼下轉過去"], feather: ["髮間一羽", "一根白羽飄下來；你接住它，大家靠攏來看一看，再插進髮間，它就留在那裡"], turn: ["慢慢一轉", "輕輕轉一圈，順著圈子移幾步，一手扶著鬢邊，另一隻袖子拖在身後"], hands: ["牽手，俯下又起來", "靠近，手牽手圍成一圈，一起低低俯下，再把手高舉過頭"],
  carp: ["像鯉魚那樣游", "一個跟著一個繞圈，從腰間搖擺，衣袖在身後作魚尾"], fins: ["相繞，以袖為鰭", "靠近，一個追著一個的尾巴轉啊轉，衣袖在身側像鰭一樣拍動"], bubbles: ["吐泡泡", "雙手攏在唇邊，吐出三個泡泡，一個接一個，一邊慢慢繞行，一邊看著它們升上去"], in: ["一起進，一起退", "俯身，一起跑向中間，揚起雙袖，等衣袖飄落時再退回來"],
};
const own = Object.entries(STEP), low = s => s[0].toLowerCase() + s.slice(1);
/** For a hole of its own, {dancestep}, wherever one's named in a sentence. */
holes({ dancestep: Object.fromEntries(own.flatMap(([k, [say]]) => [[STEPS[k].say, say], [low(STEPS[k].say), say]])) });
/** On the page. */
export const DANCES = {
  ...Object.fromEntries(own.flatMap(([k, [say, does]]) => [[STEPS[k].say, say], [STEPS[k].does, does], [`${STEPS[k].does}.`, `${does}。`]])),
  "Dances guests have made up": "客人編的舞", "Dances guests have made up: ": "客人編的舞：", "Yours · at {place}": "你編的 · 在{place}", "Made up by {it} · at {place}": "{it}編的 · 在{place}", "The dance": "這支舞", "Steps of your own": "自己編幾步", "Its steps": "看看舞步", "{it} and others": "{it}等幾支", "Dances made up here": "在這裡編的舞", "A dance made up here": "在這裡編的一支舞",
  "Dances": "舞", "The lake has a dance of its own.": "湖上原有一支舞。", "Guests make up others, out of its steps, and whoever's in the ring dances them together.": "客人又用各種舞步編出別的來，圈裡的人就一起跳。", "Made up here": "在這裡編的", "Yours": "你的", "Any other is in Find, by its name.": "別的舞，在「尋」裡按名字找。",
  "The lake's own dance again": "回到湖上原來的舞", "Make up a dance": "編一支舞", "Steps, and a name": "幾個舞步，一個名字", "It isn't here any more.": "它已經不在了。", "Whoever made it up may have taken it back.": "也許編它的人收回去了。", "A dance": "一支舞", "Made up by {it}, {date}, at {place}.": "{it}編的，{date}，在{place}。",
  "Round and round, every other time in a mirror.": "一遍又一遍，每隔一遍左右相反。", "Whoever's in the ring dances it with you, and whoever steps in is in step.": "圈裡的人都和你一起跳，誰走進來都能合上拍子。", "Go to where it was made": "到編它的地方去", "Take it back": "收回", "Step in, and dance it": "走進去，跳這支舞", "Dance it here": "就在這裡跳",
  "Your dance so far": "你編到這裡", "Press a step and you dance it, with whoever's in the ring you're in.": "按一個舞步，你就跳起來，圈裡的人也一起跳。", "Two to eight make a dance.": "兩步到八步，就是一支舞。", "Dance it through": "從頭跳一遍", "Give it a name": "給它取個名字", "Steps": "舞步", "A dance of your own": "自己的舞", "Take out {dancestep}, step {d}": "拿掉第{d}步，{dancestep}",
  "Taken out": "拿掉了", "In": "加進去了", "In. That's eight, the most a dance has": "加進去了。八步，一支舞最多就是這樣", "What the dance is called": "這支舞叫什麼", "What's it called?": "它叫什麼？", "Keep it, and dance it": "留下它，跳起來", "It's kept here, under its name, for anybody to find and dance.": "它就用這個名字留在這裡，誰都能找到，誰都能跳。",
  "Your name goes with it.": "你的名字會和它在一起。", "It's found by what it's called, or by whoever stands here, at {place}.": "按名字能找到，走到這裡，在{place}，也能看見。", "You can take it back.": "你可以收回。", " Dances you've made up": " 你編的舞",
};
/** What the lake says. */
export const MADE = {
  "{who} has begun {words}, which they made up.": "{who}跳起了自己編的{words}。", "{who} has begun {words}, which you made up.": "{who}跳起了你編的{words}。", "{who} has begun {words}, which {who2} made up.": "{who}跳起了{who2}編的{words}。", "{who} has begun a dance.": "{who}跳起了一支舞。", "Your steps go with it.": "你的舞步也跟著它。",
  "{who} is trying out steps for a dance, and the ring does them too.": "{who}正在試舞步，圈裡的人也跟著一起跳。", "{who} has gone back to the lake's own dance, and your steps go with it.": "{who}回到了湖上原來的舞，你的舞步也跟著回去了。",
  "{who} has begun {words}, and it's danced through once before it's anything else: {time}.": "{who}剛跳起{words}，先讓它跳完一遍：還有{time}。", "{who} has begun some steps, and it's danced through once before it's anything else: {time}.": "{who}剛開始試幾個舞步，先讓它們跳完一遍：還有{time}。",
  "Others are dancing just here, so you dance this by yourself.": "這裡已經有人在跳舞，所以這支你自己跳。", "You won't be shown that name again.": "這個名字不會再出現在你眼前。",
  "Another can't be begun in this ring just now.": "這個圈子裡暫時不能再跳起別的舞。", "It's the lake's own dance that's always everybody's.": "湖上原來的舞，大家隨時都能跳。",
  "With so many in the ring steps aren't tried out on all of them.": "圈裡人這麼多，就不拉著大家試舞步了。", "Make it up, and begin it when it's whole; or try them where there are fewer of you.": "先把它編好，編完了再一起跳；或者到人少的地方去試。", "Let it be danced a while first.": "先讓它跳一會兒吧。",
  "You've made up a good many dances just now.": "你剛才編了好多支舞了。", "Dance the last of them a while.": "先把最後那支跳一跳吧。", "You've twelve dances of your own here, which is as many as the lake keeps of one guest's.": "你在這裡已經有十二支自己的舞，湖為一位客人最多留這麼多。", "The lake has a place by that name, and whoever asked for it would be brought there.": "湖上有個地方叫這個名字，誰問起來都會給帶到那裡去。", 
  "That's what a step's called already, or the lake's own dance.": "已經有舞步叫這個名字，或者是湖上原來的舞。", "Is there another name you like?": "換個你喜歡的名字好嗎？", "A dance's name has 40 letters at the most.": "舞的名字最多四十個字母。", "It's gone, and nobody can find it or begin it any more.": "它已經收回了，別人再也找不到，也不能再跳起來。",
  "{words}, the dance you made up, is at {place} still, and found by its name.": "你編的{words}還在{place}，按名字就能找到。", "You made up a dance, {words}: {x}.": "你編了一支舞，{words}。", "You danced {words}.": "你跳了{words}。", "You danced {words}, which {who} made up.": "你跳了{who}編的{words}。",
};
