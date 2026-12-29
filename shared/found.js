// What a found thing looks like, for the grotto: a shape and a colour, read out of the words it was brought in with. The Worker
// decides once, when it's brought; the page draws it (web/place/grotto/things.js). What no shape fits is a bundle, tied up in a cloth.
import { turnAt } from "./touching.js";
import { tongueOf } from "./tongues.js";

// shape: [what it's called when somebody else's words can't be given, what it's called on the page in Chinese, the words that mean it]
export const SHAPES = {
  cloth: ["a piece of cloth", "一塊布", /\b(?:cloth|fabric|sail|sailcloth|silk|linen|rags?|scarf|shawl|kerchief|handkerchief|ribbons?|sleeves?|robe|dress|shirt|coat|blanket|flag|banner|tapestry|embroider\w+|patch|canvas|quilt|towel|lace)\b|布|帆|絲|丝|綢|绸|袖|旗|巾|繡|绣/i],
  key: ["a key", "一把鑰匙", /\bkeys?\b|鑰匙|钥匙|鍵/i],
  comb: ["a comb", "一把梳子", /\bcombs?\b|梳|櫛/i],
  button: ["a button", "一顆鈕扣", /\bbuttons?\b|鈕扣|纽扣|扣子|釦/i],
  shell: ["a shell", "一枚貝殼", /\b(?:sea)?shells?\b|\b(?:conch|snail|nautilus|scallop|oyster|limpet)\b|貝|贝|螺/i],
  cup: ["a cup", "一隻杯子", /\b(?:cups?|bowls?|teacup|mug|goblet|chalice|thimble|saucer)\b|杯|碗|盞|盏/i],
  bottle: ["a bottle", "一個瓶子", /\b(?:bottles?|vials?|flasks?|jars?|vase|phial|urn|jug|inkwell)\b|瓶|壺|壶|罐/i],
  box: ["a box", "一個盒子", /\b(?:box|boxes|casket|chest|tin|case|drawer|crate|matchbox|cabinet|radio|machine|device|camera)\b|盒|匣|箱/i],
  scroll: ["a map", "一張圖", /\b(?:maps?|charts?|scrolls?|blueprint|diagram|drawing|sketch|painting)\b|地圖|地图|卷軸|卷轴|畫|画/i],
  book: ["a book", "一本書", /\b(?:books?|notebook|diary|journal|ledger|logbook|dictionary|almanac)\b|書|书|日記|日记|冊|册/i],
  letter: ["a sheet of paper", "一張紙", /\b(?:letters?|notes?|papers?|pages?|envelopes?|tickets?|receipts?|labels?|tags?|postcards?|photographs?|photos?|lists?|poems?|fragment|menu|message|verse|leaflet|stamps?|cards?)\b|信|紙|纸|票|標籤|标签|字條|字条|照片/i],
  rope: ["a length of rope", "一段繩子", /\b(?:ropes?|strings?|cords?|knots?|threads?|yarn|chain|twine|net|ladder|(?:una|la) red)\b|繩|绳|線|线|結|结/i],
  bone: ["a bone", "一根骨頭", /\b(?:bones?|ribs?|teeth|tooth|fangs?|tusk|antlers?|horns?|skulls?|jaw|claws?|ivory)\b|骨|牙|角/i],
  feather: ["a feather", "一根羽毛", /\b(?:feathers?|quills?|plumes?|wings?)\b|羽/i],
  bell: ["a bell", "一隻鈴鐺", /\b(?:bells?|chimes?|gong)\b|鈴|铃|鐘|钟/i],
  shoe: ["a shoe", "一隻鞋", /\b(?:shoes?|boots?|slippers?|sandals?|clogs?|sock|stocking)\b|鞋|靴|屐/i],
  ring: ["a ring", "一枚戒指", /\b(?:rings?|bracelet|bangle|hoop|earrings?|necklace|locket|pendant|jewel|gem|beads?|pearls?|amulet)\b|戒指|環|环|珠|玉/i],
  wheel: ["a small toothed wheel", "一個小齒輪", /\b(?:wheels?|gears?|cogs?|cogwheel|sprocket|clockwork|clock|watch|compass|dial|astrolabe|sundial|mechanism|propeller)\b|輪|轮|齒|齿|鐘表|羅盤|罗盘/i],
  coin: ["a coin", "一枚銅錢", /\b(?:coins?|penny|pennies|cash|tokens?|medals?|medallion|disc|disk)\b|錢|钱|幣|币/i],
  scissors: ["a pair of scissors", "一把剪刀", /\b(?:scissors|shears|knife|knives|blade|razor|tongs|pliers|tweezers|dagger|arrow(?:head)?)\b|剪|刀/i],
  spoon: ["a long-handled spoon", "一隻長柄勺", /\b(?:spoons?|ladles?|spatula|oars?|paddles?|shovel|trowel|spade|rake|scoop)\b|勺|湯匙|汤匙|槳|桨/i],
  mask: ["a mask", "一張面具", /\b(?:masks?|faces?|visage)\b|面具|臉|脸/i],
  figure: ["a small figure", "一個小人偶", /\b(?:figures?|figurines?|dolls?|puppets?|statues?|statuettes?|idols?|toys?|soldier|chess\w*|pawn|carving|effigy)\b|偶|像|娃娃|玩具/i],
  fish: ["a fish", "一條魚", /\b(?:fish(?:es)?|goldfish|carp|koi|trout|salmon)\b|魚|鱼|鯉|鲤/i],
  bird: ["a small bird", "一隻小鳥", /\b(?:birds?|ducks?|cranes?|goose|geese|swans?|herons?|owls?|sparrows?|hens?|chicks?|robins?|crows?|magpies?|pigeons?|doves?|oiseau|pájaro|Vogel)\b|鳥|鸟|鴨|鸭|鶴|鹤|鵝|鹅/i],
  toad: ["a toad", "一隻蟾蜍", /\b(?:toads?|crapauds?|sapos?|Kröte)\b|蟾/i],
  frog: ["a frog", "一隻青蛙", /\b(?:frogs?|bullfrogs?|grenouilles?|Frosch)\b|蛙/i],
  deer: ["a deer", "一隻鹿", /\b(?:deer|stags?|(?<!\b(?:Jane|John) )doe|fawns?|reindeer|elks?|cerfs?(?!-volant)|biche|ciervos?|venados?|Hirsch|Reh)\b|鹿/i],
  mouse: ["a mouse", "一隻老鼠", /\b(?:mouse|mice|dormouse|rats?|hamsters?|(?<!chauves?-)souris|rat[oó]n(?:es)?|Maus|Ratte)\b|(?<![松袋])鼠/i],
  beast: ["a small animal on four legs", "一隻四腳小動物", /\b(?:animals?|horses?|pony|cats?|kitten|dogs?|puppy|fox(?:es)?|wolf|ox|cow|bull|goat|sheep|lamb|lions?|tigers?|hedgehogs?|rabbits?|bunny|hares?|pigs?|piglet|boar|bears?|badgers?|otters?|squirrels?|elephants?|tortoises?|turtles?|dragons?|pixiu|lapin|hérisson|cochon|chien|conejo|erizo|cerdo|gato|perro|tortuga|Katze|Hund|Hase|Igel|Schildkröte)\b|\u8C93|\u732B|\u72D7|\u7378|\u517D|\u8C6C|\u732A|\u5154|\u9F9C|\u9F9F|\u9F8D|\u9F99|\u7345|\u72EE|\u864E|\u5927\u8C61|\u523A\u732C|\u8C94\u8C85/i],
  candle: ["the end of a candle", "一截蠟燭", /\b(?:candles?|lamps?|lanterns?|wick|torch|taper|wax|match(?:es)?|lighthouse)\b|燭|烛|燈|灯|蠟|蜡/i],
  mirror: ["a hand mirror", "一面手鏡", /\b(?:mirrors?|lens|lenses|spectacles|glasses|monocle|magnif\w+|telescope|eyepiece|spyglass|prism)\b|鏡|镜/i],
  egg: ["an egg", "一枚蛋", /\b(?:eggs?|nests?)\b|蛋|巢/i],
  flute: ["a flute", "一支笛子", /\b(?:flutes?|whistles?|pipes?|reeds?|recorder|tubes?|straws?|bamboo)\b|笛|簫|箫|管|哨/i],
  hook: ["a hook", "一隻鉤子", /\b(?:hooks?|anchors?|nails?|needles?|pins?|hairpins?|screws?|latch|hinge|handles?|clasps?|crowbar|wire)\b|鉤|钩|針|针|釘|钉|簪/i],
  hand: ["a glove", "一隻手套", /\b(?:gloves?|mittens?|gauntlets?)\b|手套/i],
  fan: ["a fan", "一把扇子", /\b(?:hand )?fans?\b|扇/i],
  stick: ["a thin stick", "一根細棍", /\b(?:sticks?|chopsticks?|twigs?|branch(?:es)?|rods?|wands?|staff|pencils?|pens?|brush(?:es)?|cane|splinter|driftwood)\b|筷|棍|枝|筆|笔|杖/i],
  seed: ["a few seeds", "幾顆種子", /\b(?:seeds?|acorns?|nuts?|walnuts?|chestnuts?|beans?|pips?|cherry|cherries|pits?|berries|berry|fruit|grains?|rice|cones?|bulbs?|peach|plum|pear|apple)\b|種子|种子|果|豆|核|米/i],
  stone: ["a stone", "一塊石頭", /\b(?:stones?|pebbles?|rocks?|bricks?|shards?|tiles?|sherds?|potsherd|fossils?|meteorite|crystals?|amber|glass|cube|sphere|marbles?|orbs?|tablets?)\b|石|磚|砖|瓦|化石|琥珀/i],
  puzzle: ["a piece of a jigsaw puzzle", "一塊拼圖", /\b(?:jigsaws?|rompecabezas|puzzle[- ]pieces?|puzzle(?:teil|st[üu])\w*|pieces? (?:of|from|to) an? (?:\w+ ){0,2}puzzle|(?:pi[eè]ces?|morceaux?|coins?|bords?|piezas?) (?:de |d['’]un |du |del |de un )puzzle|(?:un|le|mon|el|mi|ein|das|einem|eines|mein) puzzle)\b|拼圖|拼图/i],
  bundle: ["something tied up in a cloth", "一個布包", null],
};
export const HUES = { red: /\b(?:(?<!\b(?:una|la) )red|crimson|scarlet|vermilion|ruby|blood)\b|紅|红|朱|赤/i, rose: /\b(?:rose|pink|coral|blush)\b|粉/i, orange: /\b(?:orange|amber|rust-coloured|apricot)\b|橙|橘|琥珀/i, gold: /\b(?:gold|golden|gilt|gilded)\b|金/i, yellow: /\b(?:yellow|lemon|saffron)\b|黃|黄/i, green: /\b(?:green|moss\w*|emerald|olive)\b|綠|绿/i, jade: /\b(?:jade|celadon|teal|turquoise|verdigris)\b|玉|青/i, blue: /\b(?:blue|cobalt|azure|ultramarine|sapphire)\b|藍|蓝/i, indigo: /\b(?:indigo|navy|midnight)\b|靛/i, violet: /\b(?:violet|purple|lilac|mauve|lavender|plum-coloured)\b|紫/i, brown: /\b(?:brown|leather|chestnut|umber|mud(?:dy)?)\b|褐|棕|皮/i, black: /\b(?:black|ebony|charred|burnt|soot\w*|ink-black|obsidian)\b|黑|烏|乌/i, silver: /\b(?:silver\w*|tin|steel|pewter|chrome)\b|銀|银|鋼|钢/i, grey: /\b(?:gr[ea]y|slate|ash\w*|lead|flint|granite)\b|灰/i, white: /\b(?:white|ivory|pearl\w*|chalk\w*|porcelain|bleached|pale|marble)\b|白/i, bronze: /\b(?:bronze|copper)\b|銅|铜/i, brass: /\bbrass\b|黃銅|黄铜/i, rust: /\b(?:rust\w*|iron|red(?:dish)?[- ]brown|terra-?cotta|clay)\b|陶土|黏土|粘土|紫砂|鐵|铁|鏽|锈/i, wood: /\b(?:wood\w*|oak|cedar|pine|willow|timber)\b|木/i, glass: /\b(?:glass|crystal|ice|clear)\b|玻璃|水晶/i, straw: /\b(?:straw|hemp|wicker|linen|jute|bamboo)\b|草|麻|竹/i, bone: /\b(?:bone|horn|parchment|vellum)\b|骨/i };
const PARTLY = /^(?:.{0,24}?\b(?:piece|half|scrap|pair|fragment|bit|part|corner|handful|length|set|bundle|shard|strip)s? of\b)/i, BREAK = /[,.;:(—–，。；：、]|\s-\s|\b(?:of|with|that|which|from|in|on|for|to|by|tied|marked|made|whose|and|but|like|shaped|covered|wrapped|carved|painted|engraved|labell?ed|found|too)\b/i;
// \b knows no letter but the plain ones, and found pins in “pépins” and a pine in “épine”.
const LETTER = "[\\p{Script=Latin}\\p{M}\\p{N}_]", EDGE = `(?:(?<!${LETTER})(?=${LETTER})|(?<=${LETTER})(?!${LETTER}))`, made = new Map();
const wholeWords = re => made.get(re) ?? made.set(re, new RegExp(re.source.replaceAll("\\b", EDGE), "giu")).get(re);
// Words here that are other words in French, Spanish or German: “un coin” is a corner, “pendant” is during, “ein Boot” is a boat, “der Tag” is the day. There they count for nothing.
// In one list, since in a few words nobody can tell French from Spanish. (“Una red”, a net, is with the ropes.)
const OTHERS = /^(?:coin|pendant|pins?|net|face|match|cane|crane|verse|boot|tag|wand|list|fang|rock)$/i, THEIRS = /(?<![\p{L}\p{M}])(?:une?|le|la|les|des|du|una|el|los|las|del|eine?|eine[mnrs]|der|das|dem|und)(?![\p{L}\p{M}])/iu;
const BEGINS = new RegExp(`^[\\s“”"']*${THEIRS.source}`, "iu"), NAMES = /(?<![\p{L}\p{M}])(?:La|Le|Les|Los|Las|El|Des)\s+(?=\p{Lu})/gu /* “La Paz coin” is in English */, elsewhere = said => (w => (t => (t === "en" ? BEGINS.test(w) /* “Ein Tag im Regen” is taken for it, and “a coin from La Paz” is it */ : ["fr", "es", "de"].includes(t) || THEIRS.test(w)))(tongueOf(w)))(said.replace(NAMES, "").replace(/\bhat\b/gi, "") /* German for “has” */);
/** Everything named in w, in order: [{k, at, long}]. all: [name, the words for it]; not: whether to pass over OTHERS. */
const hits = (w, all, not) => all.flatMap(([k, re]) => (re ? [...w.matchAll(wholeWords(re))].filter(([x]) => !(not && OTHERS.test(x))).map(m => ({ k, at: m.index, long: m[0].length })) : [])).sort((a, b) => a.at - b.at || b.long - a.long);
const CREATURES = ["fish", "bird", "toad", "frog", "deer", "mouse", "beast"];
// "A clay animal, a toad with four legs": the animal's named after the comma.
const NAMED = /^[^,.;:(—–]*\b(?:animal|creature|beast|figure|figurine|toy|statue|statuette|carving)\b\s*[,:(—–]\s*(?:an? |the |my |our )((?:[\w-]+ ){0,2}[\w-]+)/i;
/** The thing itself is the last thing named before anything more is said of it: "a red tin box with a dent in it"; or failing that the first anywhere. A figure of an animal is that animal. */
function noun(said, all) { return shape(said.replace(/[\p{L}-]+-shaped\b/giu, "") /* a heart-shaped box */, all) || shape(said, all) /* an egg-shaped thing */; }
function shape(words, all) {
  const not = elsewhere(words), head = words.replace(PARTLY, "").split(BREAK).find(x => x.trim()) ?? "", in_ = hits(head, all, not);
  const k = (in_.length ? in_.reduce((a, b) => (b.at + b.long >= a.at + a.long ? b : a)) : hits(words, all, not)[0])?.k, of = k === "figure" && /^[^,.;:]*?\b(?:of|like) (?:an? |the )?((?:[\w-]+ ){0,2}[\w-]+)/i.exec(words)?.[1] || ["figure", "beast"].includes(k) && NAMED.exec(words)?.[1];
  return of && hits(of, all.filter(([x]) => CREATURES.includes(x)))[0]?.k || k;
}
const numberOf = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h % 99991 + 1; }, ALL = Object.entries(SHAPES).map(([k, x]) => [k, x[2]]);
/** Its shape, from the words or as they said; its colour, by the first in them, or null for its own; and a number to be different by. */
export function lookOf(words, id, like) {
  const w = String(words ?? ""), said = String(like ?? "").toLowerCase().trim();
  return { form: (Object.hasOwn(SHAPES, said) ? said : said && noun(said, ALL)) || noun(w, ALL) || "bundle", hue: hits(w, Object.entries(HUES), elsewhere(w))[0]?.k ?? null, seed: numberOf(id) };
}

// Shapes made since 28 December, and what each goes by where it isn't known: older code, if it's put back, and a page that was opened before. The shape itself is beside it, `as`, and everything that draws or names one asks shapeOf.
const SINCE = { fish: "figure", bird: "figure", beast: "figure", puzzle: "bundle", toad: "figure", frog: "figure", deer: "figure", mouse: "figure" }, both = look => ({ ...look, form: SINCE[look.form] ?? look.form, as: look.form });
export const shapeOf = look => [look.as, look.form].find(k => Object.hasOwn(SHAPES, k)) ?? "bundle";
// like: that somebody said what it's like themselves, and it isn't read again.
export const lookToKeep = (words, id, like) => ({ ...both(lookOf(words, id, like)), ...(like && { like: true }) });
/** How a thing that's kept looks. One from before that is read again if it was made a figure or a coin, for want of a fish or for a French corner; and one from before there was a toad, a frog, a deer or a mouse. Nothing that's kept is changed by it. */
export function lookNow({ look, words, find }) {
  if (!look.like && !find && ["figure", "beast"].includes(look.as)) { const now = lookOf(words, ""); return ["toad", "frog", "deer", "mouse"].includes(now.form) ? both({ ...look, form: now.form }) : look; }
  if (look.as || find || !["figure", "coin"].includes(look.form)) return look;
  const now = lookOf(words, ""); return Object.hasOwn(SINCE, now.form) ? both({ ...look, form: now.form, hue: now.hue ?? look.hue }) : look;
}

const F = (at, thing, turn, of, the, a, zh, form, hue, words) => ({ at, thing, turn, of, the, a, zh, form, hue, words });
// What of the lake's own finds (src/touch.js) can be carried off to the grotto: only by whoever has had a hand on it, and one of each at a time. These go with the examples there.
// id: at and thing, where it's found; turn, which of that thing's finds it is, of how many; what it's called, told as, and called in Chinese; how it's drawn; and the words somebody may mean it by.
export const FINDS = {
  ticket: F("stage", "boards", 0, 2, "the theatre ticket", "a theatre ticket, for seat 12½. It was standing on its edge between two boards of the stage", "戲票", "letter", "rose", /\bticket\b|票/i),
  thimble: F("table", "brushes", 1, 3, "the thimble", "a pewter thimble, lined with a round of paper cut out of a map, all of it sea. It was on the end of a brush", "頂針", "cup", "silver", /\bthimble\b|頂針|顶针/i),
  tablecloth: F("frame", "cloth", 1, 2, "the tablecloth with the rivers on it", "a tablecloth, with a stain on it in the shape of a country, and the rivers embroidered. It was in the pile by the embroidery frame", "繡了河的桌布", "cloth", "white", /\btable ?cloth\b|桌布/i),
};
export const WHERE = { ticket: "the floorboards of the stage", thimble: "the brushes on the writing table", tablecloth: "the pile of cloth by the embroidery frame" };
/** What people have agreed among themselves to leave where it is, and can't be brought: [[place, thing, words it's meant by]]. Nothing yet. */
export const STAYS = [];
/** Whether that's what was to be found there at a moment, and can be carried off. */
export const wasThere = (f, t) => t >= (f.from ?? 0) && turnAt(f.at, f.thing, t, f.of) === f.turn;
const NEAREST = ["ticket", "tablecloth", "thimble"];
export const about = (now, not = () => false) => NEAREST.filter(id => wasThere(FINDS[id], now) && !not(id));
