// Who's on the stage in each scene, where, in what, and doing what. The stage is the gold ring in the middle of the red floor:
// +x is toward the terrace and whoever's watching, the moon gate is behind (-x). As in the opera it comes from, there's no boat: there's
// an oar, and how people move. What she wears is always five words, like everyone's here; they read as a line.
//
// A scene is made from its own lines' times: at(i) is when line i begins and end(i) when it ends (seconds), counting from 0.
//   cast: {name: {body, age, wearing, feels: [[s, a feeling in opera.js]...], go: [[s, x, z, facing]...], do: [[s, act, more]...], sings: [voice parts], here: [from, to]}}
//   sail: how many of its pieces are sewn on; props: lamp, basin, child, boat; shots: [[s, how, who...]...]

export const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI, S = 0;                        // the way they face
const face = (x, z, X, Z) => Math.atan2(X - x, Z - z);

const DU = { figure: "lean", height: "short", face: "oval", skin: "sand", eyes: "black", hairColour: "black", beard: "none", paint: "opera", hands: "none", shoes: "slippers", jewels: "none" };
const BODY = {
  child: { ...DU, figure: "slight", height: "tiny", face: "round", hair: "twin loops", cut: "short robe and trousers", ornament: "ribbons" },
  girl: { ...DU, hair: "long braid", cut: "short robe and trousers", ornament: "ribbons" },
  bride: { ...DU, hair: "half up", cut: "cloud collar", ornament: "gold pins", jewels: "both" },
  woman: { ...DU, hair: "low knot", cut: "crossed robe", ornament: "jade pin" },
  widow: { ...DU, paint: "rouge", hair: "loose", cut: "crossed robe", ornament: "none" },
  elder: { ...DU, paint: "rouge", hair: "low knot", cut: "crossed robe", ornament: "jade pin" },
  old: { ...DU, paint: "none", face: "gentle", hair: "topknot", cut: "crossed robe", ornament: "jade pin" },
  qing: { figure: "lean", height: "middle", face: "long", skin: "sand", eyes: "brown", hair: "topknot", hairColour: "black", beard: "none", cut: "short robe and trousers", ornament: "none", jewels: "none", paint: "opera", hands: "none", shoes: "slippers" },
  groom: { figure: "lean", height: "middle", face: "long", skin: "sand", eyes: "brown", hair: "topknot", hairColour: "black", beard: "none", cut: "court robe", ornament: "gold pins", jewels: "none", paint: "opera", hands: "none", shoes: "slippers" },
  man: { ...DU, face: "heart", height: "middle", hair: "half up", cut: "straight robe", ornament: "flowers", jewels: "earrings" },
};
// five of the lake's words, collar, coat, sleeves, sash, hem
const WEAR = {
  found: ["snow", "warm", "again", "one", "spring"],            // 雪暖再一春  snow, and it's warm: once more a spring
  child: ["water", "dark", "small", "boat", "first"],           // 水暗小舟初  dark water, a small boat, the first time
  girl: ["water", "reed", "willow", "who", "shore"],
  dyer: ["blue", "sky", "blue", "water", "i"],                  // 青天青水我  blue sky, blue water, me
  bride: ["red", "red", "blue", "glad", "red"],                 // 紅紅青喜紅  red, red, and at the cuff blue
  groom: ["red", "marry", "blue", "gold", "red"],
  lamp: ["lantern", "warm", "hand", "mend", "night"],           // 燈暖手補夜  the lamp is warm, hands mend the night
  shoe: ["night", "blue", "blue", "tea", "ink"],
  storm: ["rain", "wind", "hand", "shore", "dark"],             // 雨風手岸暗  rain, wind, hands, the bank gone dark
  washing: ["white", "white", "blue", "water", "white"],        // 白白青水白
  keeping: ["old", "smoke", "ice", "keep", "stay"],             // 老煙冰守留  old, smoke, ice: keep, stay
  leaving: ["bridge", "road", "young", "go", "you"],            // 橋路少去爾  bridges, roads, the young go, you
  fare: ["guest", "friend", "gold", "wind", "red"],
  forgetting: ["night", "empty", "forget", "who", "lantern"],   // 夜空忘誰燈  the night's empty: who has forgotten the lamp
  winter: ["snow", "shore", "wait", "who", "return"],           // 雪岸待誰歸  a snowy bank: waiting for whose return
  home: ["red", "red", "red", "daughter", "return"],
};
const FOLK = [["tea", "bamboo", "earth", "reed", "stone"], ["plum", "cloud", "paper", "evening", "smoke"], ["sun", "autumn", "tree", "seed", "boat"], ["jade", "green", "silk", "pine", "grass"], ["red", "peach", "blossom", "gold", "plum"], ["ink", "night", "river", "moon", "sea"]];
const folk = (i, more = {}) => ({ body: [{ figure: "sturdy", height: "middle", face: "craggy", hair: "topknot", beard: "trimmed", cut: "short robe and trousers" }, { figure: "soft", height: "short", face: "merry", hair: "low knot", cut: "crossed robe", ornament: "jade pin" }, { figure: "willowy", height: "middle", face: "heart", hair: "high tail", cut: "high gown", ornament: "flowers" }, { figure: "broad", height: "tall", face: "square", hair: "cropped", beard: "shadow", cut: "straight robe" }, { figure: "slight", height: "short", face: "keen", hair: "half up", cut: "bare shoulders", ornament: "gold pins", paint: "opera" }, { figure: "lean", height: "tall", face: "long", hair: "bald", cut: "straight robe" }][i], age: [58, 49, 24, 44, 28, 66][i], wearing: FOLK[i], ...more });
const sew = { seat: 0.24 };

export const STAGING = {
  1: ({ at, end, all }) => ({
    sail: 0, props: { boat: [[-6, 40, -14], [at(0), 17.2, -4.2], [all, 17.0, -4.0]], child: "old" },
    cast: {
      old: { body: BODY.old, age: 89, wearing: WEAR.found, feels: [[0, "calm"], [at(3), "lost"], [at(6), "tender"], [at(16), "sad"], [at(17), "tender"], [at(20), "glad"]], sings: ["old"], go: [[0, 4.4, -1.6, E], [at(3) + 1, 4.4, -1.6, E], [at(5), 1.2, -0.2, E], [all, 1.2, -0.2, E]], do: [[0, "stand"], [at(3), "kneel"], [at(4), "sing", { figures: [[0, "gather", "R"]], big: 0.5 }], [at(7), "sing", { figures: [[0, "heart", "R", 3], [at(9) - at(7), "moon", "L", 3], [end(10) - at(7), "gather", "R", 2]], big: 0.7 }], [at(14), "sing", { figures: [[0, "gather", "R"], [at(17) - at(14), "banner", "L", 3], [at(20) - at(14), "point", "R", 2], [at(21) - at(14), "heart", "R", 3]], big: 0.8 }]] },
      one: { ...folk(0), sings: ["chorus"], line: [5, 11, 15], go: [[0, -1.6, 3.0, face(-1.6, 3, 1, 0)], [at(11) - 1, -1.6, 3.0, 0], [at(11) + 1, 0.5, 1.3, face(0.5, 1.3, 1.2, -0.2)], [end(11) + 1, 0.5, 1.3, face(0.5, 1.3, 1.2, -0.2)], [end(11) + 4, -1.4, 2.8, E]], do: [[0, "listen"], [at(11), "offer"], [end(11) + 0.5, "listen"]] },
      two: { ...folk(1), sings: ["chorus"], line: [5, 12, 15], go: [[0, -2.2, -2.2, E], [at(12) - 1, -2.2, -2.2, E], [at(12) + 1, 0.0, -0.9, face(0, -0.9, 1.2, -0.2)], [end(12) + 1, 0.0, -0.9, face(0, -0.9, 1.2, -0.2)], [end(12) + 4, -1.8, -2.4, E]], do: [[0, "listen"], [at(12), "offer"], [end(12) + 0.5, "listen"]] },
      three: { ...folk(4), sings: ["chorus"], line: [5, 13, 15], go: [[0, -2.8, 0.8, E], [at(13) - 1, -2.8, 0.8, E], [at(13) + 1, 0.1, 0.3, face(0.1, 0.3, 1.2, -0.2)], [end(13) + 1.5, 0.1, 0.3, face(0.1, 0.3, 1.2, -0.2)], [end(13) + 5, -2.4, 1.0, E]], do: [[0, "listen"], [at(13), "offer"], [end(13) + 1, "listen"]] },
    },
    shots: [[0, "wide"], [at(5) - 1, "all"], [at(7), "near", "old"], [at(11), "pair", "old", "one"], [at(12), "pair", "old", "two"], [at(13), "pair", "old", "three"], [at(14), "close", "old"], [at(17), "wide"], [at(20), "close", "old"]],
  }),
  2: ({ at, end, all, beat }) => ({
    sail: 1, props: {},
    cast: {
      du: { body: BODY.child, age: 20, wearing: WEAR.child, feels: [[0, "glad"], [at(5), "lost"], [at(7), "glad"], [at(17), "afraid"], [at(19), "glad"], [at(21), "lost"]], sings: ["du"], far: ["far"], go: [[0, -1.9, -0.9, 0.9], [at(15), 1.2, 0.5, 0.9], [end(16) + 2, 1.2, 0.5, 0.9], [at(17), 1.5, 0.7, 1.1], [at(19), 1.4, 0.6, 1.1], [at(20), -0.2, -0.4, 0.9 + N], [all, -2.4, -1.8, 0.9 + N]], do: [[0, "scull", { beat: beat * 4, side: "R" }], [at(15) - 1, "stand"], [at(17) - 0.6, "sing", { figures: [[0, "farewell", "R", 1.4]], big: 1 }], [at(19), "stand"], [at(20) - 1.5, "scull", { beat: beat * 4, side: "R" }]] },
      old: { body: BODY.old, age: 97, wearing: WEAR.found, feels: [[0, "tender"], [at(10), "sad"], [at(15), "tender"]], sings: ["old"], go: [[0, -0.7, 0.05, 0.9], [at(15), 2.4, 1.4, 0.9], [end(16), 2.4, 1.4, 0.9 + N], [end(16) + 0.3, 2.4, 1.4, 0.9 + N], [at(17) - 1, 7.4, 3.2, 1.2], [at(18) + 2, 13.4, 4.2, 1.2]], do: [[0, "aboard", { beat: beat * 4, seat: 0.24 }], [at(15) - 1, "stand"], [at(16), "hands", { hold: "du" }], [end(16) + 0.3, "walk"]], here: [0, at(18) + 2] },
    },
    shots: [[0, "wide"], [at(2), "pair", "old", "du"], [at(5), "close", "du"], [at(8), "pair", "old", "du"], [at(10), "close", "old"], [at(11), "pair", "du", "old"], [at(15), "pair", "old", "du"], [end(16) + 1, "wide"], [at(17), "close", "du"], [at(19), "near", "du"], [at(21), "wide"]],
  }),
  3: ({ at, end, all, beat }) => ({
    sail: 4, props: {},
    cast: {
      du: { body: BODY.girl, age: 20, wearing: WEAR.girl, feels: [[0, "dry"], [at(12), "glad"], [at(18), "cold"], [at(19), "lost"], [at(22), "tender"]], sings: ["du"], go: [[0, -2.6, -2.2, 0.7], [at(1), -2.6, -2.2, 0.7], [at(5) + 1, 1.0, 1.0, 0.7], [at(6), -2.2, -1.8, 0.7], [at(7), -1.0, -0.8, 0.7], [at(9), 0.2, 0.2, 0.7], [at(11), -2.2, -1.8, 0.7], [at(12), 0.9, 0.7, 0.8], [all, 0.9, 0.7, 0.8]], do: [[0, "scull", { beat: beat * 4, side: "R" }], [at(18) - 0.5, "sing", { figures: [[0, "point", "R", 0.8], [1.6, "raise", "R", 0.8]], big: 1 }], [at(19) - 1, "stand"], [at(20), "sing", { figures: [[0, "gather", "L", 2], [at(21) - at(20), "heart", "R", 3], [at(24) - at(20), "stand", "R", 3]], big: 0.5 }]] },
      qing: { body: BODY.qing, age: 24, wearing: WEAR.dyer, feels: [[0, "glad"], [at(18) + 1, "afraid"], [at(20), "tender"]], sings: ["qing"], go: [[0, 3.6, 2.6, face(3.6, 2.6, 0, 0)], [at(18), 3.0, 2.2, face(3, 2.2, 0.9, 0.7)], [at(19) - 1.5, 1.7, 1.35, face(1.7, 1.35, 0.9, 0.7)], [all, 1.7, 1.35, face(1.7, 1.35, 0.9, 0.7)]], do: [[0, "wave", { far: true }], [at(1) + 1, "stand"], [at(6), "wave", { far: true }], [at(7), "stand"], [at(11), "wave", { far: true }], [at(12), "listen"], [at(16), "offer"], [at(18), "stand"], [at(19) - 1.2, "hands", { hold: "du" }], [at(22), "listen"]] },
      other: { ...folk(1), sings: ["chorus"], go: [[0, 3.9, -2.6, W], [at(9) - 1, 3.9, -2.6, W], [at(9) + 1.5, 0.9, -0.3, W], [end(10), 0.9, -0.3, W], [end(10) + 3, 4.6, -3.6, 1.2], [at(12) + 3, 8.6, -5, 1.2]], do: [[0, "listen"], [at(9), "offer"], [end(10), "walk"]], here: [at(6), at(12) + 3] },
    },
    shots: [[0, "wide"], [at(1), "near", "du"], [at(3), "wide"], [at(7), "pair", "du", "qing"], [at(9), "all"], [at(11), "wide"], [at(12), "pair", "du", "qing"], [at(15), "close", "qing"], [at(18), "pair", "du", "qing"], [at(19), "close", "du"], [at(22), "pair", "du", "qing"], [at(24), "close", "du"]],
  }),
  4: ({ at, end, all, beat, dance, steps }) => {
    const row = (x, z, i) => ({ go: [[0, x - 1.2, z, E], [dance[0] - 3, x - 1.2, z, E], [dance[0], x, z, E], [dance[1] + 1, x, z, E], [dance[1] + 5, x - 1.6, z * 1.25, E], [all, x - 1.6, z * 1.25, E]], do: [[0, "clap"], [at(4), "listen"], ...steps, [dance[1] + 0.2, "listen"]], sings: ["chorus"] });
    return {
      sail: 7, props: {},
      cast: {
        du: { body: BODY.bride, age: 24, wearing: WEAR.bride, feels: [[0, "glad"], [at(20), "tender"]], sings: ["du"], go: [[0, -1.6, -1.0, 1.1], [at(4) - 2, 0.6, -0.1, 1.1], [at(4), 0.9, -0.8, E], [dance[0], 0.6, -0.8, E], [dance[1] + 1, 0.6, -0.8, E], [at(20) - 1, 0.9, -0.45, face(0, -0.45, 0, 0.45)], [all, 0.9, -0.45, face(0, -0.45, 0, 0.45)]], do: [[0, "scull", { beat: beat * 4, side: "R" }], [at(4) - 1, "sing", { big: 1.1 }], [end(7) + 1, "listen"], ...steps, [dance[1] + 0.5, "vow", { hold: "qing" }], [end(21) - 4, "embrace", { hold: "qing" }]] },
        qing: { body: BODY.groom, age: 26, wearing: WEAR.groom, feels: [[0, "tender"], [at(12), "glad"], [at(20), "tender"]], sings: ["qing"], go: [[0, -0.5, -0.4, 1.1], [at(4) - 2, 1.7, 0.5, 1.1], [at(8), 0.9, 0.8, E], [dance[0], 0.6, 0.8, E], [dance[1] + 1, 0.6, 0.8, E], [at(20) - 1, 0.9, 0.45, N], [all, 0.9, 0.45, N]], do: [[0, "aboard", { beat: beat * 4, seat: 0.24 }], [at(4) - 2, "listen"], [at(8) - 0.5, "sing", { figures: [[0, "gather", "R"], [at(9) - at(8), "raise", "R", 2], [at(10) - at(8), "point", "L", 3], [at(11) - at(8), "heart", "R", 3]], big: 0.9 }], ...steps, [dance[1] + 0.5, "vow", { hold: "du" }], [end(21) - 4, "embrace", { hold: "du" }]] },
        a: { ...folk(0), ...row(-1.2, -2.3) }, b: { ...folk(1), ...row(-1.6, 0) }, c: { ...folk(2), ...row(-1.2, 2.3) }, d: { ...folk(4), ...row(0.6, -2.4) }, e: { ...folk(3), ...row(0.6, 2.4) },
      },
      shots: [[0, "wide"], [at(2), "all"], [at(4), "near", "du"], [at(6), "close", "du"], [at(8), "near", "qing"], [at(10), "pair", "du", "qing"], [dance[0], "all"], [dance[0] + 14, "wide"], [dance[0] + 26, "near", "du", "qing"], [dance[0] + 38, "all"], [dance[1] + 1, "pair", "du", "qing"], [at(21), "close", "qing", "du"]],
    };
  },
  5: ({ at, end, all }) => ({
    sail: 9, props: { lamp: [1.35, 0, [[0, 0.75], [at(12) - 4, 0.45], [at(12) + 2.5, 0.42], [at(12) + 3.6, 1.15], [all, 0.95]]] },
    cast: {
      du: { body: BODY.woman, age: 33, wearing: WEAR.lamp, feels: [[0, "calm"], [at(7), "dry"], [at(12), "tender"]], sings: ["du"], go: [[0, 0.6, -0.75, 0.95], [all, 0.6, -0.75, 0.95]], do: [[0, "sew"], [at(18), "sit", { ...sew }]] },
      qing: { body: BODY.qing, age: 37, wearing: WEAR.shoe, feels: [[0, "calm"], [at(10), "glad"], [at(13), "lost"], [at(16), "tender"]], sings: ["qing"], go: [[0, 0.6, 0.75, 2.2], [all, 0.6, 0.75, 2.2]], do: [[0, "sew"], [at(18), "sit", { ...sew }]] },
    },
    shots: [[0, "wide"], [at(0), "pair", "du", "qing"], [at(2), "close", "du"], [at(4), "pair", "du", "qing"], [at(9), "close", "du"], [at(10), "close", "qing"], [at(12), "near", "du"], [at(13), "pair", "du", "qing"], [at(16), "close", "du"], [at(17), "pair", "qing", "du"], [at(18), "wide"]],
  }),
  6: ({ at, end, all, beat }) => ({
    sail: 9, torn: true, props: { boat: [[0, 26, 3], [at(8), 17.2, -2], [at(12), 17.4, -2], [at(14), 44, -20], [at(18), 60, -34], [end(19), 34, -13], [at(20) + 1, 17.4, -3.6], [all, 17.1, -3.3]] },
    cast: {
      du: { body: BODY.woman, age: 40, wearing: WEAR.storm, feels: [[0, "afraid"], [at(14), "lost"], [at(15), "afraid"], [at(20), "sad"]], sings: ["du"], far: ["far"], go: [[0, 0.6, -1.0, 1.0], [at(8), 1.2, -0.6, 1.0], [at(12), 1.4, -0.5, 1.1], [at(12) + 1.6, 3.6, -0.9, 1.7], [all, 3.6, -0.9, 1.7]], do: [[0, "scull", { beat: beat * 4, side: "R" }], [at(8) - 1, "lift", {}], [at(8) - 0.8, "offer"], [at(10), "sing", { figures: [[0, "raise", "R", 0.8]], big: 1.2 }], [at(12), "run"], [at(12) + 1.6, "sing", { figures: [[0, "farewell", "R", 1.4]], big: 1.2 }], [at(13), "stand"], [at(15) - 1, "sing", { figures: [[0, "point", "R", 1.4], [at(17) - at(15), "sky", "L", 2], [at(18) - at(15), "farewell", "R", 2]], big: 1.3 }], [at(20), "stand"], [at(21), "kneel"]] },
      qing: { body: BODY.qing, age: 45, wearing: WEAR.dyer, feels: [[0, "afraid"], [at(11), "tender"]], sings: ["qing"], go: [[0, -1.4, 1.4, E], [at(9), 1.0, 1.4, E], [at(11), 1.6, 0.9, 1.3], [end(11), 1.6, 0.9, 1.3], [end(11) + 5, 11.8, -1.2, 1.7]], do: [[0, "listen"], [end(11), "run"]], here: [0, end(11) + 5] },
      a: { ...folk(0), sings: ["chorus"], go: [[0, -1.8, -2.6, E], [all, -1.8, -2.6, E]], do: [[0, "stand"], [at(13), "listen"]] },
      b: { ...folk(1), sings: ["chorus"], go: [[0, -2.4, 0.4, E], [all, -2.4, 0.4, E]], do: [[0, "stand"], [at(13), "listen"]] },
      c: { ...folk(2), sings: ["chorus"], go: [[0, -1.6, 2.9, E], [all, -1.6, 2.9, E]], do: [[0, "stand"], [at(13), "listen"]] },
    },
    shots: [[0, "wide"], [at(3), "all"], [at(6), "near", "du"], [at(8), "pair", "du", "qing"], [at(11), "close", "qing"], [at(12), "near", "du"], [at(13), "wide"], [at(14), "close", "du"], [at(15), "near", "du"], [at(16), "all"], [at(17), "near", "du"], [at(19), "wide"], [at(21), "close", "du"]],
  }),
  7: ({ at, end, all }) => ({
    sail: 9, props: { basin: [1.15, -0.05] },
    cast: { du: { body: BODY.widow, age: 49, wearing: WEAR.washing, feels: [[0, "sad"], [at(5), "lost"], [at(8), "cold"], [at(10), "afraid"], [at(11), "sad"], [at(13), "tender"]], sings: ["du"], go: [[0, 0.55, -0.05, E], [all, 0.55, -0.05, E]], do: [[0, "sing", { low: "knees", figures: [[0, "gather", "R"], [at(4), "heart", "L", 3], [at(6), "gather", "R", 3], [at(8), "point", "R", 3], [at(10), "sky", "R", 3], [at(11), "gather", "L", 3], [at(13), "tears", "R", 3], [at(15), "heart", "R", 4]], big: 0.8 }]] } },
    shots: [[0, "wide"], [at(0), "near", "du"], [at(4), "close", "du"], [at(8), "near", "du"], [at(10), "close", "du"], [end(12) + 1, "wide"], [at(13), "close", "du"], [all - 8, "near", "du"]],
  }),
  8: ({ at, end, all }) => ({
    sail: 11, props: {},
    cast: {
      du: { body: BODY.elder, age: 57, wearing: WEAR.keeping, feels: [[0, "cold"], [at(12), "dry"], [at(14), "sad"], [at(16), "dry"], [at(18), "sad"]], sings: ["du"], go: [[0, 0.7, -1.0, 0.9], [at(19) - 6, 0.7, -1.0, 0.9], [at(19), 1.6, -0.6, 1.2], [all, 1.6, -0.6, 1.2]], do: [[0, "sew"], [at(17) - 2, "stand"], [at(20) - 1, "sing", { figures: [[0, "farewell", "R", 1.5], [at(21) - at(20), "gather", "R", 3]], big: 0.8 }]] },
      man: { body: BODY.man, age: 25, wearing: WEAR.leaving, feels: [[0, "afraid"], [at(10), "cold"], [at(11), "sad"], [at(19), "tender"]], sings: ["xiaoman"], go: [[0, 1.0, 1.5, face(1, 1.5, 0.7, -1)], [at(15), 1.2, 0.7, face(1.2, 0.7, 0.7, -1)], [end(18), 1.2, 0.5, face(1.2, 0.5, 0.7, -1)], [end(18) + 1, 1.4, 0.7, 1.3], [at(19), 8.4, 2.4, 1.3], [end(19) + 0.6, 8.6, 2.4, 1.3 + N], [all, 14.6, 3.4, 1.4]], do: [[0, "talk"], [at(10), "sing", { figures: [[0, "raise", "R", 0.8], [3, "stand", "R", 1.5]], big: 1 }], [at(11), "listen"], [end(18) + 1, "walk"], [at(19) - 0.4, "wave", { far: true }], [end(19) + 1.5, "walk"]] },
    },
    shots: [[0, "wide"], [at(0), "pair", "man", "du"], [at(4), "near", "man"], [at(6), "close", "du"], [at(8), "pair", "man", "du"], [at(10), "close", "man"], [at(11), "close", "du"], [at(12), "pair", "du", "man"], [at(14), "close", "du"], [at(15), "pair", "du", "man"], [at(18), "close", "du"], [end(18) + 1, "wide"], [at(20), "near", "du"], [at(21), "close", "du"], [all - 7, "wide"]],
  }),
  9: ({ at, end, all, beat, dance, steps }) => {
    const payer = (i, x, z, k, rx, rz) => ({ ...folk(i), sings: ["chorus"], line: [k, 11, 12, 13, 14, 15, 16, 17, 18, ...(i === 4 ? [19] : [])], go: [[0, x, z, face(x, z, 0, 0)], [at(k) - 1.2, x, z, face(x, z, 0, 0)], [at(k) + 0.6, x * 0.45 + 0.35, z * 0.45, face(x * 0.45, z * 0.45, 0, 0)], [end(k) + 0.4, x * 0.45 + 0.35, z * 0.45, face(x * 0.45, z * 0.45, 0, 0)], [end(k) + 2.6, x, z, face(x, z, 0, 0)], [dance[0] - 3, x, z, E], [dance[0], rx, rz, E], [dance[1] + 1, rx, rz, E], [dance[1] + 5, x, z, face(x, z, 0, 0)], [all, x, z, face(x, z, 0, 0)]], do: [[0, "stand"], [at(k), "offer"], [end(k) + 0.4, "stand"], [at(8), "listen"], ...steps, [dance[1] + 0.2, "listen"]] });
    return {
      sail: 15, grows: [[at(2), 11], [at(3), 12], [at(4), 13], [at(5), 14], [at(6), 15]], from: 11, props: {},
      cast: {
        du: { body: BODY.elder, age: 64, wearing: WEAR.fare, feels: [[0, "glad"], [at(8), "tender"], [at(11), "glad"], [at(20), "dry"], [at(21), "tender"]], sings: ["du"], go: [[0, 0, 0, E], [dance[0] - 3, 0, 0, E], [dance[0], 0.9, 0, E], [dance[1] + 1, 0.9, 0, E], [at(21) - 2, 0.9, 0, E], [at(21), -0.6, 0.9, -0.95], [all, -0.6, 0.9, -0.95]], do: [[0, "scull", { beat: beat * 4, side: "R" }], [at(7) - 0.4, "sing", { big: 1 }], ...steps, [dance[1] + 0.2, "sing", { figures: [[0, "stand", "R", 2], [at(21) - dance[1], "sky", "R", 3]], big: 0.9 }]] },
        a: payer(0, 1.4, -2.9, 2, -0.8, -2.4), b: payer(2, 2.4, 2.4, 3, 0.9, 1.7), c: payer(4, -0.4, 3.2, 4, -0.8, 2.4), d: payer(3, -2.2, -2.4, 5, 0.9, -1.7), e: payer(5, -2.6, 1.6, 6, -1.4, 0),
      },
      shots: [[0, "wide"], [at(1), "near", "du"], [at(2), "pair", "du", "a"], [at(3), "pair", "du", "b"], [at(4), "near", "c"], [at(5), "pair", "du", "d"], [at(6), "near", "e"], [at(7), "near", "du"], [at(10), "all"], [dance[0], "all"], [dance[0] + 14, "wide"], [dance[0] + 28, "all"], [dance[1] + 1, "pair", "c", "du"], [at(20), "close", "du"], [at(21), "wide"]],
    };
  },
  10: ({ at, end, all }) => ({
    sail: 15, props: { lamp: [1.35, 0, [[0, 0.6], [at(3), 0.5], [at(8), 0.75], [at(13), 0.55], [all, 0.7]]] },
    cast: { du: { body: BODY.old, age: 73, wearing: WEAR.forgetting, feels: [[0, "lost"], [at(4), "tender"], [at(9), "sad"], [at(12), "lost"], [at(14), "tender"], [at(17), "lost"]], sings: ["du"], go: [[0, 0.6, -0.75, 0.95], [all, 0.6, -0.75, 0.95]], do: [[0, "sing", { low: "heels", figures: [[0, "gather", "R"], [at(2), "point", "R", 3], [at(4), "gather", "L", 3], [at(6), "shade", "R", 4], [at(9), "heart", "R", 3], [at(11), "raise", "L", 4], [at(15), "heart", "L", 4], [at(17), "gather", "R", 4]], big: 0.55 }]] } },
    shots: [[0, "wide"], [at(0), "near", "du"], [at(2), "close", "du"], [at(6), "near", "du"], [at(9), "close", "du"], [at(11), "near", "du"], [at(13), "close", "du"], [at(17), "wide"], [at(18), "close", "du"]],
  }),
  11: ({ at, end, all, beat }) => ({
    sail: 15, props: {},
    cast: {
      du: { body: BODY.old, age: 80, wearing: WEAR.forgetting, feels: [[0, "calm"], [at(8), "tender"], [at(15), "lost"], [at(17), "tender"]], sings: ["du", "all"], go: [[0, -2.8, -2.0, 0.8], [at(1), -2.8, -2.0, 0.8], [at(2), 1.6, 1.4, 0.8], [end(5) + 1, 1.6, 1.4, 0.8 + N], [at(10) + 5, -0.4, -0.4, 0.8 + N], [at(17), -0.8, -0.9, 0.8 + N], [at(17) + 2, -0.8, -0.9, 0.3], [all, -0.8, -0.9, 0.3]], do: [[0, "scull", { beat: beat * 4, side: "R" }], [end(10), "stand"], [at(13), "sing", { figures: [[0, "gather", "R"], [at(17) - at(13), "heart", "R", 3]], big: 0.5 }], [at(18) - 1, "hands", { hold: "man" }]] },
      man: { body: { ...BODY.man, ornament: "none", hair: "low knot" }, age: 50, wearing: WEAR.home, feels: [[0, "calm"], [at(3), "tender"], [at(4), "sad"], [at(11), "tender"], [at(15), "sad"], [at(19), "tender"]], sings: ["xiaoman", "all"], go: [[0, 3.7, 2.6, face(3.7, 2.6, 0, 0)], [at(2) + 2, 3.2, 2.5, face(3.2, 2.5, 1.6, 1.4)], [at(6) - 1.5, 1.2, 0.4, 0.8 + N], [at(10) + 5, -0.9, -1.6, 0.8], [at(17), -0.7, -0.1, N], [all, -0.7, -0.1, N]], do: [[0, "wave", { far: true }], [at(1), "stand"], [at(6) - 1, "aboard", { beat: beat * 4, seat: 0.24 }], [end(14), "listen"], [at(18) - 1, "hands", { hold: "du" }]] },
    },
    shots: [[0, "wide"], [at(1), "near", "du"], [at(2), "pair", "du", "man"], [at(3), "close", "man"], [at(4), "close", "du"], [at(6), "wide"], [at(7), "pair", "man", "du"], [at(10), "close", "du"], [at(11), "close", "man"], [at(13), "pair", "du", "man"], [at(15), "close", "man"], [at(17), "close", "du"], [at(18), "pair", "du", "man"], [at(19), "close", "man"]],
  }),
  12: ({ at, end, all }) => ({
    sail: 15, from: 15, grows: [[at(5), 12], [at(6), 9], [at(7), 6], [at(8), 4], [at(9), 3], [at(14), 1]], props: { boat: [[at(18) - 20, 60, -30], [all + 1, 17.4, -4.4]] },
    cast: {
      du: { body: BODY.old, age: 88, wearing: WEAR.found, feels: [[0, "calm"], [at(5), "tender"], [at(10), "lost"], [at(12), "sad"], [at(13), "tender"], [at(18), "glad"]], sings: ["du", "all"], go: [[0, -1.6, 1.4, -0.6], [at(5) - 3, -1.2, 1.2, 0.4], [at(5), 0.2, 0.2, E], [at(16), 0.2, 0.2, E], [at(18), 1.4, -0.4, 1.7], [all, 1.4, -0.4, 1.7]], do: [[0, "stand"], [at(2), "listen"], [at(5), "gift", { gives: true, hold: "a" }], [at(6), "gift", { gives: true, hold: "b" }], [at(7), "stand"], [at(10), "sing", { figures: [[0, "gather", "R"], [at(12) - at(10), "heart", "R", 3], [at(14) - at(10), "moon", "L", 3], [end(15) - at(10), "stand", "R", 2], [at(18) - at(10), "point", "R", 2], [at(20) - at(10), "farewell", "R", 2]], big: 0.8 }]] },
      man: { body: { ...BODY.man, ornament: "none", hair: "low knot" }, age: 57, wearing: WEAR.home, feels: [[0, "lost"], [at(5), "tender"], [at(11), "sad"], [at(14), "tender"]], sings: ["xiaoman", "all"], go: [[0, -0.4, 2.2, W], [at(9) - 2, -0.2, 1.6, face(-0.2, 1.6, 0.2, 0.2)], [all, 0.0, 1.3, face(0, 1.3, 1, 0)]], do: [[0, "talk"], [at(5), "listen"], [at(9), "offer"], [at(11), "listen"], [at(20), "wave", { far: true }]] },
      a: { ...folk(0), sings: ["chorus", "all"], line: [7, 15, 20], go: [[0, -1.8, -2.8, E], [at(5) - 1, 1.3, -0.4, face(1.3, -0.4, 0.2, 0.2)], [at(6) - 1, 1.3, -0.4, face(1.3, -0.4, 0.2, 0.2)], [at(7) + 1, 0.9, -2.6, 1.2], [all, 0.9, -2.6, 1.2]], do: [[0, "listen"], [at(5), "gift", { hold: "du" }], [at(6) - 0.6, "listen"], [at(20), "wave", { far: true }]] },
      b: { ...folk(4), sings: ["chorus", "all"], line: [8, 15, 20], go: [[0, -2.4, -0.6, E], [at(6) - 1, 1.2, 0.8, face(1.2, 0.8, 0.2, 0.2)], [at(7) - 0.5, 1.2, 0.8, face(1.2, 0.8, 0.2, 0.2)], [at(8) + 1, 1.2, 2.7, 1.9], [all, 1.2, 2.7, 1.9]], do: [[0, "listen"], [at(6), "gift", { hold: "du" }], [at(7) - 0.6, "listen"], [at(20), "wave", { far: true }]] },
      c: { ...folk(1), sings: ["all"], go: [[0, -1.4, -1.7, E], [all, -1.2, -1.5, E]], do: [[0, "listen"], [at(20), "wave", { far: true }]] },
    },
    shots: [[0, "wide"], [at(1), "pair", "du", "man"], [at(5), "all"], [at(6), "near", "du"], [at(7), "all"], [at(9), "near", "man"], [at(10), "close", "du"], [at(11), "pair", "man", "du"], [at(12), "close", "du"], [at(14), "all"], [at(16), "wide"], [at(17), "pair", "man", "du"], [at(18), "close", "du"], [at(20), "wide"]],
  }),
};
