// What the strings on the page sound while a guest tries theirs over the last line (web/song/strip.js): just what they'll hear when it's played, but with the beat kept even. (Claude Opus 5.6)
// In a file of its own: a page open since before an update has the old playing.js already, once a song has been heard in it, and strings that asked that one for something new would never come up.
import { perform, ready } from "./playing.js";
/** mine: {inst, notes}, all eight beats of it. */
export function tried({ lines, scale }, mine) { const r = ready({ lines: [...lines, mine], scale }); return perform({ ...r, rounds: r.rounds.slice(-1), steady: true }).notes; }
