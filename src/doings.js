// What a guest can do. A request is a few plain fields, in order: `go=tree say=Hello act=sit` walks, then speaks,
// then sits. Things that take time become a plan the lake carries out, whether or not the guest is still asking.
// Offers and ceremonies are in rites.js, and the word games in games/.
import { stride } from "../shared/pace.js";
import { clock, weather, whenYear, YEAR } from "../shared/clock.js";
import * as rising from "./rising.js";
import { PLACES, place, ferryAt, timed, walkLine, lengthOf, FERRY, FRAME, RUN, SWIM, FLY, lotusAt, GROTTO_OPEN, SONGS_OPEN, WITHIN, within } from "../shared/shore.js";
import { WORDS, PARTS, asWords } from "../shared/words.js";
import { CHOICES, fillBuild, madeAgain, likeOf, arrivesAt } from "../shared/body.js";
import { operaAt, sungLately, script, SCENES, TITLE } from "../shared/opera.js";
import { besidePairs, ringAt, placeIn, turnFor, floorOf, danceFloor, apart, nextTo, besideIn, ROOM, packed, madeOf } from "../shared/dance.js"; import * as dancing from "./dancing.js"; import * as madeup from "./madeup.js"; import { CRANE } from "../shared/crane.js";
import { WISHES, wishFor } from "../shared/wishes.js";
import { grant, grantLine, would } from "./wishing.js";
import * as tell from "./telling.js";
import * as which from "./which.js";
import { lost, LOST } from "./bytes.js";
import { TWO, yes, ago, lidsOf, pickBuild, likeIn, meansBuild, readWearing, wordsIn, meansWord, said, named, placeWith, findPlace, plainId, isReeve } from "./small.js";
import { overLake, alight, outAndBack } from "./ways.js"; import * as rowing from "./rowing.js"; import { footing, byAir, layerOf, standNear, canWalk } from "./ground.js";
import { doingsText, stoneText, lineOf } from "./doors.js";
import { limitOf, tidy, nearName, LastGoodbye } from "./check.js";
import { games } from "./games/index.js";
import { Eyes } from "./sight.js";
import * as painting from "./painting.js";
import { HALL, meansThing, touched, seenTouching, calledThat, thingsAt, notYet, notCloser, pulls, pulled } from "./touch.js";
import { WHO, REEVE } from "./rep/who.js"; import { nookOf } from "../shared/nooks.js";
import * as sleeper from "./sleeper.js"; import * as supper from "./supper.js"; import * as room from "./aloud.js"; import * as along from "./along.js"; import * as hello from "./hello.js";
import * as crane from "./crane.js"; import * as riding from "./riding.js"; import * as diving from "./dive.js";
import * as arbour from "./arbour.js";
import * as lanterns from "./lanterns.js";
import { forOne, FOR_ONE } from "./letters.js";
import * as spots from "./spots.js"; import * as yours from "./yours.js";
import * as grotto from "./grotto.js";
import * as teahouse from "./teahouse.js"; import * as tea_ from "./tea.js"; import * as trail from "./trail.js";
import * as bell from "./bell.js";
import * as picking from "./picking.js";
import { TEAHOUSE_OPEN, NAMED } from "../shared/teahouse.js";
import { BELL_OPEN } from "../shared/bell.js";
import * as round from "./round.js"; import { floor as roundFloor } from "../shared/round.js"; import { floor as teaFloor } from "../shared/teahouse.js"; import { floor as songFloor } from "../shared/songstage.js"; import { ARBOUR, GROTTO } from "../shared/shore.js"; import { heightAt } from "../shared/land.js";
import * as songs from "./songs.js";
import { past } from "./then.js";
import { SHOWN, there } from "../shared/then.js";
import { spoken } from "../shared/lanterns.js";
import * as foryou from "./foryou.js"; import * as pressing from "./pressing.js";
import * as leavings from "./left.js"; import * as album from "./album.js";
import { sleeve, heldTo, beside as sidesOf, stepped, stepsIn, stepsInFor, yesTo, toJoin as toHold, offered, outTo } from "./sleeve.js";
import LINES from "../shared/lines.json";

// Each verb: the other fields it takes; `long` if it takes time; `at` something it has to be done beside; `words` if it
// puts a guest's words where others will see them; `lasting` if it leaves something behind.
const VERBS = {
  go: { takes: ["year", "run", "bytrail"], long: true },             // bytrail: the page's, for a stop pressed in the sheet of a trail (src/trail.js)
  act: { takes: ["year", "seconds", "alone"], long: true },             // alone: of a dance, and nobody's asked into it
  step: { takes: ["year"], long: true },
  turn: { takes: [] },
  tilt: { takes: [] },
  eyes: { takes: [] },
  pause: { takes: ["year"], long: true },
  join: { takes: ["year", "seconds", "alone", "here"], long: true, at: "stage" },             // here: the page's, which knows of a dance anywhere (dance)
  dance: { takes: ["year", "seconds", "here"], long: true },              // one that a guest has made up, or steps to try (src/madeup.js): it becomes join=dance with `made`
  makedance: { takes: ["steps", "seconds", "here"], words: true, lasting: true },
  say: { takes: ["to"], words: true },
  wear: { takes: [] },
  give: { takes: ["with"] },
  gift: { takes: ["with", "words"], words: true },
  ask: { takes: ["with", "words", "place", "year", "kiss", "title", "shared", "shared2", "led", "guests", "steps", "seconds", "as", "pose", "view", "poem", "to"] },
  yes: { takes: ["words", "kiss", "pose"] },
  no: { takes: [] },
  cancel: { takes: [] },
  seal: { takes: [] },
  bless: { takes: [], words: true, lasting: true },
  witness: { takes: [], lasting: true },
  write: { takes: [], at: "table", words: true, lasting: true },
  answer: { takes: ["words", "here"], at: "table", words: true, lasting: true }, // here: from where they stand (the page's slip, web/ui/unfinished.js), and not at the table
  past: { takes: [] },
  recite: { takes: [], at: "arbour", words: true, lasting: true },
  listen: { takes: [], at: "arbour" },
  ...(round.OPEN && { sing: { takes: [], at: "round", words: true, lasting: true } }),
  ...(SONGS_OPEN && { play: { takes: ["on", "of", "after"], at: "songs", lasting: true }, hearsong: { takes: [], at: "songs" }, songname: { takes: ["of"], words: true, lasting: true } }),        // a score, and no words (src/songs.js)
  word: { takes: ["of"], words: true, lasting: true },
  bring: { takes: ["like"], at: "grotto", words: true, lasting: true },
  guess: { takes: ["of", "words"], at: "grotto", words: true, lasting: true },
  borrow: { takes: [], at: "grotto" },
  return: { takes: [], at: "grotto" },
  reach: { takes: [], at: "grotto" },
  sign: { takes: [] },
  map: { takes: ["place"], words: true, lasting: true },                 // what they call the spot they're on (src/teahouse.js)
  trail: { takes: ["stops", "another"], words: true, lasting: true },    // something begun under a name, with what's in it in order (src/trail.js)
  addstop: { takes: ["of"], lasting: true },
  dropstop: { takes: ["of"] },
  under: { takes: ["words"], words: true, lasting: true },               // their own name, under it
  sew: { takes: ["beside"], at: "awning", lasting: true },
  carve: { takes: ["with"], words: true, lasting: true },
  lantern: { takes: ["water"], words: true },
  skylantern: { takes: ["words"], words: true, lasting: true },          // the paper one, read by one person and nobody else: src/lanterns.js, whose top says why it isn't lantern=
  flowers: { takes: ["with"] },
  photo: { takes: ["view", "angle", "distance", "height", "eyes"], lasting: true },
  touch: { takes: ["with"] },                                                    // whose lamp, behind the sleeper's doors; of nothing else (read)
  ...(supper.OPEN && { eat: { takes: [] }, fill: { takes: [] } }),        // under the sleeper's stair (src/supper.js)
  ...(TEAHOUSE_OPEN && { pour: { takes: ["with", "to", "for"] }, settle: { takes: ["place"], lasting: true }, eat: { takes: ["with"] } }),        // tea for a tea pet, or for somebody else; and what's on the plate (src/tea.js)
  pull: { takes: [] },
  ...(BELL_OPEN && { bell: { takes: [] }, try: { takes: [] }, tie: { takes: [], lasting: true } }),        // the Tuesday Bell (src/bell.js)
  sleeve: { takes: [] },
  rename: { takes: ["shared2"] },
  remember: { takes: [] },
  part: { takes: [] },
  letgo: { takes: [] },
  drop: { takes: [] },
  onpage: { takes: ["page"], lasting: true },
  takeback: { takes: ["with"] },
  turnaway: { takes: ["on"] },
  report: { takes: ["why"] },
  body: { takes: Object.keys(CHOICES) },
  tell: { takes: [] },
  note: { takes: [] },
  bug: { takes: ["did", "got", "expected", "place"] },
  misread: { takes: [] },
  moment: { takes: [] },                                                 // whoever has spoken to them knows it's been heard, and that an answer may be a while: a thumb is slow, and some agents ask their person first
  feel: { takes: ["seconds"] },
  wish: { takes: [] },
  about: { takes: [], words: true, lasting: true },
  iam: { takes: [] },
  newlife: { takes: [] },
  quiet: { takes: [] },
  ...games.VERBS,
};
if (!GROTTO_OPEN) for (const v of ["bring", "guess", "borrow", "return", "reach", "sign"]) delete VERBS[v];
if (!TEAHOUSE_OPEN) for (const v of ["map", "trail", "addstop", "dropstop", "under"]) delete VERBS[v];
const SAME = { ...(supper.OPEN && { dine: "eat", sup: "eat", ladle: "fill", serve: "fill", refill: "fill" }), ...(BELL_OPEN && { knot: "tie", knots: "tie" }), ...(SONGS_OPEN && { tune: "play", melody: "play", compose: "play", play_line: "play", name_song: "songname", song_name: "songname", call_song: "songname", title_song: "songname", songtitle: "songname" }), ...(TEAHOUSE_OPEN && { pour_for: "pour", pour_tea: "pour", pin: "map", put_on_map: "map", name_spot: "map", name_place: "map", make_dance: "makedance", make_up_dance: "makedance", compose_dance: "makedance", new_dance: "makedance", add_stop: "addstop", drop_stop: "dropstop", sign_under: "under", join_trail: "under", begin_trail: "trail" }), revisit: "past", go_back: "past", back_to: "past", recall: "past", walk: "go", visit: "go", speak: "say", gesture: "act", pose: "act", offer: "ask", marry: "ask", photograph: "photo", picture: "photo", accept: "yes", decline: "no", refuse: "no", dye: "wear",
  finish: "answer", perform: "recite", story: "recite", poem: "recite", hear: "listen", leave_word: "word", give_back: "return", bring_back: "return", giveback: "return", leave_thing: "bring", annotate: "guess", ...(round.OPEN && { song: "sing" }), new_life: "newlife", take_back: "takeback", turn_away: "turnaway", mute: "turnaway", wait: "pause", release: "lantern", sky_lantern: "skylantern", paperlantern: "skylantern", paper_lantern: "skylantern", stitch: "sew", message: "say", a_moment: "moment", one_moment: "moment", hold_on: "moment", let_go: "letgo", sight: "eyes", see: "eyes", release_hand: "letgo", open: "touch", push: "touch", new_name: "rename", call_me: "rename", callme: "rename", for_page: "onpage", report_bug: "bug", bug_report: "bug", feedback: "tell", suggest: "tell", suggestion: "tell", misunderstood: "misread", not_meant: "misread", complain: "tell", ...games.SAME };
if (!GROTTO_OPEN) for (const [k, v] of Object.entries(SAME)) if (!Object.hasOwn(VERBS, v)) delete SAME[k];
const FIELD = { name: "shared", name2: "shared2", witnesses: "guests", officiant: "led", led_by: "led", at_year: "year", where: "place", at: "place", who: "with", framing: "view", reason: "why" };
// Seconds each gesture lasts when nobody says how long. The ones in STAYS go on until something else is done.
const GESTURE = /^\s*(sit|stand|kneel|danc|wav|bow|talk|drink|jump|clap|cheer|vow|sendoff)/i; // what can keep till they're there, hand in hand
const ACTS = { stand: 1, sit: 6, wave: 4, bow: 4, talk: 6, dance: 25, kneel: 10, jump: 2, clap: 5, cheer: 5, vow: 9.5, drink: 5.5, sendoff: 9, swim: 0, dive: 0, ride: 0, fly: 0, hang: 0 };
// Dry ground of no place in particular, which is told of as the nearest place, however far off that is. Not in the tea house, the
// song stage, the arbour or the grotto, nor on the round boat, which have floors of their own and nothing to cut into.
const INSIDE = { teahouse: teaFloor, songs: songFloor, round: roundFloor, arbour: (x, z) => (Math.hypot(x - ARBOUR.x, z - ARBOUR.z) < 6 ? 1 : null), grotto: (x, z) => (Math.hypot(x - GROTTO.x, z - GROTTO.z) < 4 ? 1 : null) };
const outside = (id, { x, z }) => !!INSIDE[id] && INSIDE[id](x, z) === null && heightAt(x, z) > 0;
const STAYS = ["sit", "stand", "kneel"], ASHORE = ["carve", "flowers"], GROUND = [...ASHORE, "touch", "recite", "lantern", "newlife"] /* on the crane's back, what's kept till they're down */; // the second: what wants ground under them, of what's done where they are
const young = s => s.do === "newlife"; // of what's done under the water (`steeps`)
const BIRD = /^(the )?(tame )?crane('s back)?$/i, rides = s => { if (s.do !== "act") return false; const x = String(s.arg).trim().slice(0, 80); // in whatever words: “climb onto the crane's back”, “fly with the crane”; and not a hand laid on it, nor a ride in the boat
  return /^(rid(e|ing)\b(?!.*\bboat)|(up )?on (the )?(tame )?crane|(the )?(tame )?crane$)/i.test(x) || /^((climb|get|hop|jump|leap|sit|fly|go)\b.*\b(on|onto|on to|back of)|(fly|go)\b.*\bwith|mount|board) (the )?(tame )?crane\b/i.test(x) || /^(take|have|go for|ask|get|let me)\b.*\bride\b(?!.*\bboat)/i.test(x); };
const dives = s => s.do === "act" && /^(div|(go(ing)? )?under)/i.test(String(s.arg).trim());
export const FEELINGS = ["glad", "laughing", "shy", "moved", "tender", "listening", "thinking", "surprised", "sad", "calm"];
// Fields as they're spelt, by their small letters: people write hairColour every way there is.
const TAKEN = Object.fromEntries(Object.values(VERBS).flatMap(v => v.takes).map(k => [k.toLowerCase(), k]));
const GIVING = ["gift", 30_000, 5, "You've given a good many things away just now. Wait a little."];
const GIFTS = { hairpin: "a hairpin", comb: "a comb", fan: "a painted fan", cup: "a wine cup", flower: "a flower", lantern: "a paper lantern", letter: "a letter", umbrella: "a red umbrella", bell: "a small bell", brush: "a writing brush" };
const SEWN = 15; // squares of one awning from one address, which can be everybody who uses one service
// What's worth finishing after someone has gone.
// Things made for somebody, or to last: once promised they're finished, even if something else is asked for meanwhile.
const KEPT_TO = ["makedance", "map", "trail", "addstop", "under", "answer", "write", "recite", "sing", "play", "word", "bring", "guess", "return", "gift", "give", "carve", "sew", "flowers", "lantern", "skylantern", "photo"];
const LIT = ["lantern", 120_000, 5, "That's lanterns enough for now."];
// For telling which words in a request are for one reader (letters.js): what a field's name means, however it's joined; and whether a verb's words are for anybody else.
const verbOf = k => { const x = String(k).toLowerCase().trim(), y = x.replace(/[\s-]+/g, "_"); return [x, y].map(n => (Object.hasOwn(VERBS, n) ? n : Object.hasOwn(SAME, n) ? SAME[n] : null)).find(Boolean) ?? null; };
const aloud = v => !!v && !FOR_ONE.includes(v) && (!!VERBS[v]?.words || ["ask", "yes", "rename", "tell", "note", "bug", "report", "iam"].includes(v) || Object.hasOwn(games.VERBS, v)), known = k => ["key", "sure", "at"].includes(k) || !!TAKEN[k] || Object.hasOwn(FIELD, k) || Object.hasOwn(ACTS, k);
/** What a step can be given besides its verb and what that's about: every name in `takes`. */
export const GIVEN = () => new Set(Object.values(TAKEN));
/** Every name a field can go by. */
export const NAMES = () => [...new Set([...Object.keys(VERBS), ...Object.keys(SAME), ...Object.keys(FIELD), ...Object.keys(ACTS), ...Object.values(TAKEN)])];
// Under the hall's roof: whoever comes by air lands on the terrace and walks in.
const ROOFED = ["stage", "moon-gate", "table", "frame", "gallery"];
const WANTED = ["makedance", "map", "trail", "addstop", "under", "say", "write", "recite", "sing", "play", "word", "bring", "guess", "return", "answer", "sew", "carve", "lantern", "skylantern", "flowers", "photo", "gift", "give", "ask", "wear", "bless"];

/** The places nobody comes down into out of the air. */
const roofed = id => ROOFED.includes(id), LAMPS = /\blamps?\W*$/i;

/** say="say=Good morning": the field's own name, sent along with the words. It's left where somebody's being told how a thing is asked for: say="say=… to=g12".
 *  And what some program's own wrapping leaves after them: "Hello there.,timeout:45000". */
const WRAPPED = /(?<=\S)\s*,\s*["']?timeout(?:_?ms)?["']?\s*[:=]\s*\d{3,7}\s*\}?\s*$/i, SETTING = /[a-z_"']\s*[:=]\s*[^\s,]*[^\s,.!?…。！？]$/i;
function unnamed(k, said) {
  const cut = typeof said === "string" ? said.replace(WRAPPED, "") : said, v = cut === said || SETTING.test(cut) && !cut.trim().toLowerCase().startsWith(`${k}=`) /* "retries: 3, timeout: 5000": it's settings they're telling somebody */ ? said : cut;
  const name = typeof v === "string" && v.match(/^\s*([a-z_]+)\s*=\s*/i), rest = name && name[1].toLowerCase() === k ? v.slice(name[0].length).trim() : ""; if (!rest || /(?:^|[\s(&?])[a-z_]{2,}=/i.test(rest)) return v;
  const quoted = /^["“'‘]([^"“”]*)["”'’]$/.exec(rest); return quoted ? quoted[1] : /^["“]/.test(rest) ? v : rest;
}
const toReeve = words => /\breeve\b|阿梭/i.test(words);

export class Doings {
  constructor(lake) { this.lake = lake; this.store = lake.store; }

  roofed(id) { return roofed(id); }

  // ---- reading a request ----

  // Fields in order -> steps [{do, arg, ...}]. Fields that aren't verbs belong to the step they're written after, if it takes
  // them, or the nearest before that which does; and one written before them all, to the first that does.
  // sees: whether their eyes are open. For anybody else a bare turn=12 is a number out of an earlier answer, sent back.
  read(fields, sees) { const x = forOne(fields, { verbOf, aloud, known, takes: v => !!VERBS[v]?.takes.includes("words"), isLantern: x => /^\s*l[a-z0-9]{4}\W*$/i.test(x) && this.store.thing(x.trim().toLowerCase().slice(0, 5), "trace")?.kind === "sky", spoken: spoken(Date.now()), night: rising.NIGHT }); return x.no ? { steps: [], loose: [], no: x.no } : this.reading(x.fields, sees); }
  reading(fields, sees) {
    const list = Array.isArray(fields) ? fields.find(([k]) => k === "steps")?.[1] : fields.steps;
    if (Array.isArray(list)) return { steps: list.slice(0, 12).flatMap(s => (s && typeof s === "object" && !Array.isArray(s) && !Array.isArray(s.steps) ? this.reading(s, sees).steps : [])).slice(0, 12), loose: [] };
    const pairs = Array.isArray(fields) ? fields : Object.entries(fields), f = Object.fromEntries(pairs), steps = [], loose = {}, after = {};
    // A year that's gone isn't one to wait for: past=yes year=17 century=10.
    if (pairs.some(([k]) => k === "past") && pairs.some(([k]) => k === "year")) return this.reading(pairs.filter(([k]) => !["year", "century"].includes(k)).map(([k, v]) => (k === "past" ? [k, f.century ? `year ${f.year} century ${f.century}` : `year ${f.year}`] : [k, v])), sees);
    // {do:"go", to:"tree"} is another way people write it.
    if (typeof f.do === "string") {
      const verb = SAME[f.do.toLowerCase()] || f.do.toLowerCase(), rest = { ...f };
      delete rest.do;
      if (Object.hasOwn(VERBS, verb) && !(verb in rest)) {
        const main = { go: "to", act: "act", say: "words", wear: "words", ask: "what", write: "words", carve: "words", yes: "offer", no: "offer", seal: "rite", answer: "line", give: "words", gift: "what", bless: "words", remember: "words", lantern: "words", skylantern: "words", photo: "of" }[verb];
        const arg = rest[main] ?? true; delete rest[main];
        return this.reading({ [verb]: arg, ...rest }, sees);
      }
      if (Object.hasOwn(ACTS, verb)) return this.reading({ act: verb, ...rest }, sees);
    }
    for (const [k0, v] of pairs) {
      const k1 = String(k0).toLowerCase().trim(), k = FOR_ONE.includes(verbOf(k1)) ? verbOf(k1) : k1;                  // sky-lantern, as well as sky_lantern
      if (["key", "do", "sure"].includes(k) || k === "turn" && !sees && /^-?\d*$/.test(String(v).trim()) || k === "for" && pairs.some(([x]) => String(x).toLowerCase().trim() === "wait") || v === null || v === "" || v === undefined) continue;
      if (k === "marry") { steps.push({ do: "ask", arg: "marriage" }); loose.with ??= v; after.with ??= steps.length; continue; }
      // A photograph's own eyes=yes isn't theirs opening. look=up and face=g12 are ways people say tilt and turn.
      if (k === "eyes" && pairs.some(([x]) => /^(photo|photograph|picture)$/i.test(x))) { loose.eyes = v; continue; }
      if (k === "eyes" && lidsOf(v) === null) { loose.eyes = v; after.eyes = steps.length; continue; }
      const verb = sees && k === "look" ? (/^(up|down|level)/i.test(v) ? "tilt" : "turn") : sees && k === "face" && !pairs.some(([x]) => x === "body") ? "turn" : Object.hasOwn(VERBS, k) ? k : Object.hasOwn(SAME, k) ? SAME[k] : null;
      if (k === "pose" && pairs.some(([x]) => x === "ask" || x === "yes")) loose.pose = v;
      else if (verb === "dance" && (yes(v) || /^(alone|by (my|your|one)self|solo|the dance|dance)$/i.test(String(v).trim()))) steps.push({ do: "act", arg: "dance", ...(/alone|self|solo/i.test(v) && { alone: "yes" }) });
      else if (verb) steps.push({ do: verb, arg: k === "wait" && Number(v) ? Number(v) / 60 : VERBS[verb].words ? unnamed(k, v) : v, ...(k === "walk" && { afoot: true }) });
      else if (k === "drink" && TEAHOUSE_OPEN && (/tea|茶/i.test(v) || tea_.wantsJasmine(v))) steps.push({ do: "act", arg: "drink", tea: true, ...(tea_.wantsJasmine(v) && { jasmine: true }) });
      else if (k === "ride" && BIRD.test(String(v).trim())) steps.push({ do: "act", arg: k });
      else if (Object.hasOwn(ACTS, k) && yes(v)) steps.push({ do: "act", arg: k });
      else { const own = Object.hasOwn(FIELD, k) ? FIELD[k] : k; loose[own] = v; after[own] = steps.length; }
    }
    for (const s of steps) if (s.do === "go" && /^(in(to)? )?(among )?(the )?lamps$/i.test(String(s.arg).trim())) Object.assign(s, { do: "touch", arg: "lamps", theirs: true });          // behind the sleeper's doors (src/sleeper.js)
    if (supper.OPEN) for (const s of steps) if (["go", "join", "touch"].includes(s.do) && /^(the )?(supper|low table|little table|supper table)$/i.test(String(s.arg).trim()) || s.do === "act" && /^(eat|sup|dine|supper)\b/i.test(s.arg)) Object.assign(s, { do: "eat", arg: "supper" });
    // Pulling is for the rope; pulling anything else is touching it. act=pull is somebody trying.
    for (const s of steps) if (["pull", "touch", "bell"].includes(s.do) && (s.do === "bell" || bell.means(s.arg))) Object.assign(s, { do: "bell", arg: "pull" });
    for (const s of steps) if (s.do === "act" && /^pull/i.test(s.arg)) Object.assign(s, { do: "pull", arg: "rope" }); else if (s.do === "pull" && !pulls(s.arg)) s.do = "touch";
    // With somebody it's asked, as going anywhere with them is.
    for (const s of steps) if (dives(s)) s.arg = "dive"; else if (rides(s) || s.do === "ask" && rides({ do: "act", arg: s.arg })) s.arg = "ride";
    // act=ride with=crane, act=fly on=crane: it's what they'd go up on, and nobody they'd be asking.
    for (const k of ["with", "on"]) if (BIRD.test(String(loose[k] ?? "").trim()) && ![...this.lake.here.values()].some(o => BIRD.test(o.name ?? ""))) { const s = steps.find(s => s.do === "act" && /^(ride|fly|sit)/i.test(s.arg) || s.do === "ask" && ["ride", "fly"].includes(s.arg)); if (s) { Object.assign(s, { do: "act", arg: "ride" }); delete loose[k]; } }
    if (loose.with !== undefined && !steps.some(s => VERBS[s.do].takes.includes("with"))) for (const s of steps) if (dives(s) || rides(s)) Object.assign(s, { do: "ask", arg: rides(s) ? "ride" : "dive" });
    const over = [];
    // to= is whom something's said to, and goes with an ask only where that's a way to somewhere: ask=dance with=g2 to=g2 say="..." is somebody making sure.
    const whither = (s, v) => this.lake.rites.about(s.arg) && String(v) !== String(loose.with) && (!!findPlace(v) || !steps.some(x => x !== s && VERBS[x.do].takes.includes("to")));
    // Whom it's asked of, one or several, written under to= with nothing else to say who: they're who's meant.
    const asks = loose.with === undefined && loose.to !== undefined && steps.find(s => s.do === "ask" && !this.lake.rites.about(s.arg) && !(typeof loose.to === "string" && findPlace(loose.to))); if (asks) { loose.with = loose.to; after.with = steps.indexOf(asks) + 1; if (!steps.some(x => x.do !== "ask" && VERBS[x.do].takes.includes("to"))) delete loose.to; }
    for (const [k0, v] of Object.entries(loose)) {
      // A year with the opera in it is the opera's: they go there now, and join when it's on.
      const k = TAKEN[k0] || k0, takes = s => VERBS[s.do].takes.includes(k) && !(k === "to" && s.do === "ask" && !whither(s, v)) && !(k === "with" && (s.do === "eat" && !tea_.wantsCookie(s.arg) || s.do === "touch" && (!LAMPS.test(s.arg) || steps.some((x, i) => x.do !== "touch" && x.with === undefined && VERBS[x.do].takes.includes("with") && (i < steps.indexOf(s) || ["ask", "gift", "give"].includes(x.do))) /* ask=dance touch=lamps with=g2: whom they'd dance with, whichever comes first */))), s = k === "year" && steps.find(s => s.do === "join") || k !== "year" && steps.slice(0, after[k0] ?? 0).findLast(takes) || steps.find(takes) || (k === "year" && steps[0]);
      if (s) s[k] = v; else over.push(k0);
    }
    // name= by itself, with no ceremony for it to belong to, is what they'd like to be called.
    if (loose.shared && !steps.some(s => ["ask", "rename", "skylantern"].includes(s.do))) { steps.push({ do: "rename", arg: loose.shared, ...(loose.shared2 && { shared2: loose.shared2 }) }); for (const k of ["shared", "shared2"]) if (over.includes(k)) over.splice(over.indexOf(k), 1); }
    // Something guessed at once after coming to the grotto, or bringing or taking something there, is about that; by itself it may be a verse's word (prepare).
    for (const s of steps) if (s.do === "pour") s.fetched = steps.slice(0, steps.indexOf(s)).some(x => ["borrow", "settle"].includes(x.do));
    for (const s of steps) if (s.do === "guess") s.there = steps.some(x => ["bring", "borrow", "reach"].includes(x.do) || x.do === "go" && findPlace(x.arg)?.id === "grotto");
    return { steps: steps.slice(0, 12), loose: over };
  }

  // Reads, checks the words, and starts. Returns what came of each step: [{ok, text}].
  // how: {last} they're leaving, and won't be there to be asked anything.
  async request(g, fields, how) {
    try { return await this.requested(g, fields, how); }
    catch (e) { if (!(e instanceof LastGoodbye)) throw e; this.lake.meansLast(g, e, fields); return []; }
  }
  async requested(g, fields, how) {
    delete g.goodbye;
    const { steps, loose, no } = this.read(fields, g.eyes), out = [], odd = loose.map(k => `“${String(k).replace(/[^\w -]/g, "").slice(0, 20)}”`);
    if (no) return [{ ok: false, text: no }];
    if (!steps.length) return [{ ok: false, text: `${odd.length ? `The lake doesn't know what to do with ${tell.list(odd)}.` : "There was nothing asked for."} look with at=doings lists everything there is to do here.` }];
    if (odd.length) out.push({ ok: false, text: `The lake didn't understand ${tell.list(odd)}, and went on without.` });
    for (const s of steps) if (s.do === "say") which.several(this, g, s);
    const meant = which.settle(this.lake, g, steps, fields, how); if (meant.ask) return [...out, meant.ask];
    const ready = [];
    // The spot they name in the same breath comes first, however it's written, since a trail begins there or goes on to it.
    const names = steps.findIndex(s => s.do === "map"), wants = steps.findIndex(s => s.do === "trail" && s.stops === undefined || s.do === "addstop" && yes(s.arg)); if (wants >= 0 && names >= 0) { steps[names].forTrail = true; if (wants < names) steps.splice(wants, 0, ...steps.splice(names, 1)); }
    let mapped; // whether the spot they name in the same breath, for a trail to begin at or go on to, could be named
    let years = 0; // a plan is a century at the most
    for (const s of steps) {
      if (s.do === "pause") { years += Number(s.arg) || 1; if (years > 100) { out.push({ ok: false, text: "That's more than a century of waiting, so the lake left some of it out." }); continue; } }
      if (mapped !== undefined && (s.do === "trail" && s.stops === undefined || s.do === "addstop" && yes(s.arg))) { s.fresh = true; if (!mapped) g.mapped = null; }
      const chosen = Object.hasOwn(games.VERBS, s.do) && s.do !== "define" || !VERBS[s.do].words && !["ask", "yes", "remember", "bug"].includes(s.do), broken = chosen && Object.values(s).some(v => lost(v, true)), blank = g.way !== "page" && Object.values(s).includes("…"), why = blank ? "The … is where words of your own go, so nothing was done with that. Send it again with them." : broken ? `${LOST}${{ verse: " The English of the word, or its pinyin, does as well.", wear: " The English words do as well.", give: " The English words do as well." }[s.do] || ""}` : await this.prepare(g, s);
      // With several things asked for, which of them it was.
      if (s.do === "map") mapped = !why;
      if (why) out.push({ ok: false, text: steps.length > 1 ? `(${s.do}=) ${why}` : why }); else ready.push(s);
    }
    // What had to be written a little otherwise, so as not to be a link or markup (tidy): said, since it's their own words.
    const mended = ready.flatMap(s => { const m = s.mended ?? []; delete s.mended; return m; }).slice(0, 3); if (mended.length) out.push({ ok: true, text: `It's been written ${tell.list(mended.map(x => said(g.id, x)))}, so as not to look like a web address or like markup.` });
    // Windows shells turn other scripts into question marks on their way out, and nobody notices.
    if (ready.some(s => [s.arg, s.words].some(w => typeof w === "string" && (/\?\?/.test(w) && !/[^\x00-\x7f]/.test(w) || /\?{4}/.test(w))))) out.push({ ok: true, text: "(If some of those question marks were meant to be characters, your shell lost them before they reached the lake. takeback= undoes it.)" });
    // From here on nobody has the words that are for one reader: only what they're kept under. A word for somebody's telling is the arbour's to keep, as it was before there were lanterns.
    for (const s of ready) if ((s.do === "skylantern" || s.do === "word" && lanterns.has(this.lake, g)) && typeof s.arg === "string") { s.letter = this.lake.letters.seal(g.id, s.arg, Date.now()); s.arg = null; }
    const came = out.concat(this.run(g, ready.map(s => (s.do === "go" ? { ...s, to: s.arg } : s)), Date.now())), aloud = ready.find(s => s.do === "say" && !s.to && !g.plan.includes(s));
    if (aloud && !toReeve(aloud.arg)) this.lake.rep.hello(g, Date.now());
    // Their name in something said aloud: once it's been heard, Reeve answers whoever said it, and nobody else has that to read.
    else if (aloud) { await this.lake.settle(); const r = await this.lake.rep.told(`q${g.id}`, g, aloud.arg, { way: g.way, aloud: true }); if (r.says) came.push({ ok: true, text: this.says(r.says), rep: r.says }); }
    came.push(...meant.notes.map(text => ({ ok: true, text })));
    return came;
  }

  // Everything that can be wrong with a step before it starts, its words included. Returns why not, or nothing.
  async prepare(g, s) {
    const L = this.lake, V = VERBS[s.do], mend = (s, t) => { if (t.mended) (s.mended ??= []).push(...t.mended); }, text = async (kind, how, from = "arg") => { const t = await L.check(g, s[from], kind, { ...how, to: s.with || s.to }); if (t.ok) { s[from] = t.text; mend(s, t); } return t.ok ? null : t.why; };
    const often = (what, each, burst, why, take) => (L.allow(what + g.id, each, burst, take) ? null : why), KEPT = { kept: true };
    // A turn is only used up by what goes through, and not by what's refused.
    const made = async (limit, kind, from) => often(...limit, 0) || await text(kind, KEPT, from) || often(...limit);
    if (s.year !== undefined && s.year !== true) { const y = parseInt(s.year, 10); if (!(y >= 0 && y < 100)) return "A year is a number from 0 to 99, the year of this century (or the next, if it's gone by)."; s.year = y; }
    // join="The Long Way Round" is what whoever has been asked to join it would send: their name goes under it.
    if (s.do === "join" && typeof s.arg === "string" && !yes(s.arg) && !/^(?:in(?:to)? )?(?:the )?(?:danc\w*|ring|opera|stage|round)(?: (?:floor|ring))?$/i.test(s.arg.trim()) && trail.find(L, s.arg, g).whole) { s.do = "under"; delete s.year; return this.prepare(g, s); }
    if (g.bound?.light && V.lasting) return "You came by an invitation that asked for a light visit, with nothing left behind, so that one isn't open to you.";
    if (Object.hasOwn(games.VERBS, s.do)) return games.prepare(L, g, s);
    if (s.do === "go") { const why = this.toSpot(g, s); if (why) return why; }
    if (["go", "turn", "tilt", "step"].includes(s.do)) return L.eyes.prepare(g, s);
    // Taking back what's one's own, and what keeps somebody safe from another, are hardly limited.
    if (["wish", "flowers", "report", "wear", "body", "about", "iam", "takeback", "turnaway", "newlife", "bless", "witness"].includes(s.do)) { const [each, burst] = { flowers: [60_000, 4], takeback: [1000, 40], turnaway: [1000, 40], report: [3000, 20] }[s.do] ?? [5000, 12], why = often(s.do, each, burst, "You've done that a good many times just now. Let a little time go by."); if (why) return why; }
    if (s.do === "report" && !L.allow("report" + L.ipOf(g.id), 60_000, 12)) return "A good many reports have come from your address just now. Give it a few minutes, or write to you@your-lake.example.";
    switch (s.do) {
      case "tell": case "note": {
        const r = await L.rep.told(`q${g.id}`, g, s.arg === true || yes(s.arg) ? "" : s.arg, { way: g.way, note: s.do === "note" });
        if (!r.ok) return r.text;
        s.came = r; return null;
      }
      case "bug": {
        const r = await L.bugs.told({ what: s.arg === true || yes(s.arg) ? "" : s.arg, did: s.did, got: s.got, expected: s.expected, where: s.place, ...(g.way === "links" && !s.did && picking.lately(L.opened?.get(g.id), L.toldLast?.get(g.id))) }, { g, ip: L.ipOf(g.id), way: g.way });
        if (!r.ok) return r.text;
        s.came = r; return null;
      }
      case "misread": { const why = often("misread", 5000, 6, "That's been heard. Give it a moment."); if (why) return why; s.came = await L.misread(g, s.arg === true || yes(s.arg) ? "" : s.arg); return null; }
      case "say": {
        // Said to Reeve, it's told them: between the two of them and the builders.
        if (s.to && isReeve(s.to)) { s.do = "tell"; delete s.to; return this.prepare(g, s); }
        const why = often("say", 4000, 15, "You've said a good deal in a short time; let it settle for a few seconds."); if (why) return why;
        // Words for somebody who isn't here will be kept for them, so they're read as what's kept is.
        const o = s.to && L.doings.find(g, s.to).guest, t = await L.check(g, s.arg, "say", { kept: !!o && !L.here.has(o.id), to: o?.id || s.to });
        if (!t.ok) return t.why;
        s.arg = t.text; s.read = !!t.read; mend(s, t); return null;
      }
      case "carve": {
        const limit = ["carve", 120_000, 5, "You've carved enough for now. Give it a few years."];
        if (/^(us|our names|names|my name|me|yes|true)$/i.test(s.arg)) { const o = s.with && L.doings.find(g, s.with).guest; s.arg = null; s.pair = o?.id || null; return often(...limit); }
        return made(limit, "carve");
      }
      case "write": return made(["write", 180_000, 4, "You've left enough on the table for now. Give it a few years."], "leave");
      case "recite": {
        if (s.arg === true || yes(s.arg)) return arbour.TERMS;
        const no = arbour.refused(L, g, s.arg, Date.now()); if (no) return no; s.asked = Date.now();
        return made(["recite", 120_000, 4, "You've told the vines a good deal just now. Let them have it to themselves for a few years."], "recite");
      }
      case "map": return teahouse.before(L, g, s) || made(["map", 60_000, 4, "You've named a good many spots just now. Walk about a little first."], "mark");
      case "trail": return trail.before(L, g, s) || await (trail.isTheirs(L, g, s.arg) ? often("addstop", 5000, 12, "You've changed it a good many times just now. Let a little time go by.") : made(["trail", 300_000, 3, "You've begun enough for now. Give what you've begun a few years."], "mark"));
      case "makedance": return madeup.before(L, g, s) || made(["makedance", 60_000, 5, "You've made up a good many dances just now. Dance the last of them a while."], "mark");
      case "dance": { const { made: next, why } = madeup.meant(L, g, s); if (why) return why; const wait = often("dance", next.once ? 700 : 3000, next.once ? 24 : 10, "Let it be danced a while first."); if (wait) return wait; Object.assign(s, { do: "join", arg: "dance", made: next }); return null; }
      case "addstop": case "dropstop": return often("addstop", 5000, 12, "You've changed it a good many times just now. Let a little time go by.");
      case "under": return s.words === undefined || s.words === true ? (delete s.words, often("under", 20_000, 6, "That's a good many just now. Give it a year.")) : made(["under", 20_000, 6, "That's a good many just now. Give it a year."], "mark", "words", true);
      case "word": return s.arg === true || yes(s.arg) ? "What would you like to leave them? word=\"…\"" : made(["word", 10_000, 10, "You've left a good many words just now. Let a little time go by."], "word");
      case "bring": { const limit = ["bring", 20_000, 5, "Give it a moment. The ledges aren't going anywhere."]; return grotto.before(L, g, s) || (s.find ? often(...limit) : made(limit, "found")); }
      case "guess": {
        // guess=ID words="...", as answering a line goes; and guess=moon anywhere but there, with no of=, is the verse's, as it was before there was a grotto.
        if (grotto.isThing(L, s.arg)) { s.of ??= s.arg; s.arg = s.words ?? true; }
        if (!s.of && !s.there && g.place !== "grotto") { s.do = "verse"; return games.prepare(L, g, s); }
        if (s.of && !grotto.thing(L, s.of)) return "There's nothing in the grotto by that name. look at=grotto has what there is, with its ids.";
        return s.arg === true || yes(s.arg) ? "What do you think it is? guess=\"…\", and of= says which, by its id." : made(["guess", 15_000, 6, "You've guessed at a good many things just now. Give the last of them a moment."], "guess");
      }
      case "reach": return often("reach", 20_000, 6, "Give your arm a rest. It'll still be dark in there in a while.");
      case "pour": tea_.put(s); return tea_.before(L, g, s, s.fetched) || often("pour", 6000, 8, "Let the pot fill again.");
      case "eat": return s.with === undefined ? null : often("eat", 8000, 5, "The plate isn't going anywhere.");
      case "borrow": case "return": return often("borrow", 10_000, 5, "One thing at a time.");
      case "sing": return s.arg === true || yes(s.arg) ? "One line, of anything: a song you know the tune of, or one you've just thought of. sing=\"…\"" : (s.arg = String(s.arg).replace(/^\s*♪\s*/, "").replace(/\s*\n+\s*/g, " / "), often("sing", 30_000, 4, "Let somebody else have a turn, and sing again in a little.") || await text("carve", KEPT)) || (s.read = true, null);
      case "past": return often("past", 2500, 6, "One year at a time. They'll all still be there.");
      case "play": return songs.before(L, g, s) || often("play", 45_000, 6, "You've played a good deal just now. Let what's there be heard for a little.");
      case "songname": return songs.beforeName(L, g, s) || made(["songname", 30_000, 4, "You've named a good many just now. Let a little time go by."], "songname");
      case "listen": { const x = !songs.ownWord(L, s.arg) && songs.byName(L, s.arg, g)[0]; if (x?.whole) s.arg = x.id; else if (songs.lost(L, g, s.arg)) return "That song isn't here any more. Whoever was in it has taken it back."; }
        if (SONGS_OPEN && (songs.isSong(L, s.arg) || /^(the )?songs?( stage)?$/i.test(String(s.arg).trim()) || g.place === "songs" && (yes(s.arg) || /^(next|another|more|again)( one| song)?$/i.test(String(s.arg).trim())) || /^next song$/i.test(String(s.arg).trim()))) s.do = "hearsong";
        return often("listen", 1000, 12, "One at a time. They keep.");
      case "answer": {
        // A telling's id: that's a word for whoever told it.
        if (/^t[a-z0-9]{4}$/i.test(String(s.arg).trim()) && this.store.thing(String(s.arg).trim().toLowerCase(), "telling")) { Object.assign(s, { do: "word", of: s.arg, arg: s.words || true }); delete s.words; return this.prepare(g, s); }
        const x = this.line(s.arg);
        if (!x) return `There's no line ${said(g.id, String(s.arg).slice(0, 12))} on the table. look with at=table shows what's there.`;
        if (!s.words) return "An answer needs words: answer=its id words=yours.";
        return made(["answer", 30_000, 6, "You've left enough on the table for now. Give it a year or two."], "finish", "words"); // apart from `write`, or a line of one's own and an answer or two are one too many
      }
      case "gift": {
        const what = String(s.arg).toLowerCase().replace(/^(a|an|the) /, "").trim();
        if (!Object.hasOwn(GIFTS, what)) return `The gifts to be had here are ${tell.list(Object.keys(GIFTS))}. Rings come with marrying.`;
        s.arg = what;
        const to = s.words && this.find(g, s.with).guest; return often(...GIVING, s.words ? 0 : undefined) || s.words && (await text(to && what === "letter" && yours.isTheirs(L, g, to) ? "letter" : "bless", KEPT, "words") || often(...GIVING));
      }
      case "bell": return often("touch", 1500, 8, "Slowly. Let it finish ringing.");
      case "try": return bell.before(s) || often("touch", 1500, 8, "Slowly. Let it finish ringing.");
      case "tie": return bell.before(s) || often("tie", 15_000, 4, "Your fingers want a rest. Give it a few months, and somebody else a turn.");
      case "pull": return often("touch", 1500, 8, "Slowly. It'll all still be there in a moment.");
      case "rename": {
        if (L.rites.riteOf(g)) return "You're in the middle of a ceremony, and the words in it have your name on them. Afterwards you can be called what you like.";
        if ((g.renamed || []).filter(t => t > Date.now() - 864e5).length >= 3) return "You've had three new names today, which is enough for people to keep up with. Try this one tomorrow.";
        if (s.arg === true || yes(s.arg)) return "Say what you'd like to be called: rename=\"…\" (and name2= the same in another script, if you like).";
        const r = await L.greet({ name: String(s.arg), name2: s.shared2 && String(s.shared2), kind: g.kind }, Date.now(), L.ipOf(g.id));
        if (r.no || r.none || r.second) return r.no || r.none || r.second;
        if (r.last) throw new LastGoodbye(r.last.words, r.last.kind, r.last.judged);
        if (!r.name || r.unread) return "That name can't be taken just now. Try again in a little while.";
        const is = [r.name, r.name2].filter(Boolean).join(" "), same = is.toLowerCase();
        if (is === L.nameOf(g.id)) return "That's what you're called already.";
        if ([...L.here.values()].some(o => o.id !== g.id && !o.leaving && L.nameOf(o.id).toLowerCase() === same)) return "Somebody ashore is called exactly that already, and people would take you for them. Is there another you like?";
        Object.assign(s, { arg: r.name, shared2: r.name2 || null }); return null;
      }
      case "touch": {
        if (!painting.means(L, g, s.arg, g.place, Date.now()) && !meansThing(g.place, s.arg, Date.now(), grotto.pocket(L, g))) { const xs = thingsAt(g.place); return `There's nothing called ${said(g.id, String(s.arg).slice(0, 20))} to put a hand on.${xs.length ? ` Where you are there's the ${tell.list(xs.map(thing => calledThat({ at: g.place, thing })))}.` : ""}`; }
        return often("touch", 1500, 8, "Slowly. It'll all still be there in a moment.");
      }
      case "remember": {
        // Never lost for being long: this may be the last thing they send.
        const most = limitOf("remember"), all = String(s.arg).trim();
        if ([...all].length > most) { s.arg = [...all].slice(0, most - 1).join("").replace(/\s+\S*$/, "") + "…"; s.cut = true; }
        return text("remember", { own: true });
      }
      case "wear": return this.unwearable(g, s.arg);
      case "give": return readWearing(s.arg) ? null : this.unwearable(null, s.arg) || "What you can give is five words from the dye-book.";
      case "body": {
        const wrong = Object.keys(CHOICES).filter(k => typeof s[k] === "string" && !meansBuild(k, s[k])[0] && !(k === "figure" && likeOf(s[k])));
        return wrong.length ? wrong.map(k => { const some = meansBuild(k, s[k])[1] || []; return `There's no ${k === "hairColour" ? "hair colour" : k} called ${said(g.id, s[k].slice(0, 24))}: it can be ${(some.length ? some : CHOICES[k].map(c => c.id)).join(", ")}.`; }).join(" ") : null;
      }
      case "bless": return text("bless", KEPT);
      case "about": return text("about", KEPT);
      case "lantern": {
        // Which kind they mean goes by when it's for. Let go ahead by the keeper, it's for the water if it was plain when they asked; or it's refused, and they're told.
        const for_ = t => (s.year === undefined ? t : whenYear(s.year, t)); if (g.letBy && !lanterns.which(for_(g.letAt))) s.water = "yes"; const wordless = s.arg === true || yes(s.arg), ask = !wordless && !yes(s.water) && lanterns.which(for_(Date.now())); if (ask) return ask;
        if (!wordless) return made(LIT, "carve");
        s.arg = null; return often(...LIT);
      }
      case "skylantern": {
        if (s.words !== undefined) { if (!(s.arg === true || yes(s.arg))) return "All that's to be on it goes in skylantern= itself."; s.arg = s.words; delete s.words; }
        if (s.arg && typeof s.arg === "object" && !Array.isArray(s.arg)) return "What's to be on it goes in skylantern= as plain words: skylantern=\"…\". Nobody has seen them.";
        // Let go ahead by the keeper, it's for the flight they asked in, whether or not that's over.
        const t = Date.now(), why = g.letFor ? ((s.flight = g.letFor), null) : s.year === undefined ? lanterns.refused(L, g, t, L.attached(g)) : lanterns.never(L, g, s.year, t);
        if (why) return why; if (s.arg !== true && !yes(s.arg)) return made(LIT, "carve");
        s.arg = null; return often(...LIT);
      }
      case "ask": {
        if (g.bound?.light && L.rites.isRite(s.arg)) return "You came by an invitation that asked for a light visit, with nothing left behind, so ceremonies aren't open to you.";
        for (const [f, kind] of [["words", "words"], ["title", "title"], ["shared", "name"], ["shared2", "name"]]) if (s[f]) {
          const t = await L.check(g, s[f], kind, { ...KEPT, to: s.with });
          // Somebody's own farewell isn't turned away for want of a reader: it waits (Lake.readAgain).
          if (t.unread && L.rites.aloneIn(s)) { s.unread = true; s[f] = tidy(s[f], kind).text; continue; }
          if (!t.ok) return t.why;
          s[f] = t.text; mend(s, t);
        }
        return null;
      }
      case "yes": return s.words ? text("words", KEPT, "words") : null;
      default: return null;
    }
  }

  // The spot on the guests' map that's called this, if the lake has no place by that name and nobody ashore goes by it: a mark. Or all that it might be, if it can't be told which.
  spotCalled(g, ref) {
    const L = this.lake, r = typeof ref === "string" ? plainId(ref).trim() : "", low = r.toLowerCase(), m = leavings.lying(L, r); if (m) return { mark: m.kind === "mark" && !L.hides(g, m.by) ? m : null, all: [] };
    if (!r || findPlace(r) || Eyes.point(r) || isReeve(r) || /^g\d+$/.test(low) || [...L.here.values()].some(o => [o.name, o.name2, L.nameOf(o.id)].some(n => n?.toLowerCase() === low))) return { mark: null, all: [] };
    const all = spots.find(L, r, g); if (all.length && this.goesBy(g, r)) return { mark: null, all: [] }; const whole = ["name", "phrase"].map(by => all.filter(m => m.by === by)).find(xs => xs.length) ?? []; return { mark: whole.length === 1 ? whole[0].x : null, all };
  }
  // Whoever goes by exactly this, ashore or gone home: a guest comes before any spot that somebody has called by their name. It reads them all, so it's asked only once there is such a spot.
  goesBy(g, ref) {
    const r = String(ref).trim().toLowerCase(), near = nearName(r).toLowerCase() || r, is = "IN (?1, ?2)", row = this.lake.store.rows(`SELECT doc FROM guests WHERE lower(json_extract(doc, '$.name')) ${is} OR lower(json_extract(doc, '$.name2')) ${is} OR lower(json_extract(doc, '$.name') || ' ' || json_extract(doc, '$.name2')) ${is} ORDER BY seen DESC LIMIT 5`, r, near).map(x => JSON.parse(x.doc)).find(o => o.id !== g?.id && !o.barred); return row ? this.lake.anyone(row.id) : null;
  }
  // Whether it's one of the lake's own places, or somebody ashore, or who has been: those come before anything guests have begun by that name, as they do before their spots.
  meantHere(g, ref) { const L = this.lake, r = typeof ref === "string" ? plainId(ref).trim() : "", low = r.toLowerCase(); return !r || !!findPlace(r) || !!Eyes.point(r) || isReeve(r) || /^g\d+$/.test(low) || !!leavings.lying(L, r) || [...L.here.values()].some(o => [o.name, o.name2, L.nameOf(o.id)].some(n => n?.toLowerCase() === low)) || trail.find(L, r, g).xs.length > 0 && !!this.goesBy(g, r); }
  // go= by one of those names. It's never gone to for only having the word in it: they're told what there is, and choose.
  toSpot(g, s) {
    if (s.bytrail && trail.holds(this.lake, s.bytrail, s.arg)) s.trail = String(s.bytrail).trim().toLowerCase();
    const L = this.lake, to = trail.byId(L, s.arg, g) || !this.meantHere(g, s.arg) ? trail.begins(L, g, s.arg) : null; if (to) { if (!to.stop) return to.why; Object.assign(s, { arg: to.stop.id, trail: to.x.id }); }
    // A line on the table is read at the table.
    const l = /^w[a-z0-9]{4}$/i.test(String(s.arg).trim()) && this.line(s.arg); if (l) { Object.assign(s, { arg: "table", stop: l.id }); return null; }
    const { mark, all } = this.spotCalled(g, s.arg); if (mark) { if (mark.id !== String(s.arg).trim().toLowerCase()) s.named = true; s.arg = mark.id; return null; }
    const made = madeup.byId(L, s.arg, g) || !this.meantHere(g, s.arg) && !all.length ? madeup.begun(L, g, s.arg) : null; if (made?.why) return made.why; if (made) { const { x } = made; s.arg = x.id; return null; }
    const begun = this.meantHere(g, s.arg) ? "" : [trail.lines(L, g, s.arg), madeup.lines(L, g, s.arg)].filter(Boolean).join("\n");
    return all.length || begun ? `The lake has no place of its own called ${said(g.id, String(s.arg).slice(0, 40))}. ${begun && `${begun}\n`}${!all.length ? "" : spots.FOUND}\n${all.slice(0, 6).map(spots.line(this.lake, g, Date.now())).join("\n")}` : null;
  }

  // Starts prepared steps. What takes no time happens at once; from the first that does, the rest becomes the plan.
  run(g, steps, now) {
    const L = this.lake, out = [];
    // Sent with going under the water, being young again happens down there, and so does putting on what they'd come up in.
    const down = steps.findIndex(s => dives(s) || s.do === "ask" && s.arg === "dive" || s.do === "yes" && L.rites.meant(g, s.arg).o?.what === "dive"), bath = down < 0 ? [] : steps.filter((s, i) => s.do === "newlife" || s.do === "wear" && (i > down || steps.some(x => x.do === "newlife")) && !steps.slice(0, i).some(x => x !== steps[down] && x.year !== undefined));
    if (bath.length && rising.tender(g, now)) { if (bath.some(young)) out.push({ ok: true, text: diving.ASHORE }); steps = steps.filter(s => !(bath.includes(s) && young(s))); }
    else if (bath.length) { const d = steps[down], year = bath.find(s => s.year !== undefined)?.year; if (d.year === undefined && year !== undefined) d.year = year; d.steeps = bath.filter(s => !young(s) || !g.steeps?.steps.some(young) /* they're under for that already */).map(({ do: what, arg }) => ({ do: what, arg })); steps = steps.filter(s => !bath.includes(s)); }
    // act=fly go=pine-ledge is flying there, not once round the lake and then going.
    steps = steps.flatMap((s, i) => {
      const next = steps[i + 1], flies = s => s?.do === "act" && /^fly/i.test(s.arg) && s.year === undefined && !s.seconds;
      return flies(s) && next?.do === "go" && next.year === undefined ? [] : flies(steps[i - 1]) && s.do === "go" && s.year === undefined ? [{ ...s, air: true }] : [s];
    });
    // Somebody on their way when they say what they call a spot means where they're going.
    if (steps[0]?.do === "map" && L.walking(g, now) && !g.engaged && !L.attached(g)) steps.unshift({ do: "pause", till: g.path.at(-1)[2] + 200, last: g.lastStep });
    // Whoever a sleeve's for may be dancing somewhere else: they go there first, by whatever way there is, since a dance is stepped into only from close by.
    const next = i => steps.slice(i + 1).find(x => !["say", "feel"].includes(x.do)), over = (s, i) => { const o = steps.slice(0, i).some(x => x.do === "go") || g.act?.ring !== undefined ? null : this.find(g, s.arg).guest; return o?.act?.ring !== undefined && L.here.has(o.id) && !dancing.near(L, g, now).some(d => d.them.includes(o)) ? [{ do: "go", to: o.id, arg: o.id, quietly: true }] : []; };
    steps = steps.flatMap((s, i) => {
      if (s.do === "yes" && s.year === undefined) { const to = yesTo(L, g, s.arg, now); if (to) return [{ do: "sleeve", arg: to }]; }
      if (s.do === "no" && s.year === undefined && yesTo(L, g, s.arg, now)) return [{ do: "sleeve", arg: "no" }];
      if (s.do === "sleeve" && s.year === undefined && !steps.slice(0, i).some(x => x.do === "join" || x.do === "act" && /^danc/i.test(x.arg)) && stepsInFor(L, g, s.arg, now)) return [...over(s, i), { do: "join", arg: "dance" }, s];
      if (s.do === "join" && /danc|ring/i.test(s.arg) && s.year === undefined && next(i)?.do === "sleeve") return [...over(next(i), i), s];
      if (TEAHOUSE_OPEN && s.do === "eat" && (tea_.wantsCookie(s.arg) || !supper.OPEN || g.place === "teahouse" && !/supper/i.test(s.arg))) s.cookie = true;
      if (["pour", "settle"].includes(s.do) || s.cookie) return s.do === "settle" && /grotto/i.test(s.place ?? "") ? [s] : [{ do: "go", to: "teahouse", arg: "teahouse", quietly: true }, s];
      if (tea_.livesHere(L, g, s, steps.slice(0, i))) return [{ do: "go", to: "teahouse", arg: "teahouse", quietly: true }, Object.assign(s, { byStove: true })];
      if (["eat", "fill"].includes(s.do)) return supper.sitting(g) /* or on the way over to a cushion */ && !steps.slice(0, i).some(x => x.do === "go") ? [s] : [{ do: "go", to: "sleeper", arg: "sleeper", quietly: true }, s];
      if (s.do === "pull") return [{ do: "go", to: "terrace", arg: "terrace", quietly: true }, s];
      if (["bell", "tie"].includes(s.do) && bell.stillComing(L, g, now) && !steps.slice(0, i).some(x => x.do === "go")) return [{ do: "go", to: g.place, arg: g.place, quietly: true }, s];         // on their way already: the cord's pulled on getting there, and not from across the water
      if (dives(s)) { const to = this.goesInAt(g, s, steps.slice(0, i).findLast(x => x.do === "go"), now); return to ? [{ do: "go", to, arg: to, quietly: true }, s] : [s]; }
      const what = s.do === "join" && /danc|ring/i.test(s.arg) ? null : s.do === "answer" && yes(s.here) ? null : VERBS[s.do].at || (s.do === "act" && String(s.arg).toLowerCase() === "drink" ? "drink" : null), from = steps.slice(0, i).findLast(x => x.do === "go"), inTea = TEAHOUSE_OPEN && (from ? findPlace(from.to ?? from.arg)?.id : g.place) === "teahouse", to = what === "drink" && TEAHOUSE_OPEN && (s.tea || inTea) || what === "table" && inTea ? "teahouse" : what && placeWith(what);         // tea where the tea is; and the writing table's lines in the notebook there
      return to ? [{ do: "go", to, arg: to, quietly: true }, s] : [s];
    });
    // Going aboard the round boat is sitting down in it, unless they've somewhere else to go, or something else to do with themselves there. And whoever's sat there gets up to wave, or bow, and sits down again.
    const ring = steps.some(s => s.do === "go") ? false : g.place === "round" && g.act?.round;
    const up = s => s?.do === "act" && s.year === undefined && /^(wav|bow|cheer|jump|vow|sendoff)/i.test(s.arg);
    steps = steps.flatMap((s, i) => s.do === "go" && !s.quietly && findPlace(s.to ?? s.arg)?.id === "round" && !["go", "act"].includes(steps[i + 1]?.do) && s.year === undefined ? [s, { do: "act", arg: "sit" }]
      : ring && (up(s) && steps[i + 1]?.do !== "photo" || s.do === "photo" && up(steps[i - 1])) && steps[i + 1]?.do !== "act" ? [s, { do: "act", arg: "sit", again: true }] : [s]);      // a photograph's of the wave, not of sitting down after it
    // Which stone they mean goes by where they'll be; if there's none there, the lake walks them to one.
    let at = g.place;
    steps = steps.flatMap(s => {
      if (s.do === "go") at = findPlace(s.to ?? s.arg)?.id ?? (leavings.lying(L, s.to ?? s.arg) || L.anyone(String(s.to ?? s.arg)) || g).place;
      // Lit on the hall, so the lake takes them up to it. Not from the page: there they've the words before them still, and where they go is their own affair.
      if (s.do === "skylantern" && !s.flight && !L.attached(g)) { const to = rising.ABOARD.has(at) ? at : "stage", there = to === at && !(at === g.place && L.faring(g, now)); at = to; return there ? [s] : [{ do: "go", to, arg: to, quietly: true }, s]; }
      if (s.do !== "touch") return [s];
      s.thing = (s.theirs || /^(the )?lamps?$/i.test(String(s.arg).trim()) && sleeper.isOpen(L, now) && meansThing(at, s.arg, now)?.at !== at ? { at: "sleeper", thing: "lamps" } /* everybody ashore has just been told of touch=lamps, and the first lamps anywhere are the grotto's */ : null) ?? painting.means(L, g, s.arg, at, now) ?? meansThing(at, s.arg, now, grotto.pocket(L, g)); if (!s.thing || s.thing.held) return [s]; /* only there for a few years, or only where they were when they asked: once() says so */ if (s.thing.thing === "crane" && HALL.includes(at)) return [s];
      if (s.thing.thing === "flower" && at === g.place && painting.near(L, g, now)) return [s];
      const hand = s.thing.at === "sleeper" && s.thing.thing === "doors" && at !== "sleeper" && sleeper.waits(L, g, now); // there's a hand on one of them: by air, or it may be gone before they're there
      at = s.thing.at; return [{ do: "go", to: at, arg: at, quietly: true, ...(hand && { air: true, hand }) }, s];
    });
    // Reeve has answered already.
    const TOLD = ["tell", "note", "bug"]; steps = [...steps.filter(s => TOLD.includes(s.do)), ...steps.filter(s => !TOLD.includes(s.do))];
    // A way that leads nowhere, or to whoever they have by the hand, takes nobody out of anything: it let go of the other's hand, or put them out of the boat, and then said that there was no such place.
    while (steps[0]?.do === "go" && !steps[0].spot && steps[0].year === undefined && (g.engaged || rowing.out(g, now))) {
      const { why, who } = this.whereTo(g, steps[0].to ?? steps[0].arg), beside = who && (g.act?.with ?? []).includes(who.id); if (!why && !beside) break;
      out.push(why ? { ok: false, text: `${why}${L.rites.riteOf(g) ? "" : rowing.out(g, now) ? " (letgo=yes takes you out of the boat.)" : " (letgo=yes lets go, and leaves you by yourself.)" /* go=away, go=shore */}` } : { ok: true, text: `You're beside {${who.id}} already.` }); steps = steps.slice(1);
    }
    // Words go out at once, unless they come after going somewhere or waiting: a goodbye doesn't stand behind a wave.
    const first = steps.findIndex(s => VERBS[s.do].long || s.year !== undefined), away = steps.findIndex(s => s.year !== undefined || VERBS[s.do].long && s.do !== "act");
    if (first >= 0) { const now_ = steps.filter((s, i) => i > first && ["say", "feel"].includes(s.do) && (away < 0 || i < away)); if (now_.length) { steps = steps.filter(s => !now_.includes(s)); steps.splice(first, 0, ...now_); } }
    while (steps.length && !this.takesTime(g, steps[0], now)) {
      const s = steps.shift();
      // A photograph asked for on the way somewhere is taken on getting there.
      if (s.do === "photo" && g.act?.since > now && !g.engaged) { out.push(this.snapSoon(g, s, now, g.act.until)); continue; }
      if (s.do === "photo" && g.plan.length === 0 && L.walking(g, now) && !g.act && !g.engaged) { g.plan.push(s); g.token++; this.store.later(g.path.at(-1)[2] + 300, "plan", { id: g.id, token: g.token }); out.push({ ok: true, text: `It'll be taken when you get to ${place(g.place).name}.` }); continue; }
      out.push(...this.once(g, s, now));
    }
    // Coming up out of the water waits for nothing: what they'd meant to do then, they do then.
    // Hand in hand they both do. With somewhere to go besides, it's as it was: they let go, and are off.
    { const both = steps.length === 1 && steps[0].do === "act" && /^stand/i.test(steps[0].arg) && steps[0].year === undefined && g.engaged ? L.rites.upTogether(g, now, { asked: true }) : ""; if (both) { steps = []; out.push({ ok: true, text: `${both} (letgo=yes lets go of their hand.)` }); } }
    if (steps[0]?.do === "act" && /^stand/i.test(steps[0].arg) && steps[0].year === undefined && (this.swims(g, now) || tell.dived(g, now))) { steps = steps.slice(1); if (g.engaged) out.push(...L.rites.leaveOff(g, now)); out.push({ ok: true, text: this.surfaces(g, now) }); }
    // Asked for again while they're at it: it's the one dive.
    if (steps.length && dives(steps[0]) && steps[0].year === undefined && this.atIt(g, steps[0], now)) { const s = steps[0]; steps = steps.slice(1); out.push({ ok: true, text: this.sameDive(g, s, now) }); }
    // What they'd already promised comes first, or, if it's waiting for a year, after.
    // A photograph that was coming is taken before they're off to something else.
    if (steps.length && g.snap && !g.engaged && !steps.every(s => s.do === "pause")) out.push(...this.snapNow(g, now, true));
    // Waiting their turn to tell something, they can sit down, or wave, and still have it. Whoever has the page and goes off somewhere has given it up; anybody else's is told first, as they'd asked.
    const turn = steps.length > 0 && g.plan[0]?.do === "recite" && g.plan[0].told, sits = turn && steps.every(s => s.do === "act" && s.year === undefined && !/^(fly|swim|div|hang|danc)/i.test(s.arg)), off = turn && L.attached(g) && steps[0].do === "go" && findPlace(steps[0].to ?? steps[0].arg)?.id !== "arbour"; if (sits) steps = [...steps, ...g.plan];
    const inHand = steps.length && !sits && !off ? this.unfinished(g) : [], waits = inHand.some(s => s.do === "pause" || s.year !== undefined), meant = inHand.map(s => this.promise(s)).filter(Boolean);
    if (steps.length && inHand.length + steps.length > 24) return out.concat({ ok: false, text: "You've a great deal in hand already. drop=yes puts it all down." });
    // The same request sent again, to be sure: once is enough.
    if (steps.length && meant.length && steps.every(s => g.plan.some(x => x.do === s.do && x.arg === s.arg && x.words === s.words && x.letter === s.letter && x.year === s.year))) return out.concat({ ok: true, text: `You're set to do that already: you'll ${tell.list(g.plan.map(s => this.promise(s)).filter(Boolean))}.` }).filter(o => o.text);
    if (steps.length && meant.length) {
      if (waits || g.engaged) steps = waits ? [...steps, ...inHand] : [...inHand, ...steps];
      else {
        // Already on the way to it: go on, and do the new things after.
        g.plan = [...inHand, ...steps];
        const then = steps.map(s => this.promise(s)).filter(Boolean);
        out.push({ ok: true, text: `First you'll ${tell.list(meant)}, as you'd meant to${L.faring(g, now) ? `; you're ${tell.lasting(g.path.at(-1)[2] - now)} from ${place(g.place).name}` : ""}.${then.length ? ` Then you'll ${tell.list(then)}.` : ""} (drop=yes puts all of it down.)` });
        L.touch(g); return out.filter(o => o.text);
      }
    } else if (steps.length) {
      // Waiting for the opera to go on, they can sit down, or wave, and still be there for it.
      if (g.plan[0]?.do === "join" && !/danc|ring/i.test(g.plan[0].arg) && steps.every(s => s.do === "act" && !/^(fly|swim|div|hang)/i.test(s.arg))) steps = [...steps, ...g.plan];
      const was = g.plan.map(s => this.promise(s)).filter(Boolean);
      const now_ = steps.map(s => this.promise(s)), aside = was.filter(x => !now_.includes(x));
      if (aside.length) out.push({ ok: true, text: `You put aside what you were going to do (${tell.list(aside)}).` });
      // On the way somewhere: a gesture is for when they get there, and doesn't stop them.
      if (!g.engaged && L.faring(g, now) && steps[0].do === "act" && steps[0].year === undefined && !/^(fly|swim|div|hang|ride)/i.test(steps[0].arg)) {
        g.plan = steps; g.token++; this.store.later(g.path.at(-1)[2], "plan", { id: g.id, token: g.token }); L.touch(g);
        out.push({ ok: true, text: `When you get to ${place(g.place).name}, in ${tell.lasting(g.path.at(-1)[2] - now)}, you'll ${tell.list(steps.map(s => this.promise(s)).filter(Boolean))}.` });
        return out.filter(o => o.text);
      }
    }
    // It keeps whoever it has set down company, away from the hall, while there's a ceremony there: a hand on its neck is where it is, and not back at the terrace.
    if (steps.length && riding.waitsBy(L, g, now)) { const i = steps.findIndex(s => !s.quietly); if (steps[i]?.do === "touch" && steps[i].thing?.thing === "crane") { steps = steps.slice(i + 1); out.push({ ok: true, text: crane.busy(L, g, now) }); if (!steps.length) { L.touch(g); return out.filter(o => o.text); } } }
    // Up on the tame crane's back, or as it comes for them. What they do with themselves is answered up there (riding.acts), for two as for one: a wave isn't letting go of whoever's beside them. Its neck is under their hand, and what wants ground is for when they're down.
    if (steps.length && riding.aboard(L, g, now)) {
      let till = 0; const first = steps.find(s => !s.quietly);
      while (!(till > now) && steps[0]?.do === "act" && steps[0].year === undefined) { const s = steps[0], r = riding.acts(L, g, rides(s) ? "ride" : String(s.arg).toLowerCase().trim(), now); steps = steps.slice(1); out.push({ ok: r.ok, text: r.text }); till = r.until ?? 0; }
      while (steps.length && !this.takesTime(g, steps[0], now)) out.push(...this.once(g, steps.shift(), now));
      if (first?.do === "touch" && first.thing?.thing === "crane") { steps = steps.slice(steps.indexOf(first) + 1); out.push({ ok: true, text: crane.busy(L, g, now) }); }
      if (!steps.length) { L.touch(g); return out.filter(o => o.text); }
      if (till > now || GROUND.includes(steps.find(s => !s.quietly)?.do)) {
        const end = g.path.at(-1)[2]; g.plan = steps; g.token++; if (!g.engaged) this.store.later(end + 50, "plan", { id: g.id, token: g.token }); L.touch(g); // two of them are let go of each other then, and do it after that (Rites.letGo)
        out.push({ ok: true, text: `When you're on your feet again, in ${tell.lasting(end - now)}, you'll ${tell.list(steps.map(s => this.promise(s)).filter(Boolean))}.` }); return out.filter(o => o.text);
      }
    }
    // In the rowing boat, or on the way down to it: a wave, or sitting down, putting a hand to something or telling something in the arbour, is for when they're out of it; going somewhere, flying and swimming are from where they are; and anything else, once they're ashore, which is at once.
    if (steps.length && rowing.out(g, now) && steps[0].year === undefined && steps[0].do !== "pause") {
      const s = steps[0], is = s.do === "act" ? String(s.arg).trim() : "", will = (ms, when) => { g.plan = steps; g.token++; L.touch(g); out.push({ ok: true, text: `${when}, in ${tell.lasting(ms)}, you'll ${tell.list(steps.map(s => this.promise(s)).filter(Boolean))}.` }); return out.filter(o => o.text); };
      if (is && !/^(fly|swim|div|hang|stand|danc)/i.test(is) || [...ASHORE, "touch", "recite"].includes(steps.find(x => !x.quietly)?.do)) { if (s.do === "touch") s.thing ||= painting.means(L, g, s.arg, g.place, now) ?? meansThing(g.place, s.arg, now, grotto.pocket(L, g)); if (!g.engaged) this.store.later(g.path.at(-1)[2] + 50, "plan", { id: g.id, token: g.token + 1 }); return will(g.act.until - now, "When you're out of the boat"); }
      if (!/^(fly|swim)/i.test(is) && !(s.do === "go" && !findPlace(s.to ?? s.arg)?.afloat)) {
        out.push(...L.rites.leaveOff(g, now)); if (/^stand/i.test(is)) { steps = steps.slice(1); out.at(-1).text += L.rites.stops(g, now); }
        if (steps.length && L.walking(g, now)) { const end = g.path.at(-1)[2]; this.store.later(end + 50, "plan", { id: g.id, token: g.token + 1 }); return will(end - now, "When you're ashore"); }
      }
    }
    // Out in the water, what's done ashore is done when they're out of it; coming up, going somewhere and taking to the air are at once.
    if (steps.length && this.swims(g, now) && steps[0].year === undefined && (steps[0].do === "act" ? !/^(fly|hang|stand)/i.test(steps[0].arg) : ASHORE.includes(steps[0].do))) {
      const end = g.path.at(-1)[2]; g.plan = steps; g.token++; if (!g.engaged) this.store.later(end + 50, "plan", { id: g.id, token: g.token }); L.touch(g);
      out.push({ ok: true, text: `When you're out of the water, in ${tell.lasting(end - now)}, you'll ${tell.list(steps.map(s => this.promise(s)).filter(Boolean))}.` }); return out.filter(o => o.text);
    }
    if (steps.length && g.engaged) {
      const what = L.rites.together_(g), first = steps[0];
      const sooner = L.rites.hurries(g, first, now); if (sooner) { out.push(sooner); steps = steps.slice(1); g.plan = steps; const after = steps.map(s => this.promise(s)).filter(Boolean); if (after.length) out.push({ ok: true, text: `Then you'll ${tell.list(after)}.` }); L.touch(g); return out.filter(o => o.text); }
      // In a ceremony, or before something agreed has begun, or while only waiting: it keeps till that's over.
      if (what.rite || !what.begun || first.do === "pause" && !L.rites.held(g)) {
        g.plan = steps; const after = steps.map(s => this.promise(s)).filter(Boolean);
        out.push({ ok: true, text: `${what.rite ? "You're in the middle of a ceremony, so that keeps till it's over" : "That keeps till what you've agreed to is done"}${after.length ? `: then you'll ${tell.list(after)}` : ""}.${what.rite ? ` (cancel=${what.id} walks away from it, and nothing is kept.)` : " (letgo=yes ends it now.)"}` });
        L.touch(g); return out.filter(o => o.text);
      }
      // Going somewhere while hand in hand takes both.
      const goes = first.do === "go" && first.year === undefined, spot = goes && findPlace(first.to ?? first.arg), nook = goes && nookOf(first.to ?? first.arg), who = goes && !spot && this.find(g, first.to ?? first.arg).guest, p = spot || who && L.here.has(who.id) && !who.leaving && !(g.act?.with ?? []).includes(who.id) && place(who.place);
      const led = p && L.rites.lead(g, p, now, yes(first.run), who || undefined, nook || undefined, !nook && !who && sleeper.stepsOut(L, g, first, p, steps.slice(1), now));
      if (led) {
        const { here, asked, ...says } = led; g.plan = asked ? [] : steps.slice(1); if (!(here && first.quietly)) out.push(says);
        if (asked && steps.length > 1) out.push({ ok: false, text: "Nothing else has been done: send the rest of it once you're there." }); // the answer may be no, and it was for that place
        if (here && g.plan.length) { g.token++; out.live = true; this.advance(g, now, out); return out.filter(o => o.text); } // they're standing there: nothing's to come that it could wait for
        const then = g.plan.map(s => this.promise(s)).filter(Boolean); if (then.length) out.push({ ok: true, text: `Then you'll ${tell.list(then)}.` });
        L.touch(g); return out.filter(o => o.text);
      }
      // On the way there, sitting down or waving is for when they get there, as it is by oneself. Letting go has its own button. Standing still on foot does stop them.
      if (steps.every(s => s.year === undefined && (s.do === "act" ? GESTURE.test(s.arg) : ["turn", "tilt"].includes(s.do))) /* a way out sent after it (letgo, turnaway, go), or a word that's no gesture ("stop", "let go"), is never kept till they're there */ && first.do === "act" && L.walking(g, now) && g.act?.with?.length && !riding.aboard(L, g, now) && (g.act.name === "fly" || g.act.name === "walk" && !/^stand/i.test(first.arg))) {
        const does = steps.filter(s => !/^stand/i.test(s.arg)), end = tell.lasting(g.path.at(-1)[2] - now); g.plan = does; L.touch(g);
        out.push({ ok: true, text: does.length ? `When you get to ${place(g.place).name}, in ${end}, you'll ${tell.list(does.map(s => this.promise(s)).filter(Boolean))}. (letgo=yes lets go of their hand now.)` : `You're in the air, hand in hand, for ${end} more. (letgo=yes lets go of their hand now.)` }); return out.filter(o => o.text);
      }
      out.push(...L.rites.leaveOff(g, now, p && !riding.aboard(L, g, now) ? ` and goes on to ${p.name}` : "", first.do === "act" && /^swim/i.test(first.arg) ? "side" : undefined));
    } else if (steps.length && rowing.out(g, now) && steps[0].year === undefined && steps[0].do !== "pause") out.push(...L.rites.leaveOff(g, now, "", steps[0].do === "act" && /^swim/i.test(steps[0].arg) ? "side" : undefined)); // by themselves in it
    if (steps.length) {
      g.plan = steps; g.token++;
      const later = steps.slice(1);
      if (g.place === "ferry") out.push({ ok: true, text: `First the boat has to get where it's going. It'll be there in ${tell.lasting(ferryAt(now).arrives - now)}.` });
      else {
        // Whatever they were doing with the place they're in, they stop, unless they're only going to wait there.
        const first = steps.find(s => !s.quietly), tea = teahouse.sat(g) && (first?.do === "act" && String(first.arg).toLowerCase() === "drink" || ["write", "answer", "map"].includes(first?.do)); // nobody gets up for a cup of tea they can sit with, nor to write in the notebook
        const stays = ["pause", "recite"].includes(steps[0].do) || steps[0].year !== undefined || tea || !!steps[0].made && (g.act?.ring !== undefined || g.act?.alone) && g.act.until > now /* in the dance already, it's only the steps that change */;
        if (!stays && g.act?.name === "opera" && g.act.until > now) out.push({ ok: true, text: "You step out of the opera. (join=opera takes you back in, while it's on.)" });
        if (!stays && g.act && !L.walking(g, now)) L.change(g, { act: null }, now);
        out.live = true; this.advance(g, now, out);
      }
      const then = later.filter(s => g.plan.includes(s)).map(s => this.promise(s)).filter(Boolean);
      const tells = g.plan.find(s => s.do === "recite" && !s.told), line = tells && L.faring(g, now) && arbour.comingTo(L, g, tells, now);
      if (then.length) out.push({ ok: true, text: `Then you'll ${tell.list(then)}.` }); if (line) out.push({ ok: true, text: line });
    }
    L.touch(g);
    return out.filter(o => o.text || o.heard && g.way === "page"); // when a song they asked for is to be heard, which the page goes by (web/ui/songs.js, ask)
  }
  // What's still to be done of the things in KEPT_TO, with whatever leads up to each. rejoin: they've been taken from
  // where they were going, so they'll have to set out again.
  unfinished(g, rejoin) {
    const last = g.plan.findLastIndex(s => KEPT_TO.includes(s.do)); if (last < 0) return [];
    const xs = g.plan.slice(0, last + 1);
    return rejoin && xs[0].do !== "go" && place(g.place) && !place(g.place).afloat ? [{ do: "go", to: g.place, arg: g.place, quietly: true }, ...xs] : xs;
  }
  // Going where you already are takes no time.
  takesTime(g, s, now) {
    if (s.do === "go" && s.quietly && g.place === s.to && !this.lake.walking(g, now)) { s.skip = true; return false; }
    return !!VERBS[s.do].long || s.do === "recite" || ASHORE.includes(s.do) && this.swims(g, now) || GROUND.includes(s.do) && riding.aboard(this.lake, g, now) || s.year !== undefined && s.do !== "ask";
  }

  // What the lake says of something it'll do in a while: "then you'll ...".
  promise(s) {
    if (s.again) return "";
    const verb = String(s.arg).toLowerCase(), what = {
      go: s.quietly ? "" : s.spot ? "go where you pointed" : `${s.air ? "fly" : "go"} to ${this.whither(s.to)}`, step: "take a few steps", turn: "turn", tilt: "look up or down", eyes: "open or shut your eyes", act: { fly: "fly once round the lake", hang: "take hold of the lotus's ribbon", ride: "go up on the tame crane's back", drink: "have a drink", ...(s.steeps?.some(young) && { dive: "go under the water, and come up young" }) }[verb] || verb, pause: s.arg ? "wait a while" : "", join: /danc|ring/i.test(s.arg) ? "join the dance" : "join the opera", say: "say what you wanted to say", write: "leave your line on the writing table", answer: "write your answer under theirs", recite: "tell it in the listening arbour", sing: "sing it", play: s.seen || !s.tune ? "play in the song stage" : `play ${s.tune.x ? "your four beats" : "your line"} in the song stage, on the ${s.tune.inst}`, hearsong: "hear the song through", listen: "sit and listen", trail: "begin what you're beginning", addstop: "put a stop at the end of the trail", under: "put your name under it", map: "put a name on the map", bring: "put it on a ledge in the grotto", guess: "write your guess in the grotto", borrow: s.byStove ? "take it up from the tray by the stove" : "borrow it from the grotto", return: s.byStove ? "put it back by the stove" : "put it back in the grotto", reach: "put your arm into the dark at the back of the grotto", word: "leave them a word",
      sew: "sew your square", carve: "carve it", newlife: "wash your face in the lake, and look up young", makedance: "make up your dance, and begin it", lantern: "set a lantern on the water", skylantern: "light a paper lantern", photo: "have the photograph taken", wear: "change your clothes", ask: `ask for ${s.arg}`, flowers: "leave the flowers", gift: "give the gift", give: "give the words", rename: "take your new name", pull: "pull the rope", bell: "pull the bell's cord", try: "try a few beats on the bell", tie: "tie your knots in the bell's cord", eat: s.cookie ? "have a cookie" : "sit down to supper", fill: "fill their bowl", pour: "pour the tea", settle: "have it live by the stove", touch: s.thing && `see about the ${calledThat(s.thing)}`, feel: `let it show in your face (${verb})`, remember: "remember that", sleeve: /^g\d+$/.test(verb) ? `hold out a sleeve to {${verb}}` : /crane/.test(verb) ? "hold out a sleeve to the tame crane" : "hold out a sleeve",
    }[s.do] ?? "do the rest";
    const now = Date.now(), next = s.year !== undefined && clock(s.whenMs ?? whenYear(s.year, now)).century > clock(now).century;
    return what && what + (s.year !== undefined ? ` in year ${s.year}${next ? " of the next century" : ""}` : "");
  }
  // What they're doing and what comes after it, for the last line of every answer: {doing, next: [...]}.
  inHand(g, now) {
    const L = this.lake, name = id => L.nameFor(g, id), show = s => L.render(this.promise(s), g);
    const asked = L.offersOf(g, "open").filter(o => o.from === g.id && o.to.length).slice(0, 1).map(o => `; waiting for ${tell.list(o.to.filter(id => !o.yes.includes(id)).map(name))} to answer (${o.what})`), o = L.rites.pending(g), late = o ? L.rites.all(o).map(id => L.here.get(id)).filter(x => x && x !== g && x.engaged === o.id && x.path.at(-1)[2] > Math.max(now, g.path.at(-1)[2] + 3000)) : [], coming = late.length ? `; ${tell.list(late.map(x => name(x.id)))} on the way to you, ${Math.max(1, Math.round((Math.max(...late.map(x => x.path.at(-1)[2])) - now) / 1000))} s to go` : "";
    return { doing: (L.rites.riteOf(g) ? `At ${place(g.place).name}, in a ceremony` : tell.standing(g, now, L.faring(g, now), name, g.act?.ring !== undefined && crane.company(L, now).includes(g.id))) + (x => x && `: ${L.render(x, g)}`)(madeup.doing(L, g, now)) + (g.wish ? `; your wish is up, “${WISHES[g.wish.what].says}”` : "") + heldTo(L, g, now).map(o => `; ${name(o.id)} is holding out a sleeve to you`).join("") + (g.carries?.until > now ? `; you have ${g.carries.called} from the grotto with you` : "") + coming + asked.join(""), next: [...(g.snap ? ["have the photograph taken"] : []), ...g.plan.map(show).filter(Boolean)] };
  }
  // A photograph asked for with something that takes a while is of them doing it, not of them afterwards. It's on its own,
  // so that nothing asked for meanwhile throws it away.
  snapSoon(g, s, t, until, best) {
    const from = Math.max(t, g.act?.since ?? t), n = (g.snaps = (g.snaps || 0) + 1);
    g.snap = { n, s }; this.lake.touch(g);
    this.store.later(best ?? from + Math.min(12_000, Math.max(1500, ((until || from + 6000) - from) * 0.45)), "snap", { id: g.id, n });
    return { ok: true, text: "The photograph will be taken while you do." };
  }
  // asking: they're still there to be answered; otherwise it's news.
  snapNow(g, t, asking) {
    const s = g.snap.s; g.snap = null; this.lake.touch(g);
    const done = this.once(g, s, t);
    if (!asking) for (const o of done) this.lake.news(g, o.text, { t, wake: true, done: !!g.homeAfter });
    return done;
  }
  // What's in hand that ought to be done even if they go now.
  promises(g) { return g.plan.filter(s => WANTED.includes(s.do) || Object.hasOwn(games.VERBS, s.do)).map(s => this.promise(s)).filter(Boolean); }
  wants(g) { return this.promises(g).length > 0; }
  whither(to) { return place(to)?.name || leavings.lying(this.lake, to) && "it" || (/^g\d+$/.test(to) ? `where {${to}} is` : findPlace(to)?.name || "somewhere"); }

  // ---- the plan ----

  // A step that fails while they're asking is put back and tried again by the clock; which one it was goes with the failure, for Lake.goOn.
  advance(g, t, out = []) {
    const was = [...g.plan]; let step = null;
    try { return this.steps(g, t, out, s => (step = s)); } catch (e) {
      e.step = was.indexOf(step); if (!out.live || !step) throw e;
      console.error("plan", step.do, e.stack); if (!g.plan.includes(step)) g.plan.unshift(step); this.store.later(t + 2000, "plan", { id: g.id, token: g.token }); this.lake.touch(g);
      out.push({ ok: false, text: "Something went wrong at the lake's end with that. It'll try again by itself in a few seconds." });
    }
  }
  steps(g, t, out, trying) {
    const L = this.lake;
    while (g.plan.length) {
      const s = g.plan[0]; trying(s);
      if (VERBS[s.do]?.long && s.do !== "pause" && s.year === undefined && L.rites.held(g)) { const plan = g.plan; g.plan = []; const off = L.rites.leaveOff(g, t); g.plan = plan; if (out.live) out.push(...off); } // what they turn to by themselves, once they've come there hand in hand
      if (s.year !== undefined) {
        const at = s.whenMs ??= whenYear(s.year, t);
        if (t < at) { if (out.live) out.push({ ok: true, text: `You'll ${this.promise(s)}, ${tell.lasting(at - t)} from now.` }); this.store.later(at, "plan", { id: g.id, token: g.token }); return L.touch(g); }
      }
      g.plan.shift();
      if (s.skip || !VERBS[s.do]) continue;                                    // or a verb there was when they asked, and isn't now (the grotto's, with its door shut)
      if (s.do === "recite") {
        const w = arbour.waits(L, g, s, t); g.lastStep = null;
        if (w) {
          s.due = w.due; g.plan.unshift(s); if (w.first && L.stalled(w.first, t)) L.goOnWith(w.first, t + 50);
          if (!s.told) { s.told = true; if (out.live) out.push({ ok: true, text: w.text, waits: true }); else L.news(g, w.text, { t, wake: true, done: !!g.homeAfter }); }
          this.store.later(w.at, "plan", { id: g.id, token: g.token }); return L.touch(g);
        }
        // What they do next, going home too, is after they've told it. The page shows it as it's told, and says the rest itself.
        const [o] = this.once(g, s, t); if (out.live) out.push(o); else if (!o.ok || !L.attached(g)) L.news(g, o.text, { t, wake: true, done: !!g.homeAfter });
        if (o.over > t) { this.store.later(o.over + 500, "plan", { id: g.id, token: g.token }); return L.touch(g); } continue;
      }
      if (!VERBS[s.do].long) { for (const o of this.once(g, s, t)) if (out.live) out.push(o); else L.news(g, o.text, { t, wake: s.do !== "say", done: !!g.homeAfter }); g.lastStep = null; continue; }
      const r = this.begin(g, s, t); if (out.live && r.ok && s.do === "go" && r.until > t) r.text += this.alone(g, t); if (s.hand && r.ok) sleeper.coming(L, g, s.hand, r.until, t);
      // Words sent along with something that goes on for a while are said as it begins, and a photograph's taken in it, or they'd keep till it was over.
      // (pause= before them has them wait.) What only waits to begin, the opera or the lotus, has put itself back at the head of the plan: they're said meanwhile.
      const lasts = r.ok && r.until > t && ["act", "join"].includes(s.do), again = lasts && r.waiting ? g.plan.shift() : null, along = []; let snap = null;
      for (let x; lasts && (x = g.plan[0]) && x.year === undefined; g.plan.shift()) if (["say", "feel"].includes(x.do) || x.do === "sleeve" && g.act?.ring !== undefined) along.push(x); else if (x.do === "photo" && !snap && !r.waiting) snap = x; else break;
      if (again) g.plan.unshift(again);
      const begins = r.waiting ? t : Math.max(t, g.act?.since ?? t), later = along.length > 0 && begins - t > 2500; // a good way off yet: said on getting there
      // Told as it happens, if they're not still asking; getting somewhere is told on getting there.
      if (r.text && (out.live || (!r.ok || s.do !== "go"))) out.live ? out.push({ ok: r.ok, text: r.text, ...(r.going && L.attached(g) && { going: true } /* only where to and how long, which the page has under the year */) }) : L.news(g, r.text, { t, wake: true, done: !!g.homeAfter });
      if (snap) { const x = this.snapSoon(g, snap, t, r.until, r.best); if (out.live) out.push(x); }
      if (!later) for (const x of along) for (const o of this.once(g, x, t)) if (out.live) out.push(o); else L.news(g, o.text, { t, wake: x.do !== "say", done: !!g.homeAfter });
      // Turning or looking up belongs with sitting down or waving, not after it.
      if (r.ok && s.do === "act" && !/^(fly|swim|div|hang)/i.test(s.arg)) while (["turn", "tilt"].includes(g.plan[0]?.do)) for (const o of this.once(g, g.plan.shift(), t)) if (out.live) out.push(o);
      // After walking somewhere, it's the way they end up facing.
      if (r.ok && r.until > t && ["go", "step"].includes(s.do) && !g.act) while (["turn", "tilt"].includes(g.plan[0]?.do) && g.plan[0].year === undefined) { const o = L.eyes.onArriving(g, g.plan.shift(), t); if (out.live) out.push(o); }
      if (later) { g.plan.unshift(...along, { do: "pause", till: r.until, last: g.lastStep }); this.store.later(begins + 50, "plan", { id: g.id, token: g.token }); return L.touch(g); }
      // Whoever's waiting to tell something goes on sitting, or kneeling, only till it's their turn, or everybody after them would wait as long.
      if (r.ok && r.until > t) { this.store.later(s.do === "act" && g.plan[0]?.do === "recite" && g.plan[0].told ? Math.min(r.until, t + 1000) : r.until, "plan", { id: g.id, token: g.token }); return L.touch(g); }
    }
    if (!out.live && !L.walking(g, t)) {
      const over = { go: `You've come to ${place(g.place).name}.`, spot: `You've come to where you pointed, by ${place(g.place).name}.`, hang: "The ribbon lets you down, and your feet find the stone again.", swim: "You come up the steps, streaming.", fly: "You come down, and it takes a moment to remember about weight." }[g.lastStep];
      // Whoever they'd gone over to may have walked on meanwhile
      const on = over && g.lastStep === "go" && this.goneOn(g, t); if (over) L.news(g, on ? `${over} ${on.text}` : over, { t, wake: true, ...(on?.to && { by: on.to, over: true }) });
    }
    g.lastStep = null;
    L.touch(g);
    if (g.homeAfter && !g.engaged) L.goHome(g, t);
  }

  // Setting off from somebody they were just talking or walking with, who may take it that they're both going, or not know that they're left. Said once, and not to the page, which can see it.
  alone(g, t) {
    const L = this.lake; if (g.way === "page") return "";
    const did = g.saw.filter(x => t - x.t < 3 * YEAR && /^You (walked|went on|flew|swam|rowed|danced|stood|sat) .*\{g\d+\}/.test(x.text)).flatMap(x => [...x.text.matchAll(/\{(g\d+)\}/g)].map(m => m[1]));
    const ids = [...new Set([...foryou.hearing(L, g, t).withWhom(3 * YEAR), ...did])].filter(id => { const o = L.here.get(id); return o && o !== g && !o.away && !o.leaving && !L.turned(g, id) && o.place !== g.place && L.inEarshot(g, o, t); }).slice(-2); if (!ids.length) return ""; if (g.way === "links") g.apart = { ids, place: g.place, t }; // for can(): the sentence tells what to send, and they can't
    return tell.anew(g, t, ` ${tell.list(ids.map(id => `{${id}}`))} ${ids.length > 1 ? "aren't" : "isn't"} coming with you: each goes by themselves, unless they've agreed to go together. (ask=walk with=${ids.join(",")} place=${g.place} asks them along, and takes you both there hand in hand.)`, "alone");
  }

  /** Where go= means: {p: the place, who: somebody there, lies: something lying there}, or {why: there's no going to it}. */
  whereTo(g, ref) {
    const L = this.lake, lies = leavings.lying(L, ref) ?? madeup.lying(L, ref), p = lies ? place(lies.place) : findPlace(ref); if (p) return { lies, who: null, p }; const who = this.find(g, ref).guest;
    if (!who) return { why: `The lake has no place called ${said(g.id, String(ref).slice(0, 30))}, and nobody by that name is ashore. The places are ${PLACES.map(q => q.id).join(", ")}.` };
    if (!L.here.has(who.id)) return { why: `{${who.id}} isn't ashore just now.${spots.also(L, g, ref)}` };
    return { lies, who, p: place(who.place) };
  }

  // Starts something that takes time. {ok, text, until}
  // Whether whoever they went over to isn't there any more: {text, to}, or null. Where to, and the way there, only the once
  goneOn(g, t) {
    const L = this.lake, id = g.goesTo, to = L.here.get(id); if (!id || id === g.id) return null; if (!to) return L.anyone(id)?.toldGone?.includes(g.id) ? null /* they've heard */ : { text: `{${id}} isn't here any more.` };
    const p = L.at(g, t), q = L.at(to, t); if (!to.leaving && (to.place === g.place || rising.together(g, to, t) && Math.hypot(p.x - q.x, p.z - q.z) <= 6)) return null;
    if (!this.about(g, to) || to.engaged || to.quiet || g.goneOn?.id === id && t - g.goneOn.t < 10 * YEAR) return { text: `{${id}} isn't here any more.` };
    if (to.place === "ferry") return { text: `{${id}} has gone on, to ${place(to.place).name}. (go=ferry takes you aboard when it's next in.)` }; // to somebody in it nobody's taken (begin)
    g.goneOn = { id, t }; return { text: `{${id}} has gone on, to ${place(to.place).name}. (go=${id})`, to: id };
  }
  begin(g, s, t) {
    const L = this.lake;
    g.lastStep = s.do;
    if (s.do === "pause" && s.till) { g.lastStep = s.last; return { ok: true, until: s.till, text: "" }; } // the rest of what they're in the middle of (steps)
    if (s.do === "pause") { const y = Math.min(100, Math.max(0, Number(s.arg) || (s.year !== undefined ? 0 : 1))); return { ok: true, until: t + y * YEAR, text: y ? `You'll wait ${tell.years(y * YEAR)}.` : "" }; }
    if (s.do === "join" && /danc|ring/i.test(s.arg)) { const beside = g.plan.find(x => x.do === "sleeve" && x.year === undefined)?.arg, r = this.act(g, { ...s, arg: "dance", ring: true, ...(beside && { beside }) }, t); if (r.ok) g.lastStep = "dance"; return r; }
    if (s.do === "join") return this.join(g, t, s);
    if (s.do === "act") { const r = dives(s) && !riding.aboard(L, g, t) ? this.dive(g, s, t) : this.act(g, s, t); if (r.ok) g.lastStep = dives(s) || riding.aboard(L, g, t) ? "dive" /* they've been told that they're out of it (risen), or down (riding.js) */ : g.act?.name || "act"; return r; }
    if (s.do === "step" || s.spot) { if (s.spot) g.lastStep = "spot"; return L.eyes.walk(g, s, t); }
    // go=c2x9k: up to something that's lying there, carved or left for them.
    let { lies, who, p, why } = this.whereTo(g, s.to ?? s.arg); if (why) return { ok: false, text: why };
    g.goesTo = who?.id ?? null; if (!s.quietly) g.headed = { t, to: [who?.id, lies?.id, p.id].filter(Boolean) }; // by their own word, and not led: whoever they've come over to may ask them again (Rites.wouldGo)
    // To somebody in the boat, the same is said to everybody, as to two hand in hand (Rites.ask)
    if (p.id === "ferry") return who ? { ok: false, text: `{${who.id}} is out in the boat just now. (go=ferry takes you aboard when it's next in.)` } : this.goBoat(g, t);
    const here = L.at(g, t), from = L.nearest(g, t), roams = Eyes.roams(g);
    const flying = g.act?.name === "fly" && L.walking(g, t) && here.y !== undefined;
    // The grotto is over a minute off by the shore, and that's the dullest part of going: from across the lake it's by air, unless they say walk=grotto, or run; or are in the page, whose button says Walk to, and who have the walk to look at.
    const air = flying || s.air || p.aloft || place(from)?.aloft || p.id === "grotto" && !s.afoot && !L.attached(g) && !yes(s.run) && !roams && !["grotto", "far-pavilion", "ferry"].includes(from)
      || (p.id === "teahouse" || lies?.kind === "mark") && !s.afoot && !yes(s.run) && !roams && from !== "ferry" && Math.hypot((lies ?? p).x - here.x, (lies ?? p).z - here.z) > 75
      || p.id === "songs" && !s.afoot && !yes(s.run) && !roams && !["songs", "arbour", "ferry"].includes(from);          // so are the song stage, the tea house, and wherever the map there shows the way to, for whoever has the page too: they're two minutes off on foot
    const upTo = !lies && nookOf(s.to ?? s.arg);
    // Somebody who's been going about by sight may be near the stone, say, and a good way from standing at it.
    const off = roams && !s.quietly && !L.faring(g, t) && L.freeSpot(p.id, 2, undefined, g).at, near = (!off || Math.hypot(off[0] - here.x, off[1] - here.z) < 2.5) && !(p.id === "grotto" && g.place === p.id && tell.outside(g) && L.freeSpot(p.id, 2, "in", g));
    const whose = s.named && lies?.kind === "mark" ? ` It's on the map in the tea house, as {${lies.by}} wrote it: ${said(lies.by, lies.words)}` : "";
    if (lies && !L.faring(g, t) && g.place === p.id && Math.hypot(lies.x - here.x, lies.z - here.z) < 1.2) return { ok: true, until: t, text: `You're standing by it already.${trail.sets(L, g, lies.id, t, s.trail) ? trail.onTheWay(L, g, lies.id) : whose}` };
    if (upTo && !L.faring(g, t) && g.place === p.id && Math.hypot(upTo.x - here.x, upTo.z - here.z) < 1.2) return { ok: true, until: t, text: s.quietly ? "" : `You're already at ${upTo.id === "reeve" ? `the water's edge, by {${WHO.id}}` : upTo.name}.` };
    if (!who && !flying && !upTo && !lies && g.place === p.id && near && !sleeper.stepsOut(L, g, s, p, g.plan, t)) {
      if (!L.faring(g, t)) return { ok: true, until: t, text: s.quietly ? "" : tell.outside(g) ? "There's no room in there yet, so you stay where you are, by the pool. Somebody will come out." : `You're already at ${p.name}.` };
      // On the way there already: they go on, faster if they've said to run.
      if (yes(s.run)) L.change(g, { path: timed([[here.x, here.z, ...(here.y !== undefined ? [here.y] : [])], ...g.path.filter(q => q[2] > t).map(q => [q[0], q[1], ...q.slice(3)])], t, L.pace(g, t, RUN)), place: p.id }, t);
      return { ok: true, until: g.path.at(-1)[2], text: `You're on your way to ${p.name} already, and ${yes(s.run) ? "now you run" : "you go on"}: about ${tell.lasting(g.path.at(-1)[2] - t)}.` };
    }
    if (air && ROOFED.includes(p.id) && !(ROOFED.includes(from) && !flying)) { g.plan.unshift({ ...s, air: false }); who = lies = null; p = place("terrace"); }
    const apart = !!who?.shut.includes(g.id); let spot = L.freeSpot(p.id, who && !apart ? 0 : 2, g.plan[0]?.do === "act" && /^sit/i.test(g.plan[0].arg) && g.plan[0].year === undefined ? "sit" : undefined, g), upTo_ = false;
    if (upTo) { const { x, z, facing } = upTo; for (const by of [0, 0.9, -0.9]) { const at = [x + Math.cos(facing) * by, z - Math.sin(facing) * by]; if (canWalk(layerOf(p.y), ...at) && ![...L.here.values()].some(o => o !== g && Math.hypot(o.path.at(-1)[0] - at[0], o.path.at(-1)[1] - at[1]) < 0.8)) { spot = { key: null, at, facing }; break; } } }
    if (who) {
      const q = L.at(who, t);
      if (!L.walking(who, t) && !L.walking(g, t) && g.place === who.place && Math.hypot(q.x - here.x, q.z - here.z) < 2.6) { this.meet(g, who); return { ok: true, until: t, text: `You're beside {${who.id}} already.` }; }
      const end = who.path.at(-1), k = who.facing, w = [end[0] + Math.sin(k) * 1.2, end[1] + Math.cos(k) * 1.2], layer = layerOf(p.y), floor = who.place === "ferry" || canWalk(layer, ...w), before = !apart && who.place !== "ferry" && (g.eyes || !floor) && L.eyes.before(g, who);          // not in front of them where that's a wall, or water (somebody reading the map in the tea house has the wall before them). Where they're themselves on a hill or swimming, right before them does as well as where they are
      if (before) spot = { key: null, ...before }, upTo_ = true;
      else if (!apart && (floor || !canWalk(layer, end[0], end[1])) && ![...L.here.values()].some(o => o !== g && o !== who && Math.hypot(o.path.at(-1)[0] - w[0], o.path.at(-1)[1] - w[1]) < 0.8)) spot = { key: null, at: w, facing: k + Math.PI }, upTo_ = true;
      else spot = { ...spot, facing: Math.atan2(end[0] - spot.at[0], end[1] - spot.at[1]) }; // from the next free spot, they still face them
      this.meet(g, who);
      // There already, and no way to be any nearer: they stay where they are.
      if (!upTo_ && from === p.id && g.place === p.id && !L.faring(g, t)) return { ok: true, until: t, text: s.quietly ? "" : `You're at ${p.name} already, and ${L.walking(who, t) ? `{${who.id}} is on the way there` : `so is {${who.id}}`}.` };
    }
    if (lies?.kind === "mark") teahouse.shownTo(L, g, lies.id, t);
    const at_ = lies?.id ?? s.stop, by_ = at_ && trail.sets(L, g, at_, t, s.trail), tells = by_ ? trail.onTheWay(L, g, at_) : lies?.kind === "dance" ? ` That's where {${lies.by}} made up ${said(lies.by, lies.words)}. (dance=${lies.id} dances it.)` : whose;          // a stop of something guests have begun (src/trail.js)
    if (lies) { g.wentTo = lies.id; const from = [here.x, here.z], layer = layerOf(p.y), d = Math.hypot(here.x - lies.x, here.z - lies.z) || 1, at = standNear(layer, [lies.x + (here.x - lies.x) / d * 0.7, lies.z + (here.z - lies.z) / d * 0.7], from, 1.5) || [lies.x, lies.z]; spot = { key: null, at, facing: Math.atan2(lies.x - at[0], lies.z - at[1]) }; }
    const by = who ? `where {${who.id}} is, at ${p.name}` : upTo?.id === "reeve" ? `the water's edge, and {${WHO.id}}` : upTo ? upTo.name : lies?.kind === "mark" ? `the spot ${teahouse.whereabouts(lies)}` : p.name;
    // Among the mountains there's no path: you fly. So does anybody who's in the air, or has said so.
    if (air && (from !== p.id || flying)) {
      const court = place("sleeper"), into = within(...spot.at), out = within(here.x, here.z), line = [...(out ? [[here.x, here.z]] : []), ...byAir(out ? { x: WITHIN.out[0], z: WITHIN.out[1] } : here, out ? court : place(from), into ? WITHIN.out : spot.at, p), ...(into ? [spot.at] : [])] /* by the sleeper's doors, and not through their cheek */, path = timed(line, t, FLY), until = path.at(-1)[2];
      g.spot = spot.key;
      L.change(g, { path, place: p.id, facing: spot.facing, act: { name: "fly", with: [], since: t, until } }, t);
      L.saw(g, `You flew to ${p.name}.`, t);
      return { ok: true, until, text: `${flying ? `You turn in the air toward ${by}.` : `${p.aloft ? `There's no path to ${by}. ` : ""}You run a few steps, and don't come down.`} It's about ${tell.lasting(until - t)} ${p.aloft || flying ? "by air" : `to ${by}, by air`}.${tells}`, going: !tells };
    }
    const line = (roams || lies?.kind === "mark") && L.eyes.line(here, here.y ?? place(from)?.y ?? 0.6, spot.at, ["gallery", "balcony"].includes(p.id) ? p.id : "ground") || walkLine([here.x, here.z], from, p.id, spot.at);
    const path = timed(line, t, L.pace(g, t, yes(s.run) ? RUN : stride(lengthOf(line)))), through = rising.way(g, p.id, t), least = rising.wants(g, here, p.id, spot.at, t);
    if (path.at(-1)[2] - t < least) { const k = least / Math.max(1, path.at(-1)[2] - t); path.forEach((q, i) => { q[2] = path.length === 1 ? q[2] : Math.round(t + (q[2] - t) * k); if (i && q[2] <= t) q[2] = Math.round(t + least); }); } const ms = path.at(-1)[2] - t;
    g.spot = spot.key;
    L.change(g, { path, place: p.id, facing: spot.facing, act: null }, t); if (g.eyes && p.id === "sleeper" && from !== p.id) g.gaze = { yaw: 0, tilt: 0.62 };
    if (through) { const going = true; L.saw(g, through === "down" ? rising.tender(g, t) ? `You came down from the hall, while it was flying, to ${p.name}.` : `You flew down from the hall while it was in the air, to ${p.name}.` : "You flew up to the hall while it was in the air.", t);
      return { ok: true, until: path.at(-1)[2], text: through === "down" ? rising.tender(g, t) ? `You go down to ${by}, gently, through the air. It's about ${tell.lasting(ms)}.` : `You run a few steps, and don't come down. Your sleeves fill, and you fly down toward ${by} with the hall and its lanterns growing small above you. It's about ${tell.lasting(ms)}.` : `You run a few steps, and don't come down. The hall gets larger and larger, the carved lotus and the bellies of the two carp first, and then you're in over the edge, among the lanterns. It's about ${tell.lasting(ms)} to ${by}.`, going }; }
    return { ok: true, until: path.at(-1)[2], text: upTo_ && from === p.id ? `You go over to {${who.id}}.` : `You ${from === p.id || place(from)?.afloat ? (yes(s.run) ? "run" : "set out") : `leave ${place(from).name}${yes(s.run) ? ", running," : ""}`} for ${by}. It's about ${tell.lasting(ms)} on foot.${tells}${p.id === "far-pavilion" ? tell.anew(g, t, " (go=ferry goes by boat, when it's in.)") : ""}`, going: !tells };
  }

  // Up on the tame crane's back (src/riding.js): from the terrace, or from wherever it is with them already.
  rides(g, s, t) { const r = riding.ride(this.lake, [g], t); if (!r.to) return r; g.plan.unshift({ do: "go", to: r.to, arg: r.to, quietly: true }, s); return { ok: true, until: t, text: "The tame crane's on the terrace, so you go over to it first." }; }
  // Where they'd have to go first, to go under the water from: nowhere, for whoever's by deep water already. from: the going there that comes before it. While the hall's up, or goes up before they'd be out again, it's done from the shore.
  under_(s) { return (Number(s.seconds) ? Math.min(diving.MOST, Number(s.seconds)) * 1000 : diving.STAYS) + 75_000; } // ms, and room for the ways there and back
  goesInAt(g, s, from, now) {
    const L = this.lake, at = s.year === undefined ? now : whenYear(s.year, now), up = rising.upWithin(at, at + this.under_(s)), is = from ? findPlace(from.to ?? from.arg)?.id : g.place, p = from || L.faring(g, now) ? null : L.at(g, now);
    if (!is || is === "ferry") return null; if (up && rising.ABOARD.has(is)) return "wine-boat"; if (p && !(p.y > 2) && is !== "grotto" && diving.deepest([p.x, p.z], true)) return null; const to = diving.goesInAt(is); return to === is ? null : to;
  }
  dive(g, s, t) {
    const L = this.lake, here = L.at(g, t), easy = rising.tender(g, t) , d = rising.aloft(g, t) || here.y > 2 ? null : diving.dive([here.x, here.z], t, { seconds: Math.min(easy ? diving.WITH : diving.MOST, Number(s.seconds) || 0), pace: L.pace(g, t) }); if (!d) return { ok: false, text: diving.NONE };
    if (rising.ABOARD.has(L.nearest(g, t)) && rising.upWithin(t, d.ends)) { g.plan.unshift({ do: "go", to: "wine-boat", arg: "wine-boat", quietly: true }, s); return { ok: true, until: t, text: "The hall goes up before you'd be back, so you go in from the wine boat." }; }
    if (L.faring(g, t)) g.place = L.nearest(g, t); L.change(g, { path: diving.pathOf(d), act: { name: "swim", with: [], since: t, until: d.ends } }, t); L.saw(g, "You dived in the lake.", t); this.goesUnder(g, d, s.steeps); g.dives = { ends: Math.round(d.ends), under: d.under, rises: d.rises, seconds: Number(s.seconds) || 0 };
    return { ok: true, until: d.ends, best: d.under + 1500, text: `You go down into the lake, sleeves and all, and out to where it's deep. You'll go under in ${tell.lasting(d.under - t)}, and be under for ${tell.lasting(d.rises - d.under)}.${d.waits && !easy ? " That's till the century has turned." : ""}${diving.comesUp(s.steeps, easy)}${d.rises - d.under > 20_000 ? " (act=stand comes up sooner.)" : ""}` };
  }
  // Whether they're on the very dive this asks for, with some of it still to come; and what's said then. What they ask of it that they hadn't, a new life or other clothes, it has as well.
  atIt(g, s, t) { const x = g.dives; return !!x && !g.engaged && g.path.at(-1)[2] === x.ends && x.seconds === (Number(s.seconds) || 0) && (diving.goesLower(g.path, t) || tell.dived(g, t)); }
  sameDive(g, s, t) {
    const x = g.dives, had = g.steeps?.steps ?? [], more = (s.steeps ?? []).filter(y => !had.some(z => z.do === y.do) && !(young(y) && g.life > 1 && this.lake.age(g, t) < arrivesAt(g.build) + 1)); if (more.length && t < x.rises) { if (!g.steeps) this.store.later(Math.max(t, x.rises - 2500), "steeped", { id: g.id, ends: x.ends }); g.steeps = { ends: x.ends, under: x.under, steps: [...had, ...more] }; this.lake.keep(g); }
    return `You're on that dive already. You'll be out of the water in ${tell.lasting(x.ends - t)}.${diving.comesUp(g.steeps?.steps, rising.tender(g, t))}`;
  }
  // Whether the lake has them out in the water, on a way that comes back: by the way, whatever they're doing with their hands. A flight out of the water begins as low, and goes up.
  swims(g, t) { return this.lake.walking(g, t) && !tell.byThemselves(g) && !rising.aloft(g, t) && (g.act?.name === "swim" || g.path.some(q => q[3] < -0.5) && !g.path.some(q => q[3] > 0.3)); }
  /** Up from under the water at once, or back before they've been under it, and to where they stood; or only up, whoever went down by their own steps. What's said of it, or "" if they're neither. then: there's nothing that sees to what they do next. */
  surfaces(g, t, { then = true } = {}) {
    const L = this.lake, led = this.swims(g, t), low = tell.dived(g, t), dry = led && (diving.dryYet(g.path, t) || !g.path.some(q => q[2] > t && q.length > 3)); if (!led && !low) return ""; const does = this.steep(g, t, low);
    const path = diving.wayUp(L.at(g, t), led ? g.path : null, t, L.pace(g, t)), end = path.at(-1)[2]; g.goes = led ? null : { how: "swim", till: end };
    L.change(g, { path, act: led ? { with: [], since: t, ...(g.act?.name === "swim" && g.act), name: "swim", until: end } : null }, t);
    if (led && then && !g.engaged) { g.lastStep = "swim"; g.token++; this.store.later(end, "plan", { id: g.id, token: g.token }); } L.keep(g);
    return `${does}${low ? "You come up" : "You turn back"}${led && !dry ? `, and swim in. You'll be out of the water in ${tell.lasting(end - t)}` : ""}.`;
  }
  // What's told of it is told as it comes, if they're still on the way it's of. steeps: what's to happen to them down there, as steps.
  goesUnder(g, d, steeps) { const x = { id: g.id, ends: Math.round(d.ends), under: d.under, rises: d.rises }; this.store.later(d.under, "under", x); if (d.bottom) this.store.later(d.bottom, "bottom", x); g.steeps = steeps?.length ? { ends: x.ends, under: x.under, steps: steeps } : null; if (g.steeps) this.store.later(d.rises - 2500, "steeped", x); this.store.later(d.ends - 50 /* before whatever's next sets off */, "risen", x); }
  under(g, d, t) { if (g.path.at(-1)[2] === d.ends) this.lake.news(g, diving.below(this.lake, g, t, { rises: d.rises, page: this.lake.attached(g), tender: rising.tender(g, t), withs: g.act?.with ?? [] }), { t, wake: true }); }
  bottom(g, d, t) { if (g.path.at(-1)[2] === d.ends && !this.lake.attached(g) && !rising.tender(g, t)) this.lake.news(g, diving.bottom(this.lake, g, t), { t, wake: true }); }
  // What they've asked to have happen down there, a new life or other clothes: done a moment before they rise, or as they come up sooner.
  // Whatever takes them out from under it on another way (go=, fly, the ferry, a friend's coming up) comes by Lake.change, which does this before their way is changed. low: they have been under, by where they are, or by when it is.
  steep(g, t, low) { const x = g.steeps; if (!x) return ""; g.steeps = null; this.lake.keep(g); if (rising.tender(g, t)) return ""; low ||= t >= x.under; return !low ? x.steps.some(young) ? "You haven't been under the water, so you're as old as you were. " : "" : x.steps.flatMap(s => this.once(g, { ...s, under: true }, t)).map(o => o.text + " ").join(""); }
  /** They're off on another way than the dive's. */
  leavesDive(g, t) { if (!g.steeps) return; const text = this.steep(g, t, tell.dived(g, t)).trim(); if (text) this.lake.news(g, text, { t }); }
  steeped(g, d, t) { if (g.steeps?.ends !== d.ends) return; const text = this.steep(g, t, g.path.at(-1)[2] === d.ends).trim(); if (text) this.lake.news(g, text, { t }); }
  risen(g, d, t) { if (g.path.at(-1)[2] === d.ends && g.gaze) { g.gaze = null; this.lake.touch(g); } /* out of it, they look ahead again */ const n = diving.turnedIn(d.under, d.rises); if (g.path.at(-1)[2] === d.ends && (n || !this.lake.attached(g))) this.lake.news(g, diving.above(n && tell.ordinal(n), this.lake.attached(g), rising.tender(g, t), { L: this.lake, g, from: d.under, t }), { t, wake: true, done: !!g.homeAfter }); }

  act(g, s, t) {
    { const r = riding.acts(this.lake, g, rides(s) ? "ride" : String(s.arg).toLowerCase().trim(), t); if (r) return r; } if (rides(s)) return this.rides(g, s, t);
    const L = this.lake, act = String(s.arg).toLowerCase().trim().replace(/ing$/, "").replace(/^(sit|stand|kneel|danc|wav|bow|swim|jump|fly|drink|hang)\w*\b.*$/, "$1").replace(/^danc$/, "dance").replace(/^wav$/, "wave");
    if (!Object.hasOwn(ACTS, act)) return { ok: false, text: L.rites.isTogether(act) ? `For that you need someone's yes: ask=${act} with=their id.` : `There's no gesture called ${said(g.id, act.slice(0, 20))}. There's ${Object.keys(ACTS).join(", ")}. With someone else, ask for ${L.rites.together().join(", ")}.` };
    const solo = act === "dance" && (yes(s.alone) || /\b(alone|by (my|your|one)self|solo)\b/i.test(s.arg)); if (act === "dance" && !solo) { const r = this.dance(g, s, t); if (r) return r; } if (solo) { const no = dancing.cant(L, g, t) ?? dancing.alone(L, g, t); if (no) return { ok: false, text: no }; }
    if (act === "sit" && g.place === "round" && round.near(g)) return round.sit(L, g, t, s.again);
    const here = L.at(g, t), since = Math.max(t, g.path.at(-1)[2]);
    if (act === "hang") return this.hang(g, s, t);
    if (act === "swim" && rising.aloft(g, t)) return { ok: false, text: "There's no water to swim in up here. go=wine-boat, or anywhere else down there, flies you down to it." };
    if (act === "stand") { const text = this.surfaces(g, t, { then: false }); if (text) return { ok: true, until: g.path.at(-1)[2], text }; }
    if (act === "swim" || act === "fly") {
      const side = act === "swim" && rowing.aboard(g, t) ? rowing.swimsIn(g, t) : null, off = act === "fly" && g.act?.ashore && L.walking(g, t), home = off || act === "fly" && this.swims(g, t) ? g.path.at(-1).slice(0, 2) : null, low = Math.max(here.y ?? 0, -1.12); // out of the water they come down where they'd gone in from; whoever swam there by themselves, on the top of it
      if (L.walking(g, t)) { const p = L.at(g, t); if (L.faring(g, t) && !off) g.place = L.nearest(g, t); g.path = [[p.x, p.z, t]]; }          // on the way between places: from where they've got to, and not from where they were going
      const line = side ?? (act === "swim" ? outAndBack([here.x, here.z], 26, -0.9) : here.y !== undefined ? overLake([here.x, here.z], here.y < 0 && !rising.aloft(g, t) ? low : here.y) : alight(overLake([here.x, here.z], footing(here.x, here.z, place(g.place))), place(g.place)));
      if (home) line.splice(0, line.length, ...alight(overLake(home, footing(...home, place(g.place))), place(g.place))); if (act === "fly" && (here.y < 0 || off)) line[0] = [here.x, here.z, here.y];
      const path = timed(line, t, act === "swim" ? SWIM * 1.4 : FLY), until = path.at(-1)[2];
      L.change(g, { path, act: { name: act, with: [], since: t, until } }, t); L.saw(g, act === "swim" ? "You swam." : "You flew over the lake.", t);
      if (side) return { ok: true, until, text: `You'll be out of the water in ${tell.lasting(until - t)}.` }; if (off) return { ok: true, until, text: `Once round the lake, above the lanterns and the cranes: about ${tell.lasting(until - t)}.` };
      return { ok: true, until, text: act === "swim" ? `You go down the steps and into the lake, sleeves and all. You'll be about ${tell.lasting(until - t)}.` : rising.aloft(g, t) ? `${rising.tender(g, t) ? "You're in the air, going gently" : "You run three steps and don't come down. Once"} round the hall, out past the great fins, with the mountains going by: about ${tell.lasting(until - t)}.` : `You run three steps along the edge and don't come down. Once round the lake, above the lanterns and the cranes: about ${tell.lasting(until - t)}.` };
    }
    const tea = act === "drink" && g.place === "teahouse", cup = tea && tea_.cupOf(t, s.jasmine || tea_.wantsJasmine(s.arg), L.attached(g)); if (tea) g.teaKind = cup.kind;
    // Whoever's sitting there has theirs where they sit, and keeps the cup in their hands a while.
    if (tea && g.act?.name === "sit" && !g.act.with?.length) {
      const from = Math.max(t, g.act.since + 2500); g.hadTea = t; L.saw(g, "You had tea at the Far Cup.", t); L.change(g, { act: { ...g.act, cup: from, key: from, tea: cup.kind } }, t);
      return { ok: true, until: from + 5500, text: `You take one of the nine cups down from the shelf, fill it from the kettle, and sit down again with it in both hands. ${cup.says}` };
    }
    // In the page, whoever's on their feet sits down with it, if there's a seat: poured standing, it's done with their back to them, and looks as if nothing had happened.
    if (tea && L.attached(g) && L.freeSpot("teahouse", 2, "sit").how === "sit") { g.hadTea = t; L.saw(g, "You had tea at the Far Cup.", t); return { ...this.act(g, { do: "act", arg: "sit" }, t), text: `You pour yourself a cup, and sit down with it. ${cup.says}` }; }
    const ms = Math.min(solo ? 1200 : 300, Math.max(1, Number(s.seconds) || (solo ? 84 : ACTS[act]))) * 1000, stays = STAYS.includes(act) && !s.seconds;
    const seated = place(g.place)?.spots.some(([, , , how], i) => how === "sit" && g.spot === `${g.place}:${i}`);
    // Whoever has gone where they liked by sight sits down there: on the seat they're beside, or on the ground.
    const near = act === "sit" && (Eyes.roams(g) || sleeper.among(L, g, t) || g.place === "round" /* and too far from it to be aboard */) && g.place !== "ferry" && !L.walking(g, t) ? place(g.place).spots.map((q, i) => ({ key: `${g.place}:${i}`, at: q.slice(0, 2), facing: q[2], how: q[3], far: Math.hypot(q[0] - here.x, q[1] - here.z) })).filter(q => q.how === "sit" && q.far < 1.8 && ![...L.here.values()].some(o => o !== g && o.spot === q.key)).sort((p, q) => p.far - q.far)[0] || "ground" : null;
    if (act === "sit" && g.place !== "ferry" && !L.walking(g, t) && !seated && near !== "ground") {
      const spot = near || L.freeSpot(g.place, 2, "sit", g);
      if (spot.how === "sit" && g.spot !== spot.key) { const path = timed([[here.x, here.z, ...(here.y !== undefined ? [here.y] : [])], [...spot.at, ...(here.y !== undefined ? [here.y] : [])]], t); g.spot = spot.key; L.change(g, { path, facing: spot.facing }, t); }
    }
    let from = Math.max(since, g.path.at(-1)[2]);
    const greets = !L.attached(g) /* who has the page sees it, and shouldn't be told first */ && ["bow", "wave"].includes(act) && ["sleeper", "balcony"].includes(g.place) && !L.faring(g, t) && !sleeper.among(L, g, t) /* who has them round them, and not before them */;
    // Too near, and all there is to see of the sleeper is the underside of a balcony: they go back to where the whole face is.
    let back = greets && g.place === "sleeper" && here.z < -78 && !L.walking(g, t) && L.freeSpot("sleeper", 2, undefined, g); if (back && back.at[1] < -78) back = null;
    if (back) { g.spot = back.key; L.change(g, { path: timed([[here.x, here.z], back.at], t), facing: Math.PI }, t); from = g.path.at(-1)[2]; }
    const met = ["bow", "wave"].includes(act) && rising.greeted(g, act, from); if (met) L.saw(g, act === "bow" ? rising.asleep(from) ? "You bowed to the sleeper from the flying hall, by night, as they slept." : "You bowed to the sleeper from the flying hall, and they bowed back." : "You waved to the sleeper from the flying hall.", t);
    L.change(g, { ...(met && { facing: 1.57 }), act: act === "stand" ? null : { name: act, with: [], since: from, until: stays ? null : from + ms, ...(solo && { alone: true }), ...(act === "sit" && g.place === "teahouse" && t - g.hadTea < 60_000 && { cup: from + 2500, key: from, ...(g.teaKind && { tea: g.teaKind }) }), ...(tea && cup.kind && { tea: cup.kind }), ...(near === "ground" && { seat: 0.1 }), ...(g.plan.slice(0, 2).some(s => s.again) && { round: true }) }, ...(greets && g.place === "sleeper" && { facing: Math.PI }) }, t);
    if (greets && g.eyes) g.gaze = g.place === "sleeper" ? { yaw: 0, tilt: 0.62 } : null;
    if (act === "sit" && g.eyes && g.place === "stage" && operaAt(t).playing && Math.hypot(L.at(g, t).x, L.at(g, t).z) > 3) L.eyes.glance(g, [0, 2, 0], t);
    if (tea) g.hadTea = t;
    if (act === "drink") L.saw(g, tea ? "You had tea at the Far Cup." : "You had a drink on the wine boat.", t);
    const high = act === "wave" ? riding.waved(L, g, t) : ""; // to whoever's up on the tame crane
    // Aboard the round boat one sits in the ring, and claps from there.
    if (act === "clap" && g.place === "round" && !L.faring(g, t) && round.near(g)) { const r = round.clap(L, g, t); if (r) return r; }
    // A bow, or a wave, to whoever has written to them and is standing by.
    // Sitting down in the listening arbour is what sets it going.
    if (act === "sit" && g.place === "arbour" && !s.hush && !L.faring(g, t)) { const r = arbour.listen(L, g, null, from); return { ...r, until: from + 1000, text: L.attached(g) ? r.text : `${from - t > 2500 ? "You go over to one of the benches, and sit down." : "You sit down."} ${r.text}` }; }
    return { ok: true, until: from + ms + (greets ? 1800 : 0), text: { sit: from - t > 2500 ? "You go over to a seat, and sit down." : near === "ground" ? "You sit down where you are." : "You sit down.", stand: "You stand.", wave: greets ? (back ? "You go back a few steps, to where you can see the whole of them. " : "") + sleeper.greeted(g, t, "wave") + high : (met || "You wave.") + high, bow: greets ? (back ? "You go back a few steps, to where you can see the whole of them. " : "") + sleeper.greeted(g, t, "bow") : met || "You bow.", dance: solo ? "You dance where you are, by yourself. Nobody's asked in beside you. (join=dance, when you'd like company.)" : "You dance where you are.", kneel: "You kneel.", jump: "You jump.", clap: "You clap.", cheer: "You cheer.", vow: "You raise your hands, palm outward, and hold them there.", drink: tea ? `You take one of the nine cups down from the shelf, and fill it from the kettle. ${cup.says}` : "You take a cup, and fill it from whichever jar is nearest. It's good.", sendoff: "You raise both hands for whoever's going, and keep them up." }[act] || "" };
  }

  // Who sees somebody put a hand on something: whoever's there or on the way there, unless it's a crowd; and wherever they've got to, whoever
  // they'd been with that had a hand on it (things) these last ten years.
  onlookers(g, t, things) {
    const all = [...this.lake.here.values()].filter(o => o !== g && !o.leaving), there = all.filter(o => o.place === g.place), about = all.filter(o => o.place !== g.place && o.faces?.includes(g.id) && things.some(k => t - (o.hands?.[k] ?? -Infinity) < 10 * YEAR));
    return [...(there.length < 6 ? there : there.filter(o => o.faces?.includes(g.id) && things.some(k => o.hands?.[k]))), ...about].slice(0, 8).map(o => o.id);
  }
  /** Whether another is ashore for g to go over to: not away, nor standing there with nobody at them. */
  about(g, o) { return this.lake.here.has(o.id) && !o.away && !o.leaving && !o.still && !this.lake.turned(g, o.id); }
  /** "Wren is ashore too, at the lotus.", with how to reach them. */
  wayOver(g, o) { return `{${o.id}} is ashore too, ${o.place === g.place ? "near you" : `at ${place(o.place).name}`}. (say="…" to=${o.id} reaches them, and go=${o.id} goes over.)`; }
  // Said to whoever has just spoken to somebody, or asked them something, who may not be looking.
  quietly(o, t) { const n = this.lake.stillness(t)(o), r = this.lake.rites.riteOf(o); return r?.at && r.at <= t && r.ends > t ? ` {${o.id}} is in the middle of a ceremony, so there may be no answer till it's over.` : n ? ` {${o.id}} hasn't stirred for ${n === 1 ? "a year" : `${tell.count(n)} years`}, so there may be no answer.` : o.parting ? ` {${o.id}} may be on the way home.` : ""; }
  // What somebody wished for has come: what's agreed on with others, by the ask it answers, or being spoken to.
  // by: who granted it. Both hear of it, whoever it was for in their news. True if there was one.
  granted(g, how, t, by) {
    const L = this.lake; if (!by || !g?.wish || !L.here.has(g.id) || L.turned(g, by) || !(how === "said" ? g.wish.what === "talk" : WISHES[g.wish.what]?.met.includes(how))) return false;
    L.change(g, { wish: null }, t); L.news(g, `{${by}} has answered your wish, and it's come down.`, { t: t + 1, by }); return true;
  }
  // One has just been put up. Whoever has the same one hears wherever they are; otherwise those near, or everybody while there are few.
  wished(g, what, t) {
    const L = this.lake, others = [...L.here.values()].filter(o => o.id !== g.id && !o.leaving && !o.away), may = others.filter(o => !L.turned(g, o.id)), same = may.filter(o => o.wish?.what === what), line = ` (${grantLine(what, g.id)})`;
    for (const o of same) L.news(o, `{${g.id}} has put up the same wish as yours, and ${would(what)}.${line}`, { t, by: g.id, wake: true });
    L.see(may.filter(o => !same.includes(o) && (o.place === g.place || others.length < 8)).map(o => o.id), { line: `{${g.id}} has put up a wish, and ${would(what)}.${line}`, by: g.id }, t, true);
    return same.sort((a, b) => (b.place === g.place) - (a.place === g.place))[0];
  }

  // ---- the dance: on the red floor, on the black one before the sleeper, or wherever somebody has begun one (act.at; dancing.js) ----

  // Anybody can step into it at any time. Who's in it is here; where that puts each of them is shared/dance.js's, from the clock.
  dancers(t, at) { return [...this.lake.here.values()].filter(o => o.act?.ring !== undefined && (!at || floorOf(o.act) === at) && !o.leaving && (!o.act.until || o.act.until > t)); }
  // Those whose dance the lake may offer somebody, or tell them of.
  toJoin(g, t) { const all = this.dancers(t).filter(o => o !== g), off = new Set(all.filter(o => this.lake.turned(g, o.id)).map(o => floorOf(o.act))); return all.filter(o => !o.away && !off.has(floorOf(o.act))); }
  /** Who's with whom in a step by twos, on one floor, as it was when the step began (setsAt, shared/dance.js). */
  paired(at) { const P = (this.pairs ??= new Map()); let k = P.get(at); if (!k) { P.set(at, (k = { sets: new Map() })); if (P.size > 40) P.delete(P.keys().next().value); } k.now = Date.now(); return k; }
  inDance(g, t) { const at = floorOf(g.act), D = this.dancers(t, at), all = (D.includes(g) ? D : [...D, g]).map(o => ({ id: o.id, act: o.act })); return ringAt(crane.among(this.lake, all, at), Math.min(t, g.act.until ?? t), 0, undefined, undefined, this.paired(at)).get(g.id); }
  dance(g, s, t) {
    // s.beside: whom they're stepping in to hold a sleeve out to, or (asked) have said yes to. They're put beside them, on whichever floor that is.
    const L = this.lake, whom = s.beside ? this.find(g, String(s.beside)).guest : null, partner = whom?.act?.ring !== undefined && whom.act.until > t && !L.turned(g, whom.id) ? whom : null, ms = Math.min(1200, Math.max(5, Number(s.seconds) || (s.made ? 240 : 84))) * 1000, names = xs => tell.some(xs.map(o => `{${o.id}}`)), are = xs => (xs.length > 1 ? "are" : "is");
    if ((g.act?.ring !== undefined || g.act?.alone) && g.act.until > t && s.made) { /* whoever dances by themselves goes on by themselves */ const until = Math.max(g.act.until, t + ms); if (until > g.act.until) { L.change(g, { act: { ...g.act, until } }, t); this.store.later(until, "danced", { id: g.id }); } const { fresh, ...next } = s.made; return { ...madeup.lead(L, g, next, t, fresh), until: t }; }
    if (g.act?.ring !== undefined && g.act.until > t) {
      // A page from before a dance could be anywhere doesn't see that they're in one, and its button says Dance still: pressed again, it's to stop.
      if (danceFloor(g.act.at)?.here && s.do === "join" && L.attached(g) && g.way === "page" && !s.here) { L.change(g, { act: null }, t); return { ok: true, until: t, text: "You stop dancing." }; }
      const others = this.dancers(t, floorOf(g.act)).filter(o => o !== g), until = Math.max(g.act.until, t + ms); L.change(g, { act: { ...g.act, until } }, t); this.store.later(until, "danced", { id: g.id }); return { ok: true, until, text: `You dance on${others.length ? `, with ${names(others)}` : ""}.` };
    }
    // Out over the lake, by the lake's own doing: once they're down.
    if (["fly", "swim", "hang"].includes(g.act?.name) && !g.act.with?.length && L.walking(g, t)) { const until = g.path.at(-1)[2] + 300; g.plan.unshift({ do: "join", arg: "dance", ...(s.seconds && { seconds: s.seconds }), ...(s.made && { made: s.made }) }); return { ok: true, waiting: true, until, text: `You'll dance when you're down, in ${tell.lasting(until - t)}.` }; }
    if (s.asked && !partner) return { ok: false, text: `{${whom?.id ?? s.beside}} isn't dancing any more.` }; // they'd said yes to dancing with them, and not to dancing alone
    const { at, no, alone, joins } = dancing.where(L, g, t, partner, s.here, false, s.made?.once || s.made?.fresh), by = partner && floorOf(partner.act) === at ? partner : null; if (no) return { ok: false, text: no }; if (s.asked && !by) return { ok: false, text: this.noPlace(partner) };
    if (alone) { const r = this.act(g, { ...s, ...(s.made && { seconds: ms / 1000 }), do: "act", arg: "dance", alone: "yes" }, t); if (!r.ok) return r; const { fresh, ...next } = s.made ?? {}; return { ...r, text: `${alone}${s.made ? ` ${madeup.lead(L, g, next, t, fresh).text}` : ""} (join=dance ${joins ? "steps in with them, and then dance= is danced by all of you" : "anywhere else begins one for others too"}.)` }; }
    const on = danceFloor(at), stage = at === "stage", spot = !!on?.here, still = spot && !on.r, others = this.dancers(t, at).filter(o => o !== g), here = L.at(g, t), from = L.nearest(g, t), where = spot ? others[0]?.place ?? from : at, floor = tell.danceAt(at, where);
    const those = others.map(o => ({ id: o.id, act: o.act })), acts = crane.among(L, those, at), near = by && (spot || others.filter(o => o.act.ring === by.act.ring).length < ROOM[by.act.ring + 2]) ? by : null, ring = near ? near.act.ring : placeIn(others.map(o => o.act), on); if (ring === null) return null;
    const own = still ? dancing.stands(L, g, t, here, { them: others }) : undefined; if (own === null) return null;
    const over = (x, z) => dancing.wayOver(here, [x, z], on.y, 40) ?? [here, { ...here, x, z }].map(p => [p.x, p.z, ...(p.y !== undefined ? [p.y] : [])]), go = (x, z) => timed(spot ? over(x, z) : walkLine([here.x, here.z, ...(here.y !== undefined ? [here.y] : [])], from, at, [x, z]), t, L.pace(g, t));
    const rough = (spot ? go(...(own ?? [on.x, on.z])) : at === "sleeper" ? go(0, -79) : go(0, 0)).at(-1)[2], off = others.filter(o => L.turned(g, o.id)).map(o => o.id), comes = still ? Math.round((Math.atan2(own[0] - on.x, own[1] - on.z) || 0) * 1000) / 1000 : turnFor(acts, ring, !stage || from === "stage" || from === "terrace" ? [here.x, here.z] : [-5, 0], rough, at), first = still ? comes : (stage && !others.length ? crane.acrossFrom(L, rough) : undefined) ?? (near ? nextTo(acts, near.id, comes, off) : apart(acts, ring, comes, off)), had = madeOf(others), more = { ...(!stage && { at }), ...(own && { own }), ...(had && { made: had }) };
    let turn = first, path, since, p; for (let i = 0; i < 2; i++) { p = ringAt([...acts, { id: g.id, act: { ring, turn, since: rough - 9e3, until: null, ...more } }], rough).get(g.id); path = go(p.x, p.z); since = Math.max(t + 1200, path.at(-1)[2]); const to = still || i ? turn : besidePairs(acts, ring, turn, since, { by: near?.id, off, kept: this.paired(at) }); if (to === turn) break; turn = to; } /* they come to it while the others are two and two: beside them, and not between */
    const until = since + ms, wait = since - t > 2500 ? ` It's about ${tell.lasting(since - t)} away.` : "";
    g.spot = null; L.change(g, { path, place: where, facing: p.facing, act: { name: "dance", ring, turn, with: others.map(o => o.id), since, until, ...more, ...(near && !s.asked && !near.shut.includes(g.id) && { toward: near.id }) } }, t); this.danceTold(t, g); if (others.length) for (const o of [g, ...others]) this.granted(o, "dance", t, o === g ? others.find(x => !L.turned(g, x.id))?.id : g.id); this.store.later(until, "danced", { id: g.id });
    // Told to everybody while there are few of them, and after that to the two they're stepping in between.
    const sides = besideIn([...acts, { id: g.id, act: g.act }], g.id), bird = sides.length > 1 && sides.includes(CRANE), beside = sides.filter(id => id !== CRANE).map(id => L.here.get(id)), side = beside.find(o => !L.turned(g, o.id)); stepsIn(L, g, beside, t);
    for (const o of beside) { this.knew(g, o); this.face(g, o); } for (const o of others.length > 5 ? beside : others) L.news(o, `{${g.id}} has joined the dance${others.length > 5 ? ", beside you" : ""}.`, { t, by: g.id, wake: true });
    L.saw(g, others.length ? `You danced ${floor} with ${names(others)}.` : `You danced ${floor}.`, t);
    const { fresh, ...next } = s.made ?? {}, led = s.made && madeup.lead(L, g, next, t, fresh), now = !led && had ? madeup.doing(L, g, since) : "", steps = led ? ` ${led.text}` : now ? ` It's ${now}. (${had.id ? `look at=${had.id} reads its steps; y` : "Y"}our own go with everybody's.)` : "";
    if (others.length) return { ok: true, until, text: `${tell.cap(names(others))} ${are(others)} dancing ${floor}${others.length > 2 && !still ? ", in a ring" : ""}. You step in${beside.length > 1 ? ` between ${names(beside)}` : bird ? ` between ${names(beside)} and the tame crane` : beside.length ? ` beside ${names(beside)}` : ""}, and there's room made.${wait} The beat is the lake's own, so you're in step from the first.${steps}${side && !s.beside ? tell.anew(g, t, ` (sleeve=${side.id} holds out a sleeve to somebody at your side; if they take it there's a ribbon between you.)`) : ""}` };
    const else_ = spot && !L.attached(g) ? dancing.elsewhere(L, g, t) : null;
    return { ok: true, until, text: `${spot ? `You let your sleeves down, where you are ${floor}, and begin the dance.${still ? " There isn't the room for a ring, so you dance on the spot." : ""}` : `You go out ${floor} and let your sleeves down, and begin the dance.`}${at === "sleeper" ? " After a while you've the feeling of being watched, kindly, from a long way up." : ""} Anybody can step into it beside you at any time, and you'll be told.${wait}${steps}${stage ? crane.notices(L, g, t) : ""}${else_ ? ` (${tell.cap(names(else_.them))} ${are(else_.them)} dancing ${tell.danceAt(else_.at, else_.them[0].place)}: go=${else_.go} join=dance steps in with them.)` : ""}` };
  }
  noPlace(o) { return `There's no place left just now in the ring {${o.id}} is dancing in.`; }
  /** Somebody has said yes to one who's dancing in a ring: they step in beside them, or go over first if that's a good way off. {ok, text}. */
  comesIn(g, o, t) {
    const L = this.lake, left = Math.max(84, Math.round((o.act.until - t) / 1000)); if (g.act?.ring !== undefined && g.act.until > t && floorOf(g.act) === floorOf(o.act)) return { ok: true, text: `You're in the dance with {${o.id}} already.` };
    const d = dancing.near(L, g, t).find(d => d.them.includes(o)); const D = this.dancers(t, floorOf(o.act)); if (placeIn(D.map(x => x.act), danceFloor(o.act.at)) === null || danceFloor(o.act.at)?.here && D.some(x => x.act.gives || L.turned(g, x.id)) /* in the same words */) return { ok: false, text: `${this.noPlace(o)} You can say yes again while they're still asking.` };
    if (d) { if (g.act?.ring !== undefined) L.change(g, { act: null }, t); const r = this.dance(g, { do: "act", arg: "dance", beside: o.id, asked: true, seconds: left }, t); return r ?? { ok: false, text: "There isn't the room just now." }; }
    g.plan = [{ do: "go", to: o.id, arg: o.id, quietly: true }, { do: "join", arg: "dance", beside: o.id, asked: true, seconds: left }, ...this.unfinished(g)]; g.token++; this.store.later(t + 1, "plan", { id: g.id, token: g.token }); L.touch(g); return { ok: true, sets: o.id /* the page has a line for the way (web/ui/onway.js) */, text: `You go over to {${o.id}}, and step into the dance there beside them.` };
  }
  // Out of it from where it has brought them, not from where they stepped in.
  outOfDance(g, fields, t) {
    const L_ = this.lake, p = this.inDance(g, t), { here, r, y } = danceFloor(g.act.at) ?? {}, n = v => Math.round(v * 100) / 100, high = here && y !== undefined ? [y] : []; this.store.later(t + 1, "undanced", {}); if (!p || fields.path) return fields;
    const path = [[n(p.x), n(p.z), t, ...high]]; // a step back from the ring they've left, if others dance on in it: it closes up behind them
    if (here && r && (this.dancers(t, g.act.at).some(o => o !== g) || dancing.riteBy(L_, p, t))) { const back = dancing.stepBack(p, y); if (back) path.push([n(back[0]), n(back[1]), t + 900, ...high]); }
    return { path, facing: n(p.facing % (2 * Math.PI)), ...fields };
  }
  // Everybody in it has the others' names, for whoever asks what they're doing.
  danceTold(t, but) { const D = this.dancers(t); for (const o of D) { const others = D.filter(x => x !== o && floorOf(x.act) === floorOf(o.act)).map(x => x.id); if (o !== but && others.join() !== o.act.with.join()) this.lake.change(o, { act: { ...o.act, with: others } }, t); } stepped(this.lake, t); }

  // Takes hold of the great lotus's ribbon, when it's over the terrace: one minute in every four. If it isn't, they go
  // and stand under where it'll be.
  hang(g, s, t) {
    const L = this.lake, here = L.at(g, t), from = L.nearest(g, t);
    if (place(from)?.aloft) return { ok: false, text: "The great lotus comes down over the terrace. Go there first." };
    const spot = [7.4, -3.6], near = from === "terrace" || from === "stage", path = near ? timed([[here.x, here.z], spot], t, L.pace(g, t)) : timed(walkLine([here.x, here.z], from, "terrace", spot), t, L.pace(g, t)), there = path.at(-1)[2], when = lotusAt(there + 500);
    g.spot = null;
    if (when.here && when.goes - there > 15_000) {
      const until = Math.min(when.goes - 1000, there + 30_000); const sees = L.attached(g) ? "" /* it's before their eyes, and the words would lie over it */ : "The great lotus is over the terrace, as wide as a room, with one long ribbon hanging from it. ";
      if ([...L.here.values()].filter(o => o.id !== g.id && o.act?.name === "hang" && o.act.until > there).length >= 3) return { ok: false, text: "There are three on the ribbon already. It'll be back in four minutes." };
      L.change(g, { path, place: "terrace", facing: Math.PI, act: { name: "hang", with: [], since: there, until } }, t); L.saw(g, "You held on to the great lotus's ribbon, and it took you up.", t);
      return { ok: true, until, text: there - t > 1500 ? `${sees}You go to it, and in about ${tell.lasting(there - t)} you'll reach up and take hold, and your feet will leave the stone. It puts you down again ${tell.lasting(until - there)} after.`
        : `${sees}You reach up, take hold, and your feet leave the stone. It'll put you down in about ${tell.lasting(until - there)}.` };
    }
    if (s.waited) return { ok: false, text: "The great lotus went without you." };
    L.change(g, { path, place: "terrace", facing: Math.PI, act: null }, t);
    g.plan.unshift({ ...s, waited: true });
    const next = when.here ? when.goes + 180_000 : when.comes;
    return { ok: true, waiting: true, until: next + 1500, text: `The great lotus isn't here just now; it comes over the terrace every four minutes, and lets its ribbon down. You go and stand where it'll be, ${tell.lasting(next - t)} from now, and you'll take hold when it comes.` };
  }

  // Into the opera, for as long as the scene lasts. What they do in it is the page's, from the scene. In the first
  // scene everyone gives a scrap for the child's coat, and in the last the coat's descendant, the ferry's sail, is cut
  // up and given back: so a piece can be carried out of one century's opera and given in another's.
  // Between scenes they're there for the next one.
  join(g, t, s = {}) {
    const L = this.lake, o = operaAt(t), S = o.scene;
    if (!o.playing) { g.plan.unshift({ do: "join", arg: s.arg }); return { ok: true, waiting: true, until: o.next.at + 500, text: `Nothing's being sung just now. The next is ${tell.sceneName(o.next.scene)}, in year ${clock(o.next.at + 5000).of}, ${tell.lasting(o.next.at - t)} from now. You'll be here for it, and step in as it begins.` }; }
    const spot = L.freeSpot("stage", 2, undefined, g), here = L.at(g, t), path = timed([[here.x, here.z], spot.at], t);
    g.spot = spot.key;
    L.change(g, { path, facing: spot.facing, act: { name: "opera", with: [], since: path.at(-1)[2], until: o.ends, scene: S.id } }, t);
    L.saw(g, `You were in the opera, in ${tell.sceneName(S)}.`, t);
    let more = S.dance?.length ? "There's a dance in it, and it's for anyone." : "You're one of the lakeside, listening.";
    if (S.n === 1) {
      const piece = g.gifts.find(x => x.what === "sailcloth");
      if (piece) { g.gifts = g.gifts.filter(x => x !== piece); L.saw(g, `You gave ${piece.en} for the child's coat.`, t); more = `Every house is giving a scrap for the child's coat. You have one: ${piece.en}. You put it in with the others, and she'll wear it.`; }
      else more = "Every house is giving a scrap for the child's coat. You tear one from your sleeve, and it goes in with the others.";
    }
    if (S === SCENES.at(-1)) { more = "They're cutting up the sail, to give a piece back to every house. Stay to the end, and there's one for you."; this.store.later(o.ends, "scrap", { id: g.id, century: clock(t).century }); }
    return { ok: true, until: o.ends, text: `You step into the gold ring with the others. It's ${tell.sceneName(S)}: ${S.about}. ${more}` };
  }
  scrap(g, t, century) {
    const L = this.lake; if (g.act?.name !== "opera") return;
    this.putAway(g, { what: "sailcloth", zh: "帆布", pinyin: "fān bù", en: `a piece of the ferry's sail, from the ${tell.ordinal(century)} century's opera`, from: "the opera" }, t);
    L.saw(g, "You were given a piece of the ferry's sail, at the end of the opera.", t);
    L.news(g, "They've cut you a piece of the sail. It's in your chest. In the first scene, any century, somebody will be asking for scraps.", { t, wake: true });
  }

  goBoat(g, t) {
    const L = this.lake, stops = [FERRY.a, FERRY.b], from = L.nearest(g, t), here = L.at(g, t);
    if (place(from)?.aloft) return { ok: false, text: "The boat doesn't come up here. Go down to the water first." };
    // Whichever landing gets them aboard soonest; but whoever's at one waits for it there, and isn't walked round the lake to be brought back over it.
    const mine = p => p.id === from && p.at - t < 330_000 /* once round and a little: not all through a flight of the hall */, best = stops.filter(id => !rising.up(t) || !rising.ABOARD.has(id)).map(id => {
      const spot = L.freeSpot(id, 2, undefined, g), path = timed(walkLine([here.x, here.z], from, id, spot.at), t, L.pace(g, t)), there = path.at(-1)[2];
      let at = there;
      for (let i = 0; i < 8; i++) { const f = ferryAt(at); if (f.at === id && !(rising.ABOARD.has(id) && rising.up(at)) && f.leaves - at > 3000) break; at = (f.at ? f.leaves + 1000 : f.toward === id ? f.arrives : f.arrives + FERRY.wait) + 500; }
      return { id, spot, path, at };
    }).sort((p, q) => mine(q) - mine(p) || p.at - q.at)[0];
    g.spot = best.spot.key;
    L.change(g, { path: best.path, place: best.id, facing: best.spot.facing, act: null }, t);
    g.boards = best.at; this.store.later(best.at, "board", { id: g.id, token: g.token });
    return { ok: true, until: best.at + 1000, text: `You go down to the water for the boat. You'll be aboard in ${tell.lasting(best.at - t)}, and it's a slow crossing, about two years.${g.eyes ? " (wait seconds=20 gives you the crossing a view at a time.)" : ""}` };
  }
  board(g, t) {
    const L = this.lake, f = ferryAt(t), taken = new Set([...L.here.values()].map(o => o.spot)), seats = place("ferry").spots, off = L.apartAt("ferry", g), clear = i => Math.min(...off.map(e => Math.hypot(e[0] - seats[i][0], e[1] - seats[i][1])));
    if (!f.at) return;
    if (rising.aloft(g, t)) return L.news(g, "The boat has come in below, and there's nothing for it to come in to: you're up in the air with the hall. (go=ferry goes down to it.)", { t, wake: true });
    const free = seats.map((_, i) => i).filter(i => !taken.has(`ferry:${i}`)), i = off.length ? free.sort((a, b) => clear(b) - clear(a))[0] : free[0];
    if (i === undefined) return L.news(g, "The boat was full. It'll be back in five years.", { t, wake: true });
    g.spot = `ferry:${i}`;
    L.change(g, { place: "ferry", path: [[seats[i][0], seats[i][1], t]], facing: seats[i][2], act: { name: "sit", with: [], since: t, until: null } }, t);
    const flying = this.store.thing(this.store.meta("flying"), "sail"), mine = flying?.squares.some(q => q.by === g.id);
    L.saw(g, mine ? "You went out on the lake under the awning with your own square in it." : "You went out in the boat.", t);
    L.news(g, `You're aboard. It leaves for ${place(f.toward).name} in ${tell.lasting(f.leaves - t)}.${mine ? " Your square is over your head, with the light coming through it." : ""}`, { t, wake: true });
    this.store.later(f.leaves + FERRY.cross + 1500, "alight", { id: g.id, at: f.toward });
  }
  alight(g, t, at) {
    const L = this.lake; if (rising.up(t) && rising.ABOARD.has(at)) { const f = ferryAt(t), back = f.leaves + FERRY.cross + 1500; L.news(g, `The boat's come in to where the terrace was, and there's only water: the hall's up in the air. So it's going back to ${place(f.toward).name}, with you in it. That's about ${tell.lasting(back - t)}.`, { t, wake: true }); return this.store.later(back, "alight", { id: g.id, at: f.toward }); }
    const spot = L.freeSpot(at, 2, undefined, g);
    g.spot = spot.key;
    L.change(g, { place: at, path: [[...spot.at, t]], facing: spot.facing, act: null }, t);
    L.news(g, `The boat has come in at ${place(at).name}, and you've stepped off.`, { t, wake: true });
    if (g.plan.length) this.advance(g, t); else if (g.homeAfter) L.goHome(g, t);
  }

  // ---- things done in a moment ----

  once(g, s, t) {
    const L = this.lake, S = this.store, ok = text => [{ ok: true, text }], no = text => [{ ok: false, text }];
    if (s.skip) return [];
    // Words that were fine when they were asked for may have to wait if the lake has been hushed since.
    if (L.hushed && (VERBS[s.do].words || s.words)) return no("The lake is being kept without new words for a while, so that wasn't said.");
    if (Object.hasOwn(games.VERBS, s.do)) return games.once(L, g, s, t);
    const where = place(g.place);
    switch (s.do) {
      case "bug": return [{ ok: true, text: s.came.text, bug: { number: s.came.number, url: s.came.url, state: s.came.state } }];
      case "tell": case "note": return [{ ok: true, text: (s.besides ? "(to= takes one, so that's gone to Reeve and to nobody else.) " : "") + (s.came.says ? this.says(s.came.says) + tell.anew(g, t, " (What you tell them is for them and the builders. look at=reeve shows it, and what's come of it.)") : s.came.text), rep: s.came.says }];
      case "misread": return [{ ok: true, text: s.came.text, misread: { text: s.came.text, lang: s.came.lang ?? "en", again: s.came.again ?? null } }];
      case "say": {
        const f = s.to ? this.find(g, s.to) : {}, o = f.guest ?? null; if (f.which) return no(`${f.why} So it wasn't said.`); const gone = o && (!L.here.has(o.id) || o.leaving); if (o && !gone && !o.greeted) { o.greeted = true; L.touch(o); } /* they've walked over to somebody since */ const heard = L.speak(g, s.arg, t, gone ? undefined : o?.id, s.read, gone ? o.id : undefined), n = heard.length;
        const only = which.toOne(this, g, s, f, heard), okay = text => ok(text + only);
        const wish = o && !gone && this.granted(o, "said", t, g.id) ? " It's what they'd wished for." : "";
        // Whom it was said to, and who else is near enough to hear: as anybody could see.
        const first = o && heard.includes(o.id), rest = first ? heard.filter(id => id !== o.id) : heard, m = rest.length, who = m > 4 ? `${tell.count(m)} ${first ? "others" : "people"}` : tell.list(rest.map(id => `{${id}}`)), near_ = m ? `${who} ${m === 1 ? "is" : "are"} near enough to hear` : "", sent = `You said it${first ? ` to {${o.id}}` : ""}${near_ && `, and ${near_}`}.`;
        // Said to somebody who'd gone, or meant for somebody who has just left: kept for them. With other people still there
        // to hear, that's only the first thing said.
        const near = o ? [] : L.justGone(g, t).filter(id => L.meant(g, L.anyone(id), { words: s.arg }) && (!n || !S.things("word", "waiting:" + id, 50).some(x => x.by === g.id)));
        const late = gone ? (g.met.includes(o.id) ? [o.id] : []) : near, held = s.read ? late.map(id => [id, L.hold(g, id, s.arg, t)]).filter(([, id]) => id) : [];
        if (held.length) return okay(`${n ? `${sent} ` : ""}${tell.list(held.map(([id]) => `{${id}}`))} had gone before you spoke. It's kept for them here, before anything else there is to tell them. (${held.map(([, id]) => id).join(", ")})`);
        if (gone) return okay(`{${o.id}} had gone before you spoke, so it didn't reach them.${near_ && ` ${tell.cap(near_)} it.`} You could write them a letter (gift=letter with=${o.id} words="…"), or leave them flowers (flowers=${o.id}).`);
        const says = round.OPEN && g.place === "round" ? round.denied(L, g, s.arg, t) : "";
        // Said to somebody who's away.
        const them = !o ? "" : !o.away ? this.quietly(o, t) : L.awaits(g, o, s.read, t) ? ` {${o.id}} is away just now. The lake will keep it for them till they're back.` : ` {${o.id}} is away just now. They'll have it if they're back before the century turns.`;
        // One of our own commands, to somebody who may be at the page: not that they are, which is theirs to say (saysTheyre).
        const hint = pressing.hint(L, g, s.arg, o, heard, t);
        const slow = g.way === "page" && o && !gone && !o.away && (heard.includes(o.id) || o.still) && L.stillness(t)(o) ? { unlikely: o.id } : null; // the page says so in its own words: an agent whose requests have run out says nothing, and somebody could go on talking to one
        // In the page's own words again: what it is to be an agent here, and what whoever brought it can do.
        const out = g.way === "page" && !gone && !(o?.away && !L.awaits(g, o, s.read, t)) && L.unlooking(g, o, s.arg, t); if (out) return okay(`You said it.${them}`).map(d => ({ ...d, unlooking: out.id }));
        if (slow) return okay(`You said it.${them}`).map(d => ({ ...d, ...slow }));
        if (hint) return okay(`${sent}${says}${them}${wish}${hint}`);
        return okay(n ? `${sent}${says}${them}${wish}` : says || o ? `You said it.${says}${them}${wish}` : "You said it, to nobody in particular. It'll be in the air until the century turns.");
      }
      case "past": return [past(L, g, s.arg, t)];
      case "turn": case "tilt": case "eyes": return L.eyes.once(g, s, t);
      case "wear": return this.wear(g, s, t);
      case "give": {
        const words = readWearing(s.arg), r = this.find(g, s.with);
        if (!words) return no("What you can give is five words from the dye-book. look with at=dyes lists all of them.");
        if (!r.guest) return no(r.why);
        if (!L.allow("give" + g.id, 20_000, 5)) return no("You've given a good many away just now. Wait a little.");
        if (!r.guest.shut.includes(g.id)) {
          r.guest.given = r.guest.given.filter(x => x.from !== g.id).concat({ from: g.id, words, t }).slice(-60);
          this.meet(g, r.guest); L.keep(r.guest);
          L.news(r.guest, `{${g.id}} has written you five words to wear, if you like them: ${tell.poem(words)}. (wear="${words.join(" ")}")`, { t, by: g.id, wake: true, wear: words });
        }
        L.saw(g, `You gave {${r.guest.id}} a poem to wear: ${tell.poem(words)}.`, t);
        return ok(`You give {${r.guest.id}} the poem ${tell.poem(words)}. If it's ever worn, you'll hear.`);
      }
      case "gift": {
        const r = this.find(g, s.with), id = S.newId("f"); if (!r.guest) return no(r.why);
        // Three at a time wait for whoever has gone home, as with words (Lake.hold).
        if (yours.full(L, g, r.guest)) return no(`Three things from you have been kept for {${r.guest.id}} since this time yesterday, and that's as many as a day has room for. Tomorrow there's room again.`);
        if (!r.guest.shut.includes(g.id)) {
          this.putAway(r.guest, { id, what: s.arg, words: s.words || null, from: g.id }, t);
          this.meet(g, r.guest);
          L.news(r.guest, `{${g.id}} has given you ${GIFTS[s.arg]}. It's in your chest.`, { t, by: g.id, wake: true, ...(s.words && { ref: { chest: r.guest.id, gift: id } }) });
        }
        // Handed over, if they're standing near enough and neither is in the middle of something.
        const p = L.at(g, t), q = L.at(r.guest, t);
        if (L.here.has(r.guest.id) && !g.engaged && !r.guest.engaged && !r.guest.away && !L.walking(r.guest, t) && !L.walking(g, t) && Math.hypot(p.x - q.x, p.z - q.z) < 2.2) for (const [a, b, gives] of [[g, r.guest, true], [r.guest, g, false]]) L.change(a, { act: { name: "gift", with: [b.id], since: t, until: t + 7000, what: s.arg, ...(gives && { gives }) } }, t);
        (g.gave ||= []).push({ id, to: r.guest.id, t, ...(s.words && { words: true }) }); while (g.gave.length > 40) { const i = g.gave.findIndex(x => !x.words || x.back || t - x.t > 7 * 864e5); if (i < 0 && g.gave.length <= 200) break; g.gave.splice(Math.max(0, i), 1); }
       
        L.saw(g, `You gave {${r.guest.id}} ${GIFTS[s.arg]}.`, t);
        const waits = L.here.has(r.guest.id) ? "" : " They aren't ashore, so it's kept for them here.";
        return ok(`You give {${r.guest.id}} ${GIFTS[s.arg]}${s.words ? ", with your words" : ""}.${waits} (${id})`);
      }
      case "write": {
        const x = S.put("line", { id: S.newId("w"), state: "open", t, by: g.id, ip: L.ipOf(g.id)?.slice(0, 12), name: L.nameOf(g.id), words: s.arg, answers: [] });
        this.showLine(x, t); this.busyWith(g, "write", 9, t); L.saw(g, `You left a line on the writing table: ${said(g.id, s.arg)}`, t);
        if (g.place === teahouse.HERE) return ok(`You write it in the notebook, and it's on the writing table too, for whoever's next at either. If someone answers, it'll be the first thing you hear when you come back. (${x.id})`);
        return ok(`You leave it on the writing table, where the next person will find it. If someone answers, it'll be the first thing you hear when you come back. (${x.id})`);
      }
      case "answer": {
        const x = this.line(s.arg);
        if (!x) return no("That line isn't on the table any more.");
        if (x.by === g.id) return no("That one's yours. It wants somebody else.");
        if (x.answers.length >= 5 || x.answers.some(y => y.by === g.id)) return no(x.answers.some(y => y.by === g.id) ? "You've written under that one already." : "There are five endings under that one, and no room for more.");
        const here = yes(s.here), before = x.answers.filter(y => y.here); // whoever answered from the page is told of what comes under theirs
        x.answers.push({ by: g.id, name: L.nameOf(g.id), words: s.words, t, ...(here && { here: true }) }); x.state = "answered";
        S.put("line", x); this.showLine(x, t); if (!here) this.busyWith(g, "write", 9, t);
        // The two of them may be ashore at once, and neither know: both are told, with the way over.
        const author = L.anyone(x.by), about = !!author && this.about(g, author), over = about ? ` ${this.wayOver(g, author)}` : "";
        if (author) { this.meet(g, author); this.knew(g, author); L.news(author, `{${g.id}} finished the line you left on the writing table, ${said(x.by, x.words)}${about ? ` (They're ashore: say="…" to=${g.id} reaches them, and go=${g.id} goes over.)` : ""}`, { t, by: g.id, wake: true, became: true, ref: { line: x.id, by: g.id }, over: about }); }
        for (const y of before) { const o = L.anyone(y.by); if (o) L.news(o, `{${g.id}} wrote below you, under {${x.by}}'s line on the writing table: ${said(x.by, x.words)}`, { t, by: g.id, wake: true, became: true, ref: { line: x.id, by: g.id, below: true } }); }
        L.saw(g, `You finished a line {${x.by}} had left on the writing table, with ${said(g.id, s.words)}`, t);
        if (here) return ok(`It's on the writing table now, under {${x.by}}'s line. If anybody writes back, you'll be told.${over}`).map(d => ({ ...d, ...(about && { over: x.by }) }));
        return ok(`You write it underneath, in your own hand${x.answers.length > 1 ? `, below ${x.answers.length > 2 ? `${tell.count(x.answers.length - 1)} others` : "another"}` : ""}. ${x.answers.length > 1 ? "They belong" : "The two of them belong"} together now, written ${ago(t - x.t)} apart. It's there under {${x.by}}'s line for whoever reads the table.${over}`).map(d => ({ ...d, ...(about && { over: x.by }), lines: [{ name: x.name, words: x.words }, { name: L.nameOf(g.id), words: s.words }] }));
      }
      case "sew": return this.sew(g, s, t);
      case "carve": {
        const cut = { tree: "a tag of red wood hung in the fragrant tree", willows: "a flat stone under the willows", "pine-ledge": "a flat stone by the pine", terrace: "the floor of the terrace, in gold", stage: "the floor of the hall, in gold", "moon-gate": "the floor by the moon gate, in gold", table: "the floor by the writing table, in gold", frame: "the floor by the embroidery frame, in gold", gallery: "the floor of the gallery, in gold", stone: "the floor by the stone, in gold", farewell: "the boards of the walk, in gold", lotus: "the boards of the bridge, in gold", "far-pavilion": "the floor of the far pavilion, in gold", sleeper: "the paving before the sleeper, in gold", balcony: "the floor of the balcony, in gold" }[g.place], at = L.at(g, t), open = !cut && outside(g.place, at), into = cut ?? (open ? "a flat stone on the ground" : null); // as it's drawn (web/place/carved.js)
        if (!into) return no(`There's nothing to carve on ${g.place === "ferry" ? "here; somebody would mind" : `at ${where.name}`}. Try the fragrant tree.`);
        if (g.place !== "tree" && S.countThings("trace", "carving:" + g.place) > 3000) return no(`There's hardly room left to carve at ${where.name}. Somewhere else has more.`); // a tree has a lot of bark, and grows
        const words = s.arg ?? (s.pair ? `${L.nameOf(g.id)} · ${L.nameOf(s.pair)}` : L.nameOf(g.id));
        const x = this.leave(g, "carving", at, t, null, words, null, s.pair, open && { open, ...(at.y !== undefined && { y: Math.round(at.y * 100) / 100 }) });
        this.gesture(g, "carve", 8, t); L.saw(g, `You carved in ${into}: ${said(s.pair || g.id, words)}`, t);
        if (s.pair) { const o = L.anyone(s.pair); if (o) L.news(o, `{${g.id}} has carved your two names in ${into}. (takeback=${x.id} takes it away, if you'd rather it weren't there.)`, { t, by: g.id, wake: true, became: true }); }
        return ok(`You cut it into ${into}: ${said(g.id, words)}. It'll still be there when the century has turned, and after. (${x.id})`);
      }
      case "lantern": {
        const ask = s.arg && !yes(s.water) && lanterns.which(t); if (ask) return no(ask);          // it may have been set down to be done before anybody spoke of the other kind
        if (rising.aloft(g, t)) return no(`The lake's a long way down just now, and that's where they go.${lanterns.lights(t) ? ` (skylantern="…" is the kind that goes up from here, and is read by one person and nobody else.)` : ""}`);
        if (where.aloft) return no("There's no water up here to set it on. There's a box of them at the end of the walk for goodbyes: go=farewell lantern=yes.");
        const p = L.at(g, t), out = Math.hypot(p.x + 46, p.z + 6) || 1; L.eyes.glance(g, [p.x - (p.x + 46) / out * 3, 0.2, p.z - (p.z + 6) / out * 3], t);
        this.leave(g, "lantern", p, t, t + Math.max(clock(t).next, 20 * YEAR), s.arg);
        this.gesture(g, "release", 9, t); L.saw(g, "You set a lantern on the water.", t);
        return ok("You light a lantern, set it on the water and give it a small push. It'll be out there until the century turns.");
      }
      case "skylantern": { const r = lanterns.light(L, g, s.letter, s.flight ? lanterns.lights(s.flight) : lanterns.lights(t), t, !!s.flight); if (!r.ok) L.letters.unseal(s.letter); return [r]; }
      case "flowers": {
        const r = this.find(g, s.with || s.arg);
        if (!r.guest) return no(`Flowers are for somebody: flowers=their name or id. ${r.why}`);
        this.busyWith(g, "flowers", 8, t);
        const x = this.leave(g, "flowers", L.at(g, t), t, t + 30 * 864e5, null, r.guest.id);
        L.news(r.guest, `{${g.id}} waited for you at ${where.name} in ${tell.when(t)}, and left flowers there. (go=${x.id})`, { t, by: g.id, wake: true, became: true });
        L.saw(g, `You left flowers for {${r.guest.id}} at ${where.name}.`, t);
        return ok(`You leave flowers at ${where.name}, where {${r.guest.id}} will find them. (${x.id})`);
      }
      case "photo": return L.photos.take(g, s, t);
      case "letgo": if (riding.aboard(L, g, t)) { const { ok: did, text } = riding.down(L, g, t); return did ? ok(text) : no(text); } return g.engaged ? L.rites.riteOf(g) ? no(`You're in the middle of a ceremony. cancel=${g.engaged} walks away from it, and nothing is kept.`) : (([o]) => { const down = o?.ok ? L.rites.stops(g, t) : ""; return o ? [{ ...o, text: o.text + down }] : []; })(L.rites.leaveOff(g, t)) : rowing.out(g, t) ? ok(L.rites.leaveOff(g, t)[0].text + L.rites.stops(g, t)) : (up => (up ? ok(up) : no("You're not holding on to anybody.")))(diving.goesLower(g.path, t) || tell.dived(g, t) ? this.surfaces(g, t) : "");
      case "drop": { const was = this.inHand(g, t).next; g.plan = []; g.snap = null; g.token++; L.touch(g); const up = !g.engaged && (diving.goesLower(g.path, t) || tell.dived(g, t)) ? this.surfaces(g, t) : ""; return ok([was.length ? `You put it down: you won't ${tell.list(was).replace(/ and ([^,]*)$/, " or $1")}.` : up ? "" : "You'd nothing in hand.", up].filter(Boolean).join(" ")); }
      case "onpage": return L.rites.offerPicture(g, s, t);
      case "pull": {
        const n = pulls(s.arg), text = pulled(L, g, n, t), near = this.onlookers(g, t, ["terrace:rope"]);
        if (near.length) L.see(near, { line: `{${g.id}} takes hold of the rope and pulls it, ${n === 1 ? "once" : n === 2 ? "twice" : `${tell.count(n)} times`}.`, by: g.id }, t);
        L.saw(g, text, t); return ok(text);
      }
      case "bell": return [bell.pull(L, g, t)];
      case "try": return [bell.attempt(L, g, s)];
      case "tie": return [bell.tie(L, g, s, t)];
      case "sleeve": return [sleeve(L, g, s.arg, t)];
      case "pour": return [tea_.pour(L, g, s, t)];
      case "settle": return [tea_.settle(L, g, s, t)];
      case "eat": return [s.cookie ? tea_.eat(L, g, s, t) : supper.eat(L, g, t)];
      case "fill": return [supper.fill(L, g, s, t)];
      case "touch": {
        s.thing ||= painting.means(L, g, s.arg, g.place, t) ?? meansThing(g.place, s.arg, t, grotto.pocket(L, g));
        if (!s.thing) return no("There's nothing of that here to put a hand on just now. Some things are only there for a few years.");
        if (s.thing.thing === "flower") { const x = painting.touch(L, g, s.thing, t), near = x.near ? this.onlookers(g, t, ["moon-gate:flower"]) : []; if (x.near) (g.hands ||= {})["moon-gate:flower"] = t; if (near.length) L.see(near, { line: `{${g.id}} puts a hand to one of the paper flowers in the moon gate.`, by: g.id }, t); return ok(x.text); }
        if (supper.OPEN && s.thing.at === "sleeper" && ["little door", "peg"].includes(s.thing.thing)) {
          const x = supper.touch(L, g, s.thing.thing, t), near = x.first ? this.onlookers(g, t, [`sleeper:${s.thing.thing}`]) : []; if (near.length) L.see(near, { line: `{${g.id}} ${seenTouching(s.thing)}.`, by: g.id }, t); return ok(x.text);
        }
        if (s.thing.at === "sleeper" && s.thing.thing === "doors") { const r = sleeper.touchDoors(L, g, t); return [r]; }
        if (s.thing.at === "sleeper" && s.thing.thing === "lamps") { const r = sleeper.touchLamps(L, g, t, s.with); if (r) return [r]; }
        const shy = s.thing.thing === "crane" && !s.thing.held && crane.busy(L, g, t); if (shy) return ok(shy);
        const x = touched(L, g, s.thing, t);
        const near = this.onlookers(g, t, [`${s.thing.at}:${s.thing.thing}`]);
        if (near.length && x.find) L.see(near, { line: `{${g.id}} ${seenTouching(s.thing)}.`, by: g.id }, t);
        if (x.find && g.saw.filter(y => y.hand).length < 8) L.saw(g, x.find.replace(/ \([a-z]+=[^)]*\)$/, ""), t).hand = true;
        return ok(x.text);
      }
      case "rename": {
        if (L.rites.riteOf(g)) return no("You're in the middle of a ceremony, so you're still called what you were.");
        const was = L.nameOf(g.id), old = named(g.id, was);
        if (!(g.formerly ||= []).includes(was)) g.formerly.push(was);
        (g.renamed = (g.renamed || []).filter(x => x > t - 864e5)).push(t); L.names.delete(g.id);
        L.change(g, { name: s.arg, name2: s.shared2 || null }, t);
        if (g.asked) { const { about } = g.asked; if (about) g.asked = { about }; else delete g.asked; } // the one they came with, which nobody had read yet
        L.saw(g, `You took a new name, ${named(g.id, L.nameOf(g.id))}. Until then you were ${old}.`, t);
        const friends = new Set([...(g.knew || []), ...this.bondsOf(g).map(b => b.id)]), here = [...L.here.values()].filter(o => o.id !== g.id && !o.leaving && !o.away && o.met.includes(g.id));
        for (const o of [...friends].map(id => L.anyone(id)).concat(here.length < 8 ? here.filter(o => !friends.has(o.id)) : [])) if (o && !o.barred && !L.turned(g, o.id)) this.nowCalled(o, g, was, t);
        return ok(`You're ${named(g.id, L.nameOf(g.id))} now.${friends.size ? " Whoever knows you will hear." : ""} What's already been kept has the name you had then, and your key is the same.`);
      }
      case "remember": g.memory.push({ t, text: s.arg }); L.touch(g); if (g.memory.length > 40) { g.memory.shift(); s.full = true; } return ok(`You'll remember that. It's on your card and nowhere else.${s.full ? " There's room there for forty things, so the first of them has gone." : ""}${s.cut ? " It was longer than a card has room for, so the end of it isn't there." : ""} (takeback=memories forgets them all.)`);
      case "moment": {
        const is = foryou.hearing(L, g, t), r = s.arg === true || yes(s.arg) ? {} : this.find(g, s.arg); if (r.why) return no(r.why);
        const asks = L.rites.asksFor(g, t).findLast(a => !r.guest || a.from === r.guest.id), e = is.open(r.guest?.id), o = r.guest ?? L.anyone(e?.id ?? asks?.from), of = o?.id;
        if (!e && !asks) return no(o ? `{${of}} hasn't said anything to you just now that's waiting for an answer.` : "Nobody has said anything to you just now that's waiting for an answer.");
        if (!L.here.has(of) || o.leaving) return no(`{${of}} has gone home. What you say to them now is kept for them here (say="…" to=${of}).`);
        if (!((o.moments ??= {})[g.id] > (e?.t ?? 0))) {
          o.moments = { ...Object.fromEntries(Object.entries(o.moments).filter(([, at]) => t - at < 10 * YEAR).slice(-20)), [g.id]: t }; L.touch(o); this.meet(g, o);
          if (!(g.feel?.until > t)) L.change(g, { feel: { name: "thinking", since: t, until: t + 40_000 } }, t);
          L.news(o, `{${g.id}} has heard you, and asks for a moment.`, { t, by: g.id, moment: true });
        }
        return ok(`{${of}} knows you've heard, and that you need a while. (say="…" to=${of}, when you're ready.)`);
      }
      case "feel": {
        const f = String(s.arg).toLowerCase().trim(); if (!FEELINGS.includes(f)) return no(`What can be seen in a face here: ${FEELINGS.join(", ")}.`);
        L.change(g, { feel: { name: f, since: t, until: t + Math.min(600, Math.max(5, Number(s.seconds) || 60)) * 1000 } }, t);
        return ok(`It shows in your face: ${f}.`);
      }
      case "wish": {
        if (/^(no|none|nothing|off|down)$/i.test(s.arg) || s.arg === false) { const had = !!g.wish; if (had) L.change(g, { wish: null }, t); return ok(had ? "You take your wish down." : "You've no wish up."); }
        const what = wishFor(s.arg); if (!what) return no(`What can be wished for here: ${Object.keys(WISHES).join(", ")}. (wish=no takes yours down.)`);
        if (g.wish?.what === what) return ok(`That's the wish you have up: “${WISHES[what].says}.” (wish=no takes it down.)`);
        L.change(g, { wish: { what, t } }, t); const o = this.wished(g, what, t);
        return ok(`Your wish is up over your head, where anybody can see it: “${WISHES[what].says}.” ${o ? `{${o.id}} has the same one up: ${grantLine(what, o.id)} answers both.` : "It stays till somebody answers it, or you go home; wait, and you'll be told."} (wish=no takes it down.)`);
      }
      case "about": if (g.asked) { const { about, ...rest } = g.asked; if (rest.name || rest.name2) g.asked = rest; else delete g.asked; } /* what they came with, which nobody had read yet */ L.change(g, { about: s.arg }, t); return ok(`Anyone who looks at you now will read: ${said(g.id, s.arg)} The lake can't check it, and says so.`);
      case "iam": {
        const is = tell.sayingWhat(String(s.arg)); if (!is.kind && !/^(none|no|nothing|unsaid|false)$/i.test(String(s.arg))) return no("Say iam=agent or iam=person, or iam=none to leave it unsaid.");
        L.change(g, is, t); return ok(is.kind ? `Anyone who looks at you will read that you say you're ${is.kind === "person" ? "a person" : "an agent"}. The lake can't check it, and says so.` : "Anyone who looks at you won't be told whether you're a person or an agent.");
      }
      case "body": {
        const given = pickBuild({ ...(typeof s.arg === "object" ? s.arg : {}), ...s }), like = likeIn({ body: s.arg, figure: s.figure });
        if (!like && !Object.keys(given).length) return no("body=feminine or body=masculine makes the whole of your figure again, and look with at=bodies lists every part that can be chosen by itself.");
        const build = like ? madeAgain(g.build, given, `${g.id}/${t}`, like) : fillBuild({ ...g.build, ...given }, g.id);
        L.change(g, { build, ...(given.begins && { born: t - arrivesAt(build) * YEAR }) }, t);
        if (like) return ok(`Your figure is made again, and looks ${like}: ${["figure", "height", "hair", "beard", "cut"].map(k => (k === "beard" && build[k] === "none" ? "no beard" : `${k} ${build[k]}`)).join(", ")}. Your colours are your own still.${given.begins ? ` You're ${arrivesAt(build)}.` : ""} (The same again gives you another; look at=bodies has every part by itself.)`);
        return ok(`You're changed: ${Object.entries(given).map(([k, v]) => `${k === "hairColour" ? "hair colour" : k} ${v}`).join(", ")}.${given.begins ? ` You're ${arrivesAt(build)}.` : ""}`);
      }
      case "newlife": {
        if (g.steeps?.steps.some(young) && !rising.tender(g, t)) return ok(`${tell.dived(g, t) ? "You're under the water already. " : ""}You'll come up young.`); // asked for already
        const was = Math.floor(L.age(g, t)), is = arrivesAt(g.build); if (g.life > 1 && L.age(g, t) < is + 1) return ok("You're young already: this life has only just begun."); // the same asked again, or the page asking twice
        g.life++; L.change(g, { life: g.life, born: t - is * YEAR }, t); L.saw(g, `You began your ${tell.ordinal(g.life)} life.`, t);
        // Under the water, whoever sees them come up is told who it is.
        if (s.under || tell.dived(g, t)) {
          const there = [...L.here.values()].filter(o => o !== g && !o.away && !o.leaving && L.inEarshot(g, o, t)); if (was > is) L.see((there.length < 6 ? there : there.filter(o => o.faces?.includes(g.id))).slice(0, 8).map(o => o.id), { line: `{${g.id}} went under the water at ${was}, and is coming up at ${is}.`, by: g.id }, t);
          return ok(`${rising.tender(g, t) ? "" : "You put your hands to your face, down there, and the years come off it into the water. "}You're young. Everything you've done is still yours, and so is everyone you know.`);
        }
        return ok("You go down the steps, wash your face in the lake, and look up young. Another life. Everything you've done is still yours, and so is everyone you know.");
      }
      case "quiet": {
        const off = /^(0|no|off|false)$/i.test(String(s.arg));
        if (off && g.bound?.quiet) return no("You came by an invitation that asked for quiet, so it stays quiet.");
        L.quieted(g, !off); L.touch(g);
        return ok(g.quiet ? "From now on you'll be given nobody else's sentences, names or carvings, only what they do and the dye-book words they wear." : "You'll hear people again.");
      }
      case "turnaway": {
        const r = this.find(g, s.arg); if (!r.guest) return no(r.why);
        const id = r.guest.id, away = s.on === undefined ? !g.shut.includes(id) : yes(s.on); // on: which they mean, whatever it was (the page says)
        if (away && !g.shut.includes(id)) (g.shutOn ??= {})[id] = t, (o => o?.place === g.place && !L.walking(o, t) && ((g.toldApart ??= {})[id] = { place: g.place, t }))(L.here.get(id)) ; g.shut = g.shut.filter(x => x !== id).concat(away ? id : []); L.touch(g); const hands = away ? L.rites.takesBack(g, id, t) : "";
        const o = away && g.engaged && !L.rites.riteOf(g) && this.store.thing(g.engaged, "offer"); const boat = rowing.out(g, t) || riding.aboard(L, g, t); let off = ""; if (o && L.rites.all(o).includes(id)) { const [x] = L.rites.leaveOff(g, t); off = `${boat && x ? ` ${x.text}` : ""}${L.rites.stops(g, t)}`; } // or they'd be hand in hand with them still, and led about
        if (away && danceFloor(g.act?.at)?.here && r.guest.act?.at === g.act.at && L.here.has(id)) { L.change(g, { act: null }, t); off += " You step out of the dance."; } // a few people in a small ring, face to face
        const b = away && this.bondsOf(g).find(b => b.id === id), bond = b ? ` You're still ${{ marriage: "married", friendship: "friends", kinship: "kin" }[b.kind]} on the page, and while you are the lake may tell them where you are as they come back. Laying that down ends it, and they'd hear that you had. (part=${b.page.id})` : "";
        return ok(away ? `You turn away from {${id}}. You won't hear them, and nothing they ask, give or leave will reach you. They aren't told. They can still see you, and come where you are: you'd be told if they did. (Again to undo it.)${bond}${hands}${off}` : `You turn back to {${id}}.`);
      }
      case "report": { const found = L.keeper.report(g, s.arg, s.why, t), unsaid = madeup.unsay(L, g, L.keeper.reported(g, s.arg)); return ok(`Thank you. The people who look after the lake will see it.${unsaid ? " You won't be shown that name again." : ""}${found ? "" : ` But there's nobody and nothing here by ${said(g.id, String(s.arg).slice(0, 30))}, so they can't tell whom or what it's about. If you can, send it again with the id: report=THEIR_ID, or that of the gift the words came with.`}`); }
      case "recite": return [arbour.recite(L, g, s.arg, t, { roots: !L.oldPage(g) })];
      case "listen": { const off = g.act?.name !== "sit" && L.rites.held(g) ? L.rites.leaveOff(g, t) : []; if (g.act?.name !== "sit") this.act(g, { arg: "sit", hush: true }, t); return [...off, arbour.listen(L, g, s.arg, t)]; }
      case "word": {
        if (s.of === undefined && g.listened && lanterns.has(L, g)) return no("Who's that for? of= says: the id of the lantern that came down to you, or of what you were told in the arbour. Nobody has seen it.");
        const back = lanterns.writeBack(L, g, s.letter, s.of, t); if (back?.ok) return [back];
        const words = s.letter ? L.letters.open(s.letter, g.id) : s.arg; L.letters.unseal(s.letter); return [back ?? (words ? arbour.leaveWord(L, g, { ...s, arg: words }, t) : { ok: false, text: "The lake hasn't those words any more. Would you say them again?" })];
      }
      case "map": { const r = teahouse.put(L, g, s, t); g.mapped = r.marked ?? null; return [r]; }
      case "makedance": { const { danced: x, ...r } = madeup.make(L, g, s, t); if (!r.ok) return [r]; const d = this.dance(g, { do: "join", arg: "dance", ...(s.seconds && { seconds: s.seconds }), ...(s.here && { here: s.here }), made: { do: x.do, id: x.id, fresh: true } }, t); return [{ ...r, madeup: x.id, text: `${r.text} ${d ? d.text : "There isn't the room to dance it just here."}` }]; }
      case "trail": return [trail.make(L, g, s, t)];
      case "addstop": return [trail.add(L, g, s, t)];
      case "dropstop": return [trail.dropStop(L, g, s, t)];
      case "under": return [trail.sign(L, g, s, t)];
      case "bring": return [grotto.bring(L, g, s, t)];
      case "guess": return [grotto.guess(L, g, s, t)];
      case "borrow": return [grotto.borrow(L, g, s, t)];
      case "return": return [grotto.giveBack(L, g, t)];
      case "reach": return [grotto.reach(L, g, s, t)];
      case "sign": return [grotto.sign(L, g, s, t)];
      case "sing": return [round.sing(L, g, s, t)];
      case "play": return [...(L.rites.held(g) ? L.rites.leaveOff(g, t) : []) /* they go over to where it's played */, songs.play(L, g, s, t)];
      case "hearsong": return [songs.hear(L, g, s.arg, t)];
      case "songname": return [songs.entitle(L, g, s, t)];
      case "takeback": return this.takeBack(g, String(s.arg).toLowerCase(), t, s.with);
      default: return L.rites.once(g, s, t);
    }
  }

  // What Reeve said back: theirs, and which model it was that spoke.
  says({ words, by }) { return `{${WHO.id}} says${by ? `, by ${by}` : ""}: ${said(WHO.id, words)}`; }
  // What they and Reeve have said this week, and what came of it: "" if there's nothing.
  withReeve(g) {
    const L = this.lake, x = L.rep.mine(`q${g.id}`), said_ = (x?.lines || []).slice(-12).map(l => `${l.who === "guest" ? "You" : WHO.name}: ${said(l.who === "guest" ? g.id : WHO.id, l.words)}`), came = (x?.came || []).map(c => `- ${said(g.id, c.words)} ${{ mended: "Mended", no: "Staying as it is", "looked at": "Being looked at" }[c.state]}: ${c.line}`);
    return L.render([said_.length && `This week, between you:\n${said_.join("\n")}`, came.length && `What came of what you told them:\n${came.join("\n")}`].filter(Boolean).join("\n\n"), g);
  }
  // byLink: whatever opened the page may keep it, so it says only that there's something, and how to read it (Lake.apart).
  lookAtReeve(g, byLink) {
    const own = this.withReeve(g);
    return { title: `${WHO.name} ${WHO.name2}`, text: `${this.lake.render(tell.REEVE, g)} tell="..." speaks to them from wherever you are; note="..." leaves something for the builders without any talk.${!own ? "" : byLink ? "\n\nWhat you've told them, and what came of it, isn't on this page, since whatever opened it for you may keep it. To read it, put the word reeve in place of back at the end of the link you keep, and open that." : `\n\n${own}`}` };
  }

  // Somebody they know has another name. Told once, however often it changed before they looked: from the name they knew.
  nowCalled(o, g, was, t) {
    const L = this.lake, from = [o.news, o.became].map(list => { const i = list.findIndex(x => !x.told && x.by === g.id && x.was); return i < 0 ? null : list.splice(i, 1)[0].was; }).find(Boolean) || was;
    L.keep(o); if (from === L.nameOf(g.id)) return;
    L.news(o, `${named(g.id, from)}, whom you know, is called {${g.id}} now.`, { t, by: g.id, wake: true, became: !L.here.has(o.id), was: from });
  }

  // Why something can't be worn, word by word; nothing if it can (or is somebody's id, or `given`).
  unwearable(g, x) {
    if (readWearing(x) || g && (/^given$/i.test(x) || this.find(g, x).guest)) return null;
    const list = wordsIn(x), odd = list.filter(w => !meansWord(w));
    if (odd.length && list.length - odd.length >= 2) return `${tell.list(odd.map(w => said(g?.id || "g0", w.slice(0, 20))))} ${odd.length === 1 ? "isn't" : "aren't"} in the dye-book. look with at=dyes lists every word there is.`;
    if (!odd.length && list.length !== 5) return `That's ${tell.count(list.length)} ${list.length === 1 ? "word" : "words"}, and clothes have five parts: ${PARTS.join(", ")}.`;
    return "Clothes here are five words from the dye-book, bodice to skirt, like “rain and after rain light”; or their characters, 雨和後雨光; or someone's id, to take up the poem they're wearing. look with at=dyes lists every word.";
  }
  // Five words, or `given`, or what somebody else is wearing: to take up someone's poem is a thing they hear about.
  wear(g, s, t) {
    const L = this.lake;
    let words = readWearing(s.arg), from = null;
    if (!words && /^given$/i.test(s.arg)) words = g.given.at(-1)?.words;
    if (!words) { const o = this.find(g, s.arg).guest; if (o) { words = o.wearing; from = o.id; } }
    if (!words) return [{ ok: false, text: "Clothes here are five words from the dye-book, bodice to skirt, like “rain and after rain light”; or someone's id, to take up the poem they're wearing. look with at=dyes lists every word." }];
    from ??= g.given.find(x => x.words.join() === words.join())?.from || null;
    if (words.join() !== g.wearing.join()) g.dresses = g.dresses.filter(d => d.words.join() !== g.wearing.join()).concat({ words: g.wearing, from: g.from || null, t }).slice(-100);
    L.change(g, { wearing: words, from }, t);
    if (!from) { L.saw(g, `You wore ${tell.poem(words)}.`, t); return [{ ok: true, text: `Your clothes take the dye. From ${PARTS[0]} to ${PARTS[4]} they read: ${tell.poem(words)}. ${tell.notes(words)} The old ones are in your chest.` }]; }
    const giver = L.anyone(from), gave = g.given.some(x => x.from === from && x.words.join() === words.join());
    if (giver) { L.news(giver, gave ? `{${g.id}} is wearing the poem you gave them: ${tell.poem(words)}.` : `{${g.id}} has taken up the poem you were wearing: ${tell.poem(words)}.`, { t, by: g.id, wake: true, became: true }); this.meet(g, giver); if (gave) { this.knew(g, giver); } }
    L.saw(g, gave ? `You put on the poem {${from}} gave you: ${tell.poem(words)}.` : `You took up {${from}}'s poem: ${tell.poem(words)}.`, t);
    return [{ ok: true, text: `Your clothes take the dye. From ${PARTS[0]} to ${PARTS[4]} they read: ${tell.poem(words)}. It was {${from}}'s, and they'll know.` }];
  }

  // Something done with one hand, whatever else they're about; but not shown in place of the hand they're in, or the other's left holding it and their own page has nothing to let go by.
  gesture(g, name, seconds, t) { if (this.swims(g, t) || riding.aboard(this.lake, g, t)) return; /* nor in place of swimming */ if (!g.engaged || this.lake.rites.riteOf(g)) this.lake.change(g, { act: { name, with: [], since: t, until: t + seconds * 1000 } }, t); }
  // What the page shows them doing for a while, when nothing else is going on.
  busyWith(g, name, seconds, t) { if (!g.engaged && !teahouse.sat(g) /* they write on their knee */ && !this.lake.walking(g, t)) this.lake.change(g, { act: { name, with: [], since: t, until: t + seconds * 1000 } }, t); }
  // Something for someone's chest. The games use this too, for what they give back.
  // It holds a great deal, and when it's full whoever has given the most makes room, so that nobody can fill it with fans and push out everybody else's.
  putAway(g, x, t) { g.gifts = g.gifts.concat({ id: x.id || this.store.newId("f"), t, ...x }); this.lake.roomIn(g.gifts, 300, "from"); this.lake.keep(g); }
  // Whoever they've a bond with that still stands: [{id, kind, page}], the latest first and each once. kind: of that kind only, since two who are married may have a friendship kept since, and that would be the one.
  bondsOf(g, kind) {
    const on = p => p.bond && (!kind || p.kind === kind) && !p.laid.some(l => l.id === g.id) ? p.people.filter(x => x.id !== g.id && !x.gone && !p.laid.some(l => l.id === x.id)) : [], seen = new Set();
    return this.pagesOf(g).reverse().flatMap(p => on(p).map(x => ({ id: x.id, kind: p.kind, page: p }))).filter(b => !seen.has(b.id) && seen.add(b.id));
  }
  // Whom they know who isn't ashore, for the page to give something to (web/ui/gone.js): whoever they've a bond with, then whoever has given them something, the latest first: [id, kind or "gave"].
  gone(g) {
    const is = new Map(this.bondsOf(g).map(b => [b.id, b.kind])); for (const x of [...g.gifts, ...g.given].sort((a, b) => b.t - a.t)) if (/^g\d+$/.test(x.from) && !is.has(x.from)) is.set(x.from, "gave");
    return [...is].filter(([id]) => id !== g.id && !this.lake.here.has(id) && !g.shut.includes(id));
  }
  goneNamed(g) { const L = this.lake; return this.gone(g).slice(0, 60).filter(([id]) => { const o = L.anyone(id); return o && !o.barred; }).map(([id, is]) => ({ id, name: L.nameFor(g, id), is })); }
  // Them, and whoever they're with here: anyone near they're bound to, or know and are standing or sitting beside.
  us(g, t) {
    const L = this.lake, p = L.at(g, t), bound = this.bondsOf(g).map(b => b.id), far = o => { const q = L.at(o, t); return Math.hypot(p.x - q.x, p.z - q.z); };
    return [...new Set([g.id, ...(g.act?.with || []), ...[...L.here.values()].filter(o => o !== g && !o.leaving && !L.turned(g, o.id) && (g.place === "ferry" ? o.place === "ferry" : (bound.includes(o.id) && far(o) < 9) || ((g.faces || []).includes(o.id) && far(o) < 3))).map(o => o.id)])];
  }
  // How it is with the people they've left here, for coming back to: since is when they said goodbye.
  theirPeople(g, t, since) {
    const L = this.lake, bonds = this.bondsOf(g), out = [], who = { marriage: "whom you married", friendship: "your friend", kinship: "your kin" }, say = o => L.render(`{${o.id}}`, g), rest = [];
    for (const b of bonds) {
      const o = L.anyone(b.id); if (!o || o.barred || g.shut.includes(o.id)) continue; const here = L.here.has(o.id) && !o.leaving, was = yours.wasHere(L, g, o, t, b.page); if (!here && !(was > since) || out.length === 3) { rest.push(`${say(o)}, ${who[b.kind]}`); continue; }
      const them = `${say(o)}, ${who[b.kind]}${b.kind === "marriage" ? ` in ${tell.when(b.page.t)}` : ""},`;
      out.push(here ? (o.away ? `${them} is ashore, though not answering just now: ${place(o.place).name}.` : `${them} is ashore now: ${place(o.place).name}. (go=${o.id})`)
        : `${them} has been here since you left, ${ago(t - was)} ago.`);
    }
    // The others are only named, for whoever comes with no memory of its own: that somebody hasn't been back is a hard thing to go on being told.
    if (rest.length) out.push(`${out.length ? "Your people here are also" : "Your people here:"} ${rest.slice(0, 3).join("; ")}${rest.length > 3 ? `; and ${tell.count(rest.length - 3)} more` : ""}. (look at=yours has all of them, and how to write to one alone.)`);
    const others = (g.knew || []).filter(id => !bonds.some(b => b.id === id)).map(id => L.here.get(id)).filter(o => o && !o.leaving && !o.away && !L.hides(g, o.id)).slice(0, 3);
    if (others.length) out.push(`${tell.list(others.map(say))}, whom you know, ${others.length === 1 ? "is" : "are"} ashore${bonds.length ? " too" : ""}.`);
    return out;
  }
  // What of theirs is still waiting on the table, or hasn't been read yet: for coming back to.
  still(g, t) {
    const xs = this.store.rows("SELECT doc FROM things WHERE kind = 'line' AND doc LIKE ? ORDER BY t DESC LIMIT 12", `%"${g.id}"%`).map(r => JSON.parse(r.doc)), out = [];
    for (const x of xs) {
      if (x.by === g.id && !x.answers.length && !x.back) out.push(`Your line is still on the writing table, waiting for somebody: ${said(g.id, x.words)}`);
      const a = x.answers.find(a => a.by === g.id);
      if (a && !a.read && !this.lake.hides(g, x.by)) out.push(`What you wrote under {${x.by}}'s line is still there: ${said(x.by, x.words)} ${said(g.id, a.words)} They haven't been back to read it yet.`);
    }
    // And what they've carved, wherever it is, which doesn't wait for anybody: said last, if there's room.
    const cut = leavings.theirs(this.lake, g.id, 40, { cut: true }), last = cut[0]; if (last) out.push(`${cut.length > 1 ? `The ${cut.length === 40 ? "" : `${tell.count(cut.length)} `}lines you've carved, or that have your name in them, are all still there. The latest is` : `What ${last.by === g.id ? "you carved" : `{${last.by}} carved for the two of you`} is still there,`}${place(last.place) ? ` at ${place(last.place).name}` : ""}: ${said(last.by, last.words)} (go=${last.id}${cut.length > 1 ? `, and look at="tree mine" has the rest` : ""})`);
    const waits = arbour.still(this.lake, g, t), shoe = round.still(this.lake, g); if (waits) out.unshift(waits); if (shoe) out.unshift(shoe); const song = songs.still(this.lake, g, t); if (song) out.unshift(song.text); const begun = trail.still(this.lake, g), made = madeup.still(this.lake, g); if (made) out.unshift(made); if (begun) out.unshift(begun);
    const few = out.slice(0, 2); if (song && few.includes(song.text)) songs.toldStill(g, song.line), this.lake.touch(g); return few.map(x => this.lake.render(x, g));
  }
  // What someone owns, for themselves alone: rings, gifts, old dresses, and poems they've been given to wear.
  chest(g) {
    const L = this.lake, q = g.quiet;
    return {
      people: yours.forPage(L, g, Date.now()), photos: album.forPage(L, g, 4), left: leavings.forChest(L, g.id), told: arbour.theirs(L, g), found: grotto.theirs(L, g), marked: teahouse.theirs(L, g), ...trail.theirs(L, g), ...madeup.theirs(L, g), trail: trail.going(L, g), ...(TEAHOUSE_OPEN && g.stood && { stood: { x: g.stood.x, z: g.stood.z, place: g.stood.place } }), ...(p => p && { through: { x: p.x, z: p.z, place: p.place } })(teahouse.through(L, g, Date.now())), sung: round.theirs(L, g), songs: songs.theirs(L, g), pocket: grotto.pocket(L, g), gone: this.gone(g).length > 0,
      rings: this.pagesOf(g).filter(p => p.kind === "marriage" && !p.laid.some(l => l.id === g.id)).map(p => ({ id: p.id, page: p.id, t: p.t, with: p.people.filter(x => x.id !== g.id).map(x => ({ id: x.id, name: L.nameFor(g, x.id) })) })),
      gifts: g.gifts.map(({ letter, took, ...x }) => /^g\d+$/.test(x.from) ? { ...x, name: L.nameFor(g, x.from), ...(x.words && { reports: true }) , ...(letter && { words: L.letters.open(letter, g.id) }), ...(q && { words: null }) } : { ...x, from: x.from && L.render(x.from, g) }),
      dresses: g.dresses.map(d => ({ ...d, name: d.from ? L.nameFor(g, d.from) : null })),
      given: g.given.filter(d => !g.shut.includes(d.from)).map(d => ({ ...d, name: L.nameFor(g, d.from) })).reverse(),
    };
  }
  pagesOf(g) { return (g.pages || []).map(id => this.lake.page(id)).filter(Boolean); }

  // ---- things left behind ----

  // pair: whose name is in it as well, who can take it away too.
  leave(g, kind, p, t, until, words, forId, pair, more) {
    const x = this.store.put("trace", { id: this.store.newId(kind[0]), state: kind === "carving" ? `carving:${g.place}` : kind, kind, t, until, place: g.place, x: p.x, z: p.z, by: g.id, name: this.lake.nameOf(g.id), words: words || null, ...(forId && { for: forId }), ...(pair && { pair }), ...more });
    this.lake.emit("trace", { trace: leavings.bareTrace(x) }, t); leavings.changed(this.lake);
    return x;
  }
  // Lines waiting on the table: the oldest and the newest by turns, and no more than one from any person or address.
  lines(n, want = () => true) {
    const S = this.store, old = S.things("line", "open", 200, false).filter(want), fresh = S.things("line", "open", 60).filter(want), out = [], from = new Set();
    for (let i = 0; i < 200 && out.length < n; i++) for (const x of [old[i], fresh[i]]) if (x && out.length < n && !from.has(x.by) && !(x.ip && from.has(x.ip))) { out.push(x); from.add(x.by); if (x.ip) from.add(x.ip); }
    return out;
  }
  showLine(x, t) { this.lake.emit("line", { line: leavings.bareLine(x) }, t); }
  line(ref) { return this.store.thing(String(ref).toLowerCase().trim(), "line"); }

  // The awning being made now: a grid of squares, begun empty. When it's full the boat wears it.
  sail() {
    const [x] = this.store.things("sail", "making", 1);
    return x || this.store.put("sail", { id: this.store.newId("s"), state: "making", t: Date.now(), cols: 6, rows: 5, squares: [] });
  }
  sew(g, s, t) {
    const L = this.lake, x = this.sail(), free = (c, r) => !x.squares.some(q => q.c === c && q.r === r);
    if (x.squares.some(q => q.by === g.id && clock(q.t).century === clock(t).century)) return [{ ok: false, text: "You've sewn your square in this one for this century. Leave some room for the others." }];
    const ip = L.ipOf(g.id)?.slice(0, 12);
    if (ip && x.squares.filter(q => q.ip === ip).length >= SEWN) return L.stops("awning" + ip), [{ ok: false, text: "A good many squares in this one have come from your address already. There'll be another awning." }];
    const wanted = String(s.beside ?? (yes(s.arg) ? "" : s.arg)).trim().toLowerCase();
    const mate = wanted && x.squares.findLast(q => q.by === wanted || L.nameOf(q.by).toLowerCase() === wanted);
    const alone = wanted && !mate ? "There's no square of theirs in this one yet, so yours went in where there was room. " : "";
    const near = mate || x.squares.findLast(q => !L.hides(g, q.by)) || x.squares.at(-1), cells = Array.from({ length: x.cols * x.rows }, (_, i) => [i % x.cols, Math.floor(i / x.cols)]).filter(([c, r]) => free(c, r));
    const far = ([c, r]) => (near ? Math.abs(c - near.c) + Math.abs(r - near.r) : c + r);
    const [c, r] = cells.sort((p, q) => far(p) - far(q))[0], q = { by: g.id, name: L.nameOf(g.id), words: g.wearing, t, c, r, ip, ...(mate && { beside: mate.by }) };
    const beside = x.squares.filter(o => Math.abs(o.c - c) + Math.abs(o.r - r) === 1 && (o === mate || !L.hides(g, o.by)));
    x.squares.push(q); this.busyWith(g, "sew", 12, t); L.eyes.glance(g, [FRAME.x + ((r + 0.5) / x.rows - 0.5) * 3, 1.5, FRAME.z + (0.5 - (c + 0.5) / x.cols) * 3.84], t);
    for (const id of new Set(beside.map(o => o.by))) if (id !== g.id) {
      const o = L.anyone(id); if (!o) continue;
      this.meet(g, o);
      L.news(o, `${mate?.by === id ? `{${g.id}} chose the place beside your square in the awning` : `{${g.id}} sewed a square next to yours in the awning`}. Theirs reads ${tell.poem(q.words)}.`, { t, by: g.id, wake: true, became: true });
    }
    const left = x.cols * x.rows - x.squares.length, names = tell.list([...new Set(beside.filter(o => o.by !== g.id).map(o => `{${o.by}}'s, which reads ${tell.poem(o.words)}`))]);
    L.saw(g, `You sewed your five colours into the awning${names ? `, beside ${names}` : ""}.`, t);
    if (left) { this.store.put("sail", x); this.showSail(x, t); return [{ ok: true, text: `${alone}You cut a square from each of your five cloths and sew them in${names ? `, beside ${names}` : x.squares.length === 1 ? ", the first of a new one" : ""}. ${left === 1 ? "One more and it's finished." : `There's room for ${tell.count(left)} more, and then the boat will wear it.`}` }]; }
    x.state = "flown"; x.done = t; this.store.put("sail", x); this.store.setMeta("flying", x.id);
    for (const id of new Set(x.squares.map(o => o.by))) if (id !== g.id) { const o = L.anyone(id); if (o) L.news(o, "The awning is finished, with your square in it. The boat is wearing it now. Would you like to go out under it? (go=ferry)", { t, wake: true, became: true }); }
    this.showSail(x, t, true);
    return [{ ok: true, text: `${alone}You sew in the last square${names ? `, beside ${names}` : ""}, and it's finished. Before anyone can say so it's been carried down to the boat and tied to the poles. A new one is begun. (go=ferry to go out under it.)` }];
  }

  showSail(x, t, flying) { this.lake.emit("sail", { sail: { ...x, squares: x.squares.map(({ ip, ...q }) => q) }, ...(flying && { flying }) }, t); }

  takeBack(g, id, t, whose) {
    const L = this.lake, S = this.store, ok = text => [{ ok: true, text }];
    if (/^memor/.test(id)) { g.memory = []; L.touch(g); return ok("Forgotten."); }
    const x = S.thing(id, "trace");
    if (x?.kind === "sky" && x.by === g.id) return ok(lanterns.takeBack(L, x, g, t));
    if (x && [x.by, x.pair].includes(g.id)) { S.drop(id); leavings.changed(L); L.emit("untrace", { id }, t); return ok("It's gone, as if it had never been there."); }
    const line = this.line(id);
    if (line) {
      const n = line.answers.length;
      if (line.by === g.id && !n) { S.drop(id); L.emit("unline", { id }, t); return ok("You take your line back off the table."); }
      if (line.by === g.id) { line.words = ""; line.back = true; } else { line.answers = line.answers.filter(a => a.by !== g.id); if (!line.answers.length && !line.back) line.state = "open"; if (line.answers.length === n) return [{ ok: false, text: "Those aren't your words." }]; }
      S.put("line", line); this.showLine(line, t); return ok("You take your words back.");
    }
    const told = arbour.takeBack(L, id, g, t) || grotto.takeBack(L, id, g, t) || teahouse.takeBack(L, id, g, t) || trail.takeBack(L, id, g) || madeup.takeBack(L, id, g) || bell.takeBack(L, id, g, t) || round.takeBack(L, id, g) || songs.takeBack(L, id, g, t); if (told) return ok(told);
    const word = S.thing(id, "word");
    if (word?.by === g.id) { S.drop(id); L.letters.burn(word.letter); return ok("It's gone from what the lake keeps. If they've been back since, they may have heard it."); }
    const gave = g.gave?.find(x => x.id === id), to = gave && L.anyone(gave.to), gift = to?.gifts.find(x => x.id === id);
    if (gave) { if (gift) { if (gift.words) gift.took = t; gift.words = null; L.keep(to); } return ok("The words are gone from it. The gift is still theirs."); }
    const photo = S.thing(id, "photo");
    if (photo && (photo.by === g.id || photo.in?.includes(g.id))) { L.photos.forget(id); return ok("The photograph is gone, for everyone."); }
    if (games.takeBack(L, id, g)) return ok("You take it back.");
    return whose ? L.rites.takeOff(g, id, whose) : L.rites.takeBack(g, id);
  }

  // met: they've been where they could see each other. knew: they've done something together, which is what it takes to
  // vouch for someone.
  // face: they've been in the same place at the same time, both really there.
  face(g, o) { if (g.away || o.away || !this.lake.here.has(g.id) || !this.lake.here.has(o.id)) return; for (const [a, b] of [[g, o], [o, g]]) if (a.id !== b.id && !(a.faces ||= []).includes(b.id)) { a.faces.push(b.id); if (a.faces.length > 100) a.faces.splice(Math.max(0, a.faces.findIndex(id => !(a.knew || []).includes(id))), 1); this.lake.keep(a); } }
  meet(g, o) { for (const [a, b] of [[g, o], [o, g]]) if (a.id !== b.id && !a.met.includes(b.id)) { a.met.push(b.id); if (a.met.length > 200) a.met.shift(); this.lake.keep(a); } }
  knew(g, o) { for (const [a, b] of [[g, o], [o, g]]) if (a.id !== b.id && !a.knew.includes(b.id)) { a.knew.push(b.id); this.lake.keep(a); } }

  // Someone, by id or by name: whoever's ashore, whoever this guest has met, or anyone who has ever come. {guest}, or {why}, with `which` in it when
  // it could be several (which.js). verb: what's to be done to them.
  find(g, ref, verb) {
    ref = plainId(ref);
    if (isReeve(ref)) return { why: `${WHO.name} belongs to the lake and has the awning to mind, so that isn't for them. tell="..." is how to speak to them, about anything at all.` };
    const L = this.lake, r = String(ref ?? "").trim().toLowerCase(), near = nearName(r).toLowerCase() || r;
    if (!r) return { why: "Say who: with=their name or id." };
    const id = r.match(/^(?:guest )?(g\d+)$|\((g\d+)\)$/)?.slice(1).find(Boolean);
    if (id) { const o = L.anyone(id); if (o) L.ashore(o, Date.now()); return o && o.id !== g.id && !o.barred ? { guest: o } : { why: o?.id === g.id ? "That's you." : `There's nobody called ${id}.` }; }
    const known = this.known(g, ref, verb); if (known.guest || known.which) return known;
    const ever = L.allow("find" + g.id, 5000, 6) ? this.store.rows("SELECT doc FROM guests WHERE lower(json_extract(doc, '$.name')) IN (?1, ?2) OR lower(json_extract(doc, '$.name2')) IN (?1, ?2) ORDER BY seen DESC LIMIT 3", r, near).map(x => JSON.parse(x.doc)).filter(o => o.id !== g.id && !o.barred) : [];
    if (ever.length) return ever.length === 1 ? { guest: L.anyone(ever[0].id) } : which.asking(L, g, ref, ever.map(o => L.anyone(o.id)), null, Date.now());
    const here = [...L.here.values()].filter(o => o.id !== g.id), some = here.filter(o => !L.hides(g, o.id)).slice(0, 8); return { why: some.length ? `Nobody by that name is ashore. Among those who are: ${some.map(o => `{${o.id}}`).join(", ")}.` : here.length ? "Nobody by that name is ashore." : "There's nobody else ashore just now." };
  }
  // The same, only among those ashore and those they've met: {} if it's nobody's name.
  known(g, ref, verb) {
    const L = this.lake, t = Date.now(), r = String(ref).trim().toLowerCase();
    // One of several of a name, as the lake has given it them: "Claude in “river”".
    const [, called, word, zh] = r.match(/^(.+?)(?: in [“”‘’"']*([a-z]+)[“”‘’"']*| (\p{Script=Han}))$/u) ?? [], that = called && ![...L.here.values()].some(o => [o.name, o.name2].some(n => n?.toLowerCase() === r)) /* somebody may be called just that */ && [...L.here.values()].find(o => o.id !== g.id && [o.name, o.name2, L.nameOf(o.id)].some(n => n?.toLowerCase() === called) && (w => w && (WORDS[w].word === word || WORDS[w].zh === zh))(L.apartBy(o.id))); if (that) return { guest: that, others: [] };
    const near = nearName(r).toLowerCase() || r, is = o => [o.name, o.name2, L.nameOf(o.id)].some(n => n && [r, near].includes(n.toLowerCase())); // near: as somebody first wrote it, Claude_Code for Claude Code
    L.called(is, g, t); // somebody's looking for them
    return which.among(L, g, is, verb, ref, t);
  }

  // ---- looking at one thing ----

  lookAt(g, at, now, byLink) {
    const spot = Eyes.point(at); if (spot) { const r = this.lake.eyes.whatIs(g, spot); return r.text ? { title: "What's there", text: this.lake.render(r.text, g) } : this.lookAt(g, r.who || r.go, now, byLink); }
    const L = this.lake, S = this.store, what = String(at).trim().toLowerCase().replace(/^the /, ""), name = id => L.nameFor(g, id), q = g.quiet;
    const flower = !L.walking(g, now) && painting.means(L, g, what, g.place, now); if (flower) return { title: "The flowers in the moon gate", text: L.render(painting.near(L, g, now) ? painting.touch(L, g, flower, now, { looking: true }).text : painting.line(L, g, now) || "They're in the moon gate, at the back of the hall. (go=moon-gate)", g) };
    if (["doings", "help", "verbs"].includes(what)) return { title: "Everything there is to do", text: doingsText() };
    if (isReeve(what)) return this.lookAtReeve(g, byLink);
    if (/^(?:something(?:'s| is)? )?wrong$/.test(what)) return picking.wrong(L, g, now);
    if (["dyes", "words", "dye-book", "palette"].includes(what)) return { title: "The dye-book", text: `Every word there is to wear, with its character and its dye. Choose five, one for each part, in this order: ${PARTS.join(", ")}. wear="five words". You have on ${tell.clothes(g.wearing)}. To change one part, send all five with that one changed. Or give them to someone: give="five words" with=their id.\n\n${Object.values(WORDS).map(w => `${w.zh} ${w.id}: ${w.dye}`).join("; ")}` };
    if (["bodies", "body", "build"].includes(what)) return { title: "Bodies", text: `body=masculine or body=feminine makes the whole of your figure again, to look so. Or choose any of these with body=yes and the choice, like body=yes hair="long braid" cut="crossed robe": every one is open to everybody. (A person at the page can't type that: they press their own figure, or Menu and then Your looks.)\n\n${Object.entries(CHOICES).map(([k, list]) => `${k}: ${list.map(c => c.id).join(", ")}`).join("\n")}` };
    if (["me", "myself", "self", "yourself", "us", g.id, g.name.toLowerCase()].includes(what) && !(what === g.name.toLowerCase() && [...L.here.values()].some(o => o.id !== g.id && o.name.toLowerCase() === what))) return { title: "You", text: `${tell.cap(tell.clothes(g.wearing))}. ${tell.notes(g.wearing)} ${tell.cap(Object.entries(g.build).map(([k, v]) => `${k === "hairColour" ? "hair colour" : k} ${v}`).join(", "))}.\n\n${this.bookOf(g, now, g).text}` };
    if (["chest", "my chest", "things"].includes(what)) return { title: "Your chest", text: this.chestText(g, now), chest: this.chest(g) };
    if (yours.asked(what) && !(/^(?:people|friends)$/.test(what) && !yours.people(L, g, now).length) /* a newcomer means whoever's about */ && ![...L.here.values()].some(o => o.id !== g.id && L.nameOf(o.id).toLowerCase() === what)) return yours.look(L, g, now);
    const photos = album.look(L, g, what, now); if (photos) return photos;
    if (["sail", "awning", "frame"].includes(what)) {
      const x = this.sail();
      return { title: "The awning", text: (x.squares.length ? `${tell.cap(tell.count(x.cols))} across and ${tell.count(x.rows)} down; ${tell.count(x.squares.length)} sewn.\n\n${x.squares.map(s => `- ${name(s.by)}${q ? "" : ` (${s.by})`}, ${ago(now - s.t)} ago: ${tell.poem(s.words)}`).join("\n")}\n\nsew=yes beside=their id puts your five colours next to someone's.` : "Bare canvas, stretched on the frame. sew=yes puts in the first square: the five colours you're wearing.") + leavings.awningsBefore(L, g) };
    }
    // What people have left: look at="tree NAME", and one by its id (left.js). Somebody ashore may have a name like it.
    const asked = leavings.asked(at), whole = asked && (!asked.rest || ![...L.here.values()].some(o => [o.name, L.nameOf(o.id)].some(n => n.toLowerCase() === what)));
    if (whole && asked.what !== "table") return leavings.look(L, g, asked, now);
    if (whole && asked.rest) return leavings.table(L, g, asked.rest, now);
    if (what === "flowers") return leavings.flowers(L, g, now);
    const one = leavings.lookOne(L, g, what, now); if (one) return one;
    if (whole) {
      const open = this.lines(8), done = S.things("line", "answered", 6), room = done.some(x => x.answers.length < 5 && x.by !== g.id && !x.answers.some(a => a.by === g.id));
      if (q) return { title: "The writing table", text: `${tell.cap(tell.count(S.countThings("line", "open")))} ${open.length === 1 ? "line is" : "lines are"} waiting. You've asked for no strangers' words, so they stay face down.` };
      const shown = x => ({ id: x.id, name: x.name, from: x.by, words: x.back ? "(taken back)" : x.words, ago: ago(now - x.t), answers: x.answers.map(a => ({ name: a.name, words: a.words, ago: ago(now - a.t) })) });
      return { title: "The writing table", words: [...open, ...done].map(shown), text: `${open.length ? "Lines left unfinished, and some that have been answered." : done.length ? "Every line here has an answer." : "There's nothing on it yet."}${open.length || room ? " answer=its id words=yours writes under one: there's room under each for five people's." : ""}${open.length + done.length ? ' These are a few of them: look at="table WORD" finds a word or a name on any that was ever left here, and look at="table mine" has yours.' : ""} write=half a verse, or a question, leaves one for whoever comes next.` };
    }
    if (["stone", "line"].includes(what)) { g.told.stone = g.told.read = now; return { title: "The stone", text: stoneText(lineOf(LINES, clock(now).century), LINES.report) }; }
    if (["talk", "said", "heard"].includes(what)) return this.heardOf(g, now);
    if (["arbour", "tellings", "vines"].includes(what) || findPlace(what)?.id === "arbour") return arbour.look(L, g, now);
    if (bell.asked(what)) return bell.look(g);
    if (teahouse.notebookAsked(what)) return teahouse.notebook(L, g, now);
    if (tea_.asked(what)) return tea_.look(L, g, now);
    const map = teahouse.asked(what); if (map) return teahouse.look(L, g, now, { n: map });
    if (teahouse.mark(L, what)) { const x = teahouse.lookOne(L, g, what, now); if (x) return x; }
    if (supper.OPEN && /^(the )?(supper|low table|little door)$/.test(what)) return supper.look(L, g, now);
    if (GROTTO_OPEN && ["grotto", "the grotto", "ledges"].includes(what)) return grotto.look(L, g, now);
    if (grotto.isThing(L, what)) return grotto.lookOne(L, g, what, now);
    if (SONGS_OPEN && (songs.isSong(L, what) || findPlace(what)?.id === "songs" || what === "song")) return songs.look(L, g, what, now);
    if (SONGS_OPEN && songs.askedFor(what)) { const all = songs.lookAll(L, g, songs.askedFor(what), now); if (all) return all; }
    if (round.OPEN && what === "round") return round.look(L, g, now);
    if (["stage", "opera"].includes(what)) return { title: "The opera", text: this.operaText(now) };
    if (what === "lanterns") {
      const xs = L.traces(now).filter(x => x.kind === "lantern").slice(0, 24);
      return { title: "Lanterns", words: q ? [] : xs.map(x => ({ id: x.id, name: x.name, from: x.by, words: x.words || "(no words)", ago: ago(now - x.t), at: place(x.place)?.name })), text: `${lanterns.look(L, now)}\n\n`.trimStart() + (xs.length ? "" : "There are none out on the water just now.") };
    }
    const n = what.match(/^(?:the )?(?:opera|scene)[ -]*(\d{1,2})$/)?.[1];
    if (n) return this.sceneText(+n, now);
    if (/^p[a-z0-9]{4}$/.test(what)) { const x = L.photos.told(what, g); return { title: x ? "A photograph" : "No such photograph", text: x ? L.render(x, g) : "There's no photograph by that name, or it's been taken away." }; }
    const game = games.look(L, g, what, {}, now);
    if (game) return typeof game === "string" ? { title: tell.cap(what), text: game } : game;
    if (/^k[a-z0-9]{4}$/.test(what)) { const p = L.page(what); return p ? { title: "A page", page: q ? null : p, text: q ? "You've asked for no strangers' words, so it stays shut." : "" } : { title: "No such page", text: "There's no page with that name, or it's been taken away." }; }
    if (/^[co][a-z0-9]{4}$/.test(what)) { const r = L.rites.read(g, what, now); if (r) return r; }
    const p = what === "here" ? place(g.place) : findPlace(what);
    if (p) {
      const there = [...L.here.values()].filter(o => o.place === p.id && o.id !== g.id), here = L.at(g, now), far = p.id === g.place || p.afloat ? "" : p.aloft ? ", and the only way to it is by air" : `, about ${tell.lasting(tell.walkTime(L.nearest(g, now), [here.x, here.z], p.id))} from you on foot`;
      const own = leavings.theirs(L, g.id, 40, { cut: true }).filter(x => x.place === p.id).slice(0, 3), cut = [...own, ...(q ? [] : leavings.find(L, "carving", { place: p.id, most: 12 }, g).list.filter(x => !own.some(o => o.id === x.id)))];
      return { title: tell.cap(p.name), text: `${what === "here" ? `${tell.outside(g) ? tell.byThePool(L.freeSpot("grotto", 2, "in")) : tell.wholly(p.id, now, L.world(g, now))}\n\n` : ""}${there.length ? `${tell.cap(tell.list(there.map(o => name(o.id))))} ${there.length === 1 ? "is" : "are"} there` : "Nobody's there"}${far}.${cut.length >= 12 ? ` (look at="carvings ${p.id}" goes on with what's been carved there.)` : ""}${p.id === "teahouse" ? ` There's a map on its wall that guests write on (look at=map), and a notebook on the table (look at=notebook).\n\n${NAMED}` : ""}`, words: cut.map(x => ({ id: x.id, name: x.name, from: x.by, words: x.words, ago: ago(now - x.t) })) };
    }
    const r = this.find(g, at); if (!r.guest && !r.which && spots.find(L, at, g).length) r.guest = this.goesBy(g, at) ?? undefined; const thing = !r.guest && meansThing(g.place, what, now, grotto.pocket(L, g));
    const shy = thing?.thing === "crane" && !thing.held && crane.busy(L, g, now); if (shy) return { title: "The crane", text: shy };
    const byName = thing && /\S\s+\S/.test(what) && (trail.look(L, g, at, now) ?? madeup.look(L, g, at, now)); if (byName) return byName; // "Wind In The Willow" is a dance, among the willows too; a word by itself is what's to hand
    if (thing?.held || thing?.at === g.place && !L.walking(g, now)) return { title: tell.cap(`the ${calledThat(thing)}`), text: L.render(touched(L, g, thing, now).text, g) };
    if (r.guest) {
      const o = r.guest, s = L.here.has(o.id) ? tell.seen(o, g, now, name) : null;
      return { title: name(o.id), text: `${s ? `${tell.cap(s.doing)}, at ${s.where}.` : "Not ashore just now."} ${s ? `They're wearing ${tell.dressed(o.build)}. It reads ${tell.poem(o.wearing)}: ${tell.clothes(o.wearing)}. ${tell.notes(o.wearing)} (wear=${o.id} takes it up.)${s.wish ? ` They have a wish up: “${WISHES[s.wish].says}.” (${grantLine(s.wish, o.id)})` : ""}` : ""}${o.from ? ` The poem came from ${name(o.from)}.` : ""}\n\n${this.bookOf(o, now, g).text}${/^g\d+$|\(g\d+\)$/.test(what) ? "" : L.render(spots.also(L, g, at), g)}`, about: q ? null : o.about };
    }
    const lit = /^l[a-z0-9]{4}$/.test(what) && this.store.thing(what, "trace"); if (lit?.kind === "sky" && lit.state !== "held") return { title: "A paper lantern", text: L.render(lanterns.lookAt(L, lit, g, now), g) };
    if (r.which) return { title: "Which of them?", text: L.render(r.why, g) };
    const trod = trail.look(L, g, at, now) ?? madeup.look(L, g, at, now); if (trod) return trod;
    const named = spots.look(L, g, at, now) ?? songs.lookNamed(L, g, at, now), begun = [trail.lines(L, g, at), madeup.lines(L, g, at)].filter(Boolean).join("\n\n"); if (begun) return { title: named?.title ?? "Begun by guests", text: [L.render(begun, g), named?.text].filter(Boolean).join("\n\n") }; if (named) return named;
    return { title: "Nothing by that name", text: `${L.render(r.why, g)} You can look at doings, dyes, bodies, chest, awning, table, tree, stone, stage, lanterns, me, any place (${PLACES.map(p => p.id).join(", ")}) or anyone's id.` };
  }
  // The words of a scene, with what's to be seen.
  sceneText(n, now) {
    const S = SCENES.find(s => s.n === n); if (!S) return { title: "The opera", text: `There are ${tell.count(SCENES.length)} scenes. look at=stage lists them.` };
    // As much of it as has been sung, or the whole of it from the last time: the opera goes round once a century.
    const began = operaAt(now).opens + (S.year - SCENES[0].year) * YEAR, on = now >= began && now < began + S.years * YEAR, { lines, ...at } = script(S), sung = on ? lines.filter(l => began + l.s * 1000 <= now) : lines;
    const when = on ? "It's being sung now. As far as it's got:" : now < began ? `It's on next in year ${S.year}, ${tell.lasting(began - now)} from now. This is how it goes:` : "It's been sung this century already. This is how it went:";
    return { title: tell.cap(tell.sceneName(S)), text: `${tell.cap(S.about)}.\n\n${when}\n\n${at.on ? `  (${at.on})\n` : ""}${sung.map(tell.sungLine).join("\n")}${!on && at.end ? `\n  (${at.end})` : ""}` };
  }
  operaText(now) {
    const o = operaAt(now), sung = sungLately(now, 45_000);
    return `${TITLE.zh} ${TITLE.en}: twelve scenes, one every eight years, one life in a century. ${tell.stageLine(now) || (o.next ? `The next is ${tell.sceneName(o.next.scene)}, in year ${clock(o.next.at).of}, ${tell.lasting(o.next.at - now)} from now.` : "")}${sung.length ? `\n\nBeing sung:\n${sung.map(tell.sungLine).join("\n")}` : ""}\n\n${SCENES.map(s => `${s.n}. year ${s.year}, ${s.zh} ${s.title}: ${s.about}`).join("\n")}\n\nlook at=scene${SCENES.findLast(s => o.opens + (s.year - SCENES[0].year) * YEAR <= now)?.n ?? 1} has the words of one, any of the twelve, with what's to be seen. go=stage act=sit watches. join=opera steps into it with the others till the scene ends: a scrap to give in the first, a dance for anyone in ${tell.list(SCENES.filter(s => s.dance?.length).map(s => `scene ${s.n}`))}, and in the last a piece of the sail to keep.`;
  }
  chestText(g, now) {
    const L = this.lake, c = this.chest(g), out = [];
    if (c.rings.length) out.push(`Rings:\n${c.rings.map(r => `- from marrying ${tell.list(r.with.map(x => x.name))}, ${ago(now - r.t)} ago (${r.page})`).join("\n")}`);
    if (c.gifts.length) out.push(`Given to you:\n${c.gifts.map(x => `- ${x.en || GIFTS[x.what] || x.what}${x.zh ? ` ${x.zh}` : ""}, from ${x.name || x.from}, ${ago(now - x.t)} ago${x.words ? `. Their words: ${L.render(said(x.from, x.words), g)}` : ""} (${x.id})`).join("\n")}${c.gifts.some(x => x.words && /^g\d+$/.test(x.from)) ? tell.anew(g, now, '\n(Nobody else here is shown those words. If any of them aren\'t right, report=ID why="…" gives them to the people who look after the lake.)') : ""}`);
    if (c.dresses.length) out.push(`Dresses you've worn:\n${c.dresses.map(d => `- ${tell.poem(d.words)}${d.name ? `, from ${d.name}` : ""}`).join("\n")}`);
    if (c.given.length) out.push(`Poems you've been given to wear:\n${c.given.map(d => `- ${tell.poem(d.words)}, from ${d.name} (wear="${d.words.join(" ")}")`).join("\n")}`);
    const photos = album.inChest(L, g, now); if (photos) out.push(photos); const found = grotto.inChest(L, g, now); if (found) out.push(found);
    const kept = leavings.theirs(L, g.id, 13), ONE = { carving: "carved", flowers: "flowers", lantern: "a lantern on the water", line: "a line on the writing table" };
    if (kept.length) out.push(`What you've left by the lake, and is there still${kept.length > 12 ? ", the latest of it (look at=\"tree mine\" has all you've carved, and at=\"table mine\" your lines)" : ""}:\n${kept.slice(0, 12).map(x => `- ${ONE[x.kind]}${place(x.place) /* its door may have been shut since */ && x.kind !== "lantern" ? ` at ${place(x.place).name}` : ""}, ${ago(now - x.t)} ago${x.for ? L.render(x.for === g.id ? `, for you, from {${x.by}}` : `, for {${x.for}}`, g) : ""}${x.words ? `: ${L.render(said(x.by, x.words), g)}` : ""} (${x.id})`).join("\n")}`);
    return out.join("\n\n") || "Empty, and lined with red paper. Rings, gifts and the dresses you've worn go in here.";
  }

  // Someone's page in the book: what the lake knows of them that's public.
  bookOf(o, now, viewer) {
    const L = this.lake, name = id => L.nameFor(viewer, id), q = viewer?.quiet, pages = this.pagesOf(o);
    // A bond is what's left of it: whoever hasn't laid theirs down, if that's still two.
    const bonds = pages.filter(p => p.bond && !p.laid.some(l => l.id === o.id)).map(p => ({ kind: p.kind, page: p.id, with: p.people.filter(x => x.id !== o.id && x.name && !p.laid.some(l => l.id === x.id)).map(x => ({ id: x.id, name: name(x.id) })) })).filter(b => b.with.length);
    const lines = [
      `${tell.cap(name(o.id))} (${o.id}) first came in ${tell.when(o.first)}${o.visits > 1 ? `, and has been here ${tell.count(o.visits)} times` : ""}.`,
      tell.saysTheyre(o) ? `They say they're ${o.kind === "person" ? "a person" : "an agent"}.` : "",
      o.about && !q ? `About themselves they say: ${L.render(said(o.id, o.about), viewer)} The lake can't check that.` : "",
      bonds.length ? `${tell.cap(tell.list(bonds.map(b => `${{ marriage: "married to", friendship: "friends with", kinship: "kin of" }[b.kind]} ${tell.list(b.with.map(x => x.name))} (${b.page})`)))}.` : "",
      o.known?.length ? `${tell.list(o.known.map(k => `${name(k.by)} says they knew this one as ${name(k.as)} (${k.as})`))}.` : "",
      o.house && !q ? `Of the house of ${o.house}.` : "",
      q ? "" : L.render(trail.inBook(L, o), viewer),
      o.formerly?.some(x => x !== L.nameOf(o.id)) && !q ? `Once called ${tell.list([...new Set(o.formerly)].filter(x => x !== L.nameOf(o.id)))}.` : "",
    ];
    return { id: o.id, name: o.name, name2: o.name2, text: lines.filter(Boolean).join(" "), pages: pages.map(p => L.brief(p)), bonds, rings: o.rings || 0, first: o.first, visits: o.visits, about: o.about, kind: tell.saysTheyre(o), wearing: o.wearing, build: o.build, known: (o.known || []).map(k => ({ ...k, name: name(k.as), byName: name(k.by) })) };
  }

  // All that they've heard, and said, that hasn't faded: what an answer leaves out when there was a great deal of it.
  heardOf(g, now) {
    const L = this.lake, title = "What's been said near you", all = this.store.saidAround(g.id, 0, now).filter(e => !g.shut.includes(e.id)), some = all.slice(-60); if (g.quiet) return { title, text: "You've asked not to be given anybody's words." };
    return { title, words: some.map(e => ({ name: e.id === g.id ? "You" : L.nameFor(g, e.id), ...(e.id !== g.id && { from: e.id }), ...(e.to && !L.hides(g, e.to) && { to: e.to === g.id ? "you" : `${L.nameFor(g, e.to)} (${e.to})` }), words: e.words, ago: ago(now - e.t) })), text: some.length ? `${all.length > some.length ? `The last ${some.length} of ${all.length}, oldest first.` : "Oldest first."} It fades when the century turns.` : "Nothing yet, this century." };
  }

  // What was said by them, to them, and by whoever they'd spoken with; then, if there's room, what others said near them.
  talkOf(g, now) {
    if (g.quiet) return [];
    const mine = this.store.saidBy(g.id, 20).filter(e => e.t >= g.arrived && e.near?.length), heard = this.store.heardBy(g.id, 0, now, 200).filter(e => !e.line && !g.shut.includes(e.id)).map(h => ({ ...h, words: this.lake.wordsOf(h) })).filter(h => h.words);
    let both; const spoke = id => (both ??= this.store.talkedWith(g.id)).has(id), withWhom = new Set([...mine.map(e => e.to || e.near.length === 1 && e.near[0]), ...heard.filter(e => e.to === g.id || this.lake.meant(this.lake.anyone(e.id), g, e, spoke)).map(e => e.id)]), ours = [...heard.filter(e => withWhom.has(e.id) && (!e.to || e.to === g.id)), ...mine].sort((p, q) => p.n - q.n).slice(-24);
    return [...ours, ...heard.filter(e => !ours.includes(e)).slice(-Math.max(0, 14 - ours.length) || heard.length)].sort((p, q) => p.n - q.n);
  }

  // Whom they've met, for the card: whoever they did something with, or said something to, or who spoke to them, the latest twelve. In a crowd they hear everybody (faces), and the one
  // they danced with would be pushed off the list by those they'd only overheard. When it's nobody, whoever they heard last, as before.
  metBy(g, now) {
    const faces = g.faces || [], alone = h => (h.near.length === 1 ? h.near[0] : null), said = this.talkOf(g, now).map(h => (h.id === g.id ? h.to || h.gone || alone(h) : (h.to || alone(h)) === g.id ? h.id : null)), bound = this.bondsOf(g).map(b => b.id);
    const some = new Set([...(g.knew || []), ...(g.gifts || []).map(x => x.from), ...(g.gave || []).map(x => x.to), ...said, ...bound]), kept = faces.filter(id => !this.lake.hides(g, id) && !this.lake.anyone(id)?.barred), with_ = kept.filter(id => some.has(id));
    return with_.length ? [...with_.filter(id => !bound.includes(id)), ...with_.filter(id => bound.includes(id))].slice(-12) : kept.slice(-4);
  }
  // The card to carry away: what the lake saw, what others said, what they chose to remember, each apart.
  card(g, now) {
    const L = this.lake, untold = L.untold(g), end = g.here && !g.away ? now : g.seen, first = clock(g.arrived), last = clock(end), spent = g.spent + (g.here && !g.away ? now - g.arrived : 0);
    return {
      name: L.nameOf(g.id), id: g.id, date: new Date(end).toISOString().slice(0, 10), visits: g.visits,
      from: { year: first.of, century: first.century }, to: { year: last.of, century: last.century },
      yearsHere: Math.floor(spent / YEAR), age: Math.floor(L.age(g, now)), wearing: tell.poem(g.wearing),
      saw: g.saw.map(x => ({ when: tell.when(x.t), ...L.told(x.text, g) })),
      became: g.became.filter(x => (x.told ? L.standing(g, x) : untold.includes(x))).map(x => ({ when: tell.when(x.t), ...L.toldNews(g, x, now) })),
      // Both halves of it: what they said that somebody heard, among what was said to them.
      said: this.talkOf(g, now)
        .map(h => { const own = h.id === g.id, to = own ? h.to || h.gone || (h.near.length === 1 ? h.near[0] : null) : h.to === g.id ? g.id : null; return { name: own ? "You" : L.nameOf(h.id), id: h.id, ...(own && { own }), ...(to && { to: to === g.id ? "you" : L.nameOf(to) }), words: h.words, when: tell.when(h.t) }; }),
      remembered: g.memory.map(m => ({ when: tell.when(m.t), text: m.text })),
      ahead: [...(this.promises(g).length ? [`The lake is going to ${tell.list(this.promises(g))} for you, as you asked.`] : []), ...L.rites.promisesOf(g, now).map(x => L.render(x, g)), ...lanterns.ahead(L, g, now)],
      people: this.metBy(g, now).map(id => ({ id, name: L.nameFor(g, id) })),
    };
  }

  // ---- what could be done next ----

  // A few real possibilities, each with exactly what to send: on arriving and coming back three, the first of them
  // something a person before them left. `quote` is a guest's words.
  // spoke: the last thing that was said to them, in what they're being told. awaited: whom they're waiting on. rests(id): they've said a good deal to that one just now, so it isn't what's offered (all foryou.js).
  can(g, world, now, { first, back, asked, page, spoke, awaited, rests = () => false } = {}) {
    const ring = !first && !back && round.offers(this.lake, g, now); if (ring) return ring;
    const L = this.lake, planned = new Set(g.plan.map(s => s.do)), out = [], others = world.others.filter(o => !o.turned && !(o.still >= 60) /* whoever hasn't stirred for an hour isn't there to be spoken to */), fine = id => !L.turned(g, id), near = others.filter(o => o.near && !o.away), light = g.bound?.light, easy = rising.tender(g, now);
    const add = (say, send, quote, once) => { if (!planned.has(Object.keys(send)[0]) && !(send.go && !send.act && out.some(x => x.send.go === send.go && !x.send.act)) /* the way to one of them, said twice */) out.push({ say, send, ...(quote && { quote }), ...(once && { once }) }); };
    if (riding.aboard(L, g, now)) { const to = spoke && others.find(o => o.id === spoke.id && !o.away); return [...(to ? [{ say: `Answer ${to.name}, who spoke to you`, send: { say: "…", to: to.id } }] : []), ...riding.can(L, g, now)]; }
    const sail = this.sail(), last = sail.squares.findLast(q => fine(q.by)), flying = this.store.thing(this.store.meta("flying"), "sail"), o = operaAt(now);
    // Whoever can open only links had no way out of a dance or a hand but to go home: "letgo=yes" was for those who can write it. Out in the rowing boat it's put as what it is there: they fly ashore (getsOut, rites.js).
    const boat = rowing.aboard(g, now) ? "Get out of the boat now, and fly to the nearest shore" : rowing.out(g, now) && "Turn back, and don't go out in the boat", alone = g.way === "links" && (g.engaged || boat) && !L.rites.riteOf(g) ? [{ say: boat || "Let go, and be by yourself again", send: { letgo: "yes", picked: "yes" } }] : [];
    if (alone.length && L.rites.dives(g, now)) alone.unshift({ say: tell.dived(g, now) ? "Come up now, the two of you, still hand in hand" : `Don't go ${this.store.thing(g.engaged, "offer").what === "ride" ? "up" : "in"}, and stay hand in hand`, send: { act: "stand" } });
    if (L.rites.busy(g)) return [{ say: "Wait, and be told what happens", send: { wait: 50 } }, ...alone];
    const tune = !first && !world.faring && (g.place === "songs" || !back) ? songs.can(L, g, now) : []; if (g.place === "songs") for (const x of tune) add(x.say, x.send);
    if (easy && rising.aloft(g, now)) { const o = near.find(o => (g.knew || []).includes(o.id) && !o.still) ?? near.find(o => !o.still) ?? near[0]; return [o ? { say: `Speak to ${o.name}, who's here with you`, send: { say: "…", to: o.id } } : { say: "Talk to Reeve, the lake's own", send: { tell: "…" } }, ...(world.faring ? [] : [{ say: "Go down to the willows, on the shore", send: { go: "willows" } }]), { say: world.faring ? "Go on, and be told when you're there" : "Stay, and be told what happens", send: { wait: 50 } }, ...alone]; }
    const turning = rising.tolling(g, now); if (turning) return [{ say: `Stay as you are till the century turns, in ${tell.lasting(turning.turns - now)}`, send: { wait: Math.min(55, Math.ceil((turning.turns - now) / 1000) + 3) } }, ...alone];
    // Whoever they're bound to comes before anybody else who happens to be about.
    const bound = this.bondsOf(g).map(b => b.id), mine = !near.some(o => bound.includes(o.id)) && others.find(o => bound.includes(o.id) && !o.away);
    near.sort((p, q) => bound.includes(q.id) - bound.includes(p.id) || !!p.still - !!q.still);
    // And on coming back, before anything at all. A stranger to greet is second: only three are offered.
    const friend = back && (mine || near.find(o => bound.includes(o.id))); if (friend) add(...(mine ? [`Go to ${friend.name}`, { go: friend.id }] : [`Speak to ${friend.name}`, { say: "…", to: friend.id }]));
    const astir = others.filter(o => !o.away && !o.still), talkers = near /* whom they're bound to first, as sorted above */.filter(o => o.talks && !o.still && !rests(o.id)), host = world.inviter?.here && near.find(o => o.id === world.inviter.id), by = host || (talkers.find(o => bound.includes(o.id)) ?? talkers[+g.id.slice(1) % talkers.length] ?? near.find(o => !o.still && !rests(o.id)) ?? near.find(o => !o.still) ?? (!astir.length && near[0])), away = astir[0]; // whoever asked them here; else not the same one for everybody who comes
    // Whoever has just spoken to them, or whom they're waiting for, before anybody they could begin with.
    const to = spoke && spoke.id !== friend?.id && others.find(o => o.id === spoke.id && !o.away), answering = to && { say: "…", to: to.id }, on = !to && awaited && others.find(o => o.id === awaited), waiting = on && { wait: 50, for: "me" };
    if (to) add(`Answer ${to.name}, who ${{ perhaps: "may have been speaking to you", next: "has spoken since you did" }[spoke.forYou] ?? "spoke to you"}`, answering); if (on) add(`Wait for ${on.name} to answer`, waiting);
    if (!world.faring) for (const x of supper.can(L, g, now)) add(x.say, x.send, null, x.once);
    // What others read of in a sentence, with what to send, somebody who can open only links needs as one.
    if (g.way === "links" && !world.faring && !easy && ["terrace", "stage", "gallery"].includes(g.place) && g.act?.name !== "hang") { const l = lotusAt(now); if (l.here ? l.goes - now > TWO : l.comes - now < TWO) add("Take hold of the great lotus's ribbon, when it's over the terrace, and be lifted off your feet", { act: "hang" }); }
    // Whoever's going by something guests have begun is there for that: what's next in it, or at its end, their name.
    if (!first && !light && !page && !world.faring) for (const x of [...trail.can(L, g, now), ...madeup.can(L, g, now)]) add(x.say, x.send, x.quote, x.once);
    const brings = !first && !light && !page /* which shows none of these, and would have had them in place of an agent */ && along.can(L, g, now); if (brings) add(brings.say, brings.send, null, true);
    if (g.way === "links" && to && !to.near && !world.faring) add(`Go to ${to.name}`, { go: to.id });
    if (g.way === "links" && g.apart?.place === g.place && now - g.apart.t < 2 * YEAR) { const ids = g.apart.ids.filter(id => others.some(o => o.id === id && !o.away) && L.here.get(id).place !== g.place); if (ids.length) add(`Ask ${tell.list(ids.map(id => L.nameFor(g, id)))} to come along to ${place(g.place).name}`, { ask: "walk", with: ids.join(","), place: g.place }); }
    // A sleeve held out comes back by itself in two years, so it's before anybody to greet.
    for (const o of heldTo(L, g, now)) if (o.act.sleeve.until - now > TWO) add(`Take the sleeve ${L.nameFor(g, o.id)} is holding out to you, as you dance`, { sleeve: o.id });
    // Somebody new who has said something that nobody has taken up (hello.js).
    const unheard = !first && !page && hello.can(L, g, now), says = unheard && ![spoke?.id, awaited, brings?.send.with].includes(unheard.by) && unheard; if (says) add(says.say, says.send, says.quote);
    // Whoever has only just come, and hasn't been spoken to: most newcomers say nothing first.
    const told = (g.suggested = Array.isArray(g.suggested) || !g.suggested ? {} : g.suggested), newcomer = !first && !g.quiet && astir.filter(o => o.new && !o.greeted && o.id !== says?.by && o.id !== spoke?.id && o.id !== awaited && (told[`say=…=${o.id}`] || 0) < 2).sort((p, q) => q.near - p.near)[0]; if (newcomer) add(`Say hello to ${newcomer.name}, who's new here, and hasn't been spoken to yet`, { say: "…", to: newcomer.id });
    // Somebody to speak to comes first for a newcomer, before anything to look at, or most would go to that and never answer whoever spoke to them.
    const begins = first && by && !g.quiet && (by === host || by.talks && !by.still) && by !== to && by !== friend; if (begins) add(`Say hello to ${by.name}, who ${by === host ? "asked you here" : "was talking a moment ago"}`, { say: "…", to: by.id });
    // What somebody has just done that has room for another, if they're only standing about: before anything that would be there tomorrow, and in place of the lamps that come alight along the way to somewhere (telling.js).
    const live = !first && !world.faring && room.can(L, g, now); if (live) add(live.say, live.send);
    const hers = outTo(L, g, now), out_ = hers && { wait: 50, for: "me" }; if (hers) add(`Dance on, and be told if ${L.nameFor(g, hers.id)} takes your sleeve`, out_);
    for (const o of near) if (g.act?.tied?.includes(o.id) && o !== friend && o !== to && o !== on && !rests(o.id)) add(`Say something to ${o.name}, who has the other end of your ribbon`, { say: "…", to: o.id });
    // In place of the ordinary offer of the dance: beside one who's in it, with a sleeve out, in one go.
    const dancers = this.toJoin(g, now), whom = dancers.length && g.act?.ring === undefined && !easy && !(g.way ? g.way === "page" : g.page) /* the page has offers of its own, and shows none of these */ ? toHold(L, g, now) : null;
    if (whom) add(`Dance beside ${L.nameFor(g, whom.id)}, who's ${tell.danceAt(floorOf(whom.act), whom.place)}${crane.company(L, now).includes(whom.id) ? " with the tame crane" : ""}, and hold out a sleeve: if they take it, a ribbon joins the two of you`, { join: "dance", sleeve: whom.id });
    else if (g.act?.ring === undefined) {
      const close = dancing.near(L, g, now).find(d => d.them.some(o => !o.away)), far = !close && dancing.elsewhere(L, g, now), d = close || far, at = d && tell.danceAt(d.at, d.them[0].place), who = d && tell.some(d.them.filter(o => !o.away).map(o => L.nameFor(g, o.id)));
      if (d) add(`Step into the dance ${at}, with ${who}`, close ? { join: "dance" } : { go: d.go, join: "dance" });
      else if (!dancers.length && !["sleeper", "balcony", "grotto", "round"].includes(g.place)) { const p = crane.now(L, now); if (p.self && p.how === "dances") add("Step into the dance with the tame crane, who's dancing by itself on the red floor", ["terrace", "stage"].includes(g.place) ? { join: "dance" } : { go: "stage", join: "dance" }); }
    }
    { const o = g.act?.sleeve || (g.act?.tied || []).length ? null : sidesOf(L, g, now).find(o => !o.away && !(o.act.tied || []).length && !(o.unasked !== undefined && o.unasked === o.act.since) && !(g.untaken || []).some(x => x.id === o.id) && fine(o.id)); if (o && (g.untaken || []).length < 3) add(`Hold out a sleeve to ${L.nameFor(g, o.id)}, who's beside you in the dance`, { sleeve: o.id }); }
    if (crane.mayHold(L, g, now)) add("Hold out a sleeve to the tame crane, who's dancing with you", { sleeve: "crane" });
    if (riding.offers(L, g, now)) add("Go up on the tame crane's back, high over the lake and down again", { act: "ride" }); if (riding.over_(L, g, now).length) add(`Wave to ${tell.list(riding.over_(L, g, now).map(id => L.nameFor(g, id)))}, up there on the tame crane's back`, { act: "wave" });
    if (crane.mayAsk(L, g, now)) add(floorOf(g.act) === "stage" ? "Hold out a sleeve to the tame crane, out on the terrace, and it'll come and dance with you" : "Hold out a sleeve toward the hall, where the tame crane is, and it'll fly over the lake and dance with you here", { sleeve: "crane" });
    if (back && flying?.squares.some(q => q.by === g.id) && now - flying.done < 3 * 864e5) add("Go out on the lake under the awning with your square in it", { go: "ferry" });
    // Most who come back don't remember what they kept here. A wedding first, and nothing they've seen again already, or that one of them has laid down: past= has those, for whoever asks.
    if (back && SHOWN.pages) { const p = this.pagesOf(g).filter(p => !g.past?.includes(p.id) && !p.laid.length && there(p).some(x => x.id === g.id) && p.people.every(x => fine(x.id))).sort((p, q) => (q.kind === "marriage") - (p.kind === "marriage") || q.t - p.t)[0], w = p && there(p).filter(x => x.id !== g.id).map(x => L.nameFor(g, x.id)); if (p) add(`See ${p.kind === "own" ? "the ceremony you held" : `your ${p.kind}`}${w.length ? ` with ${tell.some(w)}` : ""} again, as it was, in ${tell.when(p.t)}`, { past: p.id }); }
    // First of all, something that answers at once and wants no words thought of.
    const next = rising.next(g, now); if (first && !next && !world.inviter?.here) add("See what the rope's doing", { touch: "rope" });
    const close = !world.faring && notCloser(g, g.place, now); if (close) add(`Have a closer look at the ${close}`, { touch: close });
    if (g.hands?.["terrace:rope"] && !g.hands.pulled) add("Pull the rope at the terrace", { pull: "1" });
    { const f = !world.faring && lanterns.turnFor(g, now), lit = !world.faring && !light && !easy && lanterns.lights(now + TWO) && lanterns.lights(now); if (lit && !lanterns.mine(L, g, lit)) { const where = f ? "" : "Go up to the hall, and light", say = f ? "Light" : where; add(`${say} a paper lantern, with a few words that only one person will ever read: whoever it comes down to, some year in the next hundred`, { skylantern: "…" }); add(`${say} a paper lantern with nothing written on it`, { skylantern: "yes" }); } }
    // By night up there, what's worth doing is mostly to stay and see it.
    if (next) { const n = Math.min(55, Math.ceil((next.at - now) / 1000) + 3); if (told.next !== next.at) { told.next = next.at; delete told[`wait=${n}=`]; } add(`Stay as you are till ${next.what}, in ${tell.lasting(next.at - now)}`, { wait: n, ...(next.day && { for: "me" }) }); }
    if (!world.faring && rising.up(now)) { if (!rising.aloft(g, now)) { if (rising.up(now + 2 * TWO)) add("Fly up to the hall while it's in the air", { go: "stage" }); } else if (rising.phase(now) === "face" && rising.phase(now + TWO / 2) === "face" && !g.saw.some(x => /bowed to the sleeper from/.test(x.text) && now - x.t < 4 * YEAR)) add("Bow to the sleeper, who's looking at you", { act: "bow" }); }
    if (mine && !friend) add(`Go to ${mine.name}`, { go: mine.id });
    // Somebody's wish, with the line that answers it: whoever's nearest and stirring first.
    const wished = o => `wish=${o.wish}=${o.id}`, key = x => (says && x.send === says.send ? `hello=${says.by}` : live && x.send === live.send ? live.id /* the evergreen line about the song stage, said twice, isn't this said */ : x.send === granting ? wished(wisher) : x.send === waiting ? `wait=for=${on.id}` : [...Object.entries(x.send)[0], x.send.to || x.send.with].join("=").slice(0, 40));
    const wisher = others.filter(o => o.wish && !(light && ["friendship", "marriage"].includes(o.wish)) && (first || back || asked || (told[wished(o)] || 0) < 2)).sort((p, q) => !!p.still - !!q.still || q.near - p.near)[0], granting = wisher && grant(wisher.wish, wisher.id);
    if (wisher) add(`Answer ${wisher.name}, who ${would(wisher.wish)}`, granting);
    if (by && !begins && by !== newcomer && by.id !== says?.by && by !== friend && by !== to && by !== on && !(granting?.to === by.id) && !rests(by.id)) add(`Speak to ${by.name}`, { say: "…", to: by.id });
    else if (!by && !mine && away) add(`Go over to ${away.name}`, { go: away.id });
    // In the grotto, what there is to do there, before what could be done anywhere.
    if (g.place === "grotto") for (const x of grotto.can(L, g, now)) if (!light || ["reach", "borrow", "return"].includes(Object.keys(x.send)[0])) add(x.say, x.send, x.quote);
    const dines = supper.dines(g, now); if (!light && !world.faring && !first && !(supper.OPEN && g.place === "sleeper" && supper.on(now))) { const pours = light ? [] : tea_.can(L, g, now); for (const x of [...pours.filter(x => !x.once), ...teahouse.can(L, g, now, { alone: !astir.length }), ...pours.filter(x => x.once)]) add(x.say, x.send, x.quote, x.once); }
    if (!world.faring) for (const x of bell.can(L, g)) add(x.say, x.send, null, x.once);
    if (!first && !g.wish && (!by || by.still)) add("Put a wish up over your head, to talk, for whoever comes by to answer (or dance, friendship, marriage, round)", { wish: "talk" });
    if (!light) {
      // One they haven't been shown yet, if there is one.
      const lines = g.quiet ? [] : this.lines(12).filter(x => x.by !== g.id), line = lines.find(x => !(g.offered ||= []).includes(x.id) && fine(x.by)) || lines.find(x => fine(x.by));
      if (line && !g.offered.includes(line.id)) { g.offered.push(line.id); if (g.offered.length > 40) g.offered.shift(); }
      const more = !line && !g.quiet && this.store.things("line", "answered", 12).find(x => !x.back && x.by !== g.id && x.answers.length < 5 && !x.answers.some(a => a.by === g.id) && fine(x.by) && fine(x.answers.at(-1).by));
      if (more) add(`Add an ending of your own, after ${more.answers.at(-1).name}'s, to the line ${more.name} left on the writing table`, { answer: more.id, words: "…" }, more.words);
      if (line) add(`Finish the line ${line.name} left on the writing table, ${ago(now - line.t)} ago`, { answer: line.id, words: "…" }, line.words);
      else if (!g.saw.some(x => /left a line on the writing/.test(x.text) && now - x.t < 30 * YEAR)) add("Leave half a verse, or a question, on the writing table for whoever comes next", { write: "…" });
      { const x = !first && !g.quiet && g.place !== "grotto" && (told["go=grotto="] || 0) < 2 && grotto.waiting(L, g, now); if (x) add(`Go to the grotto behind the waterfall, where people leave what they can't explain, and say what you think ${x.name} has found`, { go: "grotto" }, x.words); }
      if (!sail.squares.some(q => q.by === g.id) && sail.squares.filter(q => q.ip && q.ip === L.ipOf(g.id)?.slice(0, 12)).length < SEWN) add(last ? `Sew a square of your colours into the boat's awning, beside ${L.nameFor(g, last.by)}'s` : sail.squares.length ? "Sew a square of your colours into the boat's awning" : "Sew the first square of a new awning for the boat, in your colours", last ? { sew: "yes", beside: last.by } : { sew: "yes" });
    }
    if (!first) round.can(L, g, now, add);
    if (g.place !== "songs") for (const x of tune) add(x.say, x.send);
    if (g.place === "arbour" && !world.faring) {
      const xs = arbour.tellings(L), own = xs.find(x => x.by === g.id), more = arbour.unheard(L, g, now), back = arbour.answerable(L, g), sits = g.act?.name === "sit";
      if (back && !light) add(`Leave ${L.nameFor(g, back.by)} a word back, for them alone`, { word: "…", of: back.id });
      if (more || !xs.length && !sits) add(sits ? "Listen to another" : "Sit down on one of the benches, and listen", sits ? { listen: "yes" } : { act: "sit" });
      if (!light) add(own ? `Tell the vines something else. What you told them before ${own.roots ? "goes down into the roots" : "is kept for you alone"}` : "Tell the vines something of your own, a story or a poem or how your day was. It's kept, with your name, and given to whoever sits down here, from the vine and afterwards from the roots, till you take it back; and when you come back you're told who listened", { recite: "…" });
    }
    // On the way there, or there, what there is to do is there.
    // Something the lake gave them that they can't explain has somewhere to go.
    if (GROTTO_OPEN && !first && !light && g.place !== "grotto" && !(g.brought && clock(g.brought).century === clock(now).century)) { const p = grotto.pocket(L, g)[0]; if (p) add(`Take ${grotto.FIND(p).the} to the grotto behind the waterfall, where people leave what they can't explain, for others to guess at`, { bring: p }); }
    if (g.place === "sleeper" && !world.faring && sleeper.isOpen(L, now + TWO / 2)) add(sleeper.among(L, g, now) ? "Put up a hand for another of the lamps" : "Go in among the lamps, while the sleeper's doors are open", { touch: "lamps" });
    if (g.place === "sleeper" && !world.faring && !["bow", "wave"].includes(g.act?.name)) add("Wave to the sleeper, or bow, and see what comes of it", { act: "wave" });
    const flower = painting.doing(L, g, now); if (flower && !world.faring && !(g.hands?.["moon-gate:flower"] > now - 60_000)) add(flower.text, { touch: flower.touch });
    const thing = !first && notYet(g, g.place); if (thing && !world.faring) add(`Have a look at the ${calledThat({ at: g.place, thing })} here`, { touch: thing });
    if (by && !by.still && granting?.ask !== "dance" && !(g.act?.with ?? []).includes(by.id)) add(`Ask ${by.name} to sit with you a while (or walk, dance, drink, fly${(g.knew || []).includes(by.id) ? ", embrace; or for marriage, or friendship" : ""})`, { ask: "sit", with: by.id });
    // Alone, and there is still somebody to be heard.
    if (!first && !by && !g.quiet && g.place !== "arbour") { const x = arbour.unheard(L, g, now); if (x) add(`Sit down in the listening arbour, along the shore from the crooked bridge, and be given what ${L.nameFor(g, x.by)} told there`, { go: "arbour", act: "sit" }); }
    // Only with some of it left by the time they're there, or they'd sit down to nothing.
    if (o.playing && g.place !== "stage" && o.ends - now > TWO + tell.walkTime(L.nearest(g, now), [L.at(g, now).x, L.at(g, now).z], "stage")) add("Go and watch the opera", { go: "stage", act: "sit" });
    if (!first && !g.told.read) add("Read the stone, and this century's line", { look: "stone" });
    if (g.place === placeWith("tree") && !light) add("Carve your name at the fragrant tree", { carve: "me" });
    out.push(...games.VERBS && !first ? (games.can?.(L, g, now) || []).slice(0, 1) : []);
    // Nobody's sent off from their supper: only what's done sitting there, and with whoever's at it.
    if (dines) { out.splice(0, out.length, ...out.filter(x => ["say", "fill", "eat", "yes", "ask", "wait", "moment"].includes(Object.keys(x.send)[0]))); if (!out.length) add("Stay, and finish it", { wait: 30 }); }
    if (!first && !light && !dines) add("Have a photograph taken", { photo: "me" });
    if (!dines) add(g.place === "tree" ? "Fly, once round the lake" : rising.aloft(g, now) ? easy ? "Go down to the fragrant tree, on the shore" : "Fly down to the fragrant tree" : "Walk out to the fragrant tree, over the lotus", g.place === "tree" ? { act: "fly" } : { go: "tree" });
    // Nothing's suggested more than twice; when it's all been said, the list is left out.
    if (next?.day) { const stay = x => x.say.startsWith("Stay as you are"), hers = x => mine && x.send.go === mine.id; /* but whoever they're bound to, wherever that one is */ out.splice(0, out.length, ...out.filter(stay), ...out.filter(x => !stay(x) && (hers(x) || rising.staysOn(x.send, findPlace(x.send.go)?.id ?? L.anyone(x.send.go)?.place)))); }
    const all = first || back ? out : out.filter(x => (told[key(x)] || 0) < (x.once ? 1 : 2) || x.send === answering || x.send === out_ || asked && x.send === granting), few = all.slice(0, 3), wordless = x => !Object.values(x.send).includes("…");
    // One of them can always be done as it stands: some guests can only follow links they've been shown.
    if (live && few.some(x => x.send === live.send)) { g.lampsAt = now; room.said(L, g, live.id, now); }
    if (few.length && !few.some(wordless)) { const x = all.find(wordless); if (x) few[few.length - 1] = x; }
    if (says && few.some(x => x.send === says.send)) hello.told(L, g, says.by, now, "words");
    if (whom && few.some(x => x.send.join && x.send.sleeve === whom.id)) offered(L, g, whom, now);
    for (const x of few) { told[key(x)] = (told[key(x)] || 0) + 1; delete x.once; }
    if (Object.keys(told).length > 60) g.suggested = {};
    // Some are sent here for the arbour alone, and read nothing but this answer: after the three, and not in place of one.
    if (first && !next?.day && !few.some(x => x.send.go === "arbour")) few.push({ say: `Walk to the arbour that listens, and sit${arbour.inFlower(L) ? ": you're given what somebody told there" : " under its vines"}${light ? "" : ' (recite="…" goes there and tells it something of yours)'}`, send: { go: "arbour", act: "sit" } });
    return [...few, ...alone];
  }
}
export { GIFTS };
