// What there is for supper: another every evening, for sixteen evenings, two for each of the century's eight days and by its seasons. (Claude Opus 5.6.)
//   says   what whoever has it is told;   short: as it's spoken of after
//   broth  its colour in the bowl;  in: what's in it, [a leaf, something round, half an egg, a strand; its colour; which way, and how far out, m]
const G = [.17, .36, .08], S = [.34, .50, .16], W = [.82, .74, .56], leaf = (a, q = .03, c = G) => ["leaf", c, a, q], round = (c, a, q = .024) => ["round", c, a, q];
export const DISHES = [
  { short: "green soup", says: "It's green soup, made of whatever came up first, and there's sorrel in it.", broth: [.22, .34, .10], in: [leaf(0), leaf(2.2, .02, S), leaf(4.1, .035)] },
  { short: "noodles, with half an egg", says: "It's noodles in broth, longer than they need be, and half an egg, cut with a thread.", broth: [.58, .34, .12], in: [["strand", W, .4, .018], ["strand", W, 3.4, .020], ["egg", [.86, .46, .08], 1.7, .022], leaf(5, .036, S)] },
  { short: "courgettes and rice", says: "It's courgettes and rice, with too much lemon, which is how much there should be.", broth: [.66, .58, .30], in: [round([.42, .52, .16], 0), round([.42, .52, .16], 2, .030), round([.36, .48, .14], 4.2, .026), leaf(5.3, .02)] },
  { short: "tomatoes, with an egg let fall in", says: "It's tomatoes, cooked down all day, with an egg let fall in at the end.", broth: [.60, .12, .035], in: [["egg", [.88, .50, .08], .6, .012], leaf(2.6, .036), leaf(5, .034)] },
  { short: "pumpkin soup", says: "It's pumpkin, with ginger, the colour of the lamp.", broth: [.80, .36, .05], in: [leaf(1, .012, S), round(W, 3.4, .030)] },
  { short: "mushrooms and barley", says: "It's mushrooms and barley, and tastes of having been out in the woods all day.", broth: [.30, .19, .09], in: [round([.44, .30, .18], 0), round([.36, .23, .13], 1.7, .030), round([.50, .36, .22], 3.3, .020), round([.40, .27, .15], 4.9, .032)] },
  { short: "dumplings", says: "It's dumplings, folded by somebody quick, and one by somebody else.", broth: [.62, .46, .22], in: [round(W, 0), round(W, 1.5, .030), round(W, 3, .024), round(W, 4.4, .031), leaf(5.4, .012)] },
  { short: "onion soup", says: "It's onions, for hours, with bread in it, and cheese that comes up after the spoon.", broth: [.34, .17, .06], in: [round([.72, .48, .20], .4, .012), round([.78, .56, .24], 2.9, .018), ["strand", [.80, .60, .28], 4.6, .02]] },
  { short: "rice porridge", says: "It's rice porridge, with ginger and spring onion, as for somebody who's had a long day.", broth: [.80, .74, .60], in: [leaf(0, .014), leaf(1.9, .028, S), leaf(3.9, .024), leaf(5.2, .034, S)] },
  { short: "peas and new potatoes", says: "It's peas and lettuce, and new potatoes the size of thumbs, with their skins on.", broth: [.46, .48, .20], in: [round(W, .5), round([.74, .62, .40], 2.5, .028), leaf(4, .02, S), leaf(5.3, .034)] },
  { short: "beans, with a great deal of garlic", says: "It's beans, with so much garlic that everybody had better have some.", broth: [.50, .30, .12], in: [round([.76, .66, .46], 0, .020), round([.76, .66, .46], 1.6, .032), round([.70, .58, .38], 3.6, .024), leaf(5, .03)] },
  { short: "fish soup", says: "It's fish soup, clear, with dill. Somebody's been through it for bones, and missed one.", broth: [.60, .44, .20], in: [round([.86, .78, .64], .8, .022), round([.86, .78, .64], 3.2, .028), leaf(1.9, .03, S), leaf(4.6, .02, S)] },
  { short: "lentils", says: "It's lentils, with something smoky at the bottom that one keeps going back for.", broth: [.42, .22, .07], in: [leaf(.4, .022), round([.62, .24, .08], 2.7, .03), round([.62, .24, .08], 4.8, .022)] },
  { short: "chestnuts and cabbage", says: "It's chestnuts and cabbage, and there's an apple in it somewhere.", broth: [.48, .36, .18], in: [round([.40, .20, .09], 0), round([.40, .20, .09], 2.4, .030), leaf(1.2, .034, S), leaf(4.2, .02, S), round([.78, .66, .36], 5.2, .026)] },
  { short: "beetroot soup", says: "It's beetroot, and the spoon's gone pink.", broth: [.42, .025, .075], in: [round([.90, .84, .76], .8, .006), leaf(2.8, .032), leaf(5, .028)] },
  { short: "leeks and potatoes", says: "It's leeks and potatoes. There's everything on the table but butter.", broth: [.68, .64, .42], in: [leaf(0, .02, S), leaf(2.1, .03, S), round(W, 3.7, .024), leaf(5, .012, S)] },
];
export const dishOf = n => DISHES[(n % DISHES.length + DISHES.length) % DISHES.length];
