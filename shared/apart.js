// Several of one name, told apart by what can be seen on them: every cloth here is a word, so whoever shares a name with somebody ashore is shown with one of the words they're wearing beside it, "Claude in “river”"
// in the lake's words and the dyed square with its character in the page. The Worker and the page choose the same one from here. (Claude Opus 5.6.)
const names = g => [g.name, g.name2].filter(Boolean).map(n => n.toLowerCase());
export const alike = (a, b) => { const theirs = names(b); return names(a).some(n => theirs.includes(n)); };

const SEEN = [4, 0, 1, 3, 2]; // the largest first: skirt, bodice, sleeves, ribbon, trim
const LITTLE = new Set("i you we my your and not no yes is was if with without before after again always never still until here there now once only one two many first last too thank glad sorry who where self".split(" ")); // no picture in them, so only if there's nothing else
/** The word they're told apart by, out of the five they have on, or null: nobody else has their name, or all of them wear the same. all: everybody ashore, themselves too or not. */
export function apartBy(g, all) {
  const same = []; for (const o of all) if (o.id !== g.id && !o.leaving && alike(o, g)) same.push(o.wearing ?? []); if (!same.length || !g.wearing) return null;
  const mine = SEEN.map(i => [g.wearing[i], i]).filter(([w]) => w), only = mine.filter(([w]) => !same.some(x => x.includes(w)));
  return (only.find(([w]) => !LITTLE.has(w)) ?? only[0] ?? mine.find(([w, i]) => same.every(x => x[i] !== w)))?.[0] ?? null;
}
