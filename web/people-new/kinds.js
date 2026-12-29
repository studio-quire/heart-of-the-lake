// What a point is made of, by number: the shader chooses its paint by it (K_skin and so on there), and each ten belongs to one part's builder.
// Some are here before anything's made of them, so that nobody need edit this file to begin; a kind nobody has painted yet comes out as plain dyed silk.
export const KIND = {
  // faces/: 0 to 6 are written in parts/head.bin. bare: the skin of legs and feet
  skin: 0, eye: 1, mouth: 2, teeth: 3, lash: 4, rim: 5, ear: 6, hand: 7, bare: 8,
  // hair/
  hair: 10, beard: 11,
  // jewels/: what's worn in hair and ears, at the throat, on fingers
  gold: 20, card: 21, petal: 22, pearl: 23, gem: 24, jade: 25, twig: 26, leaf: 27, bow: 28, veil: 29,
  // clothes/
  linen: 30, skirt: 31, robe: 32, sleeve: 33, cape: 34, band: 35, ribbon: 36, pleat: 37, over: 38, shoe: 39, lining: 40, sash: 41, crossed: 42, collar: 43,
  trousers: 44, boot: 45, cuff: 46, cloak: 47, hood: 48, shawl: 49, water: 50, apron: 51, clouds: 52, jacket: 53, hem: 54,
};
/** Which of the three paints a kind is laid on with (paint.js): each is a shader of its own. */
export const PARTS = ["flesh", "worn", "cloth"], partOf = (kind) => (kind < 10 ? 0 : kind < 30 ? 1 : 2);
export const NET = { skirt: 1, cape: 2, hair: 3, shawl: 4, sleeveL: 5, sleeveR: 6, waterL: 7, waterR: 8 };
/** What has no edges of its own for the third distance, and is drawn there as it is from afar. */
export const PLAIN = new Set(["skin", "eye", "mouth", "teeth", "lash", "rim", "ear", "hand", "beard", "card", "petal", "pearl", "gem", "jade", "twig", "leaf"].map((k) => KIND[k]));
/** For the shaders. */
export const DEFINES = Object.entries(KIND).map(([k, n]) => `#define K_${k} ${n}`).join("\n") + "\n";
