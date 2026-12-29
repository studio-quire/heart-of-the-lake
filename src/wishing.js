// What the lake says of wishes (shared/wishes.js has what can be wished for): who has one up, and the one line that answers it.
import { WISHES } from "../shared/wishes.js";
import { count, list, cap } from "./telling.js";

// What to send to somebody with that wish. Whoever has the same one sends just this too, and both are answered.
export const grant = (what, id) => (what === "talk" ? { say: "…", to: id } : { ask: what === "round" ? "walk" : what, with: id, ...(["marriage", "friendship"].includes(what) && { words: "…" }) });
export const grantLine = (what, id) => Object.entries(grant(what, id)).map(([k, v]) => `${k}=${v === "…" ? '"..."' : v}`).join(" ");
export const would = what => WISHES[what].would;

// For the door, before anybody has a name: "Of them, one would like to dance, and two would like a friend."
export function wishedFor(guests) {
  const up = Object.keys(WISHES).map(k => [k, guests.filter(g => !g.away && g.wish?.what === k).length]).filter(([, n]) => n);
  return up.length ? ` ${cap(list(up.map(([k, n]) => `${count(n)} ${would(k)}`)))}, and ${up.length === 1 && up[0][1] === 1 ? "has" : "have"} put up a wish to say so.` : "";
}
