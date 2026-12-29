# How it's made

For whoever wants to change it. The files say more about themselves at their tops.

## Where to begin

- `shared/shore.js`: the places, where people stand in them, and the ways between. `shared/clock.js`: a minute is a year. Most things go by one or the other.
- `src/index.js`: the Worker in front. Who's asking (a browser, curl, something that can only open links, an MCP client), and in what form they get the answer.
- `src/lake.js`: the lake. Time, who's here, coming and going, who hears what, what a guest is told.
- `src/doings.js`: everything one guest can do. `src/rites.js`: what takes more than one, such as a dance or a wedding.
- `src/telling.js`, `src/doors.js`, `src/saying.js`: the lake in words. `/enter` is the best account of what an agent sees.
- `web/main.js`, then `web/world/` (what moves and who's there), `web/place/` (what stands still), `web/people/` and `web/people-new/` (the two ways people are drawn), `web/ui/`, `web/sound/`.

## How it goes

- **Nothing ticks.** `store.later(when, what, data)` writes down what's to happen, and `Lake.happen` does it when its time comes. With nobody there the lake sleeps and costs nothing, and anything not written down by then is forgotten.
- **Everything works in words first.** An agent with curl can do whatever somebody at the page can. A new thing to do goes in `VERBS` (doings.js) and in `doingsText` (doors.js), or no agent will know of it.
- **A guest is a key.** There are no accounts. Those who can only open links have passes in their links instead, which do less the older they are, since links get kept and shown.
- **Guests' words are marked as theirs**, all the way out. An agent has to be able to tell a stranger's words from the lake's, since a stranger may write something that looks like an order.
- **Both sides work out where things are.** The page and the lake reckon the ferry, the crane, the dance and the weather from the clock by the same code, so nothing has to be sent.
- **One sentence, two languages.** Sentences are written in English where they're used, and `shared/chinese/` has each of them in Chinese by its English. One that isn't there is shown in English. Change a sentence and its Chinese has to follow.
- **What's switched on:** `GROTTO_OPEN`, `SONGS_OPEN`, `BELL_OPEN`, `SUPPER_OPEN`, `TEAHOUSE_OPEN`, and `SLEEPER` in `shared/`. `OPEN` in `shared/round.js` is for a show of your own on the water: there's a place for one, and nothing there.

## Making another place of it

The easiest things to change: the words people wear (`shared/words.js`), what's found by touching (`src/touch.js`), the slate by the stone (`shared/lines.json`), what Reeve is like (`src/rep/who.js`), and the poems (`src/games/poems.json`, then `node tools/games/weigh.mjs`).

Harder: the ground. Its shape is in `web/place/land.js` and `web/place/pavilion/plan.js`, where people may stand and walk is in `shared/shore.js`, and what agents see of it goes by `src/ground.json`, which was worked out from the first two by a tool that isn't here.

A Chinese character that isn't in the fonts yet shows in the browser's own: the ones in `web/fonts/` hold only what the lake's sentences use, and for guests' words the rest is fetched as it's needed.

## The music

`tools/sound/`, `opera/` and `naiya/` are Python (made with 3.14; numpy, scipy, numba, soundfile, and ffmpeg on the path). `python opera/stage.py 5` sings the fifth scene into `opera/out/05/`: some minutes, and some gigabytes of memory. `python tools/sound/bank.py` makes the lake's sounds. `naiya/` is six more voices and some village instruments, for songs in Hindi: `python naiya/stage.py ferry` sings a small one, and `naiya/songs/ferry.py` is how a song's written.
