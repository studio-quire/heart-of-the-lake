// What a face can say. Each is a few of the pose's face slots (rig.js); what isn't named stays as the act has it.
//   me.feel("shy")            until told otherwise;  me.feel(null) goes back to showing what they're doing
//   me.feel("moved", {much, seconds})
// Left alone, people show what they'd feel: see `usual`. The mover mixes it over the act's own face and leaves kisses
// and blinks to themselves (moves/mover.js, `expression`). (Claude Opus 5.6, 2026-12-24.)
import { chance } from "../../shared/clock.js";
import { clamp, lerp, smooth } from "./maths.js";

export const FEELINGS = {
  calm:      { smile: 0.14, glad: 0.05 },
  glad:      { smile: 0.62, glad: 0.55, blush: 0.25, brows: 0.6 },
  laughing:  { smile: 0.95, glad: 1, open: 0.52, blush: 0.45, brows: 1.0, lids: 0.1 },
  shy:       { smile: 0.36, glad: 0.15, blush: 1, lids: 0.66, gx: -1.6, gy: -1.7, inner: 0.35 },
  moved:     { smile: 0.34, wet: 1, inner: 1, blush: 0.55, brows: 0.4, glad: 0.1 },
  tender:    { smile: 0.42, glad: 0.32, inner: 0.45, blush: 0.4, lids: 0.86 },
  listening: { smile: 0.26, glad: 0.12, brows: 0.9, inner: 0.15 },
  thinking:  { smile: 0.06, brows: 0.5, gx: 1.5, gy: 1.9, inner: 0.2 },
  surprised: { open: 0.30, round: 0.7, brows: 2, smile: 0.2, blush: 0.3 },
  sad:       { smile: -0.42, inner: 1, lids: 0.76, gy: -1.1, wet: 0.5 },
  singing:   { inner: 0.45, brows: 1.1, blush: 0.25, lids: 0.86, glad: 0.1 },
  asleep:    { lids: 0, smile: 0.2, brows: -0.2 },
};

const WITH = { hands: "tender", embrace: "tender", vow: "moved", ring: "moved", round: "moved", gift: "glad", offer: "shy", lapse: "sad", sendoff: "moved", release: "moved", flowers: "sad", bow: "calm",
  wave: "glad", cheer: "laughing", clap: "glad", dance: "glad", lift: "laughing", fly: "glad", jump: "laughing", swim: "glad", listen: "listening", drink: "glad", pour: "calm", sing: "singing", write: "thinking" };
/** What they'd feel at what they're doing: by the act, and now and then somebody's own way of taking it. */
function usual(c) {
  const name = c.act?.name, mood = WITH[name] ?? (c.partner ? "tender" : null); if (!mood) return null;
  const own = chance(7, c.seed ?? 0); if (mood === "moved" && own < 0.3) return "tender"; if (mood === "tender" && own > 0.8) return "shy"; if (mood === "glad" && own > 0.75) return "tender";
  return mood;
}

/** Gives somebody their feelings: `feel` to say one, `expression` for the mover to ask each frame. */
export function feelings(me) {
  const EASE = 0.9; let from = null, now = null, since = -1e9;
  me.feel = (name, { much = 1, seconds = null, since: began = null } = {}) => { if (name !== null && !FEELINGS[name]) throw Error("no such feeling: " + name); from = now; now = name === null ? null : { name, much, seconds, at: null }; since = began; if (now) now.at = began; };
  me.expression = (t, c) => {
    if (since === null) { since = t; if (now) now.at = t; } // since: when it began, on the same clock as update, so a photograph finds the same face
    const w = smooth(0, EASE, t - since), left = now && now.seconds !== null ? 1 - smooth(now.seconds - EASE, now.seconds, t - now.at) : 1;
    const mood = usual(c), base = mood && { ...FEELINGS[mood] }, tau = c.tau ?? 9, k = 0.62 * smooth(0.2, 1.8, tau) * lerp(0.75, 1, 0.5 + 0.5 * Math.sin(t * 0.37 + (c.seed ?? 0)));
    // Talking and singing keep their own mouths; the feeling only colours them.
    if (base && (c.act?.name === "sing" || c.act?.name === "perform" || c.act?.name === "talk")) { delete base.open; delete base.smile; }
    const said = (f) => f && { face: FEELINGS[f.name], much: f.much };
    const a = said(from), b = said(now), much = clamp((a ? a.much * (1 - w) : 0) + (b ? b.much * w * left : 0));
    if (much <= 0.001) return base && { face: base, much: k };
    const face = {}, add = (f, m) => { for (const s in f) { const e = (face[s] ??= { v: 0, w: 0 }); e.v += f[s] * m; e.w += m; } };
    if (a) add(a.face, a.much * (1 - w)); if (b) add(b.face, b.much * w * left); if (base) add(base, k * (1 - much));
    return { face: Object.fromEntries(Object.entries(face).map(([s, e]) => [s, e.v / Math.max(1e-6, e.w)])), much: clamp(much + (base ? k * (1 - much) : 0)) };
  };
}
