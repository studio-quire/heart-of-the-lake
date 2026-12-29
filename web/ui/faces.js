// Which of the two ways everybody's drawn in here (world/folk.js), for whoever likes one of them better: a row at the foot of the Menu, where there's a choice at all (offered). Neither's said to be the better, and they're named for what one sees.
// What's chosen is fetched only then: the page is opened again, and puts back what it can (again). (Claude Opus 5.6, 27 December 2026; a guest's wish)
import { el, btn, nameOf, aList } from "./dom.js";
import { within } from "/people/sure.js";
import { offered, folk, chosen, couldnt, choose, shown, carries, openAgain } from "/world/folk.js";
import { held } from "/world/far.js";

const NAMES = { old: "Like a storybook", new: "Like a portrait" }, NEXT = { old: "Like a storybook, from the next time you open the page.", new: "Like a portrait, from the next time you open the page." };
const LOSES = "This browser lets the lake keep nothing, so opening the page again would lose who you are. It can be chosen before you step in."; // their key is on that page and nowhere else
const SAME = "The same people, drawn in two ways; the storybook came first." + (held ? " Portraits are heavier: if they're too much for this device, the storybook comes back by itself." : ""), KEPT = "Only you see the change, and it's kept on this device.", VISIT = "Only you see the change, and it's for this visit: this browser lets the lake keep nothing.";

/** What they're in the middle of, that they'd miss some seconds of; or null. */
function amidst(ui) {
  const { live, steer } = ui, me = live.me && ui.me, a = me?.act, now = live.now(); if (!me) return null;
  if (ui.taken) return "You're in a ceremony just now, or on your way to one.";
  if (ui.place.hallNow.flight && ui.guests.mine?.aboard) return "You're on the hall, and it's in the air.";
  if (ui.meets) return "You've just agreed to something with somebody.";
  const by = (a?.with ?? a?.tied ?? []).filter(id => id !== me.id).map(id => live.guests.get(id)).filter(Boolean); if (by.length && a.ring === undefined) return ["You're with ", aList(by.map(nameOf)), " just now."];
  if (a?.ring !== undefined) return "You're in the dance.";
  if (steer.how === "fly") return "You're in the air.";
  return a?.until > now && a.name === "play" ? "You're playing just now." : null;
}

/** What a page opened again is to have of this one, for this or because its picture was lost (watch, world/folk.js). */
export const carried = ui => ({ as: ui.live.as, yeses: [...ui.questions.yeses].filter(([, y]) => !y.going) /* said, and waiting till they're free */, drafts: [...ui.drafts], to: ui.to, ...(ui.look && { look: { ...ui.look, chosen: ui.look.chosen && [...ui.look.chosen] } }) });
let going = false;
async function again(ui, k) {
  if (going) return; going = true; await within(Promise.allSettled([...ui.refusing.values()].map(x => x.send())), 3); // a no waits eight seconds to be taken back, and went with the page
  openAgain(k, carried(ui));
}
/** What `again` sent along, on the page that's opened: before anybody's back ashore, since the field they write in is made as they are. */
export function putBack(ui, { drafts, look }) { for (const [id, words] of drafts ?? []) ui.drafts.set(id, words); if (look) ui.look = { ...look, chosen: look.chosen && new Set(look.chosen) }; }
/** And once they are. */
export function goesOn(ui, { to, yeses }) { for (const [id, y] of yeses ?? []) if (ui.asks.has(id) && !ui.questions.yeses.has(id)) ui.questions.yeses.set(id, y); if (yeses?.length) { ui.drawAsk(); ui.questions.look(); } if (to) ui.speaking.address(to); }
export const saysSo = (ui, { faces }) => ui.note(faces !== folk ? "They couldn't be drawn that way here, so everybody is as they were." : faces === "old" ? "Everybody is drawn like a storybook here now." : "Everybody is drawn like a portrait here now.");

/** The row, or null where there's nothing to choose. */
export function faces(ui) {
  if (!offered) return null; shown(); const later = () => chosen() && chosen() !== folk && !couldnt();
  const says = el("small", { class: "soft", id: "facessay" }), way = el("div", { class: "row mid" }), row = el("div", { class: "row faces", role: "group", "aria-label": "Faces", "aria-describedby": "facessay" }, el("span", { "aria-hidden": "true" }, "Faces"), ...["old", "new"].map(k => el("button", { type: "button", class: "btn", "aria-pressed": String(k === folk), onclick: () => press(k) }, NAMES[k])), says, way);
  const tell = (words, ...buttons) => { says.replaceChildren(...[words].flat()); way.replaceChildren(...buttons); way.hidden = !buttons.length; };
  const usual = () => tell(!carries() ? ui.live.as ? LOSES : `${SAME} ${VISIT}` : later() ? NEXT[chosen()] : couldnt() ? "The same people, drawn in two ways. This device couldn't hold the portraits, so it has the storybook. You can try them once more: if it can't, it goes back by itself." : `${SAME} ${KEPT}`);
  const answer = (words, ...buttons) => { tell(words, ...buttons); ui.listening.say(...[words].flat()); };
  const press = k => {
    if (k === folk && !ui.live.as && !carries()) return; if (k === folk && carries()) { choose(k); return answer("It stays so, on this device."); }
    if (ui.live.as && !carries()) return answer(LOSES);
    const mid = amidst(ui); if (!mid) { choose(k); return again(ui, k); }
    answer([...[mid].flat(), " The page has to open again for this, and you'd miss some seconds."], btn(null, "Do it now", () => { choose(k); again(ui, k); }), btn(null, "The next time I open the page", () => { choose(k); ui.keeps(row, usual); ui.listening.say(says.textContent); }));
  };
  usual(); return row;
}
