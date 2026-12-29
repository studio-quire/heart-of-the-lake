// The two bells of the Tuesday Bell as sound, made from nothing: for the page as somebody pulls (web/sound/bell.js), and as a file for a guest who can listen to one and not to the page
// (/bell/landing-123-4.wav, src/index.js), which is the same. (Claude Opus 5.6.)
// A few clean partials, the same each time and with no air round them, sound like a phone's chime. A real small bell (a ship's bell, a fire bell, one of fifteen centimetres) is
// mostly over 2 kHz: its lowest note is some 700 to 1100 Hz, and faint; the loud ones are two to four times that; and the stroke itself is a clank round 5 kHz, gone in a twentieth of a second.
// So it's done as a bell does it: one body, whose notes stay the same however it's struck, and a clapper that pushes on it, longer and softer or shorter and harder, chatters, takes some of the ringing away as it lands, and comes back for another touch.
import { score, LASTS } from "./bell.js";

const rng = seed => { let s = (seed * 2654435761 >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }, between = (r, a, b) => a + (b - a) * r();
// A body's notes, [how high, in Hz; how loud; seconds till it's a thousandth; how far apart its two halves are, in Hz: no old casting's quite round, so each note is two that beat]. The first is the landing's; the far one is lower and thicker, and dies sooner.
const BRONZE = [[702, .16, 4.2, .7], [1391, .55, 2.9, 1.3], [1668, .20, 1.9, 2.1], [2113, .42, 1.5, 1.7], [2377, .75, 2.3, 1.1], [3302, .34, 1.0, 3.7], [3469, .62, 1.2, 2.3], [3718, .36, .8, 4.4], [4390, .30, .7, 3.1], [4903, .50, .75, 5.2], [5117, .42, .5, 2.7], [5890, .36, .5, 6.1], [6442, .40, .45, 4.3], [6873, .28, .34, 7.2], [7610, .30, .3, 5.0], [8290, .22, .22, 8.1], [9130, .2, .16, 9]];
const TWIN = [[431, .26, 2.6, .5], [842, .56, 2.2, 1.4], [1013, .36, 1.6, 2.6], [1118, .20, .9, 3.1], [1291, .46, 1.2, 2.2], [1447, .50, 1.6, 1.8], [1733, .30, .8, 3.4], [2006, .46, .9, 2.6], [2113, .50, 1.0, 3.9], [2388, .28, .5, 5], [2671, .46, .7, 3.0], [2987, .46, .6, 5.4], [3305, .30, .4, 6], [3512, .42, .45, 4], [4130, .38, .32, 7], [4620, .3, .25, 6], [5240, .24, .2, 8]];
const WOOD = [[323, .22, .042, 0], [487, .3, .036, 0], [655, .42, .032, 0], [790, .45, .028, 0], [1010, .45, .024, 0], [1297, .5, .019, 0], [1610, .5, .016, 0], [1985, .45, .013, 0], [2440, .42, .011, 0], [3050, .36, .009, 0], [3820, .28, .007, 0]];          // the far one's clapper, and the beam it hangs from: no note of its own to speak of

/** What pushes on a body: touches, [{at, loud, long (seconds it's in contact)}], into out. Each body's notes go on from one touch to the next. */
function body(out, rate, notes, touches, r, { gain, takes = 0.4 }) {
  const list = touches.map(t => ({ ...t, i: Math.max(0, Math.round(t.at * rate)), n: Math.max(2, Math.round(t.long * rate)) })).sort((a, b) => a.i - b.i);
  for (const [f0, loud, falls, apart] of notes) for (const [f, part] of apart ? [[f0 - apart / 2, between(r, .5, .7)], [f0 + apart / 2, between(r, .3, .5)]] : [[f0, 1]]) {
    if (f > rate * 0.45) continue; const w = 2 * Math.PI * f / rate, k = Math.exp(-6.9 / (falls * rate)), a = 2 * Math.cos(w) * k, b = -k * k; let y1 = 0, y2 = 0;
    list.forEach((t, at) => {
      const to = Math.min(out.length, list[at + 1]?.i ?? out.length), g = loud * part * gain * t.loud * between(r, .7, 1.25) * Math.sin(w) * 2 / t.n, keep = 1 - takes * t.loud * Math.min(1, f / 3000); y1 *= keep; y2 *= keep;           // always nearly the same place on the rim
      for (let i = t.i; i < to; i++) { const s = i - t.i; let y = a * y1 + b * y2; if (s < t.n) y += g * (0.5 - 0.5 * Math.cos(6.283185 * (s + 0.5) / t.n)); else if (!(s & 1023) && Math.abs(y1) + Math.abs(y2) < 1e-6) { y1 = y2 = 0; break; } y2 = y1; y1 = y; out[i] += y; }
    });
  }
}
// Noise between two heights, dying in `falls` seconds.
function rush(out, at, rate, r, { loud, falls, lo, hi, rise = 0.001 }) { const a = 1 - Math.exp(-2 * Math.PI * hi / rate), b = 1 - Math.exp(-2 * Math.PI * lo / rate), n = Math.min(out.length - at, Math.ceil(falls * 6 * rate)); let x = 0, y = 0; for (let i = 0; i < n; i++) { x += (r() * 2 - 1 - x) * a; y += (x - y) * b; const t = i / rate; out[at + i] += (x - y) * loud * Math.min(1, t / rise) * Math.exp(-t / falls); } }

/** One end's strokes, whole. when: seconds. A hand on a cord: the first pull finds out how it goes, the next is surer, and no two are alike. */
function pulls(out, when, rate, end, r) {
  const touches = [], knocks = [], here = end === "terrace"; let sure = between(r, .45, .7);
  when.forEach(t => {
    const hard = Math.min(1, Math.max(.3, sure + between(r, -.3, .3))), at = t + between(r, -.03, .03); sure = Math.min(.95, sure + between(r, 0, .3)); if (sure > .9) sure = .6;
    if (here) {
      rush(out, Math.max(0, Math.round((at - between(r, .06, .10)) * rate)), rate, r, { loud: .02, falls: .03, lo: 500, hi: 2600, rise: .03 });                                 // the cord, drawn
      touches.push({ at, loud: hard, long: .00052 - .00036 * hard }, { at: at + between(r, .0015, .0045), loud: hard * between(r, .15, .5), long: .0003 });                    // it lands, and chatters
      const back = at + between(r, .17, .33); touches.push({ at: back, loud: hard * between(r, .05, .2), long: .0009 }); if (r() < .5) touches.push({ at: back + between(r, .10, .2), loud: hard * .05, long: .001 });   // and comes back for a touch or two
      rush(out, Math.max(0, Math.round(at * rate)), rate, r, { loud: .16 * hard, falls: .008, lo: 2200, hi: 8500 });
    } else {
      // Wood on bronze, on a slack cord: it lands, and rattles against the rim, quicker and fainter, till it lies still or drops off and swings back.
      const lands = (when, how) => { let gap = between(r, .007, .013), loud = how, s = when; for (let i = 0; i < 6 && loud > .01; i++) { touches.push({ at: s, loud, long: .0008 - .0004 * loud }); knocks.push({ at: s, loud, long: .0003 }); s += gap; gap *= between(r, .6, .95); loud *= between(r, .25, .6); } };
      lands(at, hard); if (r() < .85) lands(at + between(r, .14, .26), hard * between(r, .14, .34));
      rush(out, Math.max(0, Math.round(at * rate)), rate, r, { loud: .13 * hard, falls: .006, lo: 600, hi: 4200 });
    }
  });
  if (here) body(out, rate, BRONZE, touches, r, { gain: .10 }); else { body(out, rate, TWIN, touches, r, { gain: .066 }); body(out, rate, WOOD, knocks, r, { gain: .112, takes: 0 }); }
}
const dull = (x, rate, hz) => { const a = 1 - Math.exp(-2 * Math.PI * hz / rate); let y = 0; for (let i = 0; i < x.length; i++) x[i] = y += (x[i] - y) * a; return x; };
// The hills: eight ways round for the sound, each a little longer and duller than the last, all feeding one another. Adds what comes back to left and right.
function hills(x, L, R, rate, { late, long, dark }) {
  const ways = [0.0613, 0.0797, 0.0971, 0.1129, 0.1367, 0.1511, 0.1733, 0.1997].map(s => { const n = Math.round(s * rate); return { b: new Float32Array(n), n, k: 10 ** (-3 * s / long), y: 0 }; }), a = 1 - Math.exp(-2 * Math.PI * dark / rate), wait = Math.round(late * rate);
  // Spread first, by four small rooms one after another: a lone stroke came back as separate knocks, and sounded like a spring.
  const apart = [0.0193, 0.0311, 0.0467, 0.0683].map(s => { const n = Math.round(s * rate); return { b: new Float32Array(n), n }; });
  for (let i = 0; i + wait < L.length; i++) {
    let sum = 0; for (const w of ways) { const v = w.b[i % w.n]; w.y += (v - w.y) * a; sum += w.y; } sum *= 0.25; const l = ways[0].y + ways[2].y - ways[4].y + ways[6].y, rr = ways[1].y - ways[3].y + ways[5].y + ways[7].y;
    let into = x[i]; for (const s of apart) { const v = s.b[i % s.n], z = into + v * 0.62; s.b[i % s.n] = z; into = v - z * 0.62; } for (const w of ways) w.b[i % w.n] = into * 0.35 + (w.y - sum) * w.k; L[i + wait] += l; R[i + wait] += rr;
  }
}
/** What one pull plays, whole, in two channels: {L, R, from}, `from` being the seconds before its first beat. strokes: as score() has them. at: which end one hears it from, where that bell's near and the other over the water. seed: another, and every stroke's another; the files have always the same. */
export function played(strokes, rate, { seed = 7, lasts = LASTS, before = 0.12, at = "terrace" } = {}) {
  const from = before, n = Math.ceil((from + lasts / 1000 + 2.6) * rate), r = rng(seed), near = new Float32Array(n), far = new Float32Array(n), L = new Float32Array(n), R = new Float32Array(n);
  // The far one lands on its beat as the near one does. Over fifty metres of water it would be 0.15 s late, and that would eat into the wait its designer asked for; what comes back from the hills still is.
  for (const end of ["terrace", "far-pavilion"]) pulls(end === at ? near : far, strokes.filter(s => s.end === end).map(s => from + s.t / 1000), rate, end, r);
  dull(near, rate, 9000); dull(dull(far, rate, 3800), rate, 9000);
  hills(near, L, R, rate, { late: 0.21, long: 2.0, dark: 1700 }); const l = new Float32Array(n), q = new Float32Array(n), thin = dull(far.slice(), rate, 500).map((v, i) => far[i] - v); hills(thin, l, q, rate, { late: 0.23, long: 2.2, dark: 1300 });
  // Near: itself, and the hall's front behind one, a moment later. Far: a little to the right, over the water, and more of it from the hills than from itself.
  const back = [Math.round(0.043 * rate), Math.round(0.071 * rate)]; for (let i = 0; i < n; i++) { const sway = 0.12 * Math.sin(5.4 * i / rate); const e = i >= back[0] ? near[i - back[0]] * 0.10 : 0, f = i >= back[1] ? near[i - back[1]] * 0.08 : 0; L[i] = L[i] * 0.20 + near[i] * 0.74 * (1 + sway) + e + l[i] * 0.46 + far[i] * 0.57; R[i] = R[i] * 0.20 + near[i] * 0.70 * (1 - sway) + f + q[i] * 0.46 + far[i] * 0.76; }
  const down = Math.round(0.8 * rate); for (let i = 0; i < down; i++) { L[n - 1 - i] *= i / down; R[n - 1 - i] *= i / down; } return { L, R, from };
}
// The lake, for a file, which hasn't the page's round it: air over water, and the water at the posts, never the same twice over.
function lake(L, R, rate) {
  const r = rng(41), n = L.length, one = X => {
    let a = 0, b = 0, c = 0, swell = 0.5, to = 0.5; for (let i = 0; i < n; i++) { if (i % 2048 === 0) to = Math.min(1, Math.max(0.15, to + between(r, -0.22, 0.22))); swell += (to - swell) * 0.00018; const w = r() * 2 - 1; a += (w - a) * 0.10; b += (a - b) * 0.012; c += (a - c) * 0.25; X[i] += (c - b) * 0.012 * swell; }
    for (let t = between(r, 0, 0.8); t < n / rate - 0.6; t += between(r, 0.5, 1.9)) { const at = Math.round(t * rate), long = between(r, 0.16, 0.42), loud = between(r, 0.006, 0.022); rush(X, at, rate, r, { loud, falls: long / 3, lo: between(r, 250, 420), hi: between(r, 700, 1300), rise: long * 0.4 }); // a lap
      for (let k = 0; k < 3; k++) if (r() < 0.3) { const f = between(r, 420, 980), o = at + Math.round(between(r, 0.02, long) * rate), m = Math.min(n - o, Math.round(0.05 * rate)), g = loud * between(r, 0.12, 0.35); for (let i = 0; i < m; i++) { const s = i / rate; X[o + i] += Math.sin(6.283 * f * s * (1 + 2.2 * s)) * g * Math.exp(-s * 75) * Math.min(1, i / 30); } } } };         // and a bubble or two in it
  one(L); one(R); const e = Math.round(0.35 * rate); for (let i = 0; i < e; i++) { L[i] *= i / e; R[i] *= i / e; L[n - 1 - i] *= i / e; R[n - 1 - i] *= i / e; }
}
/** The same, as a WAV. */
export function wav(halves, rate = 22050) {
  const bare = !halves[0].beats.length, { L, R } = played(bare ? [{ t: 0, end: halves[0].at }] : score(halves), rate, { before: 0.9, ...(bare && { lasts: 1200 }) }); lake(L, R, rate); const n = L.length, b = new DataView(new ArrayBuffer(44 + n * 4)), put = (at, w) => [...w].forEach((c, i) => b.setUint8(at + i, c.charCodeAt(0)));
  let top = 0; for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(L[i]), Math.abs(R[i])); const k = Math.min(3.2, 0.9 / top);
  put(0, "RIFF"); b.setUint32(4, 36 + n * 4, true); put(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 2, true); b.setUint32(24, rate, true); b.setUint32(28, rate * 4, true); b.setUint16(32, 4, true); b.setUint16(34, 16, true); put(36, "data"); b.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) { b.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i] * k)) * 32767, true); b.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i] * k)) * 32767, true); } return new Uint8Array(b.buffer);
}
