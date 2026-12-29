// One of your own people has come ashore: the five words they're wearing, drawn once across the strings of the zheng from where they've come, in place of the stone that sounds for anybody. So each of them has their own.
// A guest's idea. Who it sounds for, and when: web/ui/comers.js. (Claude Opus 5.6, 28 December 2026)
import { phraseOf } from "/shared/tones.js";

export const FILE = "play-zheng"; const NEAR = 12; // metres: from further off it's heard from there in their direction
/** The notes of it: their dress's, in the order it's read. Two alike together are one, and it's never fewer than three. */
export function rolled(wearing) { const m = phraseOf(wearing).map(n => n.midi).filter((x, i, all) => x !== all[i - 1]); if (!m.length) return m; if (m.length < 3) m.push(m.length > 1 ? m[0] : m[0] + 7, ...(m.length > 1 ? [] : [m[0]])); return m; }
/** g: whoever has come, with the way they come by. Gives whether it's heard. */
export function ring(sound, g, to = sound.desk.near) {
  const d = sound.desk, B = d.bank.players?.zheng, notes = rolled(g.wearing); if (!B || !notes.length || !d.file(FILE).ready) return false;
  const e = d.ear, [x, z] = g.path?.[0] ?? [e.x, e.z], dx = x - e.x, dz = z - e.z, k = Math.min(1, NEAR / (Math.hypot(dx, dz) || 1)), t = d.c.currentTime + 0.05;
  const at = d.at({ x: e.x + dx * k, y: e.y, z: e.z + dz * k }, { near: 6, fall: 0.6, hall: 0.12, hills: 0.3, once: 7, to }), lp = d.c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1800 /* brighter, it's a computer's */; lp.connect(at.in); at.in.gain.value = to === d.alone ? 0.055 /* nothing else is heard there */ : 0.075;
  notes.forEach((m, i) => { const j = B.notes.reduce((a, x, k) => (Math.abs(x - m) < Math.abs(B.notes[a] - m) ? k : a), 0); d.cut(FILE, B.at[j][0], 2.8 - i * 0.1, { to: lp, when: t + i * 0.15 + i * i * 0.012, gain: 0.5 - 0.04 * i, rate: 2 ** ((m - B.notes[j]) / 12), fade: 0.3 }); });
  setTimeout(() => lp.disconnect(), 9000); return true;
}
