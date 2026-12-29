// Which people everybody's drawn as: "new" (web/people-new) or "old" (web/people, till 24 December 2026). There's one switch for it all, "people" (src/keeper.js): the page is told in its
// own head (src/index.js, front), photographs and agents' eyes are opened with it, and what's said of it on kept pages, on /about and to whoever comes back goes by it too. This is what it is till somebody has pressed it.
export const PEOPLE = "desk";
/** What the switch can say. half: the new ones on half of computers, by a coin each browser tosses once and keeps, and the ones before on the rest, on phones and tablets, in photographs and in agents' eyes: so that the two
 *  can be held against each other at the same hours (src/half.js). desk: the new ones on computers, in photographs and in agents' eyes, and the ones before on phones and tablets: the first step of the change, or where it stays if phones can't hold them. */
export const WAYS = ["old", "half", "desk", "new"];
/** Which a device draws. held: a phone or a tablet, whose pages can die for want of memory (web/world/far.js). side: which its coin gave it, "new" or "old", if it has one. */
export const drawnOn = (way, held, side) => (way === "desk" ? (held ? "old" : "new") : way === "half" ? (!held && side === "new" ? "new" : "old") : way);
/** Whether there's something to choose in the Menu (web/ui/faces.js): on any device, phones too, since one that can't hold the new goes back by itself. Not while the switch says "old", whatever's been chosen: that's how the new ones are taken away from everybody if something's wrong with them. */
export const either = (way) => way !== "old";
