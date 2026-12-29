// Who sees far-off people as themselves (web/world/figures.js), with fewer whole bodies on a phone for it, and not as pegs: a switch of the keeper's (src/keeper.js), told to the page in its own
// head (src/index.js, front), so for whoever opens it from then on. A device without them has what it had before them, all of it.
/** What the switch can say. desk: computers, photographs and agents' eyes, and no phone or tablet. */
export const REACH = ["none", "desk", "all"];
/** What it says till somebody has pressed it. */
export const FIGURES = "desk";
/** Whether a device has them. held: a phone or a tablet, whose pages can die for want of memory (web/world/far.js). */
export const figured = (reach, held) => reach === "all" || reach === "desk" && !held;
