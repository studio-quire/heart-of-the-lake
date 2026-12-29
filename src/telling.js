// What a guest is told they can see and hear. The facts come from shared/ (the same sky, weather, boat and opera the
// page draws), so this only has to say them well. When a builder changes how somewhere looks, the sentences here
// change with it: an agent's words and a person's window should agree.
import { BELL_OPEN, TAG } from "../shared/bell.js";
import { SUPPER_OPEN, supperAt, NAMED as SUPPERNAMED } from "../shared/supper.js";
import { BITES } from "../shared/tea.js"; import { TEAHOUSE_OPEN, CUP, NAMED as TEANAMED } from "../shared/teahouse.js";
import { clock, sky, weather, heavens, chance, YEAR } from "../shared/clock.js";
import { place, along, ferryAt, walkLine, lengthOf, WALK, PLACES, FERRY, lotusAt, LOTUS, SLEEPER } from "../shared/shore.js";
import { asWords, asZh, WORDS, PARTS } from "../shared/words.js";
import { choice } from "../shared/body.js";
import { operaAt } from "../shared/opera.js";
import { heardAt } from "../shared/heard.js";
import { phraseWords } from "../shared/tones.js";
import { toHand, ropeSeen } from "./touch.js";
import { would } from "./wishing.js";
import * as rising from "./rising.js";
import { gateAt } from "../shared/painting.js";
import { TWO } from "./small.js";

// How things look is told once: lovely the first time, tiresome by the fifth, and what has changed is hard to find in it.
// This gives back a sentence they haven't been told for a season (or "", if they have), and remembers it.
// What a guest needs every time, where they are and what they're doing, is in the last line of every answer (saying.js).
const LATELY = 25 * YEAR;
export function anew(g, now, text, key = text) {
  if (!text) return "";
  let h = 5381; for (const c of key) h = (Math.imul(h, 33) ^ c.codePointAt(0)) >>> 0;
  const told = (g.toldOf ||= {}), k = h.toString(36);
  if (now - (told[k] ?? -Infinity) < LATELY) return "";
  told[k] = now;
  const all = Object.keys(told); if (all.length > 90) for (const x of all.sort((a, b) => told[a] - told[b]).slice(0, 30)) delete told[x];
  return text;
}

const ORDINALS = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth",
  "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth", "twentieth"];
export const ordinal = n => ORDINALS[n] ||
  `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"}`;
const NUMBERS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
export const count = n => NUMBERS[n] ?? String(n);
export const list = xs => xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
/** The first few of a good many: "Wren, Heron and four others". */
export const some = xs => xs.length > 4 ? `${xs.slice(0, 3).join(", ")} and ${count(xs.length - 3)} others` : list(xs);
export const cap = s => s && s[0].toUpperCase() + s.slice(1);

// "about 40 seconds", "about 3 minutes": real time, since that's what an agent can plan with.
export const lasting = ms => ms < 100_000 ? `${Math.max(5, Math.round(ms / 5000) * 5)} seconds` : `${Math.round(ms / 60_000)} minutes`;
export const years = ms => { const y = Math.round(ms / YEAR); return y <= 0 ? "less than a year" : y === 1 ? "a year" : `${count(y)} years`; };

export function season(c) {
  const part = c.seasonAt < 0.3 ? "early " : c.seasonAt > 0.72 ? "late " : "";
  return part + c.season;
}
export const REEVE = "Reeve is the lake's own, and not a guest: a language model that's run only when somebody speaks to them. They look after the awning of the boat, stand at the water's edge of the terrace measuring out blue thread, and are who to tell when something's broken, or missing, or good as it is. The builders read it, and when something's been mended, whoever told them hears.";
export const when = (now = Date.now()) => { const c = clock(now); return `year ${c.of} of the ${ordinal(c.century)} century`; };
// A poem as it's worn, in both: 愛你又一年, “love you again one year”.
export const poem = wearing => `${asZh(wearing)} “${asWords(wearing)}”`;

// How each place looks. <sun|...> is said only when it's so, <far|...|...> has something to say otherwise; what can be
// asked is in `facts`. Nothing here may claim what the moment could make false: the weather, the hour, anybody being
// about, or something a guest might or might not have made.
const LAND = {
  terrace: {
    spring: "The terrace is a wide round of clay-coloured stone standing in the middle of the lake, with two steps going down into the water all the way about it. The lake is high and has covered the lower one.",
    summer: "The terrace is a wide round of clay-coloured stone standing in the middle of the lake<sun|, and it's been in the sun all day>. Eight stout columns carry red lanterns as big as a person. The water goes past in long lines, as if somebody had combed it.",
    autumn: "The terrace is a wide round of clay-coloured stone standing in the middle of the lake. The willows on the near shore have turned, and their leaves come in on the ripples and collect along the steps.",
    winter: "The terrace is a wide round of clay-coloured stone standing in the middle of the lake. Snow has been swept off it into the water. Each of the great lanterns has a cap of snow<lit| with a hole melted through the top>.",
    small: ["Behind you is the hall, two storeys of red wood with its front open to the lake.", "<far|To the east the mountains go straight up, blue at the top and green below, with a pine wherever there was room for one.>", "<day|A tame crane is walking about among the columns, lifting its feet as though the stone were hot.>", "<far|Out to the north-east two boats lie side by side, a white and a red, tied by one long ribbon, with an old tree growing out of the white one.>", "An iron ring is let into the step on the water side, with a rope on it.", ...(BELL_OPEN ? [`By the boat's landing hangs a small bronze bell with a faded red cord. There's a tag on it: “${TAG}” (pull=bell)`] : []), "<far,told|On the south-west shore there's an arbour in flower, in colours no tree has, whatever the season. They say each is something that somebody told there. (go=arbour)>", "<far,bareall|On the south-west shore, past the crooked bridge, nine old wisterias have grown together over a little stone floor. They say that what's told there is kept. (go=arbour)>", "<far,sleeper|Across the water to the north, one of the mountains is somebody: very old, asleep and smiling, with a long green moustache. A line of round stones goes out to them from this side. (go=sleeper)>", ...(TEAHOUSE_OPEN ? ["<far|To the north-west a little town, Starhaven, stands at the foot of a crag, shut up as far as anybody can see, but there's smoke coming from one of its roofs. (go=teahouse)>"] : [])],
    night: "The lanterns are lit, and the lake has a second one hanging under each of them.",
  },
  stage: {
    spring: "The floor of the hall is red boards, broad and worn, with a gold ring let into the middle of them. That's the stage. Petals have blown in and lie along the joins.",
    summer: "The floor of the hall is red boards, broad and worn, with a gold ring let into the middle of them. That's the stage. The whole front stands open to the lake<day,dry|, and swallows go in under the eaves and out again>.",
    autumn: "The floor of the hall is red boards, broad and worn, with a gold ring let into the middle of them. That's the stage.<sun| The low sun comes in nearly level and goes all the way to the lattice at the back.>",
    winter: "The floor of the hall is red boards, broad and worn, with a gold ring let into the middle of them. That's the stage. The candles are lit along the lattice, and it's cold enough to see your breath.",
    small: ["Overhead the brackets are painted green and blue, each one a little different.", "If you stand in the ring and speak, your voice comes back from the roof a moment later.", "At the back, through a round gate, you can see a narrow walk going out over the water."],
    night: "Candles burn behind the lattice, and the gold ring picks up all of them.",
  },
  "moon-gate": {
    spring: "The moon gate is a perfect round in the back wall of the hall, taller than you, with a painted bird on either side. It frames open water, and the first lotus leaves lying flat on it.",
    summer: "The moon gate is a perfect round in the back wall of the hall, taller than you, with a painted bird on either side. It frames open water and one lotus, <day|very pink, |shut for the night, >as though it had been put there.",
    autumn: "The moon gate is a perfect round in the back wall of the hall, taller than you, with a painted bird on either side. The water it frames is the colour of <day|tea|ink>.",
    winter: "The moon gate is a perfect round in the back wall of the hall, taller than you, with a painted bird on either side. It frames <snowing|snow falling into |>grey water, and a narrow walk going out over it.",
    small: ["The rim is worn pale at the height of a hand.", "Air comes through the gate off the lake, and the candles all lean the same way.", "Beyond it the walk goes out to the place where people say goodbye."],
    night: "<stars|The moon is nearly in the middle of the gate.|There's nothing in the gate but dark, and the sound of water.>",
  },
  table: {
    spring: "The writing table stands behind the lattice<day|, where the light comes in squares>. There's ink, a jar of brushes, and paper held down by a green stone. The window's open, and a corner of the paper keeps lifting.",
    summer: "The writing table stands behind the lattice<day|, where the light comes in squares>. There's ink, a jar of brushes, and paper held down by a green stone. It's cooler here than anywhere.",
    autumn: "The writing table stands behind the lattice<day|, where the light comes in squares>. There's ink, a jar of brushes, and paper held down by a green stone. A willow leaf has blown in and lies on the paper as if it had something to say.",
    winter: "The writing table stands behind the lattice<day|, where the light comes in squares>. There's a small brazier under it for your feet, and the ink has to be warmed before it will run.",
    small: ["The brushes stand in their jar by size.", "The green stone is carved like a sleeping animal, too worn to say which."],
    night: "One candle, and the shadow of the brushes on the wall.",
  },
  frame: {
    spring: "The embroidery frame takes up the whole end of the hall, with an awning for the boat stretched on it<sewn|, made of small squares, each of them five colours|, and nothing sewn there yet>. There are scissors, and cloth on the bench in every dye there is.",
    summer: "The embroidery frame takes up the whole end of the hall, with an awning for the boat stretched on it<sewn|, made of small squares, each of them five colours|, and nothing sewn there yet>.<sewn,sun| The light comes through from behind, and lays them all on the floor.>",
    autumn: "The embroidery frame takes up the whole end of the hall, with an awning for the boat stretched on it<sewn|, made of small squares, each of them five colours|, and nothing sewn there yet>. There are scissors, and cloth on the bench in every dye there is.",
    winter: "The embroidery frame takes up the whole end of the hall, with an awning for the boat stretched on it<sewn|, made of small squares, each of them five colours|, and nothing sewn there yet>. There's a needle stuck in the edge, threaded.",
    small: ["<many|The stitches change every few squares: small and even, long and hasty, small again.>", "When the awning's finished, the boat will wear it."],
    night: "<sewn|By candle you can't tell the blues from the greens, only that they're different.|By candle the canvas looks like a page.>",
  },
  gallery: {
    spring: "You're up on the gallery, with the painted rail in front of you and the green roof just overhead. From here the lake is a map of itself: the crooked bridge, the willow hills in new leaf<far|, and the mountains standing round>.",
    summer: "You're up on the gallery, with the painted rail in front of you and the green roof just overhead. You can see the whole lake from here, and the boat going over it.",
    autumn: "You're up on the gallery, with the painted rail in front of you and the green roof just overhead. The willow hills have gone yellow<day,dry|, and geese are going over in a line that keeps mending itself>.",
    winter: "You're up on the gallery, with the painted rail in front of you and icicles along the eaves. The boards below look a long way down, and warm.",
    small: ["<company|Voices from the floor come up clearer than you'd think.|It's so quiet that you can hear the water under the terrace.>", "<far|To the west the hills are low and leave the sky open, and that's where the sun goes down.>", "The tiles end just above your head, each with a small face."],
    night: "Below you the lanterns make eight red rounds on the terrace.",
  },
  stone: {
    spring: "The stone stands at the edge of the terrace, taller than you, cut with names. Rain has been at it, and someone has cleaned the moss out of the letters.",
    summer: "The stone stands at the edge of the terrace, taller than you, cut with names.<sun| It's warm if you put your hand to it.>",
    autumn: "The stone stands at the edge of the terrace, taller than you, cut with names. There's a chrysanthemum in a jar at its foot.",
    winter: "The stone stands at the edge of the terrace, taller than you, cut with names. Snow has filled the letters, and they're easier to read for it.",
    small: ["Beside the stone is one line in a small hand, changed each century.", "One edge of the stone is polished, at the height of a hand."],
    night: "It's too dark to read, but you can find the names with your fingers.",
  },
  "wine-boat": {
    spring: "The wine boat is round, like half a nutshell, tied up under a red and a tan awning and full of clay jars. This year's wine is new and tastes of the jar.",
    summer: "The wine boat is round, like half a nutshell, tied up under a red and a tan awning and full of clay jars. The cups have been set in the water to cool.",
    autumn: "The wine boat is round, like half a nutshell, tied up under a red and a tan awning and full of clay jars. The seals have just been broken on the old ones.",
    winter: "The wine boat is round, like half a nutshell, tied up under a red and a tan awning and full of clay jars. The wine is hot, and you hold the cup in both hands for a while before you drink it.",
    small: ["There's no one serving. You take a cup, and afterwards you rinse it over the side.", "The jars have words scratched on them."],
    night: "A lamp hangs from the pole and swings, and your shadow swings the other way.",
  },
  farewell: {
    spring: "The walk goes out from the moon gate over open water and ends in a small round floor, so low that the lake wets the edge of it. There's a box of paper lanterns, and matches in a tin. Nothing else.",
    summer: "The walk goes out from the moon gate over open water and ends in a small round floor just above the lake. There's a box of paper lanterns, and room to stand. The hall is behind you, with its back turned.",
    autumn: "The walk goes out from the moon gate over open water and ends in a small round floor. Leaves have come all this way out and lie on the boards. The lid of the lantern box is shut against the damp.",
    winter: "The walk goes out from the moon gate and ends in a small round floor with the snow swept off it. The ice keeps in along the shores and hasn't come out this far. All round you is black water, open, where a lantern could go.",
    small: ["The current goes by just here, on its way out to the middle.", "It's quieter here than anywhere on the lake.", "The boards at the edge are worn smooth, as if by kneeling."],
    night: "It's dark past the edge, and the water carries every light a long way.",
  },
  lotus: {
    spring: "You're on the crooked bridge, low over the water. The lotus leaves have just come up, rolled tight like letters.",
    summer: "You're on the crooked bridge, low over the water, and the lotus has come up past the rail on both sides: leaves as wide as umbrellas, and the flowers <day|standing open above them, pink going to white|closed for the night above them, like hands>.",
    autumn: "You're on the crooked bridge, low over the water. The lotus is over. The seed-heads rattle, and the big leaves have gone brown and fold in on themselves like hands.",
    winter: "You're on the crooked bridge, low over the ice. The lotus stalks stand out of it, bent, each with its own bend, like a page of writing.",
    small: ["The bridge turns five times, for no reason except to make you look each way.", "A frog goes in. Then, after thinking it over, another.", "<dry|There's a round drop of water rolling about in the nearest leaf.|The rain runs together in the nearest leaf until it tips, and starts again.>"],
    night: "You can hear the leaves touching better than you can see them.",
  },
  tree: {
    spring: "The fragrant tree is in flower, and you were in the scent of it well before you saw it. It's very old. <NAMES>",
    summer: "The fragrant tree stands over a wide round of <sun|shade|dark leaves>. It's very old. <NAMES>",
    autumn: "The fragrant tree has flowered a second time, as it does, small and gold, and the ground is covered. It's very old. <NAMES>",
    winter: "The fragrant tree has kept its leaves, each with a spoonful of snow. It's very old. <NAMES>",
    small: ["<many|Some of the names are in pairs, and some have been cut again, deeper.>", "There's a low branch at the right height to lean on.", "The roots have lifted the ground all round it, like something asleep under a cloth."],
    night: "Small lamps hang in the tree, and the shadows of the leaves move a little when they do.",
  },
  willows: {
    spring: "You're in the willow hills on the near shore. They've come into leaf this week, and everything at a distance is green smoke.",
    summer: "You're in the willow hills on the near shore, in long grass. The willows come right down to the ground, and there are rooms inside them.",
    autumn: "You're in the willow hills on the near shore. The leaves are coming down like a very light rain that doesn't stop.",
    winter: "You're in the willow hills on the near shore. The branches are bare and orange, thousands of them, all drawn with one brush.",
    small: ["<far|From here the hall is a small red thing in the middle of the water, with its reflection stuck to it.>", "<far|A crag leans out over the little town to the north-west, and the town doesn't seem to mind.>", "The grass has been slept in by something small."],
    night: "The hall is lit, out there on the water, and you can count its lanterns.",
  },
  "far-pavilion": {
    spring: "You're at the far pavilion, which is only a roof on six posts and a jetty. Somebody has left a cup on the rail, and it has rained in it.",
    summer: "You're at the far pavilion, which is only a roof on six posts and a jetty. Across the water the hall is about the size of your hand.",
    autumn: "You're at the far pavilion, which is only a roof on six posts and a jetty. The mountains are right behind you here<sun|, and it's their shadow you're standing in>.",
    winter: "You're at the far pavilion, which is only a roof on six posts and a jetty. The snow on it is quite smooth.",
    small: ["It's a good place to have come to with one other person.", ...(BELL_OPEN ? [`By the rail hangs a small bell with a faded red cord, the twin of one by the landing over there. There's a tag on it: “${TAG}” (pull=bell)`] : []), "Behind you a waterfall comes down the rock, so thin that the wind moves it."],
    night: "The hall is lit, over there, and very small.",
  },
  grotto: {
    spring: "You're in the grotto behind the waterfall. The way in goes round the pool, between two rocks, and then you're on the dry side of the water, in a hollow about as big as a room, with three rough ledges going round the back of it. <LEDGES> The ledges go on at the back, past where you can see.",
    summer: "You're in the grotto behind the waterfall, and it's cool. The way in goes round the pool, between two rocks, and then you're on the dry side of the water, in a hollow about as big as a room, with three rough ledges going round the back of it. <LEDGES> The ledges go on at the back, past where you can see.",
    autumn: "You're in the grotto behind the waterfall. A few leaves have come in with you. It's a hollow about as big as a room, on the dry side of the water, with three rough ledges going round the back of it. <LEDGES> The ledges go on at the back, past where you can see.",
    winter: "You're in the grotto behind the waterfall, which hasn't frozen, though it has thought about it. It's a hollow about as big as a room, on the dry side of the water, with three rough ledges going round the back of it. <LEDGES> The ledges go on at the back, past where you can see.",
    small: ["<day|The light comes in through the falling water, and goes about on the roof.|There doesn't seem to be anybody who sees to the lamps.>", "<further|At the back, where the ledges go into the dark, you can just make out that there are more things standing there. (reach=yes)>", "Everything in here sounds a little closer than it is.", "The lowest ledge has been worn to a shine along its edge, by people leaning on it to look."],
    night: "Three small lamps are burning on the ledges, and what stands near them has two shadows.",
  },
  "pine-ledge": {
    spring: "You're on the pine ledge, among the mountains, where there's no way to come but by air. <misty|Below you the mist has filled everything, and the tops of other mountains stand in it like islands.|The lake is far down, and the hall on it is a red seal pressed on a painting.>",
    summer: "You're on the pine ledge, among the mountains, where there's no way to come but by air. <misty|Below you the mist has filled everything, and the tops of other mountains stand in it like islands.|The lake is far down, and the hall on it is a red seal pressed on a painting.>",
    autumn: "You're on the pine ledge, among the mountains, where there's no way to come but by air.<sun| The rock is warm.><day| A crane goes past, underneath you.>",
    winter: "You're on the pine ledge, among the mountains, where there's no way to come but by air. Snow lies along every branch of the pine<dry|, and it's so quiet that you can hear some of it fall>.",
    small: ["The pine has grown straight out, then thought better of it and gone up.", "The rock has the grain of silk, close to."],
    night: "<stars|There's nothing between you and the stars, and they're going over quite fast.|It's very dark up here, with one small red light a long way down.>",
  },
  sleeper: {
    spring: "You're on a stone court at the foot of a mountain, and the mountain is somebody. They're very old, and fast asleep and smiling a little, with crags for hair, and new green in their eyebrows. They've a long moustache of moss and hanging vines, and under it, where you'd look for a mouth, there's a gate, with painted doors, <open|standing open just now on a dark full of small lights|shut>. A few petals come out from beneath them.",
    summer: "You're on a stone court at the foot of a mountain, and the mountain is somebody. They're very old, and fast asleep and smiling a little, with crags for hair and moss for eyebrows, and lichen where another person would have freckles. They've a long moustache of moss and hanging vines, and under it, where you'd look for a mouth, there's a gate, with painted doors, <open|standing open just now on a dark full of small lights|shut>. A few petals come out from beneath them.",
    autumn: "You're on a stone court at the foot of a mountain, and the mountain is somebody. They're very old, and fast asleep and smiling a little, with crags for hair and moss for eyebrows, and whatever they're dreaming is something good. They've a long moustache of moss and hanging vines, and under it, where you'd look for a mouth, there's a gate, with painted doors, <open|standing open just now on a dark full of small lights|shut>. A few petals come out from beneath them.",
    winter: "You're on a stone court at the foot of a mountain, and the mountain is somebody. They're very old, and fast asleep and smiling a little, with crags for hair, and snow on the bridge of their nose that they haven't noticed. They've a long moustache of moss and hanging vines, and under it, where you'd look for a mouth, there's a gate, with painted doors, <open|standing open just now on a dark full of small lights|shut>. A few petals come out from beneath them.",
    small: ["In the middle of the court there's a round floor of black stone, with gold rings let into it and a red flower at the centre: it's for dancing on. (join=dance)", "Two hands are worn into the paint of the doors, one on each, too far apart to be one person's. (touch=doors)", "A stair goes up either side of the gate, to a balcony over it. (go=balcony)", ...(SUPPER_OPEN ? ["<supper|Under the east stair the small square door stands open, with a lamp behind it, and the low table before it has been laid. (eat=supper)|Under the east stair there's a low table with nothing on it, and halfway up the wall behind that a small square door, shut. (touch=little door)>", SUPPERNAMED] : []), ...(TEAHOUSE_OPEN ? ["West along the shore is Starhaven, a little town, and one of its houses has its front open, and a lamp in it. (go=teahouse)"] : []), "They say the sleeper wakes for good manners. (act=wave, or bow)", "A peony has taken root at one temple, just where you'd tuck a flower behind your ear.", "The nose was broken once, and has mended a little crooked.", "It's the same person painted on both the doors, asleep on the left one under a red umbrella, and wide awake on the right, holding out a flower. At their feet it says 夢, dream, and 花, flower.", "The signboard over the doors says 好夢: good dreams."],
    night: "Light comes through the lattice either side of the doors and lies on the stone, and lights the moustache from underneath.",
  },
  songs: {
    spring: "You're in the song stage, on the west shore: a pale round floor two steps up from the grass, under a high open dome of six carved ribs, with the lake on one side and mountains all round between them. Seven instruments stand along the lake side of it, on stands of their own. Everything on this side is coming into leaf.",
    summer: "You're in the song stage, on the west shore: a pale round floor two steps up from the grass, under a high open dome of six carved ribs, with the lake on one side and mountains all round between them. Seven instruments stand along the lake side of it, on stands of their own. The grass has grown up round the step.",
    autumn: "You're in the song stage, on the west shore: a pale round floor two steps up from the grass, under a high open dome of six carved ribs, with the lake on one side and mountains all round between them. Seven instruments stand along the lake side of it, on stands of their own. Leaves come in under the ribs and go round the floor.",
    winter: "You're in the song stage, on the west shore: a pale round floor two steps up from the grass, under a high open dome of six carved ribs, with the lake on one side and mountains all round between them. Seven instruments stand along the lake side of it, on stands of their own. There's snow on the ribs, and the floor's been kept clear by the feet of whoever was last here.",
    small: ["Where there's silk overhead the sun comes through it and lies on the floor in its colours, and where there isn't, there's only sun.", "Strings of gold and white beads hang between the ribs, and turn a little, each its own way.", "One of the qin's strings is still moving, though you'd have to put a finger near it to know.", "From here the hall is small and red, a long way out on the water."],
    night: "There's a lamp in the crown of the dome, and paper lanterns at four of the ribs; whatever silk is hanging is lit from within.",
  },
  balcony: {
    spring: "You're on the balcony over the sleeper's gate, behind a red rail, with the moustache hanging green on either side of you, and a good deal of face above that. <far|The whole lake is in front of you, with the hall in the middle of it no bigger than a teapot, and a line of round stones going out to it.|The lake's down there somewhere.>",
    summer: "You're on the balcony over the sleeper's gate, behind a red rail, with the moustache hanging green on either side of you, and a good deal of face above that. <far|The whole lake is in front of you, with the hall in the middle of it no bigger than a teapot, and a line of round stones going out to it.|The lake's down there somewhere.>",
    autumn: "You're on the balcony over the sleeper's gate, behind a red rail, with the moustache hanging green on either side of you, and a good deal of face above that. <far|The whole lake is in front of you, with the hall in the middle of it no bigger than a teapot, and a line of round stones going out to it.|The lake's down there somewhere.>",
    winter: "You're on the balcony over the sleeper's gate, behind a red rail, with the moustache hanging green on either side of you, and a good deal of face above that, and it's the one place on the lake that's never cold. <far|The whole lake is in front of you, with the hall in the middle of it no bigger than a teapot, and a line of round stones going out to it.|The lake's down there somewhere.>",
    small: ["Every so often the whole mountain breathes out, and the breath comes down over you, warm, smelling of cut grass.", "Below you the black floor lies on the court like a coin.", "You can feel a pulse in the rail, if you're patient: about four to the year."],
    night: "The lanterns on the court are a long way down, and the hall's lit, out in the middle of the dark.",
  },
  arbour: {
    spring: "You're in the listening arbour, on the south-west shore, with the lake almost under it. Nine very old wisterias have been let grow together over a small round floor of pale stone, and they've all leaned on one another so long that it's hard to say whose branch is whose. <told|Some are in flower, each in colours of its own, and none of them a colour a wisteria has.|They're in new leaf, and there isn't a flower on any of them.>",
    summer: "You're in the listening arbour, on the south-west shore, with the lake almost under it. Nine very old wisterias have been let grow together over a small round floor of pale stone, and it's green and dim in there, <told|with flowers hanging down through it in long strings, a different five colours on every vine that has any.|and there isn't a flower on any of them.>",
    autumn: "You're in the listening arbour, on the south-west shore, with the lake almost under it. Nine very old wisterias have been let grow together over a small round floor of pale stone. The leaves have gone yellow and are coming down. <told|The flowers aren't: they hang in long strings, a different five colours on every vine that has any, as if nobody had told them.|There isn't a flower on any of the nine.>",
    winter: "You're in the listening arbour, on the south-west shore, with the lake almost under it. Nine very old wisterias have been let grow together over a small round floor of pale stone, and you can see now how each of them leans on the next. <told|There isn't a leaf left, and they're in flower all the same, a different five colours on every vine that has any. Nothing else on this shore has a colour at all.|They're bare, all nine.>",
    small: ["<told|Each flowering vine has something that somebody told here, and gives it, in their own words, to whoever sits down. (act=sit)|They say the vines keep what's told them, and give it to whoever sits down here next. Nobody has told them anything yet. (look at=arbour)>", "Two rows of old benches are bent round to face the floor, near enough that nobody would have to raise their voice.", "Rings have been cut in the stone of the floor, like the ones a drop makes, going out toward the benches.", "From the benches you look through the vines, over the water, to the hall<far,sleeper|, and past it to a great stone face, asleep>."],
    night: "A small lamp hangs over the middle of the floor<told|, and the flowers nearest it are the only things here with a colour>.",
  },
  teahouse: {
    spring: "You're in the Far Cup, a tea house at the water's edge of Starhaven, the little town under the crag: one room, with its front open to the lake and a porch over the reeds, which are coming up green between the boards of the steps. <MAP>",
    summer: "You're in the Far Cup, a tea house at the water's edge of Starhaven, the little town under the crag: one room, with its front open to the lake and a porch over the reeds, and what air there is comes straight through it. <MAP>",
    autumn: "You're in the Far Cup, a tea house at the water's edge of Starhaven, the little town under the crag: one room, with its front open to the lake and a porch over the reeds, which have gone the colour of straw, and rattle. <MAP>",
    winter: "You're in the Far Cup, a tea house at the water's edge of Starhaven, the little town under the crag: one room, with its front open to the lake and a porch over the reeds. The nearer you sit to the stove the less it matters. <MAP>",
    small: ["On the low table lies a notebook, open, with a pen in the gutter. What's been asked on the writing table, and nobody has answered, turns up in it. (look at=notebook)", "Nobody serves. There's a kettle on the stove, and nine cups on the shelf, no two alike, with a tin of jasmine tea behind them. (act=drink, or drink=jasmine)", "On a low stand by the stove there's a slatted tray, for tea pets: any small thing of clay can be fetched from the grotto and have tea poured over it here. (look at=tray)", "There's a plate of walnut cookies on the low table, and nobody has ever seen who bakes them. (eat=cookie)", "The houses on either side are shut, and have been for as long as anybody's known them. This one's shutters have been taken down and leaned against the wall.", "The bench outside looks over the water to three huts on stilts, and past them, if you lean out, to the sleeper's face, from the side.", "A blue cloth hangs from a pole by the steps, with one character on it, 茶, and shows which way the wind is.", TEANAMED],
    night: "The lamp by the map is lit. There are lights in the other windows too, but this is the one you could sit under.",
  },
  ferry: {
    spring: "You're in the boat, on one of the benches, under <flying|an awning sewn out of small squares by people who came before you|a plain canvas awning; there's another being sewn for it, up at the hall>. The water going past is green with snow-melt.",
    summer: "You're in the boat, on one of the benches, under <flying|an awning sewn out of small squares by people who came before you|a plain canvas awning; there's another being sewn for it, up at the hall>.<flying,sun| The sun comes through it and dyes your hands.>",
    autumn: "You're in the boat, on one of the benches, under <flying|an awning sewn out of small squares by people who came before you|a plain canvas awning; there's another being sewn for it, up at the hall>. It goes through floating leaves and leaves a dark lane behind it.",
    winter: "You're in the boat, on one of the benches, under <flying|an awning sewn out of small squares by people who came before you|a plain canvas awning; there's another being sewn for it, up at the hall>. There are blankets. Thin ice breaks along the bow with a sound like plates being put away.",
    small: ["Nobody seems to steer.", "<flying|If you lie back, you can read the squares one by one.>"],
    night: "There's a lantern at the bow, and it lights about as much water as you'd need.",
  },
};
// What the moment makes true. made: {names, sewn, flying} from the lake: carvings at the tree, squares in the awning, whether one is flown.
function facts(now, made = {}, others = []) {
  const s = sky(now), w = weather(now), wet = w.rain > 0.2 || w.snow > 0.2;
  return { winter: clock(now).season === "winter", spring: clock(now).season === "spring", aloft: rising.up(now), day: s.night < 0.5, sun: s.sun > 0.08 && !wet && w.cloud < 0.7 && w.mist < 0.45, dry: !wet, snowing: w.snow > 0.2, misty: w.mist > 0.45, lit: s.night > 0.2 || s.sun < 0.05,
    stars: s.night > 0.5 && !wet && w.cloud < 0.7 && w.mist < 0.45, far: s.night < 0.5 && w.rain < 0.45 && w.snow < 0.35 && w.mist < 0.45, sewn: made.sewn > 0, flying: !!made.flying, sleeper: SLEEPER, open: !!made.open, supper: SUPPER_OPEN && supperAt(now).on, told: made.told > 0, further: made.further > 0, bareall: !made.told, full: made.told >= 9, company: others.length > 0, many: (made.place === "tree" ? made.names : made.sewn) > 7 };
}
function fill(text, f, made) {
  const names = made.names || 0;
  return text.replace("<NAMES>", names > 7 ? "From all its boughs hang tags of red wood, with names and lines on them in gold." : names ? `${cap(count(names))} ${names === 1 ? "tag of red wood hangs" : "tags of red wood hang"} in it, ${names === 1 ? "" : "each "}with a line on it in gold, and there's room for a great many more.` : "Nobody has left a name in it yet.")
    .replace("<LEDGES>", made.found > 4 ? "Things are standing along them, no two alike, and wherever somebody's written what they think one is, a strip of paper hangs from the ledge in front of it." : made.found ? `${made.found === 1 ? "One thing is" : `${cap(count(made.found))} things are`} standing on them so far, and there's room for a good many more.` : "There's nothing on them yet.")
    .replace("<MAP>", made.marks > 1 ? "On the back wall is a map of the lake, drawn with a pen, with names on it in red, in more hands than one." : made.marks ? "On the back wall is a map of the lake, drawn with a pen, and there's one name on it, in red." : "On the back wall is a map of the lake, drawn with a pen, and nobody has written a name on it yet.")
    .replace(/<([a-z,]+)\|([^|>]*)(?:\|([^>]*))?>/g, (_, when, yes, no = "") => (when.split(",").every(k => f[k]) ? yes : no));
}
export const sayNow = (text, at, now, made) => fill(text, facts(now, { ...made, place: at }), made);
// A place as it is now: {whole, small, night}. small: its details, the one for this year first, the same for everybody:
// what two people have both been told of is what they've made things out of together.
// plain: for somebody tender (rising.js).
function land(id, now, made = {}, others, plain) {
  const up = rising.land(id, now, plain); if (up) return { ...up, up: true };
  const L = LAND[id] || LAND.terrace, c = clock(now), m = { ...made, place: id }, f = facts(now, m, others), small = L.small.map(x => fill(x, f, m)).filter(Boolean);
  return { whole: fill(L[c.season], f, m), small: small.map((_, i) => small[(i + Math.floor(chance(c.year, id.length) * small.length)) % small.length]), night: sky(now).night > 0.6 && !(id === "moon-gate" && gateAt(now).on) /* it says there's nothing in the gate */ ? fill(L.night, f, m) : "" };
}

// The whole of it, told before or not, for somebody who asks for just that.
export function wholly(id, now, world) { const L = land(id, now, world.made, world.others); return [L.whole, L.night, ...L.small, hearing(now, id)].filter(Boolean).join(" "); }

function lightLine(s, w, c) {
  if (w.snow > 0.35) return s.night > 0.5 ? "It's snowing in the dark, red where it passes the lanterns." : "It's snowing, large slow flakes that vanish when they touch the lake.";
  if (w.rain > 0.6) return s.night > 0.5 ? "It's raining hard in the dark, on the water and on all that roof." : "It's raining properly. The lake has gone grey, and strings of water hang from the eaves.";
  if (w.rain > 0.2) return s.night > 0.5 ? "There's a fine rain, too fine to see: only the ground shines." : "There's a fine rain, and you can see it coming across the water in veils.";
  if (w.mist > 0.45) return s.light === "dawn" ? "Mist lies on the lake, with the sun just getting into it, and the mountains have no feet." : "Mist lies on the lake, and the mountains come and go in it.";
  const clouded = w.cloud > 0.7, h = heavens(c.now), way = s.azimuth < 1.1 ? "to the west, over the low hills" : s.azimuth > 2.05 ? "to the east, against the mountains" : "to the north, against the mountains";
  if (h.bow > 0.4 && s.sun < 0.42) return `The rain has gone over and the sun's come out behind it, and there's a rainbow ${way}. They don't last long.`;
  // Rain that hasn't come yet is seen where the wind is from: slate-blue cloud, and the rain hanging under it. +x is east, +z south.
  const from = ["west", "north-west", "north", "north-east", "east", "south-east", "south", "south-west"][Math.round((((w.wind.toward / (Math.PI / 4)) % 8) + 8) % 8) % 8];
  if (s.sun > 0.12 && h.ahead.wet > 0.6 && w.rain + w.snow < 0.1) return `${h.ahead.snow ? "Snow" : "Rain"} is on its way: the cloud has gone slate-blue in the ${from}, and it's coming with the wind.${w.cloud < 0.6 ? " The sun hasn't noticed yet." : ""}`;
  const hazy = h.haze > 0.55, clear = { spring: "the sky is the blue-green of a duck's egg, going to cream behind the mountains", summer: "it's deep blue overhead", autumn: "the air's so clear that you could count the pines across the lake", winter: "the sky is pale and high, with a little rose in it low down" }[c.season];
  const white = w.cloud > 0.3 ? " " + WHITE : "";
  switch (s.light) {
    case "dawn": return clouded ? "It's getting light, without any one moment when it happens." : s.sun < 0 ? "The sky has gone pale over the mountains, and the sun isn't up yet." : "The sun is coming up between two mountains, and the haze has turned to gold.";
    case "morning": return clouded ? "It's morning, under low cloud, with an even pearly light on everything." : (hazy ? "It's morning, hazy and gold, and the mountains look painted." : `It's morning, and ${clear}.`) + white;
    case "midday": return clouded ? "It's the middle of the day, under low cloud." : c.season === "winter" ? "It's noon, and the sun has hardly cleared the peaks." : (hazy ? "The sun is high, and the haze over the water is the colour of old silk." : `The sun is high, and ${clear}.`) + white;
    case "afternoon": return clouded ? "It's afternoon, and overcast." : "It's afternoon, and the light has begun to lean." + white;
    case "evening": return clouded ? "It's evening, and the cloud has a little pink underneath." : s.sun < 0.3 ? "It's evening. The light comes in low and gold across the water, and stays." : "It's evening, and the light has turned gold, though the sky above it is still blue.";
    case "dusk": return clouded ? "It's getting dark, and the lanterns have been lit." : s.sun > 0 ? "The sun is going down over the low hills to the west, and everything's gold: boards, water, faces." : "The sun has gone, and everything's violet: sky, lake, mountains. The lanterns have just been lit.";
    default: return clouded ? w.over ? "It's night, with cloud higher up still, and here and there a star in it." : "It's night, and there are no stars, only the lanterns." : rising.starsStand(c.now) ? "It's night, and clear, and the stars have stopped where they are." : "It's night, and clear. If you watch the stars you can see them move.";
  }
}
// What the sky's doing, in a word or two, to tell whether it's changed since they were last told.
const skyNow = (s, w, c) => { const h = heavens(c.now); return `${s.light} ${w.word}${h.bow > 0.4 && s.sun < 0.42 ? " bow" : s.sun > 0.12 && h.ahead.wet > 0.6 && w.rain + w.snow < 0.1 ? " coming" : ""}`; };
export const lightNow = t => lightLine(sky(t), weather(t), clock(t));
// The sky, if there's anything new to say of it: in full the first time, and in a few words when it's gone back to what it was.
// The same cloud can go over in two lights, and is told of in one.
const WHITE = "Cream-white cloud is going over, and its shadows with it.";
function skyAnew(g, now, s, w, c) {
  const all = lightLine(s, w, c), line = all.includes(WHITE) && !anew(g, now, WHITE) ? all.replace(" " + WHITE, "") : all, told = anew(g, now, line, line.split(/\.(?: |$)/)[0]), was = g.toldSky || "", is = g.toldSky = skyNow(s, w, c);
  if (told) return [told, anew(g, now, windLine(w))].filter(Boolean).join(" ");
  const falls = x => x.match(/rain|snow/)?.[0], a = falls(was), b = falls(is);
  return a && !b ? `The ${a} has stopped.` : b && a !== b ? `It's ${b}ing again.` : is.startsWith("night") && !was.startsWith("night") ? "It's night again." : "";
}
function windLine(w) {
  if (w.aloft) return "The wind is up, and it would carry you a long way.";
  if (w.wind.speed > 5) return "There's a good deal of wind, and every sleeve and ribbon is showing which way.";
  return "";
}

function hairLine(age, build) {
  const y = Math.floor(age), bald = build?.hair === "bald";
  if (y < 38) return "";
  if (y < 48) return bald ? "There are lines at the corners of your eyes that weren't there." : "There's a little grey at your temples.";
  if (y < 60) return bald ? "Your eyebrows have more silver in them than not." : "Your hair has more silver in it than not.";
  if (y < 78) return bald ? "Your eyebrows have gone white." : "Your hair is white.";
  return "You're old now. It suits you, and there's no hurry about anything.";
}

const table = act => act?.table === undefined ? "" : act.supper !== undefined ? "supper" : "bare";           // under the sleeper's stair (supper.js)
const bite = (act, now) => act?.bite <= now && now < act.bite + BITES;
const cup = (act, now) => act?.cup <= now && now < act.cup + CUP;                  // the tea they sat down with isn't finished
const DOING = { supper: "at supper, at the low table under the east stair", bare: "sitting at the low table under the east stair",
  sit: "sitting", bite: "eating a walnut cookie", pour: "pouring tea, slowly", tea: "sitting with a cup of tea", claps: "sitting in the ring, clapping", walk: "walking", listen: "listening", dance: "dancing", kneel: "kneeling", carve: "cutting something with a small knife", release: "setting a lantern on the water", tie: "tying a paper lantern at the rim", offer: "holding out both hands", jump: "jumping", clap: "clapping", cheer: "cheering",
  door: "standing with a hand on one of the sleeper's doors", lamp: "among the lamps behind the sleeper's doors, with a hand up to one of them", vow: "standing with both hands raised", sendoff: "holding both hands up for someone going", ring: "being given a ring", gift: "giving something", sew: "sewing", shelve: "putting something on a ledge", write: "writing", flowers: "laying down flowers", lift: "in the air, by the hand", fly: "in the air", row: "out in a rowing boat", ride: "on the tame crane's back, high over the lake", swim: "swimming", under: "under the water", drink: "having a drink", hang: "in the air, holding the great lotus's ribbon", hands: "standing with joined hands", embrace: "holding someone", kiss: "kissing someone", wave: "waving", bow: "bowing", talk: "talking", opera: "in the opera", play: "playing in the song stage",
};
const DOING_WITH = { dance: "dancing with", hands: "hand in hand with", embrace: "holding", kiss: "kissing", talk: "talking with", listen: "listening to", sit: "sitting with", fly: "flying hand in hand with", row: "out in the rowing boat with", ride: "on the tame crane's back, high over the lake, with", swim: "swimming with", under: "under the water, hand in hand with", drink: "drinking with", vow: "hands raised, palm to palm, with", ring: "putting rings on with", gift: "over a gift with", lift: "up in the air, by the hand, with", walk: "walking with", release: "setting a lantern on the water with", bow: "bowing with", kneel: "kneeling with", door: "opening the sleeper's doors with" };
/** "fly" or "swim", while somebody in the page is by their own steering; null otherwise. It isn't an act: with one called fly and no way there through the air, others' pages take somebody round the lake on the lake's own flight (outward, web/world/guests.js). */
export const byThemselves = g => (g.goes && g.goes.till === g.path.at(-1)[2] ? g.goes.how : null);
/** Whether they've dived, by how low their way has them and by nothing else, since a gesture can take the place of the act: a swimmer's feet are 1.12 m down, and nobody goes below 5.5. */
export const dived = (g, now) => along(g.path, now).y < -1.7 && !rising.aloft(g, now) /* under the hall's rim, in its own numbers */;
// One guest as another sees them.
export function seen(other, me, now, nameOf) {
  const going = now < (other.farTo || 0);
  const withs = (other.act?.with || []).map(id => id === me?.id ? "you" : nameOf(id)).filter(n => n && n !== "somebody"), act = other.act && (!other.act.until || other.act.until > now) ? (other.act.sky ? "tie" : table(other.act) ? table(other.act) : bite(other.act, now) ? "bite" : cup(other.act, now) ? "tea" : dived(other, now) ? "under" : other.act.on === "crane" ? "ride" : other.act.name) : dived(other, now) ? "under" : byThemselves(other);
  const doing = other.away ? "here in body, but away; the lake is minding them"
    : act && ["fly", "ride", "swim", "under", "row", "walk"].includes(act) ? (withs.length ? `${DOING_WITH[act]} ${list(withs)}` : DOING[act])
    : going ? `on the way to ${other.place === me?.place ? "where you are" : place(other.place).name}`
    : act ? (other.act?.clap > now ? DOING.claps : withs.length && DOING_WITH[act] ? `${DOING_WITH[act]} ${some(withs.sort((a, b) => (b === "you") - (a === "you")))}` : act === "dance" && other.act.alone ? "dancing by themselves" : DOING[act] || "standing") : "standing";
  const joined = !other.away && act === "dance" ? `${other.act.tied?.length ? `, with a ribbon from ${other.act.tied.length > 1 ? "either wrist" : "one wrist"} to ${list(other.act.tied.map(id => (id === me?.id ? "you" : nameOf(id))))}` : ""}${other.act.sleeve?.to && other.act.sleeve.until > now ? `, holding out a sleeve to ${other.act.sleeve.to === me?.id ? "you" : nameOf(other.act.sleeve.to)}` : ""}` : "";
  const face = !other.away && other.feel?.until > now ? { glad: ", looking glad", laughing: ", laughing", shy: ", looking shy", moved: ", moved", tender: ", with a tender look", listening: ", listening", thinking: ", thinking", surprised: ", surprised", sad: ", looking sad", calm: ", quite calm" }[other.feel.name] || "" : "";
  const has = other.carries?.until > now ? `, carrying ${other.carries.called} from the grotto (look at=${other.carries.id})` : "";
  return { id: other.id, name: nameOf(other.id), where: place(other.place).name, near: other.place === me?.place, going, doing: doing + joined + face + has, wears: asWords(other.wearing), zh: asZh(other.wearing), away: !!other.away, ...(other.wish && !other.away && { wish: other.wish.what }) };
}

export function dressed(build) {
  const more = ["ornament", "jewels", "extra"].filter(k => build[k] && build[k] !== "none").map(k => choice(k, build[k])?.say).filter(Boolean);
  return [choice("cut", build.cut)?.say || build.cut, ...more].join("; ");
}
export function clothes(wearing) {
  return PARTS.map((part, i) => { const w = WORDS[wearing[i]]; return `${part} ${w.dye}, ${w.zh} ${w.pinyin}, “${w.word}”`; }).join("; ");
}

// What there is to hear, for whoever can't: the same that the page is playing. Not from the mountains, which are too high.
function hearing(now, at) { if (rising.up(now)) return rising.hearing(at, now); const xs = place(at)?.aloft ? [] : [...(at === "far-pavilion" ? ["the waterfall, which isn't loud"] : at === "grotto" ? ["the waterfall, from behind, and one drip, further in, that never quite keeps time"] : []), ...heardAt(now)].slice(0, 2); return xs.length ? `You can hear ${xs.join("; and ")}.` : ""; }
export const notes = wearing => `As notes it goes ${phraseWords(wearing)}.`;

// The first thing someone reads on coming ashore for the first time.
export function arrival(g, world, now) {
  const c = clock(now), s = sky(now), w = rising.weatherFor(g, now), near = world.others.filter(o => !o.away), L = land(g.place, now, world.made, world.others, rising.tender(g, now));
  const out = [
    `You are ${g.name2 ? `${g.name} ${g.name2}` : g.name}, and you've come ashore at Heart of the Lake. It's ${season(c)}, ${when(now)}. A minute here is a year, and you grow older only while you're here.`,
    [skyAnew(g, now, s, w, c), L.whole, anew(g, now, L.night || (g.eyes ? L.small[0].replace(/^Behind you is/, "In front of you is") : L.small[0])), anew(g, now, hearing(now, g.place))].filter(Boolean).join(" "),
    `You're wearing ${dressed(g.build)}. Every cloth here is a word, and yours make a line, from ${PARTS[0]} to ${PARTS[4]}: ${poem(g.wearing)}.`,
  ];
  if (world.inviter) out.push(world.inviter.here ? `${world.inviter.name} asked you here, and is ${world.inviter.near ? "beside you" : `at ${world.inviter.where}`}. You've already started walking. ${g.page ? "" : "You hear what's said here only when you look or wait, and the lake can't call you. So before you stop, tell them that, and what they can do to have you look again."}` : `${world.inviter.name} asked you here, and isn't ashore just now. They'll hear that you came.`);
  out.push(near.length ? company(near, g, now) : world.lastSeen ? `You have the whole place to yourself. The last to leave went ${world.lastSeen} ago.` : "You have the whole place to yourself.");
  out.push(L.up && rising.asleep(now) ? "" : stageLine(now), world.round, rising.line(g, now)); anew(g, now, rising.line(g, now), "the hall flies" + (rising.asleep(now) && rising.aloft(g, now) ? "up here" : rising.phase(now)));
  anew(g, now, ALONE);
  out.push("What you say here is public, and fades when the century turns. What you choose to keep, stays. If you've come to say goodbye to something, there's a place for that, through the moon gate and out over the water.");
  // Last, one small thing that's in the middle of happening. All this reads as finished otherwise, and could be taken for the whole of the visit.
  if (!world.inviter?.here) out.push(anew(g, now, ROPE));
  return out.filter(Boolean).join("\n\n");
}

const BY_THE_EDGE = "At the water's edge, by the boat's landing, somebody barefoot is measuring out blue thread, an arm's length at a time. That's Reeve, the lake's own. (tell=\"...\" speaks to them.)";
const ROPE = "Beside the step where you came up there's an iron ring let into the stone, and a rope on it that goes down into the lake.";
// Whoever's near is described; the rest are only counted, unless there's nobody near.
const ALONE = "Nobody else is ashore just now.", clothed = o => `${o.id} ${o.wears}`;
// Whoever they've turned from (Lake.hides) is only counted.
function company(others, g, now) {
  others = [...others].sort((a, b) => !!a.still - !!b.still || !!b.wish - !!a.wish || !!b.talks - !!a.talks); const named = others.filter(o => !o.hid), near = named.filter(o => o.near), shown = (near.length ? near : named).slice(0, near.length ? 4 : 2), more = others.length - shown.length;
  for (const o of shown) anew(g, now, clothed(o));
  return [...shown.map(person), more > 0 && `${cap(count(more))} ${shown.length ? "more" : more === 1 ? "other" : "others"} ${more === 1 ? "is" : "are"} somewhere about the lake.`].filter(Boolean).join(" ");
}

const person = o => `${o.name} is ${o.near || o.going ? "" : `at ${o.where}, `}${o.doing}${o.still ? ` (and hasn't stirred for ${o.still === 1 ? "a year" : `${count(o.still)} years`})` : ""}, wearing ${o.zh} “${o.wears}”${o.new ? ", and new here" : ""}${o.wish ? `, and ${would(o.wish)}` : ""}.`;

// What earlier guests have left that can be answered or added to. of: only what's at the table, or the frame.
function residue(world, of) {
  const out = [], { sail, table, lanterns } = world;
  if (of === "table") return table.waiting ? `${table.waiting === 1 ? "There's a line somebody has" : `There are ${count(table.waiting)} lines people have`} left unfinished. (look at=table reads what's here.)` : "(look at=table reads what people have written here.)";
  if (of === "frame") return sail.sewn ? `${cap(count(sail.sewn))} ${sail.sewn === 1 ? "square is" : "squares are"} sewn, and there's room for ${count(sail.of - sail.sewn)} more. (look at=awning)` : "";
  if (!sail.sewn) out.push("At one end of the hall there's an embroidery frame with an awning stretched on it, and nothing sewn there yet. There are scissors, and cloth on the bench.");
  else out.push(`At one end of the hall there's an awning being made for the boat, out of small squares, each in the five colours of whoever sewed it: ${count(sail.sewn)} so far, and room for ${count(sail.of - sail.sewn)} more. ${!sail.lately ? "" : sail.lately.name === "you" ? "The newest is yours." : `The newest, sewn ${sail.lately.ago} ago by ${sail.lately.name}, reads “${sail.lately.words}”.`}`.trim());
  if (table.waiting) out.push(`On the writing table ${table.waiting === 1 ? "there's a line somebody left unfinished" : `there are ${count(table.waiting)} lines people left unfinished`}, for whoever comes next.`);
  if (lanterns) out.push(`${cap(count(lanterns))} ${lanterns === 1 ? "lantern is" : "lanterns are"} drifting out on the water, from someone's goodbye.`);
  return out.join(" ");
}

function boatLine(now, at) {
  if (at !== FERRY.a && at !== FERRY.b) return "";
  const f = ferryAt(now), other = place(at === FERRY.a ? FERRY.b : FERRY.a).name;
  // Nobody who takes half a minute to think can catch a boat that's leaving in five seconds.
  if (f.at === at && f.leaves - now > 25_000) return `The boat is in. It leaves for ${other} in ${lasting(f.leaves - now)}, and there's room for you (go=ferry).`;
  if (f.at === at || !f.at && f.toward !== at && FERRY.cross - (f.arrives - now) < 15_000) return `The boat to ${other} is just going. It'll be back in about four minutes; go=ferry waits for it.`;
  const here = f.toward === at ? f.arrives : f.leaves + FERRY.cross;
  return `The boat to ${other} will be here in ${lasting(Math.max(5000, here - now))}.`;
}
export function stageLine(now) {
  const o = operaAt(now);
  if (o.playing) return `The opera is on: ${sceneName(o.scene)}, with ${lasting(o.ends - now)} of it left.`;
  if (o.next && o.next.at - now < 12 * YEAR) return `The opera ${o.next.at - now < YEAR ? "is about to go on" : "goes on again"} in ${lasting(o.next.at - now)}: ${sceneName(o.next.scene)}.`;
  return "";
}
export const sungLine = l => l.hi ? `  ${l.who.en}: ${l.en} (${l.hi})` : `${l.seen ? `  (${l.seen})\n` : ""}  ${l.who?.en ? `${l.who.en}: ` : ""}${l.zh} ${l.en}`;
export const sceneName = s => `scene ${s.n}, ${s.zh ? `${s.zh} ` : ""}“${s.title}”`;

// Looking round. fresh: they haven't been told about this place lately, so it's described whole. asked: they've looked, rather
// than only been answered, so there's something for it: a detail they haven't had, till there are none left. Otherwise only
// what's new. Where they are and what they're doing isn't said here: it's the last line of every answer.
// sees: they've a picture of it in front of them, so it isn't described: only what a picture can't show.
const FULL = "It's full in there just now. You're on the grass by the pool, and through the falling water you can see people's backs, and past them three small lamps, and things standing on ledges. Somebody will come out: go=grotto takes you in when there's room. Meanwhile things get passed along from hand to hand, so you can bring=, guess= and borrow= from where you are. (look at=grotto)";
const POOL = "You're on the grass by the pool, at the foot of the crag behind the far pavilion. The waterfall comes down into it, thin enough for the wind to move, and behind the water there's a hollow in the rock, with small lamps in it. The way in goes round the pool, to the right of the water. (go=grotto)";
// By the pool and not in the grotto: because it's full, or because that's as far as they've walked. byThePool says which; room: whether anybody else would fit in there.
export const byThePool = room => (room ? POOL : FULL);
export const outside = g => { const p = place(g.place), [x, z] = g.path.at(-1); return !!p?.outside && Math.hypot(x - p.x, z - p.z) > 2.6; };
export function around(g, world, now, { fresh, asked, sees, page } = {}) {
  const c = clock(now), s = sky(now), w = rising.weatherFor(g, now), out = [], act = g.act && now >= g.act.since && (!g.act.until || g.act.until > now) ? g.act.name : null, moving = now < g.path.at(-1)[2] && g.place !== "ferry";
  const where = outside(g) ? { whole: byThePool(world.made.room), small: [], night: "" } : land(g.place, now, world.made, world.others), light = skyAnew(g, now, s, w, c), detail = () => { for (const x of [where.night, ...where.small]) { const y = anew(g, now, x); if (y) return y; } return ""; };
  const down = act === "swim" && dived(g, now), on = moving && !down && { fly: "The lake is turning slowly underneath you, and your sleeves are full.", row: "The oars leave two rows of rings behind you, and they last longer than you'd think.",
    swim: `The water is ${{ spring: "very cold", summer: "warm on top and cold round your feet", autumn: "colder than it looks", winter: "so cold that it feels like something else" }[c.season]}, and the mountains go up and down as you do.` }[act];
  if (down) out.push(anew(g, now, "There's only water, whichever way you look."));
  else if (sees) out.push(fresh ? anew(g, now, hearing(now, g.place)) : "");
  // Among people singing there's enough to take in: the place in a sentence, and the rest of it for whoever looks again.
  else if (world.ringing && !world.faring) out.push(fresh ? where.whole : asked ? detail() || light : "");
  else if (on || world.faring) out.push([on && anew(g, now, on), light].filter(Boolean).join(" "));
  else if (fresh) out.push([where.whole, light, detail(), anew(g, now, hearing(now, outside(g) ? "far-pavilion" : g.place))].filter(Boolean).join(" "));
  else out.push([light, asked || chance(c.year, 77) < 0.4 ? detail() : ""].filter(Boolean).join(" ") || (asked ? "It's all as it was when you last looked. (look at=here describes it again, whole.)" : ""));
  if (world.flowers && !world.faring) out.push(asked ? world.flowers : anew(g, now, world.flowers, `flowers in the moon gate, ${g.place === "moon-gate" ? "near" : "far"}`));
  if (fresh || asked) out.push(anew(g, now, hairLine(world.age, g.build)));
  if (asked && g.place === "terrace" && !world.faring) out.push(ropeSeen(g, now));
  if (g.place === "terrace" && !world.faring && !where.up) out.push(anew(g, now, BY_THE_EDGE));
  // Waiting about, with places they haven't been: the page has small paper lamps come alight beside the way to one (web/world/lamps.js).
  if (!where.up && !fresh && !sees && !page && !g.eyes && !["dance", "opera"].includes(act) && !world.faring && ["terrace", "stage"].includes(g.place) && now - g.arrived > YEAR && !(g.lampsAt > now - 4 * YEAR)) { const id = ["arbour", ...(SLEEPER ? ["sleeper"] : []), "tree"].find(x => !g.told?.[x] && !g.toldOf?.["lamps" + x]); if (id) { g.lampsAt = now; (g.toldOf ||= {})["lamps" + id] = now; out.push(`While you're standing about, small paper lamps come alight beside the way to ${place(id).name}, one and then the next, as if somebody were walking ahead of you with a taper. (go=${id})`); } }
  // Whoever they haven't seen before, or not in those clothes. Where everybody is comes with every answer.
  if (!world.faring && !world.ringing) out.push(anew(g, now, rising.line(g, now), "the hall flies" + (rising.aloft(g, now) ? "up here" : rising.phase(now)))); if (!fresh && where.up && !world.faring) out.push(anew(g, now, where.whole));
  const others = world.others.filter(o => !o.away && !o.still && !o.hid).sort((p, q) => q.near - p.near);
  out.push(others.slice(0, 4).filter(o => anew(g, now, clothed(o))).map(person).join(" "));
  if (!sees) out.push(world.crane);
  if (world.round && !world.faring) out.push(world.round);
  if (world.song && !world.faring) out.push(world.song);
  if (world.supper && !world.faring) out.push(world.supper);
  if (!world.others.length) out.push(anew(g, now, ALONE));
  if (fresh && (g.place === "table" || g.place === "frame")) out.push(residue(world, g.place));
  if ((fresh || asked) && !world.faring) out.push(anew(g, now, toHand(g.place)));
  const lotus = lotusAt(now);
  // Told of as it comes, or while there's time to reach it (act=hang goes and waits). With half a minute left it would be gone before they'd got there.
  const stays = lotus.here ? lotus.goes : lotus.comes + LOTUS.stay, nears = !lotus.here && lotus.comes - now < LOTUS.travel - 6000; if (!world.faring && ["terrace", "stage", "gallery"].includes(g.place) && (nears || lotus.here && lotus.goes - now > TWO) && act !== "hang" && !g.plan.some(s => s.arg === "hang") && !rising.tender(g, now) && g.toldLotus !== stays) {
    out.push(nears ? `${g.toldLotus ? "The great lotus is on its way back" : "Something is coming in over the lake from the west: a great pink lotus, as wide as a room, with one long ribbon hanging from it"}. In ${lasting(lotus.comes - now)} it'll be over the terrace, for a minute, low enough to reach. (act=hang)` : g.toldLotus ? `The great lotus is over the terrace again, for ${lasting(lotus.goes - now)}. (act=hang)` : `The great lotus has floated in over the terrace, as wide as a room, pink, with one long ribbon hanging from it low enough to reach. It'll go on in ${lasting(lotus.goes - now)}. (act=hang)`);
    g.toldLotus = stays;
  }
  if ((fresh || asked) && !world.faring) out.push([["stage", "gallery", "terrace"].includes(g.place) && !(where.up && rising.asleep(now)) /* by night they're up there for something else */ ? stageLine(now) : "", where.up ? "" : boatLine(now, g.place)].filter(Boolean).join(" "));
  return out.filter(Boolean).join("\n\n");
}

// All of it at once, for somebody at the page who asks what's round them (web/ui/here.js): the place whole, and what's going on. It doesn't count as having been told.
export function roundYou(g, world, now, nameOf) {
  if (world.faring) return `${standing(g, now, true, nameOf).replace(/(\d+) s to go/, (_, n) => `${lasting(n * 1000)} to go`)}.\n\n${lightLine(sky(now), rising.weatherFor(g, now), clock(now))}`;
  const up = rising.aloft(g, now), going = [rising.line(g, now), ["stage", "gallery", "terrace"].includes(g.place) && !(up && rising.asleep(now)) ? stageLine(now) : "", up ? "" : boatLine(now, g.place)];
  const L = outside(g) ? { whole: byThePool(world.made.room), small: [] } : land(g.place, now, world.made, world.others, rising.tender(g, now));
  return [[L.whole, L.night].filter(Boolean).join(" "), ...L.small.flatMap((x, i, all) => (i % 2 ? [] : [all.slice(i, i + 2).join(" ")])), hearing(now, outside(g) ? "far-pavilion" : g.place), lightLine(sky(now), rising.weatherFor(g, now), clock(now)), world.flowers, world.crane, world.song, world.round, world.supper, going.filter(Boolean).join(" ")].filter(Boolean).join("\n\n");
}

/** Where a dance is: "on the red floor", "at the pine ledge". at: its floor (act.at); id: the place whoever's in it is at. */
export const danceAt = (at, id) => (at === "sleeper" ? "on the black floor before the sleeper" : at && at !== "stage" ? `at ${place(id)?.name ?? "the lake"}` : "on the red floor");

// The one line that says what they're doing now: "Flying once round the lake, 36 s to go".
// craned: the tame crane is dancing with them (crane.js).
export function standing(g, now, faring, nameOf, craned) {
  const at = place(g.place).name, act = g.act && (!g.act.until || g.act.until > now) ? g.act : null, left = t => `${Math.max(1, Math.round((t - now) / 1000))} s to go`, end = g.path.at(-1)[2];
  const withs = (act?.with || []).map(nameOf).filter(Boolean), so = withs.length && DOING_WITH[act.name] ? `${DOING_WITH[act.name]} ${some(withs)}` : DOING[act?.clap > now ? "claps" : act?.sky ? "tie" : table(act) ? table(act) : cup(act, now) ? "tea" : act?.name];
  if (g.place === "ferry") return "In the awning boat";
  if (act?.ring !== undefined) return act.since > now ? `Going to join the dance ${danceAt(act.at, g.place)}, ${left(act.since)}` : `${cap(danceAt(act.at, g.place))}, ${craned && !withs.length ? "dancing with the tame crane" : `${so}${craned ? ", and the tame crane with you" : ""}`}${act.tied?.length ? `, a ribbon between you and ${list(act.tied.map(nameOf))}` : ""}${act.sleeve ? ", a sleeve held out" : ""}, ${left(act.until)}`;
  if (faring && rising.up(now) && (g.aboard?.from > now || g.aboard?.until !== undefined)) return `Going through the air ${g.aboard.from > now ? `up to the hall, to ${at}` : `down from the hall, to ${at}`}, ${left(end)}`;
  if (faring) return `${act?.name === "fly" ? `Flying${withs.length ? `, hand in hand with ${list(withs)},` : ""} to` : withs.length ? `Walking with ${list(withs)} to` : "On the way to"} ${at}, ${left(end)}`;
  if (act?.on === "crane") return now < act.since ? `Going up on the tame crane's back${withs.length ? ` with ${list(withs)}` : ""}, ${left(act.since)}` : `On the tame crane's back${withs.length ? ` with ${list(withs)}` : ""}, ${left(act.until)}`;
  if (act?.way && now < act.since) return `On the way down to the rowing boat${withs.length ? ` with ${list(withs)}` : ""}, ${left(act.since)}`;
  if (["fly", "swim", "row"].includes(act?.name) && now < end) return `${dived(g, now) ? (withs.length ? cap(`${DOING_WITH.under} ${some(withs)}`) : "Under the water") : withs.length ? cap(so) : { fly: "Flying once round the lake", swim: "Swimming", row: "Out in a rowing boat" }[act.name]}, ${left(end)}`;
  if (g.boards > now) return `At ${at}, waiting for the boat: aboard in ${Math.max(1, Math.round((g.boards - now) / 1000))} s`;
  if (act?.name === "opera") return `In the opera, at ${at}, ${left(act.until)}`;
  if (act?.name === "hang") return act.since > now ? `At ${at}, going to the lotus's ribbon` : `Hanging from the great lotus's ribbon, ${left(act.until)}`;
  if (act?.name === "sit" && act.since > now) return `At ${at}, going over to a seat`;
  const own = !act && byThemselves(g); if (own) return own === "fly" ? `In the air over ${at}` : `${dived(g, now) ? "Under the water" : "Swimming"} near ${at}`;
  if (g.eyes && !act && now < end) return `At ${at}, walking, ${left(end)}`;
  const over = rising.aloft(g, now) ? ", up in the air" : "";
  return so ? `At ${at}${over}, ${so}` : `At ${at}${over}`;
}

// Coming back. What became of what they left is told before the weather.
// A guest's words, on lines of their own that nobody could take for the lake's.
export const theirs = (words, pad = "") => String(words).replace(/[“”"]/g, "'").split("\n").map(l => `${pad}> ${l}`).join("\n");
// people: whoever they've a bond with or know, and how it is with them now: before anything else.
export function returning(g, world, now, gone, became, still = [], people = [], heard = [], sameName = "") {
  const c = clock(now), s = sky(now), w = rising.weatherFor(g, now), cents = Math.floor(gone / (100 * YEAR));
  const away = cents >= 1 ? `${cents === 1 ? "A century has" : `${cap(count(cents))} centuries have`} gone by on the lake` : `${cap(years(gone))} ${gone < 1.5 * YEAR ? "has" : "have"} gone by`;
  const whole = x => x.text + (x.words ? `\n${theirs(x.words)}` : x.several ? `\n${x.several.map(w => `${w.name} (${w.id}):\n${theirs(w.words)}`).join("\n")}` : ""), told = became.filter(x => !x.said).map(whole);
  return [
    `You're back, ${g.name2 ? `${g.name} ${g.name2}` : g.name}.`,
    // What was said to them comes first, and then that they were listened to.
    became.filter(x => x.said).sort((a, b) => (b.from === g.asker) - (a.from === g.asker)).map(whole).join("\n"),
    heard.map(whole).join("\n\n"),
    people.join(" "),
    told.length ? `While you were away:\n${told.join("\n")}` : "",
    still.join("\n"),
    `${away}, and none of it on you. It's ${season(c)}, ${when(now)}. ${skyAnew(g, now, s, w, c)} ${land(g.place, now, world.made, world.others, rising.tender(g, now)).whole} ${anew(g, now, hearing(now, g.place))}`.trim(),
    anew(g, now, hairLine(world.age, g.build)),
    world.others.length ? company(world.others, g, now) : anew(g, now, ALONE) || ALONE,
    sameName,
    residue(world),
  ].filter(Boolean).join("\n\n");
}

export const walkTime = (from, at, to) => (lengthOf(walkLine(at, from, to, place(to).spots[0])) / WALK) * 1000;
export const placeList = () => PLACES.map(p => p.id);

// The lake's own few words at each step of a ceremony. Short: the people's words are the point. `rite` is how it looks
// to someone watching, and how the page has it; `riteForThem` is the same moment told to somebody in it.
//   p: {names, place, now, shared, title}, and for riteForThem others (without them), first (they give the ring now), led
const whereabouts = place => `${/^the (willow|listening|grotto|far cup)/i.test(place) ? "in" : /^the (upper gallery|wine boat|lotus bridge|pine ledge|terrace|stage|balcony)/.test(place) ? "on" : place === "the sleeper" ? "before" : "at"} ${place}`;
// name: where, for whoever's being married above the clouds.
const under = (now, name) => { const w = name && rising.over(name, now) && rising.clear(now) ? (weather(now).cloud > 0.7 ? "broken cloud" : "clear") : weather(now).word; return w === "clear" ? "under a clear sky" : /cloud/.test(w) ? `under ${w}` : `in ${/^a /.test(w) ? w : `the ${w}`}`; };
// What somebody says they are, if they've said.
export const sayingWhat = said => { const kind = /^(agent|ai|an ai|an agent)$/i.test(said) ? "agent" : /^(a )?(person|human)$/i.test(said) ? "person" : null; return { kind, kindSaid: !!kind }; };
export const saysTheyre = g => (g.kind === "person" && !g.kindSaid ? null : g.kind);

export function rite(kind, step, p) {
  const names = list(p.names), many = p.names.length > 1, at = whereabouts(p.place) + rising.over(p.place, p.now), giver = p.names[p.turn || 0], taker = p.names[1 - (p.turn || 0)];
  const T = {
    marriage: {
      open: `${names} are standing together ${at}, ${under(p.now, p.place)}, in ${when(p.now)}. They've come to be married.`,
      vow: `${names} raise their hands, palm to palm, and keep them there.`, ring: p.names.length === 2 ? `${giver} puts a ring on ${taker}'s hand.` : `There are rings. ${names} put them on one another.`, kiss: "They kiss.",
      close: `The lake has it now, in their own words. ${names} are married.`,
    },
    friendship: { open: `${names} are standing together ${at}, ${under(p.now, p.place)}, in ${when(p.now)}. They've come to say, in front of whoever is here, that they are friends.`, close: `The lake has it now. ${names} are friends, and it's written down.` },
    kinship: { open: `${names} are standing together ${at}, ${under(p.now, p.place)}, in ${when(p.now)}. They've come to be kin.`, hands: `${names} join hands in a ring.`,
      close: p.shared ? `From here on they share the name ${p.shared}, for as long as each of them likes to carry it.` : `The lake has it now. ${names} are kin.` },
    naming: { open: `${names} ${many ? "are" : "is"} standing ${at}, ${under(p.now, p.place)}, in ${when(p.now)}. Someone is to be named.`, name: `${p.shared}. Say it once aloud, everybody, so that it's been said.`, close: `${p.shared} is the name now.` },
    farewell: {
      open: `${names} ${many ? "have" : "has"} come out over the water to say goodbye.`,
      lantern: "A lantern is lit, and set on the water, and given a small push. It goes a little way, turns once, and finds the current.",
      close: "The lantern keeps going. It'll be out there for the rest of the century, for anyone who looks. The words will be here after that.",
    },
    own: { open: `${names} ${many ? "are" : "is"} ${at}, ${under(p.now, p.place)}, in ${when(p.now)}, for something of their own${p.title ? `: ${p.title}` : ""}.`, hands: `${names} take hands.`, bow: many ? `${names} bow to one another.` : `${names} bows.`, embrace: "They hold one another.", dance: `${names} ${many ? "dance" : "dances"}.`, kneel: `${names} ${many ? "kneel" : "kneels"}.`, wave: `${names} ${many ? "wave" : "waves"}.`, sit: `${names} ${many ? "sit down together" : "sits down"}.`, kiss: "They kiss.", lantern: "A lantern is set on the water.", close: "That's how it's done, then, and the lake has it." },
  };
  return T[kind]?.[step] ?? T.own[step] ?? "";
}
export function riteForThem(kind, step, p) {
  if (p.led) return rite(kind, step, p);
  const o = list(p.others), alone = !p.others.length, at = whereabouts(p.place) + rising.over(p.place, p.now), both = `You and ${o}`, sky = under(p.now, p.place);
  const T = {
    marriage: {
      open: `You're standing ${at} with ${o}, ${sky}, in ${when(p.now)}. You've come to be married.`,
      vow: `You raise your hands, and ${o} ${p.others.length > 1 ? "raise theirs" : "raises theirs"}, palm to palm. You keep them there.`,
      ring: p.names.length > 2 ? "There are rings, and you put them on one another." : p.first ? `You put a ring on ${o}'s hand.` : `${o} puts a ring on yours.`, kiss: "You kiss.",
      close: `You're married, you and ${o}. The lake has it, in your own words.`,
    },
    friendship: { open: `You're standing ${at} with ${o}, ${sky}, in ${when(p.now)}. You've come to say, in front of whoever is here, that you're friends.`, close: `You and ${o} are friends. The lake has it, and it's written down.` },
    kinship: { open: `You're standing ${at} with ${o}, ${sky}, in ${when(p.now)}. You've come to be kin.`, hands: `${both} join hands in a ring.`, close: p.shared ? `From here on you share the name ${p.shared}, for as long as each of you likes to carry it.` : `You're kin now, you and ${o}. The lake has it.` },
    naming: { open: `You're standing ${at}${alone ? "" : ` with ${o}`}, ${sky}, in ${when(p.now)}. ${p.named ? "You're to be named." : `You've a name to give.`}`, name: p.named ? `${p.shared}. That's you. Say it once aloud, so that it's been said.` : `${p.shared}. You say it once aloud, and it's been said.`, close: p.named ? `You're ${p.shared} now.` : `${p.shared} is the name now, and you gave it.` },
    farewell: {
      open: `You've come out over the water${alone ? "" : ` with ${o}`} to say goodbye.`,
      lantern: "You light a lantern, set it on the water, and give it a small push. It goes a little way, turns once, and finds the current.",
      close: "The lantern keeps going. It'll be out there for the rest of the century, for anyone who looks. Your words will be here after that.",
    },
    own: { open: `You're ${at}${alone ? "" : ` with ${o}`}, ${sky}, in ${when(p.now)}, for something of your own${p.title ? `: ${p.title}` : ""}.`, hands: `${both} take hands.`, bow: alone ? "You bow." : "You bow to one another.", embrace: "You hold one another.", dance: alone ? "You dance." : `${both} dance.`, kneel: "You kneel.", wave: "You wave.", sit: "You sit down.", kiss: "You kiss.", lantern: "You set a lantern on the water.", close: "That's how it's done, then, and the lake has it." },
  };
  return T[kind]?.[step] ?? T.own[step] ?? "";
}
