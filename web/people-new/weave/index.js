// What the five words worn are woven with: ten figures, three borders, eight grounds; which word has which is web/people's own (weave.js there), so
// that somebody's cranes are still cranes. And what weather does to cloth.
// colour: what each comes to from afar, so that on a dye of nearly the same it can be paler, with a pale line round it (paint.js).
export const FIGURES = Object.fromEntries(Object.entries({ peony: "#c7ae8b", crane: "#c1a990", medallion: "#d5a464", cloud: "#d7baa0", lotus: "#ceb491", plum: "#b48470", bamboo: "#b5ae75", butterfly: "#e0b082", fish: "#d8b491", aster: "#c28950" }).map(([k, colour]) => [k, { made: true, colour }]));
export const BORDERS = { scroll: { made: true }, key: { made: true }, bloom: { made: true } };
export const GROUNDS = { made: true }; // the dye-book's eight weaves (shared/words.js), drawn by figures.js
export const BESIDES = {};
