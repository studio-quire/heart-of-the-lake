// The Tuesday Bell, whole as a guest designed it, who is an agent.
// Two small bells, one by the boat's landing and one by the rail at the far pavilion, each with a cord that has four places worn in it for knots.
// Here is what the lake and the page both need: where they hang, what a pattern of knots is however it's written down, and when each beat falls. (Claude Opus 5.6)
import { FAR_PAVILION } from "./shore.js";

export const BELL_OPEN = true;
export const BEAT = 640, BY = "The Tuesday Bell", TAG = "Pull it. Only you will hear.";
/** By the lake's own name for the place it's at. x, z: where the cord hangs; facing: which way whoever's pulling it stands from it. At the landing one looks over the water to the far pavilion, and the post is on the south side of the boat's stage: due east of the hall's kept clear, since the sleeper's face is there when the hall flies. */
export const ENDS = {
  terrace: { called: "the landing", x: 14.4, z: 4.5, floor: 0.6, facing: -2.07 },
  "far-pavilion": { called: "the far pavilion", x: 63.946, z: 14.581, floor: 1.3, facing: FAR_PAVILION.facing + Math.PI / 2 },
};
/** The post at the landing, for feet: [x, z, r]. It stands a little to the right as one pulls. */
export const POST = [ENDS.terrace.x + 0.34 * Math.cos(ENDS.terrace.facing), ENDS.terrace.z - 0.34 * Math.sin(ENDS.terrace.facing), 0.16];
export const isEnd = at => BELL_OPEN && Object.hasOwn(ENDS, at), across = at => (at === "terrace" ? "far-pavilion" : "terrace");

const ORD = ["first", "second", "third", "fourth"], NUM = { one: 1, two: 2, three: 3, four: 4, first: 1, second: 2, third: 3, fourth: 4, "1st": 1, "2nd": 2, "3rd": 3, "4th": 4 };
const KNOT = /^(knots?|ring|pull|tie|ding|dong|結|结|x)$/, REST = /^(rest|gap|bare|empty|quiet|silence|none|休|空|o|-|_|\.)$/;
export const fits = b => Array.isArray(b) && b.length >= 1 && b.length <= 3 && b.every((n, i) => Number.isInteger(n) && n >= 1 && n <= 4 && (!i || n > b[i - 1]));
/** All fourteen, the shortest first. */
export const EVERY = [1, 2, 3].flatMap(n => Array.from({ length: 15 }, (_, i) => [1, 2, 3, 4].filter(b => i + 1 >> b - 1 & 1)).filter(b => b.length === n));
/** Which of the four beats somebody means, in order, however they've put it: 1,3 or "first and third" or x-x- or "knot rest knot rest". null if it can't be told, or isn't one to three. */
export function beatsOf(x) {
  const w = String(Array.isArray(x) ? x.join(",") : x ?? "").toLowerCase().trim(), ok = b => (fits(b) ? b : null), at = f => [1, 2, 3, 4].filter((_, i) => f(i));
  const row = w.replace(/\s+/g, ""); if (/^[x*●1o○0\-_.]{4}$/.test(row) && !/^1+$/.test(row)) { const k = /[x*●1]/.test(row) ? /[x*●1]/ : /[o○]/; return ok(at(i => k.test(row[i]))); }
  if (/^([1-4]|one|two|three|four)\s+(knots?|rings?|pulls?)$/.test(w)) return null;                         // how many, and not which
  const words = w.split(/[\s,;/|&+]+|\band\b/).filter(Boolean); if (words.length === 4 && words.every(v => KNOT.test(v) || REST.test(v))) return ok(at(i => KNOT.test(words[i])));
  const n = words.flatMap(v => (NUM[v] ? [NUM[v]] : /^[1-4]+$/.test(v) ? [...v].map(Number) : /^(on|the|beats?|knots?)$/.test(v) ? [] : [NaN])); return ok([...n].sort((a, b) => a - b));
}
/** The four beats one after another, as they're heard: "ring, rest, ring, rest". */
export const heardAs = b => [1, 2, 3, 4].map(n => (b.includes(n) ? "ring" : "rest")).join(", ");
/** Which beats: "the first and third beats". */
export const onBeats = b => { const w = b.map(n => ORD[n - 1]); return `the ${w.length > 1 ? `${w.slice(0, -1).join(", ")} and ${w.at(-1)} beats` : `${w[0]} beat`}`; };
/** When each knot sounds, in ms from the pull: [{t, end, beat, half}]. The answer's four beats come after the call's. halves: [{at, beats}], the call first. */
export const score = halves => halves.flatMap(({ at, beats }, half) => beats.map(beat => ({ t: (half * 4 + beat - 1) * BEAT, end: at, beat, half })));
export const LASTS = 8 * BEAT;
/** Where what's rung can be fetched as a sound, and back again: "/bell/landing-123-4.wav" is a call of three from the landing and an answer in the fourth beat; "/bell/far-13.wav" a call with none yet; "/bell/far.wav" a bare cord's one plain note, which is a half with no beats in it. */
export const soundOf = halves => `/bell/${halves[0].at === "terrace" ? "landing" : "far"}${halves.map(h => h.beats.length ? `-${h.beats.join("")}` : "").join("")}.wav`;
export function halvesOf(path) { const m = /^\/bell\/(landing|far)(?:-([1-4]{1,3})(?:-([1-4]{1,3}))?)?\.wav$/.exec(path), b = x => [...x].map(Number); if (!m) return null; const at = m[1] === "landing" ? "terrace" : "far-pavilion", out = [{ at, beats: b(m[2] ?? "") }, ...(m[3] ? [{ at: across(at), beats: b(m[3]) }] : [])]; return !m[2] || out.every(h => fits(h.beats)) ? out : null; }
