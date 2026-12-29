// What someone can choose about their body and the cut of their clothes: `build` in the protocol. The builder of
// the people (web/people/) owns what these look like. Each choice is an id, itself plain words, and what it means;
// the Worker checks against BUILD and agents read the words. Anything left out is filled in by fillBuild() to go
// with what was chosen, always the same way for the same seed, so nobody has to choose everything or anything.
import { chance } from "./clock.js";
import { WORDS } from "./words.js";

export const CHOICES = {
  figure: [
    { id: "slight", say: "small-boned and thin" },
    { id: "lean", say: "long lines, straight up and down" },
    { id: "willowy", say: "slender, with a narrow waist" },
    { id: "middling", say: "of a middling build" },
    { id: "athletic", say: "square shoulders, easy strength" },
    { id: "curved", say: "full bust and hips, a marked waist" },
    { id: "sturdy", say: "thickset, planted on the ground" },
    { id: "broad", say: "big shoulders and chest" },
    { id: "soft", say: "rounded all over" },
    { id: "ample", say: "large and generous, belly and all" },
  ],
  height: [
    { id: "tiny", say: "about 1.50 m" },
    { id: "short", say: "about 1.60 m" },
    { id: "middle", say: "about 1.69 m" },
    { id: "tall", say: "about 1.79 m" },
    { id: "towering", say: "about 1.90 m" },
  ],
  face: [
    { id: "oval", say: "an even oval, straight nose, calm brows" },
    { id: "long", say: "long and narrow, a high-bridged nose" },
    { id: "round", say: "round and full-cheeked, a broad round-tipped nose" },
    { id: "square", say: "a square jaw and a level brow" },
    { id: "heart", say: "wide brow, high cheekbones, small pointed chin" },
    { id: "hawk", say: "hollow cheeks and a strong curved nose" },
    { id: "broad", say: "wide cheekbones, broad nose, full mouth" },
    { id: "gentle", say: "soft features, heavy-lidded eyes" },
    { id: "keen", say: "sharp cheekbones, narrow eyes, a thin mouth" },
    { id: "moon", say: "a wide smooth face, smooth-lidded eyes, a low bridge" },
    { id: "craggy", say: "deep-set eyes, heavy brow, a big plain nose" },
    { id: "merry", say: "round cheeks, a wide mouth, a turned-up nose" },
  ],
  skin: [
    { id: "porcelain", color: "#f1d5c4", say: "very fair and pink" },
    { id: "fair", color: "#e8c2a6", say: "fair" },
    { id: "freckled", color: "#e6b896", say: "fair, and freckled all over" },
    { id: "sand", color: "#dcb08a", say: "light and warm" },
    { id: "olive", color: "#c69c72", say: "olive" },
    { id: "honey", color: "#c08a5c", say: "golden tan" },
    { id: "copper", color: "#a76a45", say: "red-brown" },
    { id: "chestnut", color: "#8a5638", say: "mid brown" },
    { id: "umber", color: "#6b412c", say: "deep brown" },
    { id: "ebony", color: "#4a2d22", say: "very dark, cool in the light" },
    { id: "paper", color: "#eee9df", say: "white as paper; nobody's by birth" },
    { id: "slate", color: "#76838f", say: "blue-grey as slate; nobody's by birth" },
  ],
  eyes: [
    { id: "brown", color: "#5a3620", say: "brown" },
    { id: "black", color: "#2a1a14", say: "nearly black" },
    { id: "amber", color: "#a06a22", say: "amber" },
    { id: "hazel", color: "#7a6a34", say: "hazel" },
    { id: "green", color: "#4f7a4c", say: "green" },
    { id: "grey", color: "#6f7f88", say: "grey" },
    { id: "blue", color: "#3f719c", say: "blue" },
    { id: "violet", color: "#6a588f", say: "violet" },
  ],
  hair: [
    { id: "loose", say: "very long loose hair, parted in the middle" },
    { id: "half up", say: "a knot on top, the rest falling loose to the waist" },
    { id: "topknot", say: "hair all drawn up into a knot on the crown" },
    { id: "high tail", say: "a long tail from high on the head" },
    { id: "twin loops", say: "two standing loops, with long hair falling behind" },
    { id: "low knot", say: "hair gathered in a heavy coil at the nape" },
    { id: "crown braid", say: "a thick braid wound round the head" },
    { id: "long braid", say: "one thick braid, down past the waist" },
    { id: "two braids", say: "two long braids, over the shoulders" },
    { id: "waves", say: "long loose waves" },
    { id: "fringe", say: "long straight hair, with a fringe over the brow" },
    { id: "swept", say: "ear-length hair, swept back from the face" },
    { id: "cropped", say: "hair cut close to the head" },
    { id: "curls", say: "a short head of curls" },
    { id: "cloud", say: "a great round cloud of coils" },
    { id: "locs", say: "long locs" },
    { id: "cornrows", say: "hair braided close to the head, falling long behind" },
    { id: "bald", say: "bald" },
  ],
  hairColour: [
    { id: "black", color: "#1d1a1e", say: "black" },
    { id: "ink", color: "#232a3d", say: "blue-black" },
    { id: "espresso", color: "#38241b", say: "very dark brown" },
    { id: "brown", color: "#5b3a26", say: "brown" },
    { id: "chestnut", color: "#74402a", say: "chestnut" },
    { id: "auburn", color: "#8c3f24", say: "auburn" },
    { id: "copper", color: "#b8622e", say: "copper red" },
    { id: "honey", color: "#b08347", say: "dark gold" },
    { id: "wheat", color: "#d6b478", say: "fair" },
    { id: "flax", color: "#e6d6b0", say: "nearly white fair" },
    { id: "silver", color: "#c9ccd0", say: "silver from the start" },
    { id: "moss", color: "#55684a", say: "dyed the green of moss" },
    { id: "plum", color: "#5b3350", say: "dyed plum" },
    { id: "lake", color: "#2f5673", say: "dyed the blue of the lake" },
  ],
  beard: [
    { id: "none", say: "no beard" },
    { id: "shadow", say: "a day or two unshaven" },
    { id: "moustache", say: "a moustache" },
    { id: "trimmed", say: "a short trimmed beard" },
    { id: "full", say: "a full beard" },
    { id: "long", say: "a long beard" },
  ],
  cut: [
    { id: "crossed robe", say: "a crossed collar, wide sleeves and a long pleated skirt" },
    { id: "court robe", say: "a crossed robe and long pleated skirt under a long open robe, with sleeves that hang to the knee" },
    { id: "high gown", say: "a skirt tied high under the arms, with a little open jacket and a gauze shawl" },
    { id: "bare shoulders", say: "a gown off the shoulders, its sleeves begun at the arm, with a gauze shawl" },
    { id: "straight robe", say: "a long straight robe, plain in its lines, close at the waist" },
    { id: "cloud collar", say: "a robe with wide sleeves, an embroidered collar in the shape of clouds, and an apron over the skirt" },
    { id: "short robe and trousers", say: "a robe to the knee with bound cuffs, over trousers gathered at the shin" },
    { id: "travelling cloak", say: "a crossed robe under a cloak to the ground" },
  ],
  ornament: [
    { id: "none", say: "nothing in the hair" },
    { id: "jade pin", say: "a long jade pin through the knot, with a drop hanging from it" },
    { id: "gold pins", say: "gold flower-pins with swinging chains" },
    { id: "flowers", say: "fresh flowers, red and pink and white" },
    { id: "plum twigs", say: "a crown of bare plum twigs, just in blossom" },
    { id: "crown", say: "a small gold crown" },
    { id: "ribbons", say: "ribbons tied in the hair, their ends hanging, the colour of the sash" },
    { id: "veil", say: "a long gauze veil, pinned at the crown" },
  ],
  jewels: [
    { id: "none", say: "no jewels" },
    { id: "earrings", say: "long earrings of gold and jade" },
    { id: "necklace", say: "a string of beads with a drop" },
    { id: "both", say: "long earrings of gold and jade, and a string of beads with a drop" },
  ],
  paint: [
    { id: "none", say: "a bare face" },
    { id: "petals", say: "three red petals painted on the brow" },
    { id: "pearl", say: "a single white dot on the brow" },
    { id: "moon", say: "a small gold crescent moon on the brow" },
    { id: "rouge", say: "rouge round the eyes, and two small beauty marks" },
    { id: "opera", say: "painted for the stage: white, red round the eyes, red lips" },
  ],
  hands: [
    { id: "none", say: "bare hands" },
    { id: "henna", say: "henna: a flower on each hand, vines up the fingers, the tips dipped" },
    { id: "red nails", say: "painted nails" },
    { id: "henna and red nails", say: "henna flowers and vines on the hands, and painted nails" },
  ],
  shoes: [
    { id: "slippers", say: "cloth slippers, turned up at the toe, or soft boots with trousers" },
    { id: "bare", say: "bare feet" },
  ],
  begins: [
    { id: "young", age: 20, say: "arriving at twenty" },
    { id: "grown", age: 36, say: "arriving in the middle thirties" },
    { id: "older", age: 52, say: "arriving in the early fifties" },
    { id: "old", age: 70, say: "arriving at seventy, silver already" },
  ],
  // How it grows. Last, or everybody's other chances would shift; and never by chance here: unsaid, it goes by style and complexion (kindOf, web/people-new/hair/ways.js), and the people before can't show it.
  curl: [
    { id: "straight", say: "hair that falls straight" },
    { id: "waving", say: "hair with a slow wave in it" },
    { id: "curling", say: "hair that curls" },
    { id: "coiled", say: "hair in small tight coils" },
  ],
  // Unsaid (everybody from before there was the choice), it goes by figure and beard, as it did: heavy (web/people/shape.js).
  bones: [
    { id: "fine", say: "narrower shoulders, a softer jaw" },
    { id: "strong", say: "wide shoulders, narrow hips, a flat chest, a firmer jaw" },
  ],
};

/** The same lists as ids alone. */
export const BUILD = Object.fromEntries(Object.entries(CHOICES).map(([k, list]) => [k, list.map((c) => c.id)]));
export const choice = (k, id) => CHOICES[k].find((c) => c.id === id);

export function hash(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h | 0;
}

const SHORT = new Set(["bald", "cropped", "swept", "curls"]), isDark = (skin) => ["copper", "chestnut", "umber", "ebony"].includes(skin);
const bearded = new Set(["trimmed", "full", "long", "moustache", "shadow"]);

// Which way chance leans for whoever comes: how a figure looks, and nothing about who they are. It's never kept and never told; only the build it led to is, and any of that can be changed.
export const LIKES = ["feminine", "masculine"];
/** What somebody meant by body=..., or null. */
export const likeOf = (x) => { const w = typeof x === "string" ? x.toLowerCase().trim() : ""; return /^(feminine|femme|fem|female|woman|lady)$/.test(w) ? "feminine" : /^(masculine|masc|male|man|gentleman)$/.test(w) ? "masculine" : null; };

// What chance gives a masculine figure, by weight; what isn't here has none. A list that's missing is as it is for everybody. d: a dark skin.
const MASCULINE = {
  figure: () => ({ slight: 0.5, lean: 1.4, middling: 1, athletic: 1.9, sturdy: 0.9, broad: 1.4, soft: 0.35, ample: 0.35 }),
  height: () => ({ tiny: 0.1, short: 0.5, middle: 1.4, tall: 1.8, towering: 0.7 }),
  face: () => ({ oval: 1, long: 1, round: 0.6, square: 1.5, heart: 0.3, hawk: 1.2, broad: 1, gentle: 0.6, keen: 1, moon: 0.7, craggy: 1, merry: 0.8 }),
  hair: (d) => ({ topknot: 2.8, "high tail": 1.2, "half up": 0.7, "low knot": 0.4, cropped: 1.5, swept: 1.7, curls: 0.8, loose: 0.3, bald: 0.25, cloud: d ? 0.8 : 0, locs: d ? 1.4 : 0.03, cornrows: d ? 1 : 0 }),
  beard: () => ({ none: 5.5, shadow: 0.6, moustache: 0.5, trimmed: 1, full: 0.35, long: 0.1 }),
  cut: () => ({ "crossed robe": 1.3, "court robe": 1, "straight robe": 2, "short robe and trousers": 1.4, "travelling cloak": 1 }),
  ornament: () => ({ none: 1.6, "jade pin": 2, crown: 1, "plum twigs": 0.25, ribbons: 0.25 }),
  jewels: () => ({ none: 5, necklace: 0.5, earrings: 0.25 }),
  paint: () => ({ none: 9, pearl: 0.4, moon: 0.3 }),
  hands: () => ({ none: 9, henna: 0.4 }),
};

/** A whole build from whatever part of one was given. What was asked for is kept; the rest is chance, leaning toward what suits it, and toward `like` (LIKES).
 *  Without `like` it gives what it always gave: a stored build, or part of one, that's worked out again must come out the same for ever. So give it only when somebody's new, or asks. */
export function fillBuild(given = {}, seed = "", like = null) {
  const h = typeof seed === "number" ? seed : hash(String(seed));
  const b = {};
  for (const k in BUILD) if (BUILD[k].includes(given?.[k])) b[k] = given[k];
  const pick = (k, weight = () => 1) => {
    if (b[k]) return;
    const own = like === "masculine" && MASCULINE[k]?.(isDark(b.skin)), w = BUILD[k].map((id) => (own ? (SHORT.has(b.hair) && k === "ornament" ? { none: 5, crown: 0.4 } : own)[id] ?? 0 : Math.max(0, weight(id))));
    // Each list has its own stream of chance, so choosing one thing doesn't reshuffle the others.
    let x = chance(h, 1 + Object.keys(BUILD).indexOf(k)) * w.reduce((a, c) => a + c, 0), i = 0;
    while (i < w.length - 1 && (x -= w[i]) > 0) i++;
    b[k] = BUILD[k][i];
  };
  // How far the rest leans toward what goes with a beard (1) or with a gown (-1).
  let lean = chance(h, 0) * 2 - 1;
  if (like) { lean = like === "masculine" ? 1 : -(lean + 1) / 2; b.bones ??= like === "masculine" ? "strong" : "fine"; }
  else if (bearded.has(b.beard)) lean = 1;
  else if (["curved", "willowy"].includes(b.figure) || ["bare shoulders", "high gown"].includes(b.cut)) lean = -0.8;
  else if (b.figure === "broad") lean = 0.8;
  const m = Math.max(0, lean), f = Math.max(0, -lean);
  pick("figure", (id) => ({ curved: 0.2 + 2 * f - m, willowy: 0.3 + 1.4 * f - m, broad: 0.2 + 1.6 * m - f }[id] ?? 1));
  pick("height", (id) => ({ tiny: 0.35 + 0.4 * f, short: 1 + f - 0.5 * m, middle: 1.6, tall: 1 + m, towering: 0.3 + 0.5 * m }[id]));
  pick("face");
  pick("skin", (id) => (["paper", "slate"].includes(id) ? 0 : 1)); // nobody's by birth: only for the asking
  const dark = isDark(b.skin);
  pick("eyes", (id) => ({ violet: 0.1, brown: 2, black: 1.4 }[id] ?? (dark ? 0.15 : 0.8)));
  pick("hair", (id) => ({ bald: 0.35 * m, cropped: 0.25 + 0.5 * m, swept: 0.2 + 0.4 * m, curls: 0.4, cloud: dark ? 1.6 : 0.08, locs: dark ? 1.4 : 0.03, cornrows: dark ? 1.4 : 0,
    "twin loops": 0.2 + f, "two braids": 0.3 + 0.6 * f - 0.2 * m, "half up": 1.8, loose: 1.4, topknot: 0.5 + m, "high tail": 1.1, fringe: 0.4 + 0.4 * f }[id] ?? 1));
  pick("hairColour", (id) => {
    if (["moss", "plum", "lake", "silver"].includes(id)) return 0.12;
    if (["wheat", "flax", "copper", "honey"].includes(id)) return dark ? 0.04 : ["olive", "honey"].includes(b.skin) ? 0.4 : 1;
    return ["black", "espresso", "ink"].includes(id) && dark ? 3 : 1;
  });
  pick("beard", (id) => (id === "none" ? 1.2 + 6 * (1 - m) : m > 0.25 ? m : 0));
  pick("cut", (id) => ({ "crossed robe": 1.6, "court robe": 1.5, "bare shoulders": Math.max(0, 0.15 + 0.9 * f - m), "high gown": Math.max(0, 0.3 + f - 0.8 * m), "straight robe": 0.4 + 1.3 * m, "cloud collar": 0.7, "short robe and trousers": 0.2 + 0.5 * m, "travelling cloak": 0.5 }[id]));
  const short = SHORT.has(b.hair);
  pick("ornament", (id) => (short ? { none: 3, flowers: 0.4, crown: 0.5, "plum twigs": 0.6 }[id] ?? 0 : { none: 1.2, "jade pin": 0.8 + m, "gold pins": 0.7 + f - 0.5 * m, flowers: 0.6 + 0.5 * f - 0.4 * m, "plum twigs": 0.7, crown: 0.5 + 0.4 * m, ribbons: 0.8, veil: 0.12 }[id]));
  pick("jewels", (id) => ({ none: 1 + 1.2 * m, earrings: 1.2, necklace: 0.6, both: 0.8 }[id])); pick("paint", (id) => ({ none: 3.2, petals: 0.5 + 0.5 * f, pearl: 0.35, moon: 0.35, rouge: 0.5 + 0.4 * f, opera: 0.08 }[id]));
  pick("hands", (id) => ({ none: 3, henna: 0.6 + 0.3 * f, "red nails": 0.5 + 0.6 * f, "henna and red nails": 0.3 + 0.3 * f }[id])); pick("shoes", (id) => (id === "bare" ? (b.cut === "short robe and trousers" ? 0.1 : 0.8) : 1));
  pick("begins", (id) => (id === "young" ? 1 : 0)); // older only for the asking
  return b;
}
export const bodyFrom = (seed) => fillBuild({}, seed);
/** Which way chance leans for somebody who's just come: as they say, or with a beard they asked for; else feminine, as everybody was at the first lake. Neither if their build is whole already (their page chose it, maybe one opened before there were `bones`). */
export const leaning = (like, given = {}) => (Object.keys(BUILD).every((k) => given[k] || k === "curl" || k === "bones") ? null : like ?? (bearded.has(given.beard) ? "masculine" : "feminine"));
/** Somebody made again the other way, or the same way anew: their own skin, eyes, colour and years, and whatever's asked for with it. */
export const madeAgain = (build, given, seed, like) => fillBuild({ ...Object.fromEntries(["skin", "eyes", "hairColour", "curl", "begins"].map((k) => [k, build[k]])), ...given }, seed, like);
/** The age, in years, that a build arrives at. */
export const arrivesAt = (build) => choice("begins", build?.begins)?.age ?? 20;

// Five words to arrive in, for someone who named none: small sentences, so there's always something to read.
const LINES = [
  "you and i here now", "my small boat is home", "rain and after rain light", "wait here until i return", "one bright word before dark",
  "come walk with your friend", "we meet again after snow", "my name is not smoke", "old road and new sun", "carry light and find dark",
  "stranger come home with rain", "your voice is my door", "sing slow and stay warm", "wind and birch and evening", "i was once small bird",
  "keep one star before morning", "quiet lake and great sky", "i find you after moon", "leave smoke and carry fire", "young grass and old stone",
  "two moth and one window", "wake with first snow light", "wind carry my song there", "once i was river here", "hold still small bright fish",
  "question and door and answer", "blossom fall and seed wake", "fox come home before snow", "red lantern and green water", "wine first and question after",
  "too many star one boat", "i wake and mountain wake", "old friend and new wine", "no road only mountain now", "blue door and red window",
  "i make small warm home", "you sing and i dance", "my sleeve hold spring wind", "autumn fox and winter moon", "tea and snow and sister",
  "i remember your small boat", "first plum blossom after winter", "last boat home before night", "come sing until morning come", "bamboo grow and stone wait",
  "i was here last spring", "one fish and thousand question", "slow river find great sea", "my heart is summer grass", "two sister and one sleeve",
  "i fly home with crane", "i grow old and glad", "thank you small red flower", "sorry i wake you moon", "who wake my small fox",
  "ink river and paper moon", "feather fall where crane walk", "drum wake and mountain dance", "drum and echo and dance", "warm tea and small window",
  "autumn come slow and gold", "gold grass and white crane", "my name is your song", "stone hand and silk heart", "i dream i was fish",
  "fish dream and river wait", "once two fox walk home", "we dance until lantern sleep", "night bird sing my name", "one peach two friend summer",
  "pear blossom and white moon", "i burn bright and slow", "fire sleep and we sing", "true word and quiet voice", "great sea and small bridge",
  "bridge hold rain and stranger", "meet here after thousand year", "year go and pine stay", "morning star and evening star", "small and glad and here",
  "i keep your song warm", "road go where crane go", "water remember my small boat", "where wind go i go", "life is rain and tea",
  "heaven and earth and tea", "mountain walk and we sleep", "my house is one boat", "child find moon and fish", "empty boat and many star",
  "alone with moon and wine", "never alone with many star", "two bird and one song", "willow hold my sleeve still", "lotus wake before lake wake",
  "jade fish and gold fish", "teal feather and white snow", "orchid alone and still glad", "peach and plum and sister", "sister mend my blue sleeve",
  "brother carry drum and wine", "mother sing and river sleep", "mend my sleeve with moon", "i make song without word", "ink and rain and autumn",
  "your echo is not you", "echo is my first friend", "question moon and moon sleep", "spring come without one word", "summer night and many fish",
  "winter house and red fire", "day go slow with friend", "you stranger and i stranger", "not stranger after one song", "small door and great sky",
  "stone sleep and flower wake", "fish find moon and stay", "lose my road find you", "fall and fly and fall", "fly once and walk home",
  "white birch and first star", "apple and snow and lantern", "one apple and two friend", "reed and wind and crane", "reed sing and i stay",
  "ice go and boat come", "island where crane go sleep", "fox and moon and question", "sun and rain one day", "cloud walk and mountain stay",
  "cloud is mountain without stone", "smoke go home with wind", "i make tea you sing", "we carry moon home slow", "bamboo and night and rain",
  "glad morning and slow boat", "remember rain and forget road", "forget my name keep song", "dark sea and bright boat", "two lantern and one boat",
  "i stay and summer go", "last flower and first snow", "longing is one great sea", "now sing and never question", "my boat is paper boat",
  "i find island and tea", "snow and silence and fox",
];
const READY = LINES.map(l => l.split(" ")).filter(l => l.length === 5 && l.every(w => Object.hasOwn(WORDS, w)));
/** `worn`: sentences ("fox come home before snow") others have on just now, passed over while there are any left. */
export const wordsFrom = (seed, worn = new Set()) => { const n = READY.length, at = Math.floor(chance(hash(String(seed)), 9) * n); for (let i = 0; i < n; i++) { const l = READY[(at + i) % n]; if (!worn.has(l.join(" "))) return l; } return READY[at]; };
