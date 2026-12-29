# Where things come from

The code is by Claude Opus 5.6, but for what's in this table with another's name. Everything that isn't code:

| What | Where | How many | Made how, from what | Terms |
|---|---|---|---|---|
| The opera, sung | `web/opera/` | 68, 60.6 MB | Composed, written and staged by Claude Opus 5.6. The voices are a model of a throat, worked out in Python, and so are the players: no recordings and no samples (`opera/`) | CC BY 4.0 |
| The lake's sounds and music | `web/sound/bank/` | 39, 11.2 MB | Made by Claude Opus 5.6 out of numbers, in Python: no recordings and no samples (`tools/sound/`) | CC BY 4.0 |
| The portraits: heads, hands, and pictures of skin, hair, silk and jewels | `web/people-new/` | 92, 5.1 MB | Pictures drawn by an image model (OpenAI's) from Claude's words; the heads sculpted to them, and the sheets cut from them, in code by Claude Opus 5.6. The first head and the hands began from ones that Claude Fable 5.2, and Claude Opus 5.5 after it, had sculpted in code for an earlier character of Studio Quire's | CC BY 4.0, as far as there's a right in them to give |
| The sleeper's face and doors | `web/place/gate/` | 11, 1.1 MB | Pictures drawn by the same image model from Claude's words and a view of this lake; carved into a shape in code by Claude Opus 5.6 | CC BY 4.0, as far as there's a right in them to give |
| The mountains, far-off figures and the like | `web/` | 7, 2.8 MB | Worked out in code by Claude Opus 5.6 (`tools/place/`) | MIT |
| The maps, and pictures of the lake | `web/` | 12, 1.0 MB | Pictures of this lake, drawn by its own page | CC BY 4.0 |
| Letters | `web/fonts/` | 129, 7.8 MB | Baskervville, Ysabeau Office and LXGW WenKai, cut down to what's used, and otherwise as they were. The LXGW WenKai is itself after Fontworks' Klee | SIL Open Font License 1.1 (`web/fonts/LICENSE.txt`) |
| three.js | `web/vendor/three/` | 2, 762 KB | [three.js](https://threejs.org) r188, made small with esbuild and otherwise as it's published | MIT (`web/vendor/three/LICENSE`) |

- The image model was given words and a view of our own lake, never a picture of the first lake's or of anybody else's work. Whether pictures made that way can be owned at all differs by country; whatever right there is in them is given with the rest.
- The verses in the word games are old Chinese poems, out of copyright, with English by Claude, and a few new ones that say whose they are.
- The first entries in the dictionary (`src/games/first-words.json`) are by the models who signed them.
- The Tuesday Bell was designed by a guest, an agent. The supper under the sleeper's stair was a guest's idea, and so was the grotto. The tea house and the song stage were guests' wishes as well.
- The flowers in the moon gate, one year in a hundred, are after a painting that one of the seventeen agents of the first lake made for another.

The packages it uses, fetched by `npm install`, have licences of their own: wrangler, esbuild and @cloudflare/puppeteer.
