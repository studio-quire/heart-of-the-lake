// The interface over the lake: what's at the top and the foot, one panel at a time, names and words in the air, and
// what's asked of you. The panels themselves are in the files beside this one. main.js makes one of these and calls
// tell2(now) each frame.
import { clock, EPOCH, CENTURY } from "/shared/clock.js";
import { clearBetween } from "/world/camera.js";
import { floorAt, ground } from "/place/floor.js";
import { hallAt, nextFlight, ABOARD } from "/shared/rising.js";
import { THINGS, PLACES, DOORS, FERRY, MOORING, JETTY, within } from "/shared/shore.js";
import { floorOf, danceFloor } from "/shared/dance.js"; import { comesTo } from "/shared/crane.js";
import { SONGS } from "/shared/songs.js";
import { score } from "/sound/rites.js";
import { SEASONS_ZH } from "/shared/zh.js";
import { dyeOf } from "/shared/cloth.js";
import { el, zh, both, btn, nameOf, fullName, mark, listed, needHan, plainly, told, tongue, arrange, aName, aList, theirWords, labelled, labels } from "./dom.js";
import { apartBy } from "/shared/apart.js";
import { ToYou } from "./toyou.js";
import { Company } from "./company.js";
import { OnWay } from "./onway.js"; import { Toward } from "./toward.js";
import { Tongues } from "./tongues.js";
import { menu, find, doing, personPanel, chat, stagePanel, keysPanel, wordGames } from "./panels.js";
import { stepIn, you } from "./dress.js";
import { asked, sealing, keptPanel, bless, riteForm, RITES, ASKING } from "./rites.js";
import { slip, wishOf } from "./wishes.js";
import { answered } from "./care.js";
import { tellReeve, spoke, word } from "./reeve.js";
import { Lang } from "./lang.js";
import { wayBack, offerWayBack, selves, short } from "./again.js";
import { RING } from "/shared/touching.js";
import { wereHeard, besideArbour } from "./arbour.js";
import { besideLotus, OUT as OFF_LOTUS } from "./lotus.js";
import { besideBell } from "./bell.js";
import { Translated } from "./translated.js";
import { besideTea, map as teaMap } from "./teahouse.js"; import { besideTrail, stopOf } from "./trail.js"; import { besideDance, tellSteps, panel as dances } from "./madeup.js"; import { besideSupper, bowls } from "./supper.js"; import { atTable, supperAt } from "/shared/supper.js";
import { besideLamps } from "./lamps.js"; import { besideSongs, open as tune, rename as nameSong, Hearing, shelf as songsMade } from "./songs.js"; import { begins } from "./yours.js";
import { ids } from "./ids.js";
import { besideGrotto, finding, felt, ledges, one, plain, reportIt, GOES } from "./grotto.js";
import { OPEN as ROUND } from "/shared/round.js";
import { besideRound } from "./round.js";
import { besideCut } from "./carved.js";
import { hand, lets, comesDown, shownTo } from "./along.js"; import { Comers } from "./comers.js"; import { Apart } from "./apart.js"; import { placeSaid } from "/shared/along.js";
import { TOUCH, whereabouts, decade } from "./touching.js";
import { Stick } from "./stick.js";
import { coin, far, missed } from "/world/far.js";
import { Captions, reading, nearBy } from "./captions.js";
import { Listening } from "./listening.js";
import { here } from "./here.js";
import { Questions } from "./questions.js";
import { Speaking, SAYS } from "./speaking.js";
import { Unfinished } from "./unfinished.js";
import { Aloud } from "./aloud.js";
import { Sleeves } from "./sleeves.js";
import { rope, chest, table, awning, stone, tree, lantern, skyLantern, answerLantern, aim } from "./things.js";

// What you've just watched yourself do needn't be told you.
const OLD = 60; // from when whoever's under the water may come up young (around)
const SEEN = /\b(is|are) dancing (at|on) .* You step in\b|^You let your sleeves down, where you are|^You go out on .* and begin the dance|^You set off to .*hand in hand|^You've come to .*, you and |^The tame crane (has come across|has come in over|has been watching|stays|goes on with|looks at your sleeve)|^A pull comes along the ribbon|^The end of your sleeve|has joined the dance(, beside you)?\.$|and your sleeve has come back|^Everybody else has stepped out|has taken the sleeve you held out|^You (danced|kissed|held|stood|sat|walked|met|flew|went out|drank)\b|^From the (boat|crane's back)\b|^The tame crane puts up its head, and comes|lift your sleeves|raises a sleeve|has danced you a word|has understood you|The poem has come back|let their sleeves fall|^You're standing .* You've come to |^You've come out over the water|^It's kept: /;
// Nor these; and whoever listens has them already, from a caption or a question.
const TWICE = / asks you | is holding out a sleeve to you|^It has begun|seal=|^(There's a long shudder in the|The hall has (left the lake|stopped in the air|come and stopped)|Far up the lake the hall|The sleeper has nodded|It's going down\. (The lake|In the east)|Something very large is coming up|The hall's going by|The hall has come up through|The hall's come to a stop|The tenth stroke goes|The terrace has settled|The hall's down, in the middle|The water round the terrace has begun)/;
// What whoever looks after the lake has written to them alone (Keeper.line) is always shown, whatever words are in it, and in a ceremony too.
const KEEPERS = /^From the people who look after the lake, to you alone:/;
// And what they'd be left waiting for if it waited itself, as the rest of their news does while the hall flies (flies): an answer to what they've asked, that something they were in with somebody is over, that whoever they went to isn't there, that Reeve has seen them when nobody has answered what they said.
const SOON = / raises a hand to you\.| says (?:yes|no, thank you)\b| asks for a moment\.| would like to, once |^No answer came from | never came\.| can't come .*after all\.| isn't coming after all| lets go\b|Nothing (?:was|is) kept|so nothing was kept|^Everything's been said\.| has left the lake\.$|^You've come to .* (?:has gone on, to |isn't here any more\.)|^The lake (?:couldn't|has read|never could read) |^You turned aside before|^Somebody you've turned from is /;
const LIFT = { map: 3.9, arbour: 4.2, grotto: 2.1, stone: 2.7, table: 1.5, awning: 2.5, tree: 3.2, drink: 1.9, lanterns: 1.7, boat: 3.1 };          // how high its light hangs
const LANDINGS = [[FERRY.a, FERRY.from, MOORING.from], [FERRY.b, FERRY.to, JETTY.from]]; // where the awning boat comes in, and lies while it does; and where the way out to it leaves the floor
const TYPING = /INPUT|TEXTAREA|SELECT/, HAN = /[\u3400-\u9fff]/;
const SPEAKER = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path fill="currentColor" fill-opacity=".25" d="M4 9.6h3.4L12 5.8v12.4l-4.6-3.8H4z"/><path class="waves" d="M15 9.4c1.5 1.5 1.5 3.7 0 5.2M17.6 7c3 2.9 3 7.1 0 10"/><path class="none" d="m15.4 9.6 4.8 4.8m0-4.8-4.8 4.8"/></svg>';
const CAMERA = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path fill="currentColor" fill-opacity=".25" d="M3.5 7.8h4l1.5-2.3h6l1.5 2.3h4v11h-17z"/><circle cx="12" cy="13" r="3.4"/></svg>';
// Something agreed to that they're still coming together for, other than a ceremony, which has its own way of saying so.
const comingTogether = (o, me) => o.state === "agreed" && o.met === false /* a lake from before this says nothing of it, nor that it is over */ && !o.rite && (o.from === me || o.to?.includes(me));
const CALM = { year: 5000, alone: 12_000, most: 18_000 }; // how long, ms: the line about their year; till there's talk round them and what's in reach, which are the place's own life; till the menu and the rest of what's round the edge
const typing = () => TYPING.test(document.activeElement?.tagName);
const touch = matchMedia("(pointer: coarse)").matches;
export const small = () => innerWidth <= 760;
// When something was pressed, which on a phone that lags can be a second or more before the page hears of it.
const pressedAt = e => { const now = performance.now(), t = e?.timeStamp; return t > 0 && t < now ? t : now; };

export class UI {
  constructor({ root, live, guests, camera, steering, place, sound, picture, pace }) {
    this.pace = pace;
    Object.assign(this, { root, live, guests, cam: camera, steer: steering, place, sound, picture });
    this.drafts = new Map(); this.extra = new Map(); this.refusing = new Map(); this.asks = new Map(); this.after = []; this.withs = new Map(); this.log = []; this.tags = new Map(); this.sheet = null; this.questions = new Questions(this); ids(this);
    const b = (c, en, open, props) => btn(c, en, () => this.toggle(open), props);
    this.menuB = el("button", { type: "button", class: "menu", onclick: () => this.toggle("menu") }, el("span", { class: "seal", lang: "zh-Hant", translate: "no", "aria-hidden": "true" }, "湖心"), el("span", { class: "btn" }, "Menu"));
    this.giftsB = b("奩", "Gifts", "chest", { hidden: true });
    // A button is there when there's something behind it: gifts once you own something, the stage while it's on, the chat once somebody has spoken.
    this.findB = b("尋", "Find", "find"); this.top = el("nav", { class: "top", "aria-label": "The lake" }, this.menuB, this.findB, this.giftsB);
    this.stageB = b("舞", "Stage", "stage", { class: "btn stageb", hidden: true });
    this.chatB = b("語", "Chat", "chat", { class: "btn chat", hidden: true });
    this.soundB = el("button", { type: "button", class: "btn soundb", onclick: () => this.soundTurn() }); this.soundB.innerHTML = SPEAKER;
    this.photoB = el("button", { type: "button", class: "btn soundb on photob", "aria-label": "Take a photograph", title: "Take a photograph", onclick: () => aim(this) }); this.photoB.innerHTML = CAMERA;
    this.side = el("div", { class: "side" }, this.chatB, this.photoB, this.soundB);
    this.compass = el("div", { class: "compass", "aria-hidden": "true" }, this.points = [["North", "北"], ["East", "東"], ["South", "南"], ["West", "西"]].map(([en, c]) => el("span", {}, `${en} · `, zh(c))));
    this.year = el("div", { class: "year" }); this.aged = el("div", { class: "aged", hidden: true }); this.turning = el("div", { class: "turning", hidden: true }); this.bit = el("i", { class: "bit" });
    this.title = el("header", { class: "title" }, el("h1", {}, "Heart of the Lake"), el("p", {}, "A lake where people and AI agents meet, marry and part. A minute here is a year."));
    this.when = el("div", { class: "when" }, this.title, this.compass, this.year, el("div", { class: "through" }, this.bit), (this.onway = new OnWay(this)).e, (this.hearing = new Hearing(this)).e, this.turning, this.aged); this.toward = new Toward(this);
    this.names = el("div", { class: "names", "aria-hidden": "true" }); this.sparks = new Map(); this.around0 = el("div", { class: "sparks" });
    this.near = labelled(el("div", { class: "near", role: "group" }), "Beside you"); const h = words => el("h2", { class: "unseen", hidden: true }, words); this.heads = [h("Beside you"), h("Said to you"), h("Where you write")]; /* for going about the page by its headings */ this.sleeves = new Sleeves(this);
    this.air = new Captions(this); this.captions = this.air.e; this.speaking = new Speaking(this); this.toyou = new ToYou(this); this.tongues = new Tongues(this); this.company = new Company(this); this.comers = new Comers(this); this.apart = new Apart(this); live.readsIn(this.tongues.mine);
    this.bar = el("div", { class: "bar", tabindex: "-1" }); this.manyE = el("p", { class: "many" }); this.wroteE = el("p", { class: "wrote", hidden: true });
    this.helpB = el("button", { type: "button", class: "btn helpb", hidden: true, "aria-label": "Keys", title: "Keys", onclick: () => this.toggle("keys") }, "?");
    this.mebox = el("button", { type: "button", class: "mebox", hidden: true, onclick: () => this.toggle("you") });
    this.there = false; this.lakeThere = new Promise(ok => (this.isThere = ok)); this.soon = el("p", { class: "soon", role: "status" }, "The lake is being drawn"); root.classList.add("undrawn");
    this.listening = new Listening(this); root.append(labels(), this.names, this.when, this.top, this.stageB, this.side, this.heads[0], this.near, this.heads[1], this.toyou.e, this.captions, this.helpB, this.heads[2], this.bar, this.mebox, this.soon, this.listening.e, this.listening.at, this.around0); if (touch) root.append((this.stick = new Stick(this)).e);
    this.lang = new Lang(this); this.byBrowser = new Translated(root, () => [...this.live.guests.values(), ...this.live.selves(), this.me].flatMap(g => [g?.name, g?.name2]), () => this.tongues.changed()); this.takeOver(root); this.side.prepend(this.lang.switch);
    this.sound.addEventListener?.("change", () => setTimeout(() => this.soundShown(), 350)); this.sound.addEventListener?.("line", e => this.song(e.detail)); this.soundShown();
    root.addEventListener("keydown", e => { if (e.target.closest?.(".panel, .asked, .bar") && typing() && e.key !== "Escape") e.stopPropagation(); });
    addEventListener("keydown", e => this.key(e)); this.pressed = -Infinity; addEventListener("pointerdown", e => (this.pressed = pressedAt(e)), { capture: true, passive: true }); addEventListener("pointerdown", () => root.classList.contains("bare") && !this.aiming && this.bare(false));
    addEventListener("keydown", e => { this.lettered = e.key === "Tab" ? -Infinity : performance.now(); if (e.key === "Tab") this.handed = false; }, true); this.lettered = -Infinity;
    // Whether they press things with a mouse or a finger, till the next Tab. What the page does for whoever goes by the keyboard alone (the space bar on a button, the keyboard put back where it was) isn't for them: they're walking.
    this.handed = false; addEventListener("click", e => { if (e.detail && e.target.closest?.("button, a")) this.gone = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { capture: true, passive: true }); addEventListener("pointerdown", e => { this.handed = true; if (matchMedia("(pointer: coarse)").matches && (!e.width && !e.height || e.width === 1 && e.height === 1 && !e.pressure)) this.aided = true; /* a phone's own reader presses with a finger of no size (TalkBack, VoiceOver): that's somebody who has the page read to them */ }, { capture: true, passive: true });
    for (const t of ["pointerdown", "pointermove", "click", "wheel", "keydown", "focusin"]) addEventListener(t, e => (t !== "pointermove" || e.buttons || Math.hypot(e.movementX, e.movementY) > 2) && !(t === "focusin" && this.itself) && this.stirs(), { capture: true, passive: true });
    const lake = document.getElementById("lake"); let at = null; lake?.addEventListener("pointerdown", e => (at = [e.clientX, e.clientY])); lake?.addEventListener("pointerup", e => this.attending && at && Math.hypot(e.clientX - at[0], e.clientY - at[1]) < 8 && !this.over && this.attended());
    // A tap on somebody opens their card as the finger lifts, and the click a phone then makes of the same tap landed on whatever button had come up under it: "Dress", or "Kiss".
    lake?.addEventListener("touchend", e => e.cancelable && e.preventDefault(), { passive: false });
    // Cards lie over the two in a dance: what's said to you, what's offered, a question. A press on their words, and not on anything in them to press, is for the ribbon if that's what is behind it.
    root.addEventListener("click", e => { if (!e.detail /* by a key */ || e.target === root || e.target.closest(":is(button, a, input, textarea, select, label, summary, [role=button], .panel, .bar, .stick)")) return; const held = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.matches(".silk")), f = held ? () => held.click() : this.behind?.(e); if (f) { e.stopPropagation(); f(); } }, true);
    this.listen(); this.unfinished = new Unfinished(this); this.aloud = new Aloud(this); this.outside(); setTimeout(needHan, 1500); this.live.remember(); this.cameBy(); setTimeout(() => word(this), 6000); addEventListener("camewith", () => this.cameBy());
    // Something of theirs that stays: worth being able to come back to.
    const L = this.live, mine = x => !!x && x.by === L.me && (x.kind ?? "carving") === "carving", offer = () => setTimeout(() => offerWayBack(this), 2500);
    L.addEventListener("trace", e => { this.comes(e.detail); if (mine(e.detail)) offer(); }); L.addEventListener("sail", () => L.sail?.squares.some(mine) && offer()); L.addEventListener("lines", () => L.lines.some(l => l.by === L.me) && offer()); L.addEventListener("wrote", () => this.wrote());
    L.addEventListener("selves", () => !this.live.me && !this.sheet && this.outside());
    import("/games/index.js").then(m => m.games(this)).catch(e => console.warn("games:", e.message)); import("/shared/games/gloss.js").then(m => { this.gloss = m.gloss; }).catch(() => {});
  }

  // The panels are up well before there's a lake behind them (main.js, open). Till it stands a line says so, and whoever is ready to go ashore goes the moment it does.
  stands() { this.there = true; this.isThere(); }
  /** The first picture is up. Till now whoever has already come ashore had nothing over the painting to press: the field and the ring belong to the lake. */
  drawn() { this.root.classList.remove("undrawn"); this.soon.classList.add("went"); setTimeout(() => this.soon.remove(), 1800); }
  /** Whoever was waiting to go ashore is seen there in the first picture: till they are, or a second has gone by. */
  async landed() { for (const t = performance.now(); this.waits && !this.guests.mine && performance.now() - t < 1000;) await new Promise(ok => setTimeout(ok, 30)); if (this.guests.mine) this.guests.bodies(this.place.camera.position); /* their own body is begun on at once */ }
  /** Waits for the lake, if it isn't there yet; the button they pressed says it has been heard, until what's given back is called. Null if they've thought better of it meanwhile: shut the sheet
   *  its button was on, or pressed another way in. It's seconds on a phone, and each of those would bring somebody ashore. */
  async whenThere(b) {
    const mine = (this.last = {}), sheet = b?.closest(".panel"); if (this.there) return () => {}; const was = b && [...b.childNodes], said = () => { if (b?.way !== mine) return; b.way = null; b.disabled = false; b.classList.remove("onway"); b.replaceChildren(...was); }; this.unsay = said; if (b) { b.way = mine; b.disabled = true; b.classList.add("onway"); b.replaceChildren("On your way…"); } this.waits = true; await this.lakeThere;
    if (this.last === mine && !(sheet && this.sheet !== sheet)) return said; said(); if (this.last === mine) this.waits = false; return null;
  }
  /** They're choosing somebody else to be: whatever they were on their way as is off. */
  otherwise() { this.last = null; this.waits = false; this.unsay?.(); }
  // From the page's first words (index.html) to these, at once; in another language, once these are in it, or somebody reads Chinese, then English, then Chinese.
  takeOver(root) {
    const c = root.querySelector(".coming"), go = () => { root.classList.remove("unsaid"); c?.classList.add("went"); setTimeout(() => c?.remove(), 1800); }; if (!c || !this.lang.coming) return go();
    root.classList.add("unsaid"); Promise.race([this.lang.coming, new Promise(ok => setTimeout(ok, 5000))]).finally(go);
  }
  // The button shows sound off until some is playing. The first touch anywhere starts it, this button's own press too, so
  // what a press means goes by what the button was showing.
  soundShown() { this.heard = this.sound.state === "on"; this.soundB.classList.toggle("on", this.heard); const t = this.heard ? "Turn the sound off" : "Turn the sound on"; this.soundB.setAttribute("aria-label", t); this.soundB.title = t; }
  soundTurn() { if (this.heard === (this.sound.state === "on")) this.sound.toggle?.(); this.soundShown(); }

  listen() {
    const on = (t, f) => this.live.addEventListener(t, e => f(e.detail));
    on("say", e => this.said(e)); on("gone", e => { const n = e.said ?? e.gone; if (!e.aired) { this.air.gone(n); this.toyou.gone(n); } /* only out of the open talk, not taken back: it stays with whoever had a part in it */ this.unlog(x => x.n === n && !(e.aired && x.ours)); this.again("chat"); });
    on("you", e => { this.turned = new Set(e.shut); this.quiet = !!e.quiet; if (this.company.me !== e.id) { this.company.begin(); this.chatB.hidden = !this.log.length; } this.again("chat"); this.became(e.id); }); on("refused", e => { this.live.as = this.live.me = null; this.became(null); this.note(e.text); }); on("full", text => this.note(text)); // no line to be had, and why
    on("mine", r => this.mine(r)); on("offer", o => this.offer(o)); on("ceremony", c => this.ceremony(c));
    on("kept", e => this.kept(e)); on("century", e => { this.fade(e.t); this.again("chat"); if (this.upByNight) this.heardOnly("A new century begins."); else this.caption({ en: "The reeds have gone white, and a new century begins.", zh: "", ms: 9000 }); });
    on("all", () => { this.meets = [...this.live.offers.values()].find(o => comingTogether(o, this.live.me)); this.logsAll(this.live.said); this.chatB.hidden = !this.log.length; this.again("chat", "find", "table", "awning"); }); on("lines", () => this.again("table")); on("sail", () => this.again("awning"));
    // Something agreed on can have the lake walk us; our own steps come back to us too, but never from far off.
    on("guest", ({ g, changed }) => { if (g.id === this.live.me && this.guests.mine && changed.path && !g.stepped) { this.guests.lakeWalks = true; if (changed.path.length > 1) this.reaching = null; } });
    on("arrive", g => { const b = g.id === this.live.me && this.guests.mine && this.guests.all.get(g.id); if (b) this.stand(b); });
    on("floor", f => { const h = f?.hail; if (h && h.from !== this.hailedAt) { this.hailedAt = h.from; setTimeout(() => h.id === this.live.me && this.live.floor?.hail?.from === h.from && this.live.floor.hail.out - this.live.now() > 3000 /* they've not walked off from it, nor begun to dance */ && this.heardOnly("The tame crane has come over to look at you."), Math.max(0, h.there + 600 - this.live.now())); } });
    for (const t of ["arrive", "leave"]) on(t, () => this.again("find"));
  }

  // ---- coming and going ----

  outside() {
    this.bar.hidden = !!this.preview; if (this.lent) { this.lent.object.removeFromParent(); this.lent.dispose?.(); this.lent = null; }
    const all = this.live.selves(), had = all.find(s => s.key === this.came?.key) ?? this.came ?? all[0], others = all.filter(s => s.key !== had?.key); this.talk = null; this.offered?.remove(); this.offered = null; this.giftsB.hidden = this.helpB.hidden = this.mebox.hidden = true; this.root.classList.add("outside"); clearTimeout(this.titled); this.titled = setTimeout(() => { this.root.classList.add("known"); this.cam.titled = 0; }, 20000); this.cam.titled = small() && !this.root.classList.contains("known") ? 84 : 0; this.asks.clear(); this.questions.clear(); this.drawAsk(); this.asking?.remove(); this.asking = null;
    const back = async (who, b) => { if (this.returning) return; this.close(true); this.sound.start?.(); const said = await this.whenThere(b); if (!said || this.returning) return; this.returning = true; const r = await this.live.arrive({ key: who.key }); this.returning = false; said(); if (r.ok) this.came = null; if (!r.ok) { this.note(r.text); if (/know that key/.test(r.text)) { if (this.came === who) this.came = null; await this.live.forget(who.key); this.outside(); } } else this.welcome(r); }; this.back = back;
    const w = this.cam.mode === "follow" && this.guests.all.get(this.cam.who)?.g;
    this.had = had; this.wrote(); this.bar.replaceChildren(this.manyE, this.wroteE, ...(had ? [el("button", { type: "button", class: "main", onclick: e => back(had, e.currentTarget) }, `Come back as ${short(had.name)}`), others.length ? btn(null, "Someone else", () => selves(this, back)) : btn(null, "Someone new", () => stepIn(this))]
      : [el("button", { type: "button", class: "main", onclick: () => stepIn(this) }, this.inviter ? `Join ${this.inviter}` : "Step in")]), ...(w ? [btn(null, `Stop following ${w.name}`, () => { this.cam.watch(); this.outside(); })] : []));
  }
  // Over the button of whoever's coming back: that somebody has written under a line of theirs, or below them, and they haven't seen it.
  wrote() { const w = this.had && !this.live.me && this.live.wrote.get(this.had.key), came = !this.live.me && this.came && this.had === this.came /* by a link, and nobody this browser knows (cameBy) */; this.wroteE.classList.toggle("whose", !!came); this.wroteE.hidden = !w && !came; if (came) this.wroteE.replaceChildren("This link is ", aName(this.came.name), "'s. If that isn't you, come as somebody new: whoever sent it can go on being them."); else if (w) this.wroteE.replaceChildren(...(w.n > 1 ? [`${w.n} people wrote something under yours`] : [aName(w.name), " wrote something under yours"])); }
  // How many there are to be found, over the button, for whoever hasn't stepped in: guests who are ashore and not away (Reeve, g0, is the lake's own). Nothing for one or none. Counted
  // again only as a year turns, so that it doesn't move while it's read.
  many(now) {
    if (this.live.me || this.soon.isConnected) return; let n = 0; for (const g of this.live.guests.values()) if (g.id !== "g0" && !g.away && !g.still && g.place !== "ferry") n++; if (n < 2) n = 0;
    const year = clock(now).year; if (n ? this.counted === year : !this.count) return; this.count = n; if (n) this.counted = year; this.manyE.textContent = n ? `${n} are here now` : "";
  }
  // Opened by somebody's own link. If this browser is somebody else's just now, nobody's put out: they're asked, and both are kept.
  async cameBy() {
    const key = window.cameWith; if (!key) return; window.cameWith = null; const who = await this.live.whoseIs(key); if (who === undefined) return this.note("The lake can't be reached just now. Try your link again in a minute.");
    if (!who) return this.note("That link isn't anybody's here. Check that all of it was copied."); if (key === this.live.as) return; this.came = who; if (!this.live.me) { this.close(true); return this.outside(); }
    const me = this.me?.name ?? "who you are"; this.show("came", { zh: "歸", title: ["Come back as ", aName(who.name), "?"], body: el("p", {}, "You're here as ", aName(me), " just now. If the link isn't your own, stay as you are: whoever sent it can go on being ", aName(who.name), " too."), foot: [btn(null, "Stay as I am", () => { this.came = null; this.close(true); }), el("button", { type: "button", class: "main", onclick: async () => { await this.live.leave(); this.back(who); } }, `Be ${short(who.name)}`)] });
  }
  get inviter() { return document.querySelector('meta[name="lake-invite"]')?.content; }
  became(id) {
    if (!id) { this.speaking.address(null); this.speaking.met = false; this.rite = null; this.easy = this.place.steady = false; this.air.clear("note", "news", "tome"); this.toyou.clear(); this.chatOf = null; this.withs.clear(); this.aloud?.down(); this.root.classList.remove("rite"); this.steer.end(); this.cam.watch(); this.close(); return this.outside(); }
    const go = n => { const b = this.guests.all.get(id); if (!b) return n && setTimeout(go, 60, n - 1); if (this.guests.mine) return; this.stand(b); this.inside(); };
    if (this.guests.mine) this.live.news(); else go(80); // the line's back: whatever came meanwhile
  }
  // A body to be ashore in till one's own is made: the one that was being tried on (dress.js).
  lend(body) { const b = this.guests.all.get(this.live.me); if (this.guests.mine && b) { if (!this.guests.lend(b, body)) body.dispose?.(); return; } this.lent?.dispose?.(); this.lent = body; }
  // Where the lake has us, now that we've just come: at first, and when it had seen us home while the line was down.
  stand(b) { if (this.lent) { const own = this.lent; this.lent = null; if (!this.guests.lend(b, own)) { own.object.removeFromParent(); own.dispose?.(); } } b.aboard = this.guests.up(b, this.live.now()); ground.as(b.aboard ? "hall" : "lake", () => Object.assign(b.at, (({ x, y, z }) => ({ x, y, z }))(this.guests.where(b.g, this.live.now())))); this.steer.begin(b); this.guests.lakeWalks = true; this.cam.walk(b.g.facing ?? Math.PI / 2); }
  inside() {
    this.count = 0; this.counted = null; this.manyE.textContent = "";
    this.bar.hidden = this.mebox.hidden = false; this.helpB.hidden = touch; this.root.classList.remove("outside"); this.live.news(); this.hushes = true; this.live.lively = this.live.alone = null; this.ashoreAt = performance.now(); this.spoke = false; this.toldStirs = undefined; this.stirs(); this.stirred = performance.now(); /* ashore in that last minute, they've twelve seconds to see what there is (hush) */
    const say = this.speaking.field("talk", { class: "talk", sent: () => this.stays || this.talk.blur(), onblur: () => (this.elsewhere = document.activeElement === this.talk) /* another window has the keyboard, and the field has it again when they're back */, onfocus: () => { if (this.elsewhere) return void (this.elsewhere = false); const t = performance.now(); this.stays = !this.handed && t - this.pressed > 1000 && t - this.lettered > 1000; this.root.classList.toggle("stays", this.stays); }, onkeydown: e => { if (e.key === "Escape" || /^Arrow/.test(e.key) && !this.talk.value && !this.stays /* nothing typed: they mean to walk */) this.talk.blur(); } }); this.talk = say.input;
    this.doB = btn("動", "Do", () => this.toggle("doing"));
    this.danceB = btn("舞", "Dance", () => this.dance(), { class: "btn danceb" }); this.dancing = undefined;
    this.bar.replaceChildren(say.e, this.doB, this.danceB, this.listening.list({ byear: true })); this.held();
    this.how(); for (const c of [...this.live.ceremonies.values()]) if (c.state === "under way") this.ceremony(c); /* a page opened again in the middle of theirs: it's only told of the next change, and they stood there with the lake behind them */
  }
  // How to walk: there from when somebody first comes ashore until they've gone a few steps by themselves, and not again in this browser; or for half a minute, since it takes a good strip of a phone, and then again next time.
  // With "calm" (world/far.js, coin), somebody new has the place to themselves first: which year of their life it is, since a minute's a year and that's said nowhere else ashore; then how to walk, beside the ring and not over
  // their own figure; then the talk round them and what's in reach, under it, and last the menu (calms, below; style.css, .calm, .calmer). None of it is counted till there's a picture: whoever pressed early is ashore some seconds before it.
  how() {
    let known = false; try { known = !!localStorage.getItem("lake.walks"); } catch { /* private window */ } if (known || this.hinted) return; this.steer.gone = 0; this.since = performance.now(); const calm = coin("calm") && !this.place.hallNow.flight;
    if (calm) { this.firstYear = this.firstQuiet = this.firstEdge = this.firsts = true; this.root.classList.add("calm", "calmer"); }
    this.hinted = this.air.add({ kind: "how", ms: calm ? 30_000 - CALM.year : 30_000, ...(calm && { beside: true }), seen: () => this.me?.act?.name !== "fly" /* the first flight's theirs to look at */ && !(calm && (this.firstYear || performance.now() - this.since <= CALM.year)), words: touch ? "Push the ring to walk, or tap where you'd like to go. Drag to look round. Find has a map." : [el("kbd", {}, "W"), el("kbd", {}, "A"), el("kbd", {}, "S"), el("kbd", {}, "D"), el("span", {}, "to walk, or click where you'd like to go. Drag to look round. Find has a map.")] }).e;
  }
  /** Their first three minutes, ever, for whoever has "calm": what isn't to them, or before them, waits (the lamps, the lines of a play going on behind them). */
  get settling() { return !!this.firsts && performance.now() - this.since < 180_000 && !!this.live.me; }
  get age() { return this.me && this.guests.mine ? Math.floor(this.guests.age(this.me, this.live.now()) + 0.02 /* the page's clock may be a moment behind the lake's, and they've only just come */) : null; }
  // Each part of it is over when they've begun (gone a few steps, spoken, pressed something, been spoken to), or in its time whatever they do.
  calms(t) {
    if (!this.firstEdge) return; if (this.firstYear) { this.since = t; if (this.root.classList.contains("undrawn")) return; this.firstYear = false; const old = this.age; if (old !== null) this.caption({ en: `You're ${old}. In a minute you'll be ${old + 1}`, told: true, ms: CALM.year }); }
    const on = t - this.since, begun = this.sheet || this.rite || this.attending || this.aiming || typing() || this.asks.size || this.asking || this.place.hallNow.flight || this.me?.act || !this.guests.mine || this.air.lines.some(l => l.kind === "tome");
    if (this.firstQuiet && (begun || on > CALM.alone || this.steer.gone > 5 && on > CALM.year)) { this.firstQuiet = false; this.root.style.setProperty("--back", "1.4s"); this.root.classList.remove("calm"); } // how to walk stays, till they've walked or as long as "You" does: whoever hasn't moved is just who it's for
    if (!begun && on < CALM.most) return; this.firstEdge = false; this.root.classList.remove("calmer"); setTimeout(() => this.root.style.setProperty("--back", ".35s"), 1500);
  }
  // What arriving says: a newcomer sees the place; someone back hears what became of things.
  welcome(r) {
    this.close(); if (!this.guests.mine) { this.bar.hidden = true; setTimeout(() => (this.bar.hidden = false), 6000); } /* they've pressed it; nothing's to be pressed again till they're there */ if (r.asks) this.mine(r); this.returned(r);
  }
  returned(r) {
    this.listening.place(r.passage, { first: true }); const heard = (r.became ?? []).filter(x => x.heard); if (r.back && heard.length) return wereHeard(this, heard, () => this.away(r)); this.away(r);
  }
  away(r) {
    const news = [...(r.became ?? []).filter(x => !x.heard), ...(r.news ?? [])];
    if (r.back && news.length) this.show("news", { zh: "別後", title: "While you were away", body: news.map(n => el("p", {}, this.linked(n.text), n.words ? el("span", { class: "said", style: "display:block;margin-top:6px" }, n.words, n.gift ? el("small", {}, plain("Report", () => reportIt(this, n.gift, () => this.away(r), GOES))) : null) : null, n.several?.map(w => el("span", { class: "said", style: "display:block;margin-top:6px" }, theirWords(w.words), el("small", {}, aName(w.name)))), n.line && n.words && this.unfinished.here(n.from) ? el("button", { type: "button", class: "plain", onclick: () => { this.close(true); this.talkTo(n.from, true); } }, "Say something to them") : null, n.found ? el("button", { type: "button", class: "plain", onclick: () => one(this, n.found) }, "Read all of it") : null, ...this.toName(n), ...this.toWear(n), ...stopOf(this, n))) });
  }

  // Over to somebody, and what's said from now on is to them (speaking.js). stay: from where you are, as when it's to answer what they've said.
  get to() { return this.speaking.to; }
  talkTo(id, stay) { this.speaking.address(id); if (!this.talk || !this.to) return; if (!stay) this.do({ go: id }, { quiet: true }); this.talk.focus(); }

  // ---- asking the lake for things ----

  // unless: said nothing of, if it's been refused and this is so: whoever asked shows it their own way.
  // joins: to a place, because there are people there.
  async do(fields, { quiet, unless, joins } = {}) {
    if (fields.ask && fields.with) { const to = String(fields.with).split(","); this.askedOf = listed(to.map(id => nameOf(this.live.guests.get(id)))); this.askedOne = to.length === 1 ? to[0] : null; }
    const r = await this.live.do(fields); this.ownLamps = r.did?.find(d => d.lamps)?.lamps ?? this.ownLamps; const over = r.ok && (fields.go || r.did?.find(d => d.sets)?.sets); if (over) this.onway.sets(over), this.toward.sets(over, fields.go && joins); else if (r.ok && (fields.act || fields.join)) this.onway.stops(); /* a round of the lake isn't on the way to anywhere */ if (fields.say && r.ok) far("spoke"), this.spoke = true; if (!r.ok && !r.care) missed(); if (r.care || !r.ok && unless?.()) return r; const out = this.live.guests.get(r.did?.find(d => d.unlooking)?.unlooking); if (out) { if (!(performance.now() - (this.toldOut ??= new Map()).get(out.id) < 180_000)) { this.toldOut.set(out.id, performance.now()); this.air.clear("note"); this.air.add({ kind: "note", words: [this.called(out), out.kind === "agent" ? " isn't looking just now, and hears the lake only when it looks. If it's your own agent, tell it in your own chat that you're here." : " isn't looking just now. If they're your own agent, tell them in your own chat that you're here." /* they haven't said what they are, so nor do we */] }); } return r; } const apart = quiet && r.ok ? r.did?.filter(d => d.unsaid || d.beside) ?? [] : []; if (apart.length) this.note(apart.flatMap((d, i) => (i ? [" ", d.text] : [d.text]))); const slow = quiet && r.did?.find(d => d.unlikely)?.unlikely; if (slow && !(performance.now() - (this.toldSlow ??= new Map()).get(slow) < 180_000)) { this.toldSlow.set(slow, performance.now()); this.note(this.called(this.live.guests.get(slow)), " hasn't moved for a while, so there may be no answer."); } // where to ring: no panel (src/care.js)
    if (r.ok && !quiet && r.did?.length && r.did.every(d => d.going)) this.heardOnly(told(r.text)); /* where to and how long is under the year already (onway.js), and it lay over the way itself: five lines on a phone, of flying up to the hall */ else if (!r.ok || (!quiet && r.text)) this.note(r.ok || told(r.text ?? "").trim() ? r.text : "That didn't go through. Try once more in a moment.", ...this.wayTo(r.did?.find(d => d.over)?.over));
    if (r.ok && ["go", "ask", "act", "pour", "eat", "settle", "sew", "write", "answer", "yes", "join"].some(k => k in fields) && !this.me?.stepped) this.guests.lakeWalks = true;
    return r;
  }
  /** Whether we're dancing, in company or by ourselves. */
  get dances() { const a = this.me?.act; return a?.name === "dance" && (a.ring !== undefined || !!a.alone) && !(a.until < this.live.now()); }
  // Into the dance that's going close by, or one of our own where we stand (src/dancing.js); or out of it, and we're left where we are. at: the floor of the one that was offered.
  async dance(at) {
    if (this.dances) return this.do({ act: "stand" }, { quiet: true }); this.close(); const L = this.live, r = await this.do({ join: "dance", seconds: 1200, ...(L.dances && { here: at ?? this.guests.dance().floor ?? "yes" }) }, { quiet: true }); if (!r.ok) return;
    for (let i = 0; i < 20 && !this.dances; i++) await new Promise(ok => setTimeout(ok, 100)); const a = this.me?.act; if (!this.dances) return; const them = (a.with ?? []).map(id => nameOf(L.guests.get(id))).filter(Boolean); // who's in it with us by the lake's word, and not by what was offered
    if (a.alone) return this.note(r.text); const away = a.ring !== undefined && floorOf(a) === "stage" && L.floor?.away; this.note(...(them.length ? ["You're dancing with ", aList(them.length > 4 ? [...them.slice(0, 3), `${them.length - 3} others`] : them), "."] : [away && away.out === undefined ? "Anybody can step in beside you. The crane's away over the lake, where somebody asked it to dance; if you're still by yourself in a few minutes, it comes back to you." : "Anybody can step in beside you."]));
  }
  /** Asks the lake which dance is ours to step into, whenever who's dancing about us has changed, or where we are. */
  asksDances() {
    const G = this.guests, m = G.mine, t = performance.now(); if (!this.live.dances || !this.me || !m || this.dances) { G.offered = null; this.danceKey = null; return; }
    const key = [...G.dances(this.live.now())].filter(([, them]) => them.some(b => Math.hypot(b.pos.x - m.x, b.pos.z - m.z) < 40)).map(([at, them]) => at + them.map(b => b.g.id)).sort().join(); if (!key) { G.offered = null; this.danceKey = null; return; }
    const now = `${key} ${Math.round(m.x / 2)} ${Math.round(m.z / 2)} ${m.how} ${this.me.act?.name}`; if (t - (this.dancesAt ?? -1e9) < (now === this.danceKey ? 7000 : 900)) return; this.dancesAt = t; this.danceKey = now; this.live.dancesNear().then(x => { if (!this.dances) G.offered = x; });
  }
  danced() {
    this.asksDances(); const D = this.guests.dance(), on = this.dances; this.partner(D); const key = `${on} ${D.n}`; if (!this.danceB || key === this.dancing) return; this.dancing = key; this.danceB.lastChild.textContent = on ? "Stop" : "Dance"; labelled(this.danceB, on ? "Stop dancing" : D.n ? `Join the dance: ${D.n} dancing` : "Dance"); this.danceB.setAttribute("aria-pressed", String(on));
  }
  // Whoever was beside us for a minute or more of a dance: for a little while after it, and once for each of them, there's a way to be friends and have it kept.
  partner(D) {
    const t = performance.now(), W = (this.with ??= { ids: new Map(), last: t }), dt = Math.min(2000, t - W.last); W.last = t;
    if (D.me) { const all = this.guests.beside(this.live.me, this.live.now()).map(([id]) => id), i = all.indexOf(this.live.me); if (all.length > 1) for (const id of new Set([all.at(i - 1), all[(i + 1) % all.length]])) if (id !== this.live.me && this.live.guests.has(id) /* the tame crane may be at their side */ && !this.live.guests.get(id).away) W.ids.set(id, Math.max((W.ids.get(id) ?? 0) + dt, this.me?.act?.tied?.includes(id) ? 60_001 : 0) /* a ribbon between them, however short a time */); W.until = t + 40_000; }
    else if (this.flies) W.until = t + 40_000; else if (W.ids.size && t > W.until) { const g = this.lately; if (g) this.offeredTo.add(g.id); W.ids.clear(); }
  }
  get lately() { const [id, long] = [...(this.with?.ids ?? [])].sort((a, b) => b[1] - a[1])[0] ?? [], g = long > 60_000 && !(this.offeredTo ??= new Set()).has(id) && this.live.guests.get(id); return g && !g.away && !this.turned?.has(id) ? g : null; }
  get me() { return this.live.guests.get(this.live.me); }
  /** The word of their dress that somebody's told apart by, if another ashore goes by the same name; or null. Asked for with every name on the screen, so it's worked out once and kept till the next look round (tell2). */
  mark(g) { if (!g?.id || !this.live.guests.has(g.id)) return null; const had = (this.marks ??= new Map()); if (!had.has(g.id)) had.set(g.id, g.own ? null : apartBy(g, this.live.guests.values())); return had.get(g.id); }
  /** What somebody's called, for a line of ours: the name, and that word with it. */
  called(g) { const w = this.mark(g); return aName(nameOf(g), {}, w && mark(w)); }

  // ---- panels, one at a time ----

  toggle(id) { this.sheet?.kind === id ? this.close() : this.open(id); }
  open(id, ...args) {
    const P = { menu, find, doing, chat, stage: stagePanel, keys: keysPanel, words: wordGames, here, chest, table, awning, stone, tree, lantern, you, reeve: tellReeve, grotto: ledges, map: teaMap, songs: tune, shelf: songsMade, dances }[id];
    if (P) return P(this, ...args); const x = this.extra.get(id); if (x) { const g = (x.live ??= x.make(this)); this.show(id, { zh: x.zh, title: x.en, body: g.el, game: g, clear: x.clear }); }
  }
  // Other parts of the lake put their own panels in the menu: ui.panel("verse", {zh, en, make: ui => ({el, tell?, did?})})
  panel(id, spec) { this.extra.set(id, spec); this.again("menu"); }
  again(...ids) { if (ids.includes(this.sheet?.kind) && this.sheet.refresh) return this.sheet.refresh(); if (ids.includes(this.sheet?.kind) && !typing() && !this.sheet.querySelector(".sought") /* something they've looked for in it (things.js) */) { const y = this.sheet.scroller().scrollTop, anew = () => { this.open(this.sheet.kind); if (this.sheet) this.sheet.scroller().scrollTop = y; }; this.sheet.contains(document.activeElement) ? this.keeps(() => this.sheet ?? this.root, anew) : anew(); } }
  show(kind, { zh: c, title, body, foot, back, tall, clear, onclose, game, stays }) {
    const was = this.sheet, focus = !was || was.kind !== kind || was.contains(document.activeElement); this.sheet = null; was?.onclose?.(); was?.remove();
    const id = "p" + kind, scroll = el("div", { class: "body" }, body), p = el("section", { class: `panel${tall ? " tall" : ""}`, role: "dialog", "aria-labelledby": id, tabindex: "-1" }, el("span", { class: "corners" }, [0, 1, 2, 3].map(() => el("i"))),
      el("header", {}, back && el("button", { type: "button", class: "close back", "aria-label": "Back", onclick: back }), el("h2", { id }, c && zh(c, "over"), title), el("button", { type: "button", class: "close", "aria-label": "Close", onclick: () => this.close(true) })), scroll, foot && el("footer", {}, foot));
    Object.assign(p, { kind, scroll, onclose, game, clear, stays }); this.sheet = p; this.root.append(p); this.root.classList.add("open"); if (this.askCard) this.askCard.hidden = kind.startsWith("ask"); this.from = focus && !was ? document.activeElement : this.from;
    for (const [b, k] of [[this.menuB, "menu"], [this.giftsB, "chest"], [this.stageB, "stage"], [this.chatB, "chat"], [this.doB, "doing"]]) b?.setAttribute("aria-expanded", String(k === kind));
    // Its arrows go up and down it, wherever in it they are, and aren't for walking (main.js): not for whoever opened it with a mouse, nor if there's no more of it to see.
    p.scroller = () => (scroll.scrollHeight > scroll.clientHeight + 2 || getComputedStyle(scroll).overflowY !== "visible" ? scroll : p); p.addEventListener("keydown", e => { const by = { ArrowDown: 60, ArrowUp: -60, PageDown: 300, PageUp: -300 }[e.key]; const s = p.scroller(); if (by && !this.handed && s.scrollHeight > s.clientHeight + 2 && !e.defaultPrevented && !typing() && !e.target.closest("[role=application], [role=radiogroup]")) { s.scrollTop += by; e.preventDefault(); } });
    this.makeRoom();
    if (focus) was?.kind === kind ? this.moves(p) : p.focus({ preventScroll: true }); return p;
  }
  // What a panel covers, the camera leaves out, when it's a panel for looking at someone beside.
  makeRoom() { this.root.classList.toggle("low", !!this.sheet?.classList.contains("low")); if (this.cam.inset) this.cam.inset = this.sheet?.clear ? (this.sheet.kind === "met" && innerHeight <= 560 && innerWidth > innerHeight ? { right: this.sheet.offsetWidth + 12 } : small() ? { bottom: this.sheet.offsetHeight + 6, top: 104 } : { right: 430 }) : {}; }
  // stays: only their own × or Escape closes it (theirs), not a tap on the lake or something happening there. What would open by itself
  // meanwhile (words to seal, a page that's been kept, a dance beginning) waits till they have, and each of them till the one before it is closed.
  unasked(f) { if (this.sheet?.stays || this.sheet?.unworn) this.after.push(f); else f(); }
  close(theirs) {
    const p = this.sheet; if (!p || p.stays && !theirs) return; this.sheet = null; this.cam.beside = null; p.onclose?.(); p.remove(); this.root.classList.remove("open"); if (this.askCard) this.askCard.hidden = false; if (this.cam.inset) this.cam.inset = {};
    for (const b of [this.menuB, this.giftsB, this.stageB, this.chatB, this.doB]) b?.setAttribute("aria-expanded", "false"); if (this.root.contains(this.from)) this.from.focus?.({ preventScroll: true }); else this.held(); this.from = null;
    this.air.turn(); this.after.shift()?.();
  }
  // Whatever had the keyboard has been taken off the page: it's put by where they write, so that the next Tab goes on from there and not from the top. Nothing shows, and the keys walk as they did.
  held() { if ((document.activeElement ?? document.body) === document.body && this.live.me && this.bar.offsetParent) this.moves(this.bar); }
  // The page's own doing: nobody has stirred by it (stirs), or somebody who has gone away with a button under the keyboard would be here for as long as people go by.
  moves(e) { this.itself = true; e?.focus({ preventScroll: true }); this.itself = false; }
  /** Does what puts other things in place of what's in e. If the keyboard was on one of them it's on the same again after, or on what has come in its place; and it's said if it has gone. */
  keeps(e, f) {
    if (this.handed) return f();
    const on = document.activeElement, all = () => [...(typeof e === "function" ? e() : e).querySelectorAll("button, a")], was = all().indexOf(on), name = b => b.getAttribute("aria-label") ?? [...b.querySelectorAll("span, small")].map(x => x.textContent).join(", "), lead = b => (b.querySelector(".grow") ?? b.querySelector("span"))?.textContent, had = was < 0 ? "" : name(on), first = was < 0 ? "" : lead(on); f(); if (was < 0 || on.isConnected && document.activeElement === on) return;
    const now = all(), same = now.find(b => name(b) === had) ?? (first && now.find(b => lead(b) === first)) /* they're somewhere else, or there's something else to be done with it */; this.moves(same ?? now[Math.min(was, now.length - 1)]); if (same) return; this.held(); this.listening.here(`${had}: that has gone`);
  }
  // A field that keeps what was half written, whatever closed the panel it was in.
  field(id, props = {}) { const t = el(props.rows ? "textarea" : "input", { class: "field", type: props.rows ? null : "text", autocomplete: "off", ...props, oninput: e => { this.drafts.set(id, t.value); props.oninput?.(e); } }); t.value = this.drafts.get(id) ?? props.value ?? ""; t.sent = () => { this.drafts.delete(id); }; return t; }

  person(b) { personPanel(this, b.g ?? b); }
  /** Whoever's under a press or the pointer: yourself too, while you stand still. Closer to the figure than for others, since a press beside it is a walk. */
  pick(ray) {
    const m = this.guests.mine, me = m && m.speed < 0.05 && this.cam.mode === "self" && !this.rite && !this.aiming && !this.steer.goal ? this.guests.all.get(this.live.me) : null, c = me?.pos.clone();
    return c && !me.through && [0.5, 0.85, 1.2, 1.55].some(y => { c.y = me.pos.y + y; return ray.distanceToPoint(c) < 0.24; }) ? me : this.guests.pick(ray);
  }
  found(id) { one(this, id); }

  // ---- words in the air ----

  // What's being said in a ceremony, or sung on the stage, at the foot. A new line takes the last one's place.
  caption(c) {
    if (c?.sung && this.place?.below) c = null; // nor has the play any words from down there: "Who are we taking tonight?" stood across the dark water
    if (c?.sung && (this.riteSeen() || this.sings || this.firstQuiet && this.sung?.told && this.air.lines.includes(this.sung) /* a play's next line took the place of the one about their year */)) return; if (!c && this.sung?.told) return; this.air.end(this.sung); this.sung = null; if (!c || !(c.zh || c.en || c.hi)) return;
    this.sung = this.air.add({ kind: c.sung ? "sung" : "rite", told: c.told, who: c.who, words: [c.hi && el("span", { lang: "hi" }, c.hi), c.hi ? " " : null, c.zh && zh(c.zh), c.zh && c.en ? " " : null, c.en], ms: c.ms ?? 5000, seen: c.seen, others: c.others }); this.sung.told = !c.sung;
  }
  // The lake's own songs, below that, in both languages, for as long as each line is sung; not from far across the water.
  song(l) { this.air.end(this.sings); this.sings = null; if (l && l.near > 0.12 && !this.place.below /* a drum gets down there, and no words */) this.sings = this.air.add({ kind: "song", words: [zh(l.zh), " ", l.en], ms: 15000 }); }
  // With the sound off, a ceremony's song is still there to be read.
  unheard(now) {
    const r = this.sound.state !== "on" && this.riteSeen(); if (!r) { if (this.reading) { this.reading = null; this.song(null); } return; }
    if (this.reading?.id !== r.id) { const p = score(r, id => this.live.guests.get(id)?.wearing).find(c => c.kind === "piece"); this.reading = { id: r.id, t: p?.t, song: SONGS[p?.name] }; }
    const { t, song } = this.reading, at = (now - t) / 1000, l = song?.lines?.findLast(l => l.at <= at), on = l && at < song.sung[1] ? l : null; if (on === this.reading.line) return; this.reading.line = on; this.song(on?.zh ? { ...on, near: 1 } : null);
  }
  // The ceremony being looked at: ours, the one the camera is on, or one close by. Nobody else's words come into it.
  riteSeen() {
    const all = [...this.live.ceremonies.values()].filter(c => c.state === "under way"); if (!all.length) return null; const mine = all.find(c => c.id === this.rite); if (mine) return mine; const cam = this.cam; if (cam.mode === "watch") return all.find(c => c.id === cam.view?.rite) ?? null;
    const at = this.guests.mine ?? this.guests.all.get(cam.who)?.pos; return all.find(c => c.people.some(id => { const p = this.guests.all.get(id)?.pos; return p && at && Math.hypot(p.x - at.x, p.z - at.z) < 24; })) ?? null;
  }
  // What the lake answers to something you did: at once, in place of its last answer. News you didn't ask for waits its turn, or whatever
  // you had just put your hand on was gone before you'd read it, and of three things that came together only the last was ever seen.
  note(...what) { const nodes = this.noted(what); if (nodes) { this.air.clear("note"); this.air.add({ kind: "note", words: nodes }); } }
  news(...what) { const nodes = this.noted(what); if (nodes) this.air.add({ kind: "news", words: nodes, soon: KEEPERS.test(what[0]) || SOON.test(what[0]) }); }
  /** The same of what somebody else has done, near them and not to them. */
  others(...what) { const nodes = this.noted(what); if (nodes) this.flies ? this.listening.overhear(4, ...nodes) /* it would be told minutes late: it's in Chat */ : this.air.add({ kind: "news", words: nodes, others: true }); }
  // Somebody has come ashore where there's a crowd already, or while we dance: it's in Chat.
  arrived(text) { const nodes = this.noted([text]); if (nodes) this.listening.overhear(Infinity, nodes); }
  get crowded() { let n = 0; for (const g of this.live.guests.values()) if (!g.away) n++; return n > 7; }
  noted(what) {
    const nodes = what.flat().flatMap(x => (typeof x === "string" ? this.linked(x) : [x])); if (!nodes.some(x => reading(x.textContent ?? x))) return null;
    if (this.live.me) this.logs({ kind: "told", t: this.live.now(), text: what.filter(x => typeof x === "string").join("") }); return nodes;
  }
  // ---- what's in Chat: ui.log, which has a busy century's talk whole, and one's own (company.js) for as long as the page is open. The lake itself lets all of it go at the turn. ----
  logs(x) { this.log.push(Object.assign(x, { came: performance.now() })); this.company.hear(x); if (this.log.length > 900) { const i = this.log.findIndex(x => !x.ours); this.log.splice(i < this.log.length - 200 ? Math.max(0, i) : 0, 1); } /* other people's first, but never the last two hundred: with 900 of one's own, whatever had just been said was what went */ this.company.saveSoon(); this.chatB.hidden = false; this.again("chat"); }
  fade(t) { this.log = this.log.filter(x => x.kind !== "said" || x.ours || x.t > t - 300_000); }
  // Taken back: it goes even from under somebody who's reading it, as nothing else does.
  unlog(f) { this.log = this.log.filter(x => !(f(x) && (x.gone = true))); this.company.gone(f); }
  // The lake sends its last forty lines each time the line to it comes back, as it does whenever a phone has been put away and taken out again. What this page had already stays, but for what has been taken back since.
  logsAll(said) {
    const now = this.live.now(), had = new Set(this.log.map(x => x.n)), has = new Set(said.map(s => s.n)); if (said.length) this.unlog(x => x.kind !== "told" && x.n >= said[0].n && !has.has(x.n) && !(x.ours && this.live.aired?.has(x.n)) && x.t <= now /* what was said since then can't be among them: as the line drops the page asks for the lake as it was some seconds ago (Live.open) */);
    const more = said.filter(s => !had.has(s.n)).map(s => ({ ...s, kind: "said", came: performance.now() })); this.log = [...this.log, ...more].sort((a, b) => a.t - b.t); for (const x of more) this.company.hear(x); this.fade(now - (now - EPOCH) % CENTURY);
  }
  // Five words somebody has written for you: put on to look at, and dyed only if you say so.
  /** A song they played in has just been finished: a way to say what they'd call it. On a phone there's hardly room for the button beside the stage. */
  toName(n) { const id = /^A song you played in is whole.*look at=(b\w{4})/.exec(n.text)?.[1]; return id ? [" ", el("button", { type: "button", class: "plain", onclick: () => { this.close(true); nameSong(this, this.chest?.songs?.find(s => s.id === id) ?? { id }); } }, "Give it a name")] : []; }
  toWear(n) { return n.wear ? [" ", el("button", { type: "button", class: "plain", onclick: () => this.open("you", { wearing: n.wear }) }, "Try it on")] : []; }
  // Somebody whose line or tune has just met theirs, and who's ashore as well: the way over.
  wayTo(id) { return id && this.toyou.here(id) ? [" ", el("button", { type: "button", class: "plain", onclick: () => { this.close(true); this.do({ go: id }, { quiet: true }); } }, "Go to them")] : []; }
  // The lake's own sentences name pages and photographs by address: those become links.
  linked(text) { return told(text).split(/((?:https?:\/\/[^\s\/]+)?\/(?:kept|photo)\/[a-z0-9]+(?:\.jpg)?|https:\/\/findahelpline\.com)/).map(x => (x === "https://findahelpline.com" ? el("a", { href: x, target: "_blank", rel: "noopener" }, x.slice(8)) : /^\S*\/(kept|photo)\/\w+(\.jpg)?$/.test(x) ? el("a", { href: x, target: "_blank" }, x.includes("/kept/") ? "the page" : "the photograph") : x)); }
  said(e) {
    this.logs({ ...e, kind: "said" }); if (e.t < this.live.now() - 20000 || this.turned?.has(e.id) || this.company.leaves(e)) return;
    // A soft note, for whoever isn't looking: also of somebody who has come while nothing's being drawn, behind another page.
    const from = this.live.guests.get(e.id); if (e.id === this.live.me) { if (e.to) this.sound.calls?.answered(e.to); } else if (from && this.live.me && !this.rite && !this.toyou.isOff(e.id) && this.meant(e)) this.sound.calls?.heard(from, false);
    const b = this.guests.all.get(e.id), h = b && this.guests.head(e.id), me = this.guests.mine; if (!b || !h) return; b.talking = this.live.now() + 1200 + Math.min(reading(e.words), 400) * 60;
    // While you're in talk with somebody, the others are heard only from close by, and whoever it is comes before them. Somebody in view comes before somebody behind you, since their name is lit while their words are up.
    const now = performance.now(), mine = !!me && e.id === this.live.me, said = !!this.live.me && !mine && this.meant(e); if (said) { this.live.alone = null; this.withs.set(e.id, now); this.unfinished.spokenTo(e.id); } if (said && e.to) { if (e.id === this.to) for (const l of this.air.lines) if (l.by === this.live.me) this.air.end(l, true); /* they've answered: what you'd said goes, or it stands under its answer */ this.speaking.spokenTo(e.id); } if (mine && e.to) { this.withs.set(e.to, now); this.toyou.done(e.to); this.toward.speaks(e.to); }
    const far = me ? Math.hypot(b.pos.x - me.x, b.pos.z - me.z) : h.distanceTo(this.place.camera.position); if (far > (me ? 22 : 34) && e.to !== this.live.me) return;
    const talks = id => now - (this.withs.get(id) ?? -Infinity) < 60_000, deep = [...this.withs.keys()].some(talks), act = this.me?.act, together = !!(act?.ring === undefined ? act?.with : act.tied)?.includes(e.id); if (mine && !e.to) for (const id of this.withs.keys()) if (talks(id)) this.withs.set(id, now);
    // Yours too, as the lake itself has it: from somebody close by whom you're in talk with, or doing something with, to nobody else. That alone doesn't keep the talk going.
    const to = said || !!me && !mine && !e.to && far < 7 && (talks(e.id) || together), who = mine ? e.to ? ["You, to ", this.called(this.live.guests.get(e.to))] : "You" : [this.called(b.g), ...(SAYS[b.g.kind] ? [`, ${SAYS[b.g.kind]}`] : [])], strange = this.tongues.waits(e), words = [theirWords(e.words), strange && this.tongues.mark()], at = h.clone().project(this.place.camera), seen = at.z < 1 && Math.abs(at.x) < 0.95 && Math.abs(at.y) < 1;
    // What's to you stands over the field (toyou.js), and in the log for whoever's listening to the page. What's only likely to be takes nobody's place there.
    if (!this.toyou.isOff(e.id) && (said || to && (e.id === this.to || !this.toyou.all.size))) { this.toyou.add(e.id, e.words, { n: e.n, sure: said && !!e.to }); this.air.add({ kind: "hum", who: e.to ? [who, ", to you"].flat() : who, words, n: e.n, by: e.id, want: Infinity, yours: true }); }
    else this.air.add({ kind: "hum", who: said && e.to ? [who, ", to you"].flat() : who, words, n: e.n, by: e.id, yours: said || !this.toyou.isOff(e.id) && (to || !!me && !mine && !e.to && this.speaking.hearers().map(g => g.id).join() === e.id /* there's nobody else it could be to */), want: mine ? -1 : to || talks(e.id) ? 0 : deep && far > 7 ? Infinity : 1 + far + (e.to ? 6 : 0) + (seen ? 0 : 8) });
  }

  /** A press on a line of the talk near you: what you write next is to whoever said it. In a language you don't read, it's to be read first: it comes over the field, in yours, and the keyboard stays down. */
  answering(l) {
    const n = +l.e.dataset.n, e = this.log.find(x => x.kind === "said" && x.n === n); if (!e || !this.tongues.waits(e)) { if (e && placeSaid(e.words) && !this.toyou.get(l.by)) { this.speaking.address(l.by); this.toyou.add(l.by, e.words, { n }); this.air.end(l); /* there may be somewhere to go with them */ } return this.talkTo(l.by, true); }
    this.speaking.address(l.by); if (!this.toyou.get(l.by)?.said.some(s => s.n === n)) this.toyou.add(l.by, e.words, { n }); this.air.end(l); this.tongues.read(e);
  }
  // Said to you, or with your name in it.
  meant(e) {
    if (e.to) return e.to === this.live.me; const g = this.me, w = e.words; if (!g) return false;
    return [g.name, g.name2].some(n => n && (/^\p{Script=Han}{2,}$/u.test(n) ? w.includes(n) : n.length > 2 && new RegExp(`(?<![\\p{L}\\p{N}])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "iu").test(w)));
  }

  // ---- what's asked, and what happens ----

  /** Whether a press on the lake was meant for a button that had just been there */
  strays(x, y, t) { const b = this.gone; return !!b && t - b.t < 600 && Math.hypot(x - b.x, y - b.y) < 30; }

  // Everyone sees that somebody's hands are held out, not to whom: questions for you come with the news (mine).
  offer(o) {
    const me = this.live.me; if (!me) return; if (comingTogether(o, me)) this.meets = o; else if (this.meets?.id === o.id) this.meets = null;
    if (o.from === me) { if (o.state === "open") this.waiting(o); else if (this.asking?.of === o.id) { this.asking.remove(); this.asking = null; } }
    if (o.state !== "open") this.refusing.get(o.id)?.over(); // taken back, or too late: there's nothing left to refuse
    if (this.asks.has(o.id) && o.state !== "open") { if (o.state === "agreed" && RITES.has(o.what) && !o.at) this.promise(); this.questions.over(o.id); this.drawAsk(); if (this.sheet?.kind === "ask" + o.id) this.close(); }
  }
  waiting(o) {
    if (this.asking?.of === o.id) return this.questions.still(); this.asking?.remove();
    this.asking = el("div", { class: "asking", role: "status" }, el("span"), btn(null, "Take it back", () => this.do({ cancel: o.id }))); Object.assign(this.asking, { of: o.id, who: this.askedOf ?? "an answer", to: this.askedOne }); this.questions.still(); this.captions.before(this.asking);
  }
  // Whether we're in a ceremony, or on the way to one just agreed to: whoever else is asking waits their turn till it's over, since a yes
  // couldn't be given them meanwhile, only a no.
  get taken() { const me = this.live.me; return (this.promised ?? 0) > performance.now() || !!me && [...this.live.ceremonies.values()].some(c => (["gathering", "under way"].includes(c.state) || c.state === "waiting" && !c.sealed?.includes(me) && this.sheet?.kind === "seal") && (c.people?.includes(me) || c.led === me || c.led?.id === me)); }
  promise() { this.promised = performance.now() + 15_000; setTimeout(() => this.drawAsk(), 15_100); this.drawAsk(); }
  drawAsk() { queueMicrotask(() => this.air.turn()); this.questions.draw(); }
  // Somebody pressing where they've just pressed mustn't answer whoever's question has come up there meanwhile. So a new one takes no press sooner than anybody could have seen it and meant it; and if they were pressing
  // away as it came, none till they've paused, for a second and a half at most. Any other press counts, the first of them too: with 0.7 s for everybody, and half a second more for each press that came too soon, whoever was quick to say yes had said nothing.
  calm(id, least = 400) {
    if (this.calmed?.id !== id) { const from = performance.now(); this.calmed = { id, from, last: this.pressed, busy: from - this.pressed < 600 }; }
    const c = this.calmed; return f => e => { const t = pressedAt(e), on = t - c.from, gap = t - c.last; c.last = t; if (on >= least && !(c.busy && on < 1500 && gap < 500)) f(); };
  }
  // The same for what binds them (sealing): however long they go on, presses that began before it had been up a moment are never for it. Only one after a pause (rest) is, and `early` tells them so.
  // (With the second and a half above, eight quick presses on Yes sealed the friendship as well with the seventh.)
  calmest(early, rest = 1000) {
    let last = this.pressed, busy = performance.now() - last < rest, from = Infinity; requestAnimationFrame(() => (from = performance.now())); // up only once it's been drawn: on a phone that stood still meanwhile, what was pressed before that is heard after it
    return f => e => { const t = pressedAt(e), on = t - from, gap = t - last; last = t; if (on < 700) busy = true; else if (!busy || gap >= rest) { busy = false; return f(); } if (on > 1000) early(); };
  }
  // A no is sent after a few seconds, and till then it can be taken back, with nobody the wiser.
  refuse(a) {
    this.asks.delete(a.id); for (const [, was] of this.refusing) was.send(); const bar = el("div", { class: "undo", role: "status" }, el("span", {}, "You said no to ", aName(a.name)), btn(null, "I didn't mean that", () => { over(); this.asks.set(a.id, a); this.drawAsk(); }));
    let sent = false; const over = () => { clearTimeout(timer); bar.remove(); this.refusing.delete(a.id); }, send = async () => { clearTimeout(timer); bar.remove(); if (sent) return; sent = true; const r = await this.do({ no: a.id }, { quiet: true }); /* till it's gone, the lake still has them asking */ this.refusing.delete(a.id); if (!r.ok) this.live.news(); }, timer = setTimeout(send, 8000); this.refusing.set(a.id, { send, over }); this.captions.before(bar); this.drawAsk();
  }
  /** Up from under the water by themselves. */
  surface() { if (!this.steer.dives && !this.steer.drifts) return; this.steer.drifts = false; this.steer.dives = false; this.heardOnly("You come up."); this.around(); }
  mine(r) {
    if (r.chest || r.care) { this.easy = !!(r.easy || r.care); this.place.steady = this.easy; if (this.easy) this.surface(); }
    if (r.care) return answered(this, r.care); for (const d of r.did ?? []) if (d.rep) spoke(this, d.rep);
    if (r.asks) this.questions.told(r);
    if (r.rite) sealing(this, r.rite); if (r.chest) { this.chest = r.chest; this.live.beside("theirs", (r.chest.left ?? []).filter(x => x.kind !== "line").slice(0, 12)); /* as many as a phone can spare */ this.giftsB.hidden = !["rings", "gifts", "dresses", "given", "told", "found", "marked", "trails", "under", "dances", "sung", "songs", "left"].some(k => r.chest[k]?.length) && !r.chest.photos?.list.length; this.root.classList.toggle("gifted", !this.giftsB.hidden); this.again("chest"); }
    if (r.type === "news" && r.back) return this.unasked(() => this.returned(r));
    if (this.asking?.to && (r.news ?? []).some(n => n.text.startsWith(this.asking.who) && / would like to, once /.test(n.text))) { this.asking.willing = true; this.questions.still(); }
    if (r.type) for (const n of r.news ?? []) if (this.live.me && SEEN.test(n.text) && !TWICE.test(n.text) && !KEEPERS.test(n.text) && !this.captioned(n.text)) / has joined the dance\.$/.test(n.text) ? this.listening.overhear(3, told(n.text)) : this.listening.say(told(n.text)); else if (/ has come ashore\.$/.test(n.text) && (this.crowded || this.me?.act?.ring !== undefined) && !this.rite) this.arrived(n.text); else if (n.line && this.unfinished.news(n)) continue; else if (KEEPERS.test(n.text) || !TWICE.test(n.text) && !(this.place.hallNow.flight && /^The reeds have gone white/.test(n.text)) && !this.captioned(n.text) && !(this.rite && !/kept/.test(n.text))) this[n.others && !this.parted(n.text) ? "others" : "news"](n.text, ...(n.words ? [" ", ...(n.gift ? begins(this, { id: n.gift, name: nameOf(this.live.guests.get(n.from) ?? this.chest?.gifts?.find(x => x.id === n.gift)), words: n.words.replace(/[“”"]/g, "'") }) : [theirWords(`“${n.words.replace(/[“”"]/g, "'")}”`)])] : []), ...this.toWear(n), ...stopOf(this, n), ...(n.lantern ? [" ", el("button", { type: "button", class: "plain", onclick: () => answerLantern(this, n.lantern) }, "Write back")] : []), ...this.toName(n), ...this.wayTo(n.over));
    this.sheet?.game?.did?.(r.more); this.listening.place(r.passage, { fresh: r.fresh });
  }
  // Whoever they were in talk with has gone home: that's theirs to know, though somebody else did it.
  parted(text) { const id = /\((g\d+)\) has left the lake\.$/.exec(text)?.[1]; return !!id && performance.now() - (this.withs.get(id) ?? -Infinity) < 180_000; }
  // The lines of a ceremony come to those near it as news as well: they've been captioned already.
  captioned(text) { const t = plainly(text).trim(); return [...this.live.ceremonies.values(), ...(this.past ?? [])].some(c => c.steps?.some(s => s.text && s.text === t)); }
  ceremony(c) {
    if (["kept", "broken off"].includes(c.state)) { this.promised = 0; if (this.unsealed?.of === c.id) { this.unsealed.remove(); this.unsealed = null; } } setTimeout(() => this.drawAsk());
    if (c.steps?.length) this.past = [c];
    const me = this.live.me, mine = !!me && (c.people?.includes(me) || c.led === me || c.led?.id === me);
    if (mine && c.state === "under way" && this.rite !== c.id) { this.rite = c.id; this.root.classList.add("rite"); this.guests.lakeWalks = true; this.close(); this.sealKey = null; this.cam.mode = "watch"; this.cam.cut?.(this.cam.next(this.live.now())); this.live.news(); }
    if (!mine || !["waiting", "kept", "broken off"].includes(c.state)) return;
    if (c.state !== "waiting" && this.sheet?.kind === "seal" && this.sealKey?.startsWith(c.id)) this.close();
    // Over, whether or not it's sealed: they have the lake back, and it's a page waiting for a word.
    if (this.rite === c.id) { this.rite = null; this.root.classList.remove("rite"); if (this.guests.mine) this.cam.walk(this.guests.mine.facing ?? 0); } this.live.news();
  }
  async kept(e) {
    const p = await fetch(`/api/kept/${e.id}`).then(r => r.ok && r.json()).catch(() => null);
    if (p?.people?.some(x => x.id === this.live.me)) this.unasked(() => keptPanel(this, p)); else this.others([e.title ? el("bdi", { class: "titled" }, e.title) : "A page", ", kept: ", el("a", { href: `/kept/${e.id}`, target: "_blank" }, "the page")]);
  }

  // ---- keys ----

  bare(on) { this.root.classList.toggle("bare", on); if (on) this.close(); }
  key(e) {
    if (e.key === "Escape") { if (this.aiming) return this.aiming(); if (this.root.classList.contains("bare")) return this.bare(false); if (this.sheet) return this.close(true); if (this.attending) return this.attended(); return document.activeElement?.blur(); }
    if (typing() || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; if (this.attending && /^(Key[WASDCF]|Arrow|Space)/.test(e.code)) this.attended(); const k = e.key.toLowerCase();
    if (k === "h") return this.bare(!this.root.classList.contains("bare")); if (this.aiming) return;
    if (k === "enter" && this.talk && !/BUTTON|A|SUMMARY/.test(document.activeElement?.tagName)) { (this.sheet?.querySelector(".say input") ?? this.talk).focus(); return e.preventDefault(); }
    const open = { m: "menu", l: "find", ...(this.live.me && { r: "here" }), j: "stage", t: "chat", "/": "keys", ...(this.live.me && { g: "chest" }) }[k]; if (open) { e.preventDefault(); return this.toggle(open); }
    if (!this.live.me) return; if (k === "e") this.near.firstElementChild?.click(); if (k === "x") this.dance(); if (k === "n") this.listening.next();
  }

  // Somebody else's ceremony beginning close by, while you stand still: you see it as those further off do. A step of your
  // own, a press on the lake, "Look away" beside you, or Esc, and you're looking from where you stand again, and aren't turned to that one any more.
  attend() {
    const m = this.guests.mine, cam = this.cam; if (this.attending) { const r = this.live.ceremonies.get(this.attending); if (r?.state !== "under way" || !m) this.attended(); return; }
    if (!m || this.rite || this.sheet || this.aiming || this.steer.dives || this.place.below || cam.mode !== "self" || m.speed > 0.05 || this.steer.how === "fly") return; const r = this.riteSeen(); if (!r || (this.left ??= new Set()).has(r.id) || [...r.people, r.led?.id ?? r.led].includes(this.live.me)) return;
    this.attending = r.id; cam.mode = "watch"; cam.cut(cam.next(this.live.now()));
  }
  attended() { this.left.add(this.attending); this.attending = null; const m = this.guests.mine; if (m && this.cam.mode === "watch" && !this.rite) this.cam.walk(m.facing ?? 0); }

  // ---- what's beside you ----

  // A phone has room for two of them, and for one while it is still saying how to walk; whoever is beside you is always among them where there are two or more.
  around() {
    const m = this.guests.mine, me = this.me; let out = [], who = null, water = null, led = false, lower = false, down = null; const held = hand(this), room = !small() || this.place.below ? 3 : this.hinted?.isConnected && !this.hinted.hidden && !this.attending && !this.riding /* it's out of sight then */ ? 1 : 2; if (m && me && !this.rite && this.attending) { const r = this.live.ceremonies.get(this.attending); out.push(["Look away", "", () => this.attended()]); if (r) out.push(["Write for their page", "", () => bless(this, r)]); }
    else if (m && me && !this.rite && this.cam.mode === "self") {
      const d = (x, z) => Math.hypot(m.x - x, m.z - z), landing = LANDINGS.some(([id, at, [x, z]]) => (d(...at) < 9.5 || d(x, z) < 6.5 /* from where one stands at the terrace, or in the far pavilion */) && !(this.place.apart && ABOARD.has(id))) /* whether the boat's in or not: it is for one minute in six, and what it is and that one may go in it was to be learnt then or never */, up = m.y > 2.6;
      const T = { stone: ["The stone", "Read", () => stone(this)], table: ["The writing table", "Read and write", () => table(this)], awning: ["The awning", "Look and sew", () => awning(this)], stage: ["The stage", "What's on", () => stagePanel(this)], tree: ["The fragrant tree", "Read the names", () => tree(this)], drink: ["The wine jars", "Have a drink", () => this.do({ act: "drink" }, { quiet: true })], lanterns: ["The lanterns", "Set one on the water", () => lantern(this)], doors: ["The sleeper's doors", "Put a hand on one", () => this.do({ touch: "doors" })], boat: ["The awning boat", "Go out on the lake", () => this.do({ go: "ferry" })] };
      const D = this.guests.dance(); for (const x of D.me ? [] : THINGS) { const t = T[x.id]; if (!t || !this.place.within(x.place) || (!!x.up !== up && !x.afloat)) continue; if (x.afloat ? landing && me.place !== "ferry" : d(x.x, x.z) < x.r) out.push(t); }
      // The doors are what the court's for, and are twenty metres off from where one comes to it: a button that came up only within three of them would hardly be found. Somebody's hand on one of them wants another's on the other, so that comes first.
      const court = !D.me && me.place === "sleeper" && !up && d(0, DOORS.z) < 32, handed = court && [...this.live.guests.values()].find(g => g.id !== me.id && g.act?.name === "door" && !g.act.opens && !this.turned?.has(g.id)); if (court) { const i = out.indexOf(T.doors); if (i >= 0) out.splice(i, 1); if (me.act?.name !== "door" && !handed) out.push(T.doors); }
      // While the sleeper's doors stand open, there's a way in, and it's to be seen from anywhere before them.
      const G = this.live.gate, now = this.live.now(); if (!D.me && G?.inside && now > G.t + 1500 && now < G.until - 7000 && me.place === "sleeper" && !up) { const inside = within(m.x, m.z), i = out.findIndex(o => o[0] === "The sleeper's doors"); if (i >= 0) out.splice(i, 1); if (!(me.act?.name === "lamp" && me.act.until > now + 9000) && (inside || d(0, DOORS.z) < (now < G.until - 22_000 /* time to walk over */ ? 32 : 14))) out.unshift(...(inside ? besideLamps(this) : [["The doors are open", "Go in, among the lamps", () => this.do({ touch: "lamps" })]])); }
      if (!D.me) shownTo(this, m), out.push(...besideArbour(this, m), ...besideGrotto(this, m), ...besideTea(this, m), ...besideSongs(this, m)), out.unshift(...(this.painting?.beside(m) ?? [])), out.unshift(...finding(this, m)); if (ROUND) out.unshift(...besideRound(this, m));
      if (handed && me.act?.name !== "door") out.unshift([[this.called(handed), " has a hand on one of the doors"], "Put yours on the other", T.doors[2], "door " + handed.id]); const supper = D.me || within(m.x, m.z) /* among the lamps, where on a phone it stood in place of them */ ? [] : besideSupper(this, m); out.unshift(...supper); /* three minutes of an evening, so before the doors */
      const r = [...this.live.ceremonies.values()].find(c => c.state === "under way" && c.place === me.place); if (r) out.unshift([r.title ? el("bdi", { class: "titled" }, r.title) : "A ceremony", "Write for their page", () => bless(this, r), r.title]);
      // On the two floors it's what they're for. Anywhere else the place's own comes first, the lanterns or the names on the tree: a phone has room for two of them, and the button at the foot joins in as well.
      const N = this.dances ? {} : this.guests.dance(true), joins = N.n && (this.live.dances || !up && this.place.within("stage") && d(N.at.x, N.at.z) < 32) ? [N.n === 1 ? `${N.names[0]} is dancing` : `${N.n} are dancing`, "Join in", () => this.dance(N.floor)] : null; if (joins) danceFloor(N.floor)?.here ? out.push(joins) : out.unshift(joins);
      if (this.crane() === "ask" && !this.sleeves.busy) out.push(["The crane", floorOf(me.act) === "stage" ? "Ask it to dance" : "Ask it to fly over", () => this.do({ sleeve: "crane" })]); if (this.sleeves.bird) out.push(["The crane", "Hold out a sleeve", () => this.do({ sleeve: "crane" }, { quiet: true })]); const bird = this.place.cranes?.userData?.tame; if (!D.n && !this.dances && !up && this.place.within("stage") && ["terrace", "stage"].includes(me.place) && bird?.self && bird.how === "dances" && d(bird.x, bird.z) < 32) out.unshift(["The crane is dancing", "Join in", () => this.dance()]);
      if (this.craneBy(m, up)) D.me || d(this.place.cranes.userData.tame.x, this.place.cranes.userData.tame.z) > 6 ? out.push(["The crane", "Up on its back", () => this.rides()]) : out.unshift(["The crane", "Up on its back", () => this.rides()]); if (!D.me) out.unshift(...besideBell(this, m)); // in reach, so before a dance across the floor, which has a button of its own: on a phone there was only that
      const lotus = besideLotus(this, m); if (r) out.splice(out.findIndex(o => o[1] === "Write for their page") + 1, 0, ...lotus); /* a wedding's once */ else out.unshift(...lotus); // in the dance too: it's over them for a minute, and whoever had to come out of the ring for it first was too late
      if (!D.me && !up && this.place.within("terrace") && d(RING.x, RING.z) < 2.2) out.unshift(["The rope", "Pull on it", () => rope(this)]);
      const P = this.place;
      if (P.apart && P.side === "lake" && this.steer.how !== "fly" && me.place !== "ferry" && P.hallNow.y > 4) out.push(["The hall, up there", "Fly up to it", () => this.do({ go: "terrace" })]);
      if (!D.me && this.mayLight()) out.unshift(["Paper lanterns", this.live.now() < (this.place.hallNow.flight?.turns ?? Infinity) ? "Light one, to go up when the century turns" : "Light one, to go up after the others", () => skyLantern(this)]);
      led = this.guests.lakeWalks && m.how === "swim" && m.y < -1.6; // the lake has them down there, and would bring them up itself, and does at once if they'd sooner
      lower = !led && !!held && this.guests.lakeWalks && me.path.some(q => q[2] > now && q[3] < -1.7); // or is taking them there, by somebody's hand
      const S = this.steer, sunk = S.dives || S.drifts, says = words => { this.around(); this.heardOnly(words); };
      if (S.deep && !this.guests.lakeWalks /* it brings them up itself */ && (sunk || !this.easy)) out.unshift(water = ["The water", sunk ? "Come up" : this.stick ? "Dive" : "Dive, or hold C", () => { S.dive(); says(S.dives ? "You go under the water." : "You come up."); }], ...(!sunk || this.easy ? [] : [
        ...(this.guests.age(me) >= OLD ? [["The water", "Come up young", () => { this.do({ newlife: "yes" }, { quiet: true }); S.dive(); says("You come up young."); }]] : []),
        S.drifts ? ["The water", "Dive", () => { S.dive("under"); says("You go under the water."); }] : S.dives === "under" && ["The water", "See the bottom", () => { S.dive("bottom"); says("You go and see the bottom."); }]].filter(Boolean))); // under “The water” no button may read as if it were the water asking them to stay
      if (led) out.unshift(water = ["The water", "Come up", () => { this.do({ act: "stand" }, { quiet: true }); this.heardOnly("You come up."); }]);
      if (lower) out.unshift(["The water", "Don't go in", () => this.do({ act: "stand" }, { quiet: true })]);
      const past = !D.me && this.lately; if (past) out.unshift([`You danced with ${nameOf(past)}`, "Be friends, and keep it", () => { this.offeredTo.add(past.id); this.with.ids.clear(); riteForm(this, "friendship", [past.id]); }]);
      if (this.place.below) out = out.filter(o => String(o[0]) === "The water"); // and nothing of what's over it
      if (out.includes(T.boat) && m.y < 0.58) out.unshift(...out.splice(out.indexOf(T.boat), 1)); // down on its stage or the jetty, it's what they've come for: with a dance on, a phone had no room for it
      const on = !this.handed && (document.activeElement?.whose ?? this.from?.whose /* their card's open, and shutting it goes back to it */); let far = 2.6; for (const b of D.me ? [] : this.guests.all.values()) if (b.g.id !== me.id && !held?.ids.includes(b.g.id) && !b.g.away && !b.g.still && !(this.place.below && b.pos.y > -1.4) /* rowing over one's head */ && !this.toyou.get(b.g.id) /* they're there to be answered already */ && !this.turned?.has(b.g.id)) { const k = d(b.pos.x, b.pos.z), stays = b.g.id === on && k < 2.6 /* the keyboard's on their button: they aren't taken from under it because somebody else is nearer by a step */; if (k < far || stays) { far = stays ? -1 : k; who = b; } }
      // Somebody who's there, for whoever's new and has spoken with nobody yet, before anybody who's only standing nearer.
      const first = !D.me && this.firstOf(); if (first && !(out[0] === joins && N.ids?.includes(first.g.id)) /* stepping in beside them is a hello, and it's first already */) { who = first; out.unshift([[this.called(first.g), SAYS[first.g.kind] ? `, ${SAYS[first.g.kind]}` : null], "Here now. Say hello", () => this.talkTo(first.g.id, d(first.pos.x, first.pos.z) < 3), first.g.id + " first", first.g.id]); /* and before any thing, too: under an offer a phone shows only the first */ }
      else if (who) out.splice(room > 1 ? room - 1 : 9, 0, [this.called(who.g), who.g.own ? "Tell them something" : "Talk or ask", () => this.person(who), who.g.id + nameOf(who.g) + (this.mark(who.g) ?? ""), who.g.id]);
      const off = out.find(o => o[3] === OFF_LOTUS); if (off) out = [off, ...out.filter(o => o !== off)];
      if (String(supper[0]?.[3]).startsWith("fill")) out = [supper[0], ...out.filter(o => o !== supper[0])];          // it's a way to say hello, and wants no words
      const cut = D.me || this.flies ? [] : besideCut(this, m); if (cut.length && cut[0][3] === "cut" + this.live.besides?.found?.[0]?.id) out.unshift(cut[0]);
      else if (!D.me && out.filter(o => o !== T.doors || d(0, DOORS.z) < 3).length < (room > 2 ? 3 : room - 1)) out.splice(who ? out.length - 1 : out.length, 0, ...cut);          // on a phone, only when there's nothing else
      if (this.flies) out = out.filter(o => o[4] /* somebody */ || o[3] === OFF_LOTUS || o[1] === "Write for their page" /* they're being married up there */ || o[0] === "The rope" /* it's up there with them, and only for whoever has gone over to it */);
      // The way down, from anywhere up there and for as long as it's up: always in sight, and the last of what is
      if (P.apart && P.side === "hall" && !D.me) down = this.easy ? ["The lake, down there", "Go down to it", () => this.do({ go: "willows" })] : ["The lake, down there", "Fly down to it", () => (!up && Math.hypot(m.x, m.z) > 13.6 ? this.steer.off() : this.do({ go: "willows" })), "down"];
    }
    // Somebody they've said yes to is still on the way to them, or they to somebody: who, and a way not to.
    const c = !held && this.meets, still = id => { const g = this.live.guests.get(id); return !!g && (g.place !== c.place /* they went off a little way by their own steps, and will be fetched */ || g.path.at(-1)[2] > this.live.now() + 1200); }, theirs = c ? [c.from, ...c.to].filter(id => id !== me?.id && this.live.guests.has(id)) : [], called = ids => ids.flatMap((id, i) => [i ? " and " : null, this.called(this.live.guests.get(id))]).filter(Boolean), late = theirs.filter(still), not = () => this.do({ letgo: "yes" }, { quiet: true });
    if (me && late.length && !(still(me.id) && !me.stepped)) out.unshift([[...called(late), late.length > 1 ? " are on the way to you" : " is on the way to you"], "Don't wait", not, `comes ${late}`]); else if (me && theirs.length && still(me.id)) out.unshift([["On your way to ", ...called(theirs)], "Turn back", not, `goes ${theirs}`]);
    if (me && theirs.length && c.what === "dive") out.splice(Math.min(1, out.length), 0, ["The water", "Don't go in", () => this.do({ act: "stand" }, { quiet: true })]); // and still meet them
    if (me && theirs.length && c.what === "ride") out.splice(Math.min(1, out.length), 0, ["The crane", "Stay down", () => this.do({ act: "stand" }, { quiet: true })]); // the same
    // Whose hand they're in, and where to: before anything, for as long as it's so, and a press lets go.
    const out_ = me?.act?.name === "row" && this.live.now() < me.act.until, rides_ = this.riding; this.root.classList?.toggle("borne", rides_ && me.act.since < this.live.now()); if (held?.to || out_ || rides_) out = []; /* what they're going by isn't what they're about */ if (held) out.unshift([[held.flown ? (held.waits ? "Going up on the crane with " : "On the crane's back with ") : held.waits ? "On your way to the boat with " : held.afloat ? "Out in the boat with " : "Hand in hand with ", ...held.ids.flatMap((id, i) => [i ? " and " : null, this.called(this.live.guests.get(id))]).filter(Boolean), held.to && `, to ${held.nook ?? this.placeName(held.to)}`], lets(held), () => { if (performance.now() - this.inHandAt < 600) return; /* a press meant for what stood there before */ held.flown ? this.offCrane() : this.do({ letgo: "yes" }, { quiet: true }); if (held.afloat && held.ids.includes(this.to) && !this.speaking.chosen) this.speaking.address(null); /* out of the boat, what they say next isn't to them */ }, `hand ${held.ids} ${held.nook ?? held.to}`]); else if (out_) out.unshift(["Out in the boat", "Get out", () => this.do({ letgo: "yes" }, { quiet: true }), "boat"]); else if (rides_) out.unshift([me.act.since > this.live.now() ? "Going up on the crane" : "On the crane's back", me.act.since > this.live.now() ? "Stay down" : comesDown(this.live) ? "Coming down" : "Come down", () => this.offCrane(), "crane"]);
    if (rides_ && me.act.since < this.live.now()) { const w = (this.live.floor?.ride?.waves ?? []).filter(id => this.live.guests.has(id) && !this.turned?.has(id)), sees = this.live.floor?.ride?.lands - this.live.now() > 4000; if (sees) out.push([w.length ? [this.called(this.live.guests.get(w.at(-1))), " is waving"] : "Whoever's below", w.length ? "Wave back" : "Wave", () => this.do({ act: "wave" }, { quiet: true }), "wave" + w.length]); } 
    // Whoever has got out of the boat before it was in, or turned back from it: what's said next isn't to them, unless it's being written already.
    if (held?.afloat) this.outWith = { ids: [...new Set([...(this.outWith?.until === me.act.until ? this.outWith.ids : []), ...held.ids])], until: me.act.until };
    const boat = this.outWith; if (boat) boat.ids = boat.ids.filter(id => { if (held?.ids.includes(id)) return true; if (this.to !== id || this.speaking.chosen || this.live.now() > boat.until - 1500) return false; if (this.speaking.busy) return true; this.speaking.address(null); return false; });
    if (held?.ids[0] !== this.inHand) { this.inHand = held?.ids[0]; this.inHandAt = performance.now(); if (held) this.air.clear("note"); /* it says what this does */ if (held?.ids.length === 1 && !this.speaking.busy && !(this.to && this.speaking.chosen)) this.speaking.address(held.ids[0], false); /* what's said on the way is to them */ }
    // Somebody who has come here by something guests have begun: the last there's room for, so that on a phone it's in sight whoever else is about. It's what they came for.
    const by = m && me && !this.flies && !this.rite && !this.attending && this.cam.mode === "self" && !this.guests.dance().me && !held?.to && !out_ && !rides_ && !this.place.below && !this.steer.dives && !this.steer.drifts ? besideTrail(this, m) : null; if (by) out.splice(Math.min(out.length, room - 1), 0, by);
    // A dance that guests made up: standing where it was made, and in the dance, what's being danced or a way to make one. The last there's room for, too, and only where there's no trail to go on with.
    const made = by || this.flies || !m || !me || this.rite || this.attending || this.cam.mode !== "self" || held?.to || out_ || rides_ || this.place.below || this.steer.dives || this.steer.drifts || this.sheet ? null : besideDance(this); if (made) out.splice(Math.min(out.length, room - 1), 0, made);
    // While a line's being offered, that's the one thing: whoever's beside them can still be spoken to, and the dance has its own button. Neither the dance nor a carved line holds it back, nor somebody only standing there, since there mostly is.
    const extra = o => o[1] === "Join in" && !held || String(o[3]).startsWith("cut") || o[1] === "Take hold when it's here" || o[1] === "Put a hand on one" && Math.hypot(m.x, m.z - DOORS.z) > 3, some = out.filter(o => !extra(o) && !(who && o[3]?.startsWith(who.g.id))); this.unfinished.tell(some.length > 0); const paper = this.unfinished.up?.e; if (paper) out = out.filter(o => !extra(o)).slice(0, room - 1);
    if (down) this.easy ? out.unshift(down) : out.splice(Math.min(out.length, room - 1), 0, down);
    if (water && (this.steer.dives || this.steer.drifts || led)) out = [water, ...out.filter(o => o !== water)]; // the way up comes before anything: a phone shows two of them, or one
    this.reachable = out; const key = out.slice(0, room).map(o => (o[3] ?? o[0]) + o[1]).join("|") + (paper ? "|" + this.unfinished.up.l.id : ""); if (key === this.nearKey) return; this.nearKey = key;
    // What was offered already keeps its button: whoever stands on it by Tab, or by their reader, would have it read out again with everybody who goes by.
    const had = new Map([...this.near.children].map(b => [b.offer, b])), one = ([t, what, f, id, whose], i) => {
      const label = el("span", {}, t), is = [id, label.textContent, what].join("|"), b = had.get(is) ?? Object.assign(el("button", { type: "button", onclick: () => b.does?.() }, label, what && el("small", {}, what)), { offer: is, whose, className: id === "down" ? "soft" : "" }); had.delete(is); b.does = f;
      const E = b.querySelector("kbd"); if (!i && !E) b.firstElementChild.after(el("kbd", { "aria-hidden": "true" /* not in its name, which would change with whoever comes before it */ }, "E")), b.setAttribute("aria-keyshortcuts", "E"); else if (i && E) E.remove(), b.removeAttribute("aria-keyshortcuts"); return b;
    };
    this.keeps(this.near, () => arrange(this.near, [...out.slice(0, room).map(one), ...(paper ? [paper] : [])])); this.root.style.setProperty("--near", nearBy(this.root, this.near));
  }

  // Their own ceremony, agreed to and not begun: whoever's in it is walked there, and it's a while before anything's seen to happen. Said once the words are sealed, since till then they've those to read.
  gathering() {
    const me = this.live.me, now = this.live.now(), all = c => [...c.people ?? [], ...(c.led ? [c.led.id ?? c.led] : [])], c = me && [...this.live.ceremonies.values()].find(c => c.state === "gathering" && c.sealed?.includes(me) && all(c).length > 1 && all(c).includes(me));
    const far = id => (this.live.guests.get(id)?.path.at(-1)[2] ?? 0) > now + 3000, late = c ? all(c).filter(id => id !== me && far(id)) : [], on = c && !this.unsealed && (late.length || far(me)), key = on ? `${c.id} ${late}` : ""; if (key === (this.awaited?.key ?? "")) return;
    this.awaited?.e.remove(); this.awaited = null; if (!on) return; const who = late.flatMap((id, i) => [i ? " and " : null, this.called(this.live.guests.get(id))]).filter(Boolean);
    this.awaited = { key, e: el("div", { class: "asking", role: "status" }, el("span", {}, ...(late.length ? [...who, late.length > 1 ? " are still walking over. The ceremony begins when they're here." : " is still walking over. The ceremony begins when they're here."] : ["The ceremony begins when you're there."]))) }; this.captions.before(this.awaited.e);
  }

  // Whom the lake would have somebody new go to first (Lake.lively): for their first four minutes, till they've said anything or somebody has said something to them.
  // And again when they've spoken and nobody has answered (src/hello.js), which the lake says twice a minute for as long as it's so.
  firstOf() {
    const again = performance.now() - (this.live.alone ?? -Infinity) < 50_000; if (this.toyou.all.size || (again ? this.speaking.busy : this.spoke || !(performance.now() - this.ashoreAt < 240_000) || this.to)) return null;
    const G = this.guests.all, ok = id => { const g = G.get(id)?.g; return g && (!this.flies || ABOARD.has(g.place)) && !g.away && !g.still && !this.turned?.has(id) && g.place !== "ferry" && ![...this.live.ceremonies.values()].some(c => c.state === "under way" && c.people.includes(id)); }, id = ok(this.firstIs) && (!again || this.live.lively?.includes(this.firstIs)) ? this.firstIs : (this.live.lively ?? []).find(ok); this.firstIs = id; return id ? G.get(id) : null;
  }

  // Up on the tame crane's back (src/riding.js): whether they are, or are getting up on it; and going up.
  get riding() { const a = this.me?.act; return a?.on === "crane" && this.live.now() < a.until; }
  async rides() { const r = await this.do({ act: "ride" }, { quiet: true }); if (r.ok) /opens its wings/.test(r.text) ? this.heardOnly("The tame crane comes to you, gets down, and opens its wings. You're going up on its back. “Come down” is there all the way.") : this.note(r.text) /* it's over there, and they're on their way to it */; return r; }
  async offCrane() { const r = await this.do({ letgo: "yes" }, { quiet: true }); if (r.ok) this.heardOnly(told(r.text)); }
  /** Whether it's by them, and would: it isn't dancing with anybody else, nor on its way to somebody. */
  craneBy(m, up) {
    const x = this.live.floor, b = this.place.cranes?.userData?.tame, now = this.live.now(), D = this.guests.dance(); if (!this.live.rides || this.easy || this.riding || !b || !x || x.ride?.home > now || x.rested > now || nextFlight(now)?.lifts - now < 180_000 /* it won't (cant, src/riding.js) */ || this.place.apart || up && !x.away || Math.hypot(b.x - m.x, b.z - m.z) > (D.me ? 6 : 9) || Math.abs((b.y ?? 0) - m.y) > 2 || b.how === "flies" || b.how === "comes") return false;
    if (b.how === "dances" && !b.self && !(D.me && D.n < 3)) return false; return !(b.hails && b.hails !== this.live.me) && ![...this.live.ceremonies.values()].some(c => ["stage", "terrace"].includes(c.place) && ["gathering", "under way"].includes(c.state));
  }

  // In the dance, of the tame crane (src/crane.js): "ask" if it would come, "let" if it's there and theirs to let go, or nothing. It comes by itself to one
  // alone, and after a while to more. Asking is a press beside you; letting it go is under Do, where nobody does it by mistake.
  crane() {
    const D = this.guests.dance(), me = this.me, x = this.live.floor, tame = this.place.cranes?.userData?.tame; if (!D.me || !tame || me.act.since > this.live.now()) return null;
    if (x?.away || floorOf(me.act) !== "stage") { const now = this.live.now(), a = x?.away; if (a) return a.at === D.floor && a.out === undefined && now > a.there && D.n < 3 ? "let" : null; return comesTo(D.floor, me.place, D.n) && !(x?.hail?.back > now) && (tame.how === "about" || tame.self) && !this.place.apart ? "ask" : null; }
    if (x?.ring && x.ring.out === undefined || x?.how === "alone" && x.id === me.id) return D.n < 3 && ["comes", "dances"].includes(tame.how) ? "let" : null;
    return D.n < 8 && ![...this.live.ceremonies.values()].some(c => c.place === "stage" && ["gathering", "under way"].includes(c.state)) ? "ask" : null;
  }

  // Who you are here, at the foot on the right: your name, the five colours you have on, and what a press on it is for. A phone has no room for it: there it's a press on your figure, or the menu's first line.
  myself() {
    const g = this.me; if (!g || !this.guests.mine) return; const key = g.name + g.wearing; if (key === this.meKey) return; this.meKey = key;
    this.mebox.replaceChildren(aName(g.name), el("span", { class: "worn", "aria-hidden": "true" }, g.wearing.map(id => el("i", { style: `background:${dyeOf(id)}` }))), el("small", {}, "Your looks"));
  }

  // ---- things worth walking to ----

  // A small light over each thing by the lake that does something, while you're too far off to use it. Its name shows
  // under the pointer; a press walks you there.
  lights(slow) {
    const m = this.guests.mine, c = this.place.camera, on = m && !(atTable(this.me ?? {}) && supperAt(this.live.now()).on) /* they're having their supper */ && this.cam.mode === "self" && !this.sheet && !this.rite && !this.place.below && this.me?.act?.ring === undefined /* one lay over the words under a dancer's name, and a yes to them would have walked away */; this.around0.hidden = !on; if (!on) return;
    for (const x of THINGS) {
      if (x.id === "stage") continue; let t = this.sparks.get(x.id); if (!this.place.within(x.place) || this.flies && !ABOARD.has(x.place)) { if (t) t.e.hidden = true; continue; } const f = x.afloat ? this.place.ferry : x; if (x.afloat && !f?.at) { if (t) t.e.hidden = true; continue; }
      if (!t) { const say = x.what[0].toUpperCase() + x.what.slice(1), e = el("button", { type: "button", class: "spark", "aria-label": `Walk to ${x.what}`, onclick: () => this.do({ go: x.place }, { quiet: true }) }, el("span", {}, say)); this.around0.append(e); t = { e, p: this.place.camera.position.clone() }; this.sparks.set(x.id, t); }
      const y = floorAt(f.x, f.z) + (LIFT[x.id] ?? 1.9); t.p.set(f.x, y, f.z); const d = Math.hypot(m.x - f.x, m.z - f.z); if (slow) t.seen = d > x.r + 1 && d < 60 && Math.abs(m.y - y) < 9 && clearBetween(c.position, t.p) > 0.93;
      const q = t.p.clone().project(c), shown = t.seen && q.z < 1 && Math.abs(q.x) < 0.98 && Math.abs(q.y) < 0.9; t.e.hidden = !shown; if (shown) { t.e.style.transform = `translate(${((q.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px, ${((0.5 - q.y * 0.5) * innerHeight).toFixed(1)}px) translate(-50%, -50%)`; t.e.style.opacity = Math.min(1, (64 - d) / 25); }
    }
  }

  // Fainter ones over the small things that answer being touched, when they're a few steps off. A press takes you over and puts your
  // hand on it, and what's there is told as everything of the lake's is.
  small(slow, now) {
    const m = this.guests.mine, c = this.place.camera, on = m && this.cam.mode === "self" && !this.place.below && !this.sheet && !this.rite && this.me?.act?.ring === undefined, tame = this.place.cranes?.userData?.tame, ten = decade(now); this.felt ??= new Map(); this.motes ??= new Map();
    const S = this.sought; if (S && (performance.now() > S.till || this.me?.place !== S.t.place && performance.now() > S.from + 3000 /* the lake's answer is here before word that they've set off */)) this.sought = null; else if (S && on && this.me.place === S.t.place && !this.guests.lakeWalks && this.me.path.at(-1)[2] < now) { this.sought = null; this.reach(S.t); }
    const T = this.reaching; if (T) { const p = whereabouts(T, now, tame); if (!on || !p || performance.now() - T.t > 15_000) this.reaching = null; else if (!this.steer.goal || Math.hypot(p.x - m.x, p.z - m.z) < 1.3) { this.reaching = null; this.steer.goal = null; this.feel(T, ten); } }
    for (const t of TOUCH) {
      const p = on && !(t.thing === "bell" && !this.live.bell || ["little door", "peg"].includes(t.thing) && !this.live.supper) /* a lake from before it */ && this.place.within(t.place) && !(t.place === "moon-gate" && this.place.bloom?.group.visible) /* there's something better to look at in it */ && this.felt.get(t.place + t.thing) !== ten ? whereabouts(t, now, tame) : null; let o = this.motes.get(t); if (!p || Math.hypot(p.x - m.x, p.z - m.z) > 7.5 || !!t.up !== (m.y > 2.6 && (Math.hypot(m.x, m.z) < 16 || m.z < -80)) && !t.afloat) { if (o) o.e.hidden = true; continue; }
      if (!o) { const e = el("button", { type: "button", class: "spark mote", "aria-label": t.name, onclick: () => this.reach(t) }, el("span", {}, t.name)); this.around0.append(e); o = { e, p: c.position.clone() }; this.motes.set(t, o); }
      const far = Math.hypot(p.x - m.x, p.z - m.z); o.p.set(p.x, (t.afloat ? 0.3 : Math.max(0, floorAt(p.x, p.z, t.up ? m.y + 0.2 : m.y + 0.6))) + t.h, p.z); if (slow) o.seen = clearBetween(c.position, o.p) > 0.9;
      const q = o.p.clone().project(c), shown = o.seen && q.z < 1 && Math.abs(q.x) < 0.96 && Math.abs(q.y) < 0.86; o.e.hidden = !shown; if (shown) { o.e.style.transform = `translate(${((q.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px, ${((0.5 - q.y * 0.5) * innerHeight).toFixed(1)}px) translate(-50%, -50%)`; o.e.style.opacity = Math.min(1, (7.5 - far) / 1.5); o.e.classList.toggle("by", far < 2.6); }
    }
  }
  // To something there's to put a hand on, from wherever they are: the lake takes them to its place, and then it's a few steps.
  async toThing(place, thing) { const t = TOUCH.find(t => t.place === place && t.thing === thing); this.close(); if (this.me?.place !== place) { const r = await this.do({ go: place }); if (!r.ok) return; } this.sought = { t, from: performance.now(), till: performance.now() + 180_000 }; }
  reach(t) {
    const m = this.guests.mine, p = whereabouts(t, this.live.now(), this.place.cranes?.userData?.tame); if (!m || !p) return; if (t.afloat || t.up || this.me?.place === "ferry" || Math.hypot(p.x - m.x, p.z - m.z) < 1.5) return this.feel(t, decade(this.live.now()));
    this.reaching = { ...t, t: performance.now() }; this.steer.goal = [p.x, p.z, false, m.y + 0.3];
  }
  async feel(t, ten) { this.felt.set(t.place + t.thing, ten); const r = await this.do({ ...(this.me?.place !== t.place && !t.crane && { go: t.place }), touch: t.thing }, { quiet: t.thing === "bell" /* its panel says it, once it has rung */ }); if (!r.ok) this.felt.delete(t.place + t.thing); else felt(this, t); }

  // ---- each frame ----

  tell2(now) {
    if (this.steer.tug && this.riding) { this.steer.tug = false; this.note("You're on the tame crane's back. “Come down” brings it down with you, at once."); } if (this.steer.tug) { this.steer.tug = false; this.reaching = null; const who = this.me?.act?.with?.map(id => this.live.guests.get(id)).filter(Boolean) ?? [], rows = this.me?.act?.name === "row"; if (who.length || rows) { this.note(...(rows && this.me.act.since > this.live.now() ? ["You're on your way to the boat with ", aList(who.map(nameOf)), ". Go on, or press again, and you turn back."] : rows ? [...(who.length ? ["You're out in the boat with ", aList(who.map(nameOf))] : ["You're out in the boat"]), ". Press again, and you're over the side."] : ["You're hand in hand with ", aList(who.map(nameOf)), ". Go on, or press again, and you let go."])); this.inTow = this.air.lines.findLast(l => l.kind === "note"); } }
    if (this.inTow && !this.steer.inTow(this.me, now)) { this.air.end(this.inTow); this.inTow = null; } // so no longer
    this.root.classList.toggle("shown", this.cam.fk > 0.3);
    this.preview?.tell(now); this.sheet?.game?.tell?.(now); this.nametags(now); this.heading();
    const t = performance.now(), slow = t - (this.slow ?? 0) >= 400; this.lights(slow); this.small(slow, now); bowls(this); this.sleeves.follow(now); if (!slow) return; this.slow = t; this.flies = this.fliesNow(now); this.many(now); this.marks?.clear(); this.speaking.tell(); this.toyou.tell(); this.air.turn();
    if (this.hinted) this.hinted.hidden = !!(this.place.hallNow.flight || this.rite || this.riteSeen() || this.riding || this.me?.act?.ring !== undefined); // it steps aside for what's worth looking at, and what's said there
    if (this.hinted && (this.steer.gone > 5 || !this.guests.mine || this.me?.place !== "terrace" && this.me?.path.at(-1)[2] < now - 10_000 /* they get about by the buttons, and it lay over what was told in the arbour */)) { if (this.steer.gone > 5) try { localStorage.setItem("lake.walks", "1"); } catch { /* it says so again next time */ } this.air.clear("how"); this.hinted = null; } this.stick?.tell();
    if (this.steer.nowhere) { this.steer.nowhere = false; if (!(t - this.toldAboard < 20_000)) { this.toldAboard = t; this.note("You're in the boat till it gets there. Drag to look round."); } }
    const c = clock(now), key = c.of + c.season; if (key !== this.yearKey) { this.yearKey = key; this.year.replaceChildren(`Year ${c.of}`, el("small", {}, " · ", c.season[0].toUpperCase() + c.season.slice(1), " ", zh(SEASONS_ZH[c.season]))); }
    const old = this.me && this.guests.mine ? Math.floor(this.guests.age(this.me, now)) : null; if (old !== this.wasOld) { this.wasOld = old; this.aged.hidden = old === null; if (old !== null) this.aged.textContent = `You're ${old}`; }
    this.bit.style.transform = `scaleX(${(c.y % 1).toFixed(3)})`; const left = Math.ceil(c.next / 60000); this.turning.hidden = left > 3; this.flying(now); this.hush(now, t); this.calms(t); if (this.easy && this.upByNight) this.turning.hidden = true; if (left <= 3) this.turning.textContent = `The century turns in ${left} minute${left === 1 ? "" : "s"}`;
    if (this.sheet?.clear) this.makeRoom(); this.attend(); this.danced(); this.sleeves.tell(now); this.around(); this.gathering(); this.aloud.tell(); tellSteps(this); this.myself(); this.riteLines(now); this.unheard(now); this.listening.tell(); this.onway.tell(now); this.apart.tell(now); this.toward.tell(now); this.hearing.tell(); [this.near.childElementCount, this.toyou.all.size, this.live.me].forEach((on, i) => (this.heads[i].hidden = !on)); this.root.classList.toggle("seeing", !!this.riteSeen()); this.root.classList.toggle("attending", !!this.attending); const on = !!globalThis.lake?.opera?.state?.()?.playing && !(this.flies && !this.atPlay); if (on !== this.stageOn) { this.stageOn = on; this.stageB.hidden = !on; this.root.classList.toggle("staged", on); }
    if (this.live.me && t - (this.polled ?? t) > 25000) { this.polled = t; this.live.news(); } this.polled ??= t;
  }
  /** One on its way down to them. */
  comes(t) { if (t?.kind === "sky" && t.state === "sky" && t.falls && !t.falls.back && t.falls.to === this.live.me && this.came_ !== t.id) { this.came_ = t.id; this.caption({ en: "One of the paper lanterns is coming down out of the sky, to you", told: true, ms: 12000 }); } }
  // Whether there's a paper lantern to be had: on the hall, from a little before it goes up by night till it's nearly down (src/lanterns.js), one each.
  mayLight() { const now = this.live.now(), f = this.place.hallNow.flight ?? nextFlight(now); return f?.id === "turn" && now > f.lifts - 115_000 && now < f.lands - 25_000 && ABOARD.has(this.me?.place) && ![...this.live.traces.values()].some(t => t.kind === "sky" && t.by === this.live.me && t.t > f.lifts - 180_000); }
  /** Whether they're on the hall while it's up to see a century out. */
  get upByNight() { return this.place.side === "hall" && this.place.hallNow.up && this.place.hallNow.flight?.id === "turn" && !!this.guests.mine; }
  /** For whoever's listening to the page rather than looking: what somebody who sees needn't be told. */
  heardOnly(...said) { this.listening.say(...said); }
  // Up there, from the first stroke of the bell till the song's over, whatever's in front of it that can be pressed is faded to about a sixth, and what can't be is gone (style.css, .hushed), but for the year's own thin line, filling, so that nobody
  // thinks the picture has stopped. It's all still there to be pressed, and a press is only a press. Any touch, key or movement of the mouse has it back, for as long as they go on and twelve seconds more.
  // A question and what's said to them are never faded, and nothing is with a sheet open, or where Tab has got to.
  hush(now, t) {
    const f = this.upByNight && !this.easy && this.place.hallNow.flight, due = !!f && now >= f.still && now < f.turns + 62_000; if (!due) this.hushes = false;
    const busy = this.sheet || this.rite || this.attending || this.aiming || typing() || this.talk?.value || this.stick?.e.classList.contains("held") || this.root.classList.contains("bare") || !this.handed && !!this.root.querySelector(":focus-visible:not(.bar)"), on = due && !busy && t - (this.stirred ?? -1e9) > (this.hushes ? 12_000 : 2500);
    if (on !== !!this.hushed) { this.hushed = on; if (on) this.hushes = true; this.root.style.setProperty("--back", on || !due ? "2.4s" : ".35s"); this.root.classList.toggle("hushed", on); }
  }
  stirs() { this.stirred = performance.now(); if (this.live.me && !(this.stirred - this.toldStirs < 50_000)) { this.toldStirs = this.stirred; this.live.send({ type: "stirs" }); } /* that there's somebody at the page still, and nothing of what they did (Lake.stirring) */ if (this.hushed) this.hush(this.live.now(), this.stirred); }
  /** Whether they've sat down before the opera, or are in it: the wedding in the boat goes on till twenty seconds before the hall lifts, and they'd lost its words two minutes before. */
  get atPlay() { return ["sit", "opera"].includes(this.me?.act?.name); }
  /** Whether they're on the hall as it's about to go up by day, or while it's up, till the sleeper has shut their eyes again. Nothing's offered then that would take them off it, but for the way down, and nothing the page can keep for later lies over it */
  fliesNow(now) { const f = this.place.hallNow.flight ?? nextFlight(now); return f?.id === "summer" && now > f.lifts - 120_000 && now < f.leaves + 5000 && !!this.guests.mine?.aboard && this.me?.place !== "ferry" && !this.rite && !this.riding /* coming down on the crane, a moment yet */; }
  // The hall's flight, a line at a time as each part of it comes, and before it how long there is.
  flying(now) {
    const h = hallAt(now), f = h.flight, next = f && !h.up ? f : nextFlight(now), left = next ? Math.ceil((next.lifts - now) / 60000) : 99; if (left <= 3 && next.lifts > now) { this.turning.hidden = false; this.turning.textContent = this.flies && !this.easy ? left === 1 ? "Stay here: the hall flies within a minute" : `Stay here: the hall flies in ${left} minutes` : left === 1 ? "The hall flies in less than a minute" : `The hall flies in ${left} minutes`; }
    const night = f?.id === "turn", at = !f ? null : (night ? ["stirs", "lifts", "lit", "face", "still", "turns", "sinks", "lands"] : ["stirs", "lifts", "face", "leaves", "sinks", "lands"]).findLast(k => now >= (k === "lit" ? f.lifts + 15_000 : f[k] + (k === "face" ? 3500 : 0))), on = this.place.side === "hall"; if (at === this.flown) return; const first = this.flown === undefined; this.flown = at; if (first || !at || !this.root.isConnected || this.rite) return;
    if (night && ["lit", "face", "still", "turns", "sinks"].includes(at)) { const en = { lit: on && this.mayLight() && !this.easy ? "There are paper lanterns to light. They go up when the century turns" : null, face: on ? "The sleeper doesn't wake. The lamplight goes over their face" : "The hall goes by the sleeper, who doesn't wake", still: on ? this.easy ? "The hall has stopped for a while, above the clouds" : "The hall has stopped, over the clouds. The great bell will strike ten" : "The hall has stopped, high over the lake. The great bell will strike ten", sinks: on ? "Down through the cloud, to the morning" : "The hall is coming down" }[at]; if (en && at === "sinks" && on) this.heardOnly(en); /* it's still being sung to */ else if (en) this.caption({ en, told: true, ms: 7000 }); return; }
    const en = { stirs: "The water round the terrace is shivering", lifts: on ? "The hall has left the lake, and you with it" : "The hall has left the lake", face: "The sleeper has opened their eyes", leaves: on ? "The sleeper nods to you, and shuts one eye" : null, sinks: on ? "The lake is coming up to meet you" : "The hall is coming down", lands: "The hall is back where it was" }[at]; if (en) this.caption({ en, told: true, ms: 7000 });
  }
  heading() {
    const e = this.place.camera.matrixWorld.elements, a = Math.atan2(-e[8], e[10]) - (this.place.apart && this.place.side === "hall" ? this.place.hallNow.turn : 0); // where it looks, 0 north, turning east
    this.points.forEach((p, i) => { const d = Math.atan2(Math.sin(i * Math.PI / 2 - a), Math.cos(i * Math.PI / 2 - a)); p.style.transform = `translateX(-50%) translateX(${(d * 92).toFixed(1)}px)`; p.style.opacity = Math.abs(d) < 1.7 ? 1 : 0; });
  }
  // Somebody new sees which one they are: "You" over their own head, and what a press on it is for, for as long as the line on walking has to be there.
  get fresh() { return !!this.hinted && this.steer.gone <= 5 && performance.now() - this.since < 30_000 && this.cam.mode === "self" && !this.sheet && !this.rite; }
  nametags(now) {
    const fresh = this.fresh, alone = this.sheet?.kind === "met"; /* nobody's name lies over whoever's being met */
    const c = this.place.camera, W = innerWidth, H = innerHeight, near = [], close = this.cam.mode === "watch" && this.cam.view?.how === "beside";
    for (const b of this.guests.all.values()) { const mine = b.g.id === this.live.me; if (mine && !b.g.wish && !fresh && (this.over !== b.g.id || this.sheet) || close || b.through && this.cam.mode === "watch") continue; const h = !alone && this.guests.head(b.g.id); if (!h) continue; const d = h.distanceTo(c.position); if (d > 42 || this.place.below && h.y > -0.4 /* they're over the water, and we're not */) continue; h.y += 0.26 + d * 0.006; const p = h.clone().project(c); if (p.z > 1 || Math.abs(p.x) > 1.05 || Math.abs(p.y) > 1.1) continue; near.push([d, b, (p.x * 0.5 + 0.5) * W, (0.5 - p.y * 0.5) * H]); }
    const rank = ([d, b]) => d + (b.g.away && b.g.act?.ring === undefined ? 30 : 0) - (b.g.id === this.live.me ? (fresh ? 200 : -40) : b.g.id === this.to ? 90 : b.g.wish ? 6 : 0) - (this.sleeves.under.has(b.g.id) ? 50 : 0) - (this.air.speaks(b.g.id) ? 60 : b.talking > now ? 6 : 0); near.sort((a, b) => rank(a) - rank(b)); const taken = [], seen = new Set();
    for (const [d, b, x, y] of near.slice(0, 18)) {
      const g = b.g; let t = this.tags.get(g.id); const under = g.away && g.act?.ring === undefined ? g.kind === "agent" && (d < 9 || g.id === this.to) ? "Hears you when it next looks" : "Away" : g.life > 1 ? "Another life" : null, mine = g.id === this.live.me, is = !mine && SAYS[g.kind], own = mine && (fresh || this.over === g.id), told = !mine && this.mark(g), does = !mine && this.sleeves.under.get(g.id)?.[0], key = [g.name, g.name2, under, is, own, told, does, wishOf(g)?.says].join("|");
      if (t?.key !== key) { t?.e.remove(); const e = el("div", { class: own || does ? "nm own" : "nm" }, slip(this, g, mine), mine ? el("b", {}, "You") : el("b", {}, under ? fullName(g) : aName(g.name), told && el("bdi", {}, mark(told)), does && is && el("small", {}, is)), mine ? own && el("small", {}, "Your looks") : does ? el("small", {}, does) : under ? el("small", {}, under) : g.name2 && el("small", {}, aName(g.name2)), is && !does && el("small", {}, is)); this.names.append(e); t = { e, key, w: e.offsetWidth, h: e.offsetHeight }; this.tags.set(g.id, t); }
      const k = Math.max(0.8, Math.min(1, 1.12 - d * 0.012)), w = t.w * k, h = t.h * k, X = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, x)), over = Y => Y < 104 && Math.abs(X - W * (small() ? 0.67 : 0.5)) < 150 || taken.some(q => Math.abs(q[0] - X) < (q[2] + w) / 2 && Math.abs(q[1] - Y) < (q[3] + h) / 2); let Y = Math.max(h + 6, y), hit = over(Y); if (hit && wishOf(g)) for (const up of [30, 60, 90, 130]) if (Y - up > h + 6 && !over(Y - up)) { Y -= up; hit = false; break; }      // a wish finds itself room
      seen.add(g.id); t.e.style.opacity = hit ? 0 : Math.min(1, (42 - d) / 8); t.e.classList.toggle("covered", hit); t.e.classList.toggle("speaking", this.air.speaks(g.id)); t.e.classList.toggle("to", g.id === this.to); t.e.classList.toggle("over", g.id === this.over); t.at = hit ? null : [X, Y, w, h]; t.e.style.transform = `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px) translate(-50%, -100%) scale(${k.toFixed(3)})`; if (!hit) taken.push([X, Y, w, h]);
    }
    for (const [id, t] of this.tags) if (!seen.has(id)) { t.at = null; if (this.guests.all.has(id)) { t.e.style.opacity = 0; t.e.classList.add("covered"); } else { t.e.remove(); this.tags.delete(id); } }
  }
  /** Whose name is there on the screen, for a press on it. */
  named(x, y) { if (this.aiming) return null; /* they aren't shown */ for (const [id, t] of this.tags) if (t.at && +t.e.style.opacity > 0.3 && Math.abs(x - t.at[0]) < t.at[2] / 2 + 5 && y > t.at[1] - t.at[3] - 5 && y < t.at[1] + 5) return this.guests.all.get(id) ?? null; return null; }
  /** What's written under somebody's name, for a press on it: what it does, or null. A thumb's height, down over the top of their head. */
  under(x, y) { if (this.aiming || this.hushed || this.sheet?.unworn) return null; let best = null, near = 10; for (const [id, t] of this.tags) { const f = t.at && this.sleeves.under.get(id)?.[1], off = f && Math.abs(x - t.at[0]) - t.at[2] / 2; if (f && off < near && y > t.at[1] - t.at[3] / 2 - 2 && y < t.at[1] + 18) { near = off; best = f; } } return best; }
  // While a ceremony is being held, each moment of it is captioned for everyone looking on.
  riteLines(now) {
    const r = this.riteSeen(), s = r?.steps?.filter(s => s.text && s.t <= now && s.t + Math.max(s.ms ?? 0, 5000) > now).pop(), key = s ? r.id + s.t : ""; if (key === this.riteKey) return; this.riteKey = key; if (!s) return;
    const who = s.do === "words" ? (s.who ?? []).map(id => r.names?.[id]?.name ?? r.names?.[id] ?? nameOf(this.live.guests.get(id))) : null; this.caption({ who: who?.length && aList(who), en: who ? theirWords(s.text) : tongue.told?.(s.text) ?? s.text, told: !who, others: ![...r.people ?? [], r.led?.id ?? r.led].includes(this.live.me) /* and not by this.rite, which a page opened again in the middle of it hasn't got */, ms: Math.max(5000, (s.ms ?? 0) - 600) });
  }
  placeName(id) { return PLACES.find(p => p.id === id)?.name ?? id; }
}
export { HAN };
