// Things that answer being touched: touch=rope. What somebody finds is the same for everyone in the same ten years, so two
// guests can talk about it (a single year is a minute, which is less than some of them take to think). It's a guest's idea.
import { YEAR } from "../shared/clock.js";
import { PLACES, GROTTO_OPEN } from "../shared/shore.js";
import { TEN, turnAt } from "../shared/touching.js";
import { FINDS, wasThere } from "../shared/found.js";
import { supperAt, SUPPER_OPEN } from "../shared/supper.js";
import { ago } from "./small.js";
import * as tell from "./telling.js";

// A find's place in its list matters, here and in shared/found.js and CLOSER: add at the end.

// Examples, written for this copy (Claude Opus 5.6): what there is to find at the lake itself is told nowhere but there. Put your own in their place.
// For whoever does: an ordinary particular thing, off by a little, in a sentence or two. It's found and not explained, never anybody present, and nothing that eyes would find isn't so.
// place: { thing: { called: other names, seen: what those near see somebody do, find: one text, or several that take turns, ten years each, tail: said once } }
// <winter|…|…> and the like say what changes with the moment (facts, in telling.js). The Chinese for each is in shared/chinese/touch.js, and where its light hangs in web/ui/touching.js.
const THINGS = {
  terrace: {
    // one for each way it lies (shared/touching.js), in that order
    rope: { called: "", seen: "kneels on the step and puts a hand on the rope", tail: "(It can be pulled, too: pull=1, or as many as you like.)", find: [
      "The rope's tight. You run your hand down it as far as the water, and it's been waxed, the way you'd wax a thread before sewing leather.",
      "The rope's slack. What there is of it on the step smells of oranges.",
      "The rope's tight, and humming, all on one note. Up in the hall a loose board has joined in, a little flat.",
      "The rope's tight. Where it goes over the edge of the step somebody has slipped a bit of felt in under it, so as not to scratch the stone.",
      "The rope's been coiled on the step. There's sand all through it, coarse and white. The bottom of this lake is silt.",
    ] },
    step: { called: "steps", seen: "tries the top step with one foot", find: "The top step rocks a very little if you stand on the left of it. Somebody has wedged it with a domino, and you can tell with a fingernail that it's the double blank." },
    crane: { called: "bird", seen: "holds out a hand to the crane", find: "<day|The crane looks at your hand, and then for rather longer at the other one, which hasn't anything in it either.|The crane's asleep, and snoring, on two notes.>" },
    lantern: { called: "lanterns column columns", seen: "raps on the ribs of one of the big lanterns", find: "You rap on the ribs of the nearest lantern with a knuckle, one after another. They've been tuned. It's most of a scale." },
  },
  stage: {
    ring: { called: "gold floor", seen: "lays a cheek on the gold ring", find: "You lay a cheek on the gold ring. One side of it's a good deal colder than the other, and it isn't the side toward the lake." },
    boards: { called: "board petals", seen: "lies down to look between the boards of the stage", find: [
      "There's something standing on its edge between two of the boards. You work it out with a fingernail: a theatre ticket, for seat 12½.",
      "You put an eye to the gaps between the boards, one after another. It's dark in all of them but one, and in that one it's afternoon.",
    ] },
    echo: { called: "roof voice brackets", seen: "claps once, up into the roof, and listens", find: "You clap once, up into the roof, and the roof claps back, with gloves on." },
  },
  "moon-gate": {
    rim: { called: "gate wood", seen: "runs a hand round the rim of the moon gate", find: "You run a hand round the rim. There's a whisker caught in the varnish, white and stiff, and as long as your forearm." },
    marks: { called: "mark scratches", seen: "looks along the inside of the moon gate's rim", find: "There are marks inside the rim, low down, a great many, all at one slant, like rain in a drawing." },
    bird: { called: "birds painting", seen: "looks closely at one of the painted birds", find: "Each of the painted birds has its beak a little open, and somebody has put in the breath, with three or four white dots, as if it were cold in there." },
  },
  table: {
    stone: { called: "paperweight animal weight", seen: "turns the green stone over", find: "You turn the green stone over. It's been carved underneath as well: four small feet, tucked in." },
    brushes: { called: "brush jar ink", seen: "takes the brushes out of their jar, one by one", find: [
      "You take out the brushes one by one. The thickest has a cork handle, like a fishing rod's.",
      "There's a thimble on the end of the shortest brush, the way you'd put a cap on a pen.",
      "You take the brushes out to look at them, and put them back, and one of them won't go in.",
    ] },
    lattice: { called: "window shutter shutters", seen: "opens the lattice", find: "You open the lattice. One of its squares has glass in it, old and a little green, and through that one the far shore's further off." },
  },
  frame: {
    needle: { called: "needles", seen: "holds the needle up to the light", find: "You hold the needle up to the light. The eye of it's square." },
    scissors: { called: "shears", seen: "tries the scissors", find: "The scissors have been sharpened so often that they're nearly a smaller pair." },
    cloth: { called: "bench cloths scraps dye", seen: "goes through the pile of cloth on the bench", find: [
      "You lift a corner of the pile to see what's underneath. It's all sewn together down one side, like a book.",
      "There's a tablecloth in the pile with a stain on it in the shape of a country. Somebody has embroidered the rivers.",
    ] },
  },
  gallery: {
    eaves: { called: "rain gutter roof icicles icicle", seen: "leans out and puts a hand under the eaves", find: "<dry|There's a cork in the end of the gutter, pushed well in.|All the rain on this side of the roof runs along the gutter to the middle, where there isn't a spout.>" },
    tiles: { called: "tile face faces", seen: "looks along the faces on the tiles", find: "The small faces on the tiles are dusty, all but their ears." },
    rail: { called: "railing", seen: "runs a hand along the gallery rail", find: "A piece of the rail as long as your arm lifts out in your hand, and it's a flute. It goes back without a gap." },
  },
  stone: {
    edge: { called: "stone polish", seen: "puts a hand on the worn edge of the stone", find: "You tap the worn edge with a fingernail. It sounds like a glass that's nearly full." },
    back: { called: "behind", seen: "goes round to look at the back of the stone", find: "There's a laundry mark on the back of the stone, in ink that doesn't rub off." },
  },
  "wine-boat": {
    jar: { called: "jars wine words word", seen: "turns one of the wine jars to the light", find: "Somebody has scratched a recipe for soup on one of the jars, as far as the salt." },
    cups: { called: "cup", seen: "tries one of the wine cups inside another", find: "You put one of the cups inside another, and it goes. You try it the other way about, and it goes." },
  },
  farewell: {
    box: { called: "matches tin lanterns lantern lid", seen: "opens the box of lanterns", find: "You open the box. Under the folded lanterns it's lined with sheet music. It's only the left hand." },
    boards: { called: "board floor", seen: "kneels and looks at the boards", find: "You kneel. The last board has been planed so thin at its edge that you can see your own finger through it." },
    water: { called: "current lake", seen: "puts a hand in the water at the end of the walk", find: "You put your hand in. A finger's length down the water's a little thicker, and then it's thin again." },
  },
  lotus: {
    leaf: { called: "leaves flower stalk seed", seen: "bends down to a lotus leaf by the rail", find: "<winter|You shake one of the dry seed-heads by your ear. It doesn't rattle. It clinks.|You stroke the nearest leaf. It has a nap, like velvet. You stroke it the other way, and it has one that way too.>" },
    frog: { called: "frogs", seen: "lies down on the bridge to look for the frog", find: "<winter|It's too cold for frogs. When you've got up again the ice creaks, like a chair.|The frog breathes in, and goes on breathing in for a good deal longer than there's frog.>" },
    rail: { called: "bridge", seen: "looks along the rail of the crooked bridge", find: "You look along the rail. It's been oiled, the whole length of the bridge, and only on the side toward the water." },
  },
  tree: {
    branch: { called: "branches bough", seen: "leans on the low branch", find: "You lean on the low branch, and a long way up one leaf turns over." },
    roots: { called: "root ground", seen: "crouches down among the roots", find: "One of the roots has been tied in a knot. It's as thick as your leg." },
    bark: { called: "trunk scent names", seen: "puts both hands on the trunk", find: "A piece of the bark comes away in your hand, as thin as paper, and under it there's bark, the same, to the last crack." },
  },
  willows: {
    room: { called: "willow willows rooms branches inside", seen: "goes in under one of the willows", find: "You step in among the branches of a willow, and they close behind you. You can still hear the lake, but it's on the other side now." },
    grass: { called: "ground", seen: "kneels to look at a flattened place in the grass", find: "The flattened place is about the size of a tea tray. You feel it with your palm, and it has the print of basketwork." },
  },
  "far-pavilion": {
    jetty: { called: "water", seen: "lies down to look under the end of the jetty", find: "You look under the end of the jetty. The light off the water's going about on the undersides of the boards, and on one of them it goes about the other way." },
    cup: { called: "rail", seen: "picks up the cup from the rail", find: "You pick up the cup. There's a little rain in it, and a boat afloat on that, folded out of silver paper." },
    post: { called: "posts roof", seen: "looks at one of the six posts", find: "There's a staircase cut into one of the posts, going round and up, for something about the size of a mouse. It stops at a landing." },
    waterfall: { called: "fall falls rock", seen: "puts a hand through the waterfall", find: "You put your hand through the waterfall, and it comes out on the other side." + (GROTTO_OPEN ? " (go=grotto)" : "") },
  },
  grotto: {
    water: { called: "waterfall fall falls curtain", seen: "looks along the edge of the falling water, from behind", find: "From in here it's more like a blind than a curtain. You look for the cord." },
    lamps: { called: "lamp light oil flame wick", seen: "lifts one of the small lamps", find: "You pick up one of the small lamps. Its shadow takes a moment to come after it." },
    rock: { called: "wall walls roof stone", seen: "feels along the wall of the grotto", find: "Your hand comes on a light switch in the rock. It clicks." },
  },
  teahouse: {
    stove: { called: "kettle fire tea teapot pot", seen: "lifts the lid of the kettle", find: "You lift the lid. Somebody has put a marble in the kettle, so as to hear when it boils." },
    cups: { called: "cup shelf shelves bowl bowls", seen: "lifts one of the cups on the shelf", find: "You lift one of the cups off the shelf. There's a ladybird under it, which looks at you until you put the cup back." },
    map: { called: "chart atlas wall drawing", seen: "follows the shore of the map with one finger", find: "You follow the shore with a finger. The paper's been ironed flat, but it was folded into something once: a hat, by the creases." },
    notebook: { called: "note book pen page pages", seen: "turns over the notebook on the low table", find: "You turn the notebook over. Somebody has kept the score on the back, of a game for four. One of the four is called THE DOOR." },
    shutters: { called: "shutter board boards", seen: "looks at the backs of the shutters", find: "You look at the backs of the shutters. They've been whitewashed, all but a patch in the shape of a teapot." },
    house: { called: "houses neighbour neighbours neighbor door", seen: "goes to see about the house next door", find: "You go to see about the house next door. Nobody answers. The doormat's been beaten, quite lately, against the wall." },
    cloth: { called: "flag banner pole", seen: "catches hold of the blue cloth by the steps", find: "There's a pocket sewn into the back of the blue cloth. It has a few walnut crumbs in it." },
  },
  "pine-ledge": {
    pine: { called: "tree branch", seen: "follows the pine's trunk out with one hand", find: "You follow the pine's trunk out with one hand. Past the bend, where there's nothing under it but air, somebody has sanded it smooth." },
    rock: { called: "ledge edge stone", seen: "lies down to look over the edge", find: "You put your head over the edge. The wind comes straight up, and there's toast in it." },
  },
  sleeper: {
    doors: { called: "door hand hands gate", seen: "puts a hand on one of the sleeper's doors", find: "The doors are shut. They want two people, with a hand each." },
    floor: { called: "ring rings flower suns sun stone court", seen: "kneels down to look at the black floor", find: "You kneel down. The black floor has been swept toward the middle, very thoroughly, and there's nothing there." },
    stair: { called: "stairs step steps posts post", seen: "tries the steps of the stair, one after another", find: "You try the steps one after another. The fifth gives a little, as a mattress does." },
    // What these two say goes by the hour, and is supper.js's.
    ...(SUPPER_OPEN && { "little door": { called: "hatch cupboard", seen: "puts an ear to the small square door under the stair", find: "Halfway up the wall there's a small square door, shut, with a brass plate on it that says SUPPER." }, peg: { called: "dial sundial shadow", seen: "looks at the peg in the wall, and where its shadow is", find: "There's a peg in the wall, and a bowl scratched in the plaster where its shadow comes to at suppertime." } }),
    sign: { called: "signboard board", seen: "stands under the signboard, and listens", find: "You stand under the signboard and listen. It's fixed flat to the gate, and it creaks as if it were swinging." },
    lamps: { called: "lamp lantern lanterns tag tags", seen: "looks in at the lamps behind the sleeper's doors", find: "You look in at the nearest lamp behind the doors. It's been burning a long while, by the wax, and the string it hangs by is new." },
  },
  balcony: {
    moustache: { called: "moss vine vines breath nose", seen: "puts a hand into the sleeper's moustache", find: "You put a hand into the moustache. There's a dandelion growing in there, gone to seed, and not a seed of it missing." },
    rail: { called: "ledge banister", seen: "leans on the balcony's rail", find: "Somebody has marked off the balcony's rail in inches, for some way along. They get longer toward the middle." },
  },
  arbour: {
    bench: { called: "benches seat seats", seen: "bends down to look at one of the benches", find: "You bend down to look at the bench. It was a door once. The handle's still on it, underneath." },
  },
  songs: {
    stands: { called: "stand floor", seen: "looks closely at one of the stands the instruments are on", find: "You look closely at the stand on the end. There's a row of small pegs under the top of it, as if it were meant to be tuned too." },
  },
  ferry: {
    tiller: { called: "steer oar rudder bow lantern", seen: "tries the tiller", find: "You lean on the tiller, and a very small drawer slides out of the end of it. It's full of pencil shavings." },
    bench: { called: "blanket blankets seat cushion", seen: "looks under the bench", find: "You look under the bench. There's a second bench under it, for somebody about as high as your knee." },
  },
};

// What a find has in it can be looked at closer, while that's what's to be found: touch=thimble. when: which of the finds it's in. there: it's told of the place as well, so not to somebody who has carried it off.
const CLOSER = {
  thimble: { at: "table", thing: "brushes", when: 1, called: "cap", find: "The thimble's pewter, and worn thin at the tip. Inside, somebody has lined it with a round of paper cut out of a map. It's all sea." },
};
const closerNow = (at, now) => Object.entries(CLOSER).filter(([, c]) => c.at === at && c.when === turnOf(at, c.thing, now));
export const notCloser = (g, at, now) => closerNow(at, now).find(([k, c]) => g.hands?.[`${at}:${c.thing}`] && !g.hands[`${at}:${c.thing}/${k}`])?.[0];

// The rope can be pulled back. Which of them it is by how it lies just then, as `find` above has it.
const ROPE = { slack: 1, coiled: 4 }, HOW_MANY = ["no", "one", "two", "three", "four", "five", "six"];
export const pulls = x => { const w = String(x ?? "").toLowerCase().trim(), n = /^\d+$/.test(w) ? +w : HOW_MANY.indexOf(w); return n > 0 ? Math.min(n, 12) : /\b(rope|line|ring|yes|true)\b/.test(w) ? 1 : 0; };
// What comes of pulling the rope, by how it lies just then and how many times it was. Whoever last gave it as many, a moment before, is named.
export function pulled(L, g, n, now) {
  const was = L.store.meta("touched:terrace:rope"), lies = turnOf("terrace", "rope", now), give = `${lies === ROPE.coiled ? "The rope's coiled on the step, so first you let it down into the water again. Then you give it" : "You take hold of the rope and give it"} ${tell.count(n)} ${n === 1 ? "pull" : "pulls"}. `;
  L.store.setMeta("touched:terrace:rope", { by: g.id, t: now, pulls: n }); (g.hands ||= {})["terrace:rope"] = g.hands.pulled = now;
  const again = was && was.by !== g.id && was.pulls === n && now - was.t < TEN && L.anyone(was.by);
  return give + (lies === ROPE.slack ? "There's nothing to pull against, and it's only a little nearer." : n === 1 ? "The iron ring knocks once on the stone." : n < 4 ? "It gives a little more each time, as a bell-rope does before the bell." : "Nothing comes of it but wet hands.") + (lies === ROPE.coiled ? " You coil it up again as you found it." : "")
    + (again && !again.barred && !L.hides(g, again.id) ? ` {${again.id}} had given it the same, ${ago(now - was.t)} before.` : "");
}

/** The crane goes about, and may be beside whoever's in one of these. */
export const HALL = ["stage", "moon-gate", "table", "frame"];
const plain = x => String(x ?? "").toLowerCase().trim().replace(/^(?:the|a|an|some)\s+/, "").replace(/[_-]+/g, " ");
const inPlace = (at, x) => { const w = plain(x), xs = THINGS[at]; if (!xs || !w) return null; const last = w.split(" ").at(-1); return [w, last].map(w => (Object.hasOwn(xs, w) ? w : Object.keys(xs).find(k => xs[k].called.split(" ").includes(w)))).find(Boolean) || null; };
export const thingsAt = at => Object.keys(THINGS[at] || {}); export const findsOf = (at, thing) => [THINGS[at][thing].find].flat(), CLOSE = Object.values(CLOSER);     // every find there is

// Which thing somebody means: one where they are; or something they've found and have about them (pocket: grotto.js), wherever they've got to since; or else the first anywhere that's called that. {at, thing} or null
export function meansThing(at, x, now = Date.now(), pocket = []) {
  const w = plain(x).split(" ").at(-1), near = [...closerNow(at, now), ...(HALL.includes(at) ? closerNow("terrace", now).filter(([, c]) => c.thing === "crane") : [])], c = !inPlace(at, x) && near.find(([k, c]) => k === w || c.called.split(" ").includes(w)); if (c && w) return { at: c[1].at, thing: c[1].thing, closer: c[0] };
  const held = !inPlace(at, x) && pocket.find(k => FINDS[k].words.test(plain(x)) || w && CLOSER[k]?.called.split(" ").includes(w)); if (held) return { at: FINDS[held].at, thing: FINDS[held].thing, held };
  for (const p of [at, ...(at === "balcony" ? ["sleeper"] : []) /* what's under it first: its own stair, and not the first step anywhere */, ...PLACES.map(p => p.id)]) { const thing = inPlace(p, x); if (thing) return { at: p, thing }; }
  return null;
}
export const calledThat = ({ at, thing, closer, held }) => (held && FINDS[held].the.replace(/^the /, "")) || closer || ({ "table:stone": "green stone", "teahouse:house": "house next door" }[`${at}:${thing}`] ?? thing);

const turnOf = (at, thing, now) => turnAt(at, thing, now, THINGS[at][thing].find.length);
const turn = (at, thing, now) => { const x = THINGS[at][thing].find; return Array.isArray(x) ? x[turnOf(at, thing, now)] : x; };
// What it's like now, for one guest: what they find, and who had their hands on it before them. {text, find} find: only if it's new to them
export function touched(L, g, { at, thing, closer, held }, now) {
  if (held) { const c = CLOSER[held]; (g.hands ||= {})[`${at}:${thing}/${held}`] = now; return { text: c && !c.there ? tell.anew(g, now, c.find) || `It's as it was. ${c.find}` : `You take it out and look at it again: ${FINDS[held].a}.`, find: "" }; }
  if (closer && CLOSER[closer].when === turnOf(at, thing, now)) { (g.hands ||= {})[`${at}:${thing}/${closer}`] = now; const find = tell.anew(g, now, CLOSER[closer].find); return { text: find || `It's as it was. ${CLOSER[closer].find}`, find }; }
  const x = THINGS[at][thing], key = `touched:${at}:${thing}`, was = L.store.meta(key), find = tell.sayNow(turn(at, thing, now), at, now, L.world(g, now).made), out = [];
  const known = tell.anew(g, now, find);
  out.push(known || `It's as it was. ${find}`);
  const o = was && was.by !== g.id && now - was.t < 100 * YEAR && !L.hides(g, was.by) && L.anyone(was.by);
  // That a stranger found the same is worth hearing once in a visit: by the third time it's a machine talking. After that, only of
  // somebody they know, or when there's more to it than that.
  const same = !was?.pulls && (!Array.isArray(x.find) || Math.floor(was?.t / TEN) === Math.floor(now / TEN)), again = g.toldBefore === g.arrived && same && !g.knew?.includes(was?.by);
  if (known && o && !o.barred && !again) g.toldBefore = g.arrived, out.push(`{${o.id}} was here ${ago(now - was.t)} before you${was.pulls ? `, and gave it ${tell.count(was.pulls)} ${was.pulls === 1 ? "pull" : "pulls"}` : !Array.isArray(x.find) || Math.floor(was.t / TEN) === Math.floor(now / TEN) ? ", and found the same" : ", and found something else"}.`);
  const close = known && closerNow(at, now).find(([, c]) => c.thing === thing); if (close) out.push(`(touch=${close[0]})`);
  if (x.tail) out.push(tell.anew(g, now, x.tail));
  if (!was || was.by !== g.id || now - was.t > YEAR) L.store.setMeta(key, { by: g.id, t: now });
  (g.hands ||= {})[`${at}:${thing}`] = now;
  // What can be carried off from it, and where to (src/grotto.js).
  const off = GROTTO_OPEN && Object.keys(FINDS).find(id => FINDS[id].at === at && FINDS[id].thing === thing && wasThere(FINDS[id], now)); if (off && !g.found?.[off]) { (g.found ||= {})[off] = now; out.push(L.attached(g) ? `If you can't explain ${FINDS[off].the} either, there's a grotto behind the waterfall where people leave such things, for others to guess at.` : `(If you can't explain ${FINDS[off].the} either: bring=${off} takes it to the grotto behind the waterfall, for others to guess at.)`); }
  return { text: out.filter(Boolean).join(" "), find: known };
}
// What the rope's doing, for somebody who only looks: they needn't have a hand on it to see how it lies.
export function ropeSeen(g, now) {
  if (g.hands?.["terrace:rope"]) return "";
  return tell.anew(g, now, ["The rope on the step is drawn tight, and jerks now and then.", "The rope on the step lies slack.", "The rope on the step is drawn tight, and humming a little.", "The rope on the step is drawn tight.", "The rope lies coiled on the step."][turnOf("terrace", "rope", now)] + " (touch=rope)");
}
export const seenTouching = ({ at, thing, closer }) => (SUPPER_OPEN && supperAt().on && thing === "little door" ? "looks in at the small square door under the stair" : closer ? `has a closer look at the ${closer}` : THINGS[at][thing].seen);
// One they haven't had a hand on yet, where they are; and what there is there, said in the lake's words.
export const notYet = (g, at) => thingsAt(at).find(k => !g.hands?.[`${at}:${k}`]) || null;
export const toHand = at => { const xs = thingsAt(at); return xs.length ? `To hand here: the ${tell.list(xs.map(thing => calledThat({ at, thing })))}. (touch=${xs[0]})` : ""; };
