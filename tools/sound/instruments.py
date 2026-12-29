"""The lake's instruments, each a small physical model. Every one takes notes [(start s, length s, midi, loudness 0..1, {how}), ...]
and gives a dry mono line at SR. What {how} may hold is said at each. A4 is 440.

    zheng  qin  pipa      plucked: a string (two ways of swinging, losing its highs first) on a wooden body
    erhu                  bowed: stick and slip between a horsehair bow and a silk string, over a snakeskin
    dizi  xiao            blown: a tone on a skirt of breath; the dizi's reed membrane buzzes, the xiao has none
    sheng                 free reeds, held chords
    bell  chime  gong  block  clapper  drum    struck
"""
from lib import *
from numba import njit

hz = lambda m: 440.0 * 2 ** ((np.asarray(m, float) - 69) / 12)

def line(n, notes_len, m, how, r, wander=4.0):
    """A note's pitch at every sample, in midi: from (slide in from, semitones), bend [(share of the note, semitones)...], vib (cents, hz, how late 0..1)."""
    t = np.arange(n) / SR; p = np.full(n, float(m)); L = max(notes_len, .05)
    if "from" in how: k = how.get("over", .09); p += how["from"] * (1 - np.clip(t / k, 0, 1) ** 2 * (3 - 2 * np.clip(t / k, 0, 1)))
    if "bend" in how: a, b = zip(*how["bend"]); p += smoothed(np.interp(t / L, a, b), .02)
    if "vib" in how:
        c, f, late = how["vib"]; grow = np.clip((t / L - late) / .22, 0, 1); f = f * (1 + .30 * (slow(r, n, 1.2, False) - .5)); p += c / 100 * grow * (.55 + .9 * slow(r, n, 1.6, False)) * np.sin(2 * np.pi * np.cumsum(f) / SR + r.uniform(0, 1))
    return p + wander / 100 * (slow(r, n, 2.5, False) - .5) * 2
def smoothed(x, secs):
    k = max(3, n_(secs) | 1); w = np.hanning(k); w /= w.sum(); return np.convolve(np.pad(x, k // 2, mode="edge"), w, "valid")

# ---- plucked ----
@njit(cache=True)
def _string(ex, D, damp, bright, n):
    """One string: what comes back round is a little duller and a little less. D is its round trip in samples, moment by moment."""
    N = 8192; buf = np.zeros(N); out = np.zeros(n); lp = 0.0; dc = 0.0
    for i in range(n):
        d = D[i] - bright[i] / (1 - bright[i]) if bright[i] < .5 else D[i] - 1.0
        k = int(d); f = d - k; j = i - k
        a, b, c, e = buf[(j + 1) % N], buf[j % N], buf[(j - 1) % N], buf[(j - 2) % N]    # four points, so bends keep their highs
        y = -f * (f - 1) * (f - 2) / 6 * a + (f + 1) * (f - 1) * (f - 2) / 2 * b - (f + 1) * f * (f - 2) / 2 * c + (f + 1) * f * (f - 1) / 6 * e
        lp = (1 - bright[i]) * y + bright[i] * lp; v = lp * damp[i] + ex[i]; dc += .0005 * (v - dc); buf[i % N] = v - dc * .02; out[i] = v
    return out

def body(seed, lo, hi, count, ring_s, direct=.6, tilt=-.35):
    """A wooden box answering: its own resonances, dense and short."""
    r = rng(seed); f = np.sort(rand_log(r, lo, hi, count)); n = n_(ring_s * 3); x = modes(n, [(a, r.uniform(.4, 1) * r.choice([-1, 1]) * (a / 500) ** tilt, ring_s * r.uniform(.6, 1.4) * (400 / a) ** .3) for a in f]); x *= (1 - direct) / np.sqrt(np.sum(x * x)); x[0] += direct; return x
BODY = {"zheng": body(5, 95, 2600, 46, .16, .55), "qin": body(8, 70, 1500, 40, .22, .5, -.6), "pipa": body(11, 210, 3400, 40, .07, .45, -.1)}
KIND = {  # t60 at A3 (s), how much of the highs goes each round, pluck place, pluck hardness Hz, second polarisation cents, nail noise
    "zheng": (6.5, .10, .11, 6500, 1.1, .05), "qin": (8.0, .20, .16, 2600, .9, .02), "pipa": (2.1, .13, .12, 7500, 1.6, .09)}

def pluck(kind, m, vel=.7, length=3.0, r=None, how={}):
    """One note. how: from, over, bend, vib as in line(); harmonic (n: touch the string at 1/n); stop (s: a hand laid on it)."""
    r = r or rng(int(m * 97 + vel * 1000)); t60, dull, place, hard, split, nail = KIND[kind]; f0 = float(hz(m)); n = n_(min(length, how.get("stop", 99) + .25)); p = hz(line(n, length, m, how, r, 1.0) + .10 * vel * vel * np.exp(-np.arange(n) / SR * 22)); fall = t60 * (220 / f0) ** .55
    P = SR / f0; k = int(P); e = r.standard_normal(k) * .6 + np.sign(np.linspace(-1, 1, k)) * .8; e = low(np.concatenate([e, np.zeros(k)]), min(SR * .45, hard * (.35 + 1.1 * vel) + f0 * 1.5), 1); hard *= r.uniform(.75, 1.25); shift = max(1, int(how.get("at", place) * r.uniform(.8, 1.2) * P)); e[shift:] -= e[:-shift].copy() * .92; e -= e.mean(); ex = np.zeros(n); m2 = min(n, len(e)); ex[:m2] = e[:m2]
    if "harmonic" in how: h = how["harmonic"]; s = int(P / h); z = ex.copy(); ex = sum(np.roll(z, s * i) for i in range(h)) / h
    bright = np.full(n, dull * (1.25 - .45 * vel) * min(1.6, (330 / f0) ** .35)); damp = 10 ** (-3 / (fall * p)); x = np.zeros(n)
    if "stop" in how: s = n_(how["stop"]); ramp = np.clip((np.arange(n) - s) / n_(.03), 0, 1); damp *= 1 - .18 * ramp; bright = np.minimum(.45, bright + .2 * ramp)
    for i, (c, g, d) in enumerate([(0, .62, 1.0), (split * r.uniform(.7, 1.3), .45, .42)]): x += g * _string(ex, SR / (p * 2 ** (c / 1200)), damp ** (1 / d), bright, n)
    if nail: q = n_(.006); x[:q] += band(r.standard_normal(q), 2500, 9000, 1) * np.linspace(1, 0, q) * nail * 9 * vel
    x = fftconvolve(x, BODY[kind])[:n]; x *= vel ** 1.25 / 3.2; return fades(x, .0004, min(.25, length * .3))

def plucked(kind, notes, seed=1, ring=None):
    r = rng(seed); end = max(a[0] + a[1] for a in notes) + 5; out = np.zeros(n_(end))
    for a in notes: t, d, m, v = a[:4]; how = a[4] if len(a) > 4 else {}; L = ring or how.get("ring", max(d, 2.8)); put(out, t, pluck(kind, m, v, L, rng(int(r.integers(1e9))), how))
    return out
def strings_awake(x, tuned, amount=.05):
    """The other strings, open, taking up what they share with the ones played."""
    n = n_(2.6); ir = modes(n, [(float(hz(m)) * h, .6 ** h * (1 + .2 * np.sin(m * 7)), 2.4 / h ** .5) for m in tuned for h in (1, 2, 3)]); ir /= np.sqrt(np.sum(ir * ir)); return x + amount * high(fftconvolve(x, ir)[:len(x)], 120, 1)
FIVE = [m for m in range(38, 87) if m % 12 in (2, 4, 6, 9, 11)]
def scrape(r, dur, up):
    """A fingertip along wound silk."""
    n = n_(dur); w = band(r.standard_normal(n), 1400, 5200, 1) * (1 + .8 * np.sin(2 * np.pi * np.cumsum(np.linspace(260, 420, n) if up else np.linspace(420, 260, n)) / SR)); return w * bump(n, .4, 1.5) * .012
def zheng(notes, seed=1): return strings_awake(plucked("zheng", notes, seed), FIVE, .06)
def qin(notes, seed=2):
    x = plucked("qin", notes, seed) * .55; r = rng(seed)
    for a in notes:
        if len(a) > 4 and ("from" in a[4] or "bend" in a[4]): put(x, a[0] + .01, scrape(r, a[4].get("over", .25) + .06, a[4].get("from", -1) < 0), a[3])
    return strings_awake(x, [38, 40, 42, 45, 47, 50, 52], .04)
def pipa(notes, seed=3):
    """how: roll (strokes a second): the five nails one after another, a held note made of many."""
    out = []; r = rng(seed)
    for a in notes:
        t, d, m, v = a[:4]; how = a[4] if len(a) > 4 else {}
        if "roll" in how:
            k = max(2, int(d * how["roll"])); out += [(t + i * d / k * (1 + .05 * np.sin(i)) + r.normal(0, .006), .5, m, v * (.55 + .4 * np.sin(np.pi * (i + 1) / (k + 1))) * r.uniform(.72, 1.05) * (1.12 if i % 5 == 0 else 1), {"ring": .9, "at": r.choice([.09, .12, .16, .21])}) for i in range(k)]
        else: out.append((t, d, m, v, {"ring": max(.9, d), **how}))
    return plucked("pipa", out, seed)

# ---- bowed ----
@njit(cache=True)
def _bow(D, vb, force, noise, n):
    """The string either side of the bow, and the hair between gripping and letting go."""
    N = 4096; A = np.zeros(N); B = np.zeros(N); out = np.zeros(n); lp = 0.0
    for i in range(n):
        T = D[i]; beta = .127; a = T * beta - .5; b = T * (1 - beta) - .1                     # bridge side, nut side
        ka = int(a); fa = a - ka; kb = int(b); fb = b - kb
        br = A[(i - ka) % N] * (1 - fa) + A[(i - ka - 1) % N] * fa; nu = B[(i - kb) % N] * (1 - fb) + B[(i - kb - 1) % N] * fb
        lp = .30 * lp + .70 * br; rb = -.957 * lp; rn = -.994 * nu; dv = vb[i] * (1 + noise[i]) - (rb + rn); s = 5.0 - 4.0 * force[i]; q = (abs(dv * s) + .75) ** -4; q = 1.0 if q > 1 else q; w = dv * q
        A[i % N] = rn + w; B[i % N] = rb + w; out[i] = br
    return out
def skin():
    """The erhu's small box and python skin: nasal, strong between about 600 and 3000 Hz, nothing much below its lowest string."""
    n = n_(.06); x = modes(n, [(330, .5, .04), (470, .8, .035), (720, 1.0, .028), (1080, .85, .022), (1620, .6, .016), (2350, .75, .012), (3100, .6, .010), (4300, .3, .008)]); x /= np.sqrt(np.sum(x * x)); x *= .8; x[0] += .22; return x
SKIN = skin()
def erhu(notes, seed=4, smooth=.055):
    """One bowed line; notes that touch are joined by a slide of the finger. how: from, over, bend, vib (given one unless vib is None), new (a fresh bow), swell [(share, level)...]."""
    r = rng(seed); end = max(a[0] + a[1] for a in notes) + .6; n = n_(end); m = np.zeros(n); v = np.zeros(n); last = None; on = np.zeros(n)
    for i, a in enumerate(notes):
        t, d, p, l = a[:4]; how = dict(a[4]) if len(a) > 4 else {}; joined = last is not None and t - last < .04 and not how.get("new"); how.setdefault("vib", (r.uniform(12, 38), r.uniform(4.8, 6.2), r.uniform(.08, .6)) if d > .45 and r.random() < .75 else (r.uniform(0, 8), 5, .3)); how["vib"] = how["vib"] or (0, 5, 0)
        if not joined: how.setdefault("from", -.35); how.setdefault("over", .07)
        i0 = max(0, n_(t)); k = min(n_(d), n - i0); m[i0:i0 + k] = line(k, d, p, how, r, 5); m[i0 + k:] = p
        if i == 0: m[:i0] = p
        x = np.linspace(0, 1, k); shape = np.interp(x, *zip(*how["swell"])) if "swell" in how else np.interp(x, [0, .25, .6, 1], [.86, 1, 1, .84]) if d > .5 else np.ones(k)
        v[i0:i0 + k] = l * shape; on[i0:i0 + k] = 1; last = t + d
        if how.get("new") or not joined: q = min(k, n_(.03)); on[max(0, i0 - n_(.018)):i0 + n_(.004)] = 0
    m = smoothed(m, smooth); gate = smoothed(on, .045); lev = smoothed(v, .05); f = hz(m); hiss = band(r.standard_normal(n), 300, 6000, 1); hiss /= hiss.std(); force = np.clip(.42 + .38 * lev + .06 * (slow(r, n, 6, False) - .5), .3, .86)
    x = _bow(SR / f, .16 * gate * (.45 + .75 * lev), force, (.035 + .16 * smoothed(np.maximum(0, np.diff(on, prepend=0)) * n_(.05), .06).clip(0, 1)) * hiss, n); x = fftconvolve(x, SKIN)[:n]; x = high(x, 230, 2); x = x + 1.1 * high(x, 1900, 1) + band(hiss, 900, 6500, 1) * gate * (.003 + .005 * slow(r, n, 7, False)) * (.4 + lev); x *= smoothed(gate, .02) * (.35 + .85 * lev); return x / (np.percentile(np.abs(x[np.abs(x) > 1e-6]), 99.5) + 1e-9) * .5 if len(x) else x

# ---- blown ----
def blown(notes, r, level, breath, membrane, smooth, vibr):
    end = max(a[0] + a[1] for a in notes) + .5; n = n_(end); m = np.zeros(n); v = np.zeros(n); on = np.zeros(n); last = None; chiff = np.zeros(n)
    for i, a in enumerate(notes):
        t, d, p, l = a[:4]; how = dict(a[4]) if len(a) > 4 else {}; joined = last is not None and t - last < .04 and not how.get("new"); how.setdefault("vib", (vibr[0] * r.uniform(.4, 1.5), vibr[1] * r.uniform(.85, 1.12), r.uniform(.25, .7)) if d > .6 and r.random() < .7 else (0, 5, 0)); how["vib"] = how["vib"] or (0, 5, 0); i0 = max(0, n_(t)); k = min(n_(d), n - i0)
        q = line(k, d, p, how, r, 5)
        for g in how.get("grace", []): c, w = n_(g[0]), n_(.055); q[c:c + w] = p + g[1]                       # a finger lifted or dropped for an instant
        m[i0:i0 + k] = q; m[i0 + k:] = p
        if i == 0: m[:i0] = p
        x = np.linspace(0, 1, k); v[i0:i0 + k] = l * (np.interp(x, *zip(*how["swell"])) if "swell" in how else np.interp(x, [0, .2, .7, 1], [.8, 1, .95, .7]) if d > .6 else 1); on[i0:i0 + k] = 1; last = t + d
        if not joined: chiff[i0:i0 + n_(.05)] += np.linspace(1, 0, n_(.05)) ** 2 * l; on[max(0, i0 - n_(.02)):i0] = 0
        elif how.get("tongue"): on[i0 - n_(.012):i0 + n_(.006)] = .15; chiff[i0:i0 + n_(.03)] += .4 * l
    m = smoothed(m, smooth); gate = smoothed(on, .05); lev = smoothed(v, .06); f = hz(m); ph = 2 * np.pi * np.cumsum(f) / SR; trem = 1 + .5 * vibr[2] * np.sin(2 * np.pi * vibr[1] * np.arange(n) / SR + 1) * np.clip(lev, 0, 1) * slow(r, n, .8, False) * 1.6; a = gate * lev * trem; x = np.zeros(n)
    for k, g in enumerate(level, 1): x += np.where(f * k < 16000, g, 0) * np.sin(k * ph + k * k * .7) * np.clip(a, 0, 1.3) ** (1 + .28 * (k - 1)) * (1 + .15 * (slow(r, n, 9, False) - .5))
    if membrane: b = np.tanh(5 * (x + .25 * np.abs(x)) * (1 + .5 * low(r.standard_normal(n), 900, 1) * 4)); x = .8 * x + membrane * band(b, 1800, 8000, 1) * a ** 1.4
    w = r.standard_normal(n); near = low(w, 90, 1) * np.sin(ph) * 7 + low(r.standard_normal(n), 120, 1) * np.sin(2 * ph) * 3; air_ = band(w, 900, 7000, 1); breath = breath * (.45 + 1.1 * slow(r, n, 2.2, False)) * (1 + .5 * trem); return x + breath * (near * .5 + air_ * .35) * gate * (.35 + .65 * lev) + band(w, 700, 5200, 1) * chiff * breath * 2.4
def dizi(notes, seed=5):
    """A side-blown bamboo flute with a skin over one hole. how: from, over, bend, vib, grace [(s in, semitones)], tongue, new, swell."""
    return blown(notes, rng(seed), [.55, .46, .34, .15, .10, .05, .035, .02], .10, .16, .022, (15, 5.4, .16)) * .42
def xiao(notes, seed=6):
    """An end-blown bamboo flute: dark, close to a sigh. how: as the dizi."""
    return blown(notes, rng(seed), [.85, .16, .10, .025, .012], .085, 0, .05, (18, 4.5, .30)) * .5
def sheng(notes, seed=7):
    """Held reeds. Notes may overlap: write chords."""
    r = rng(seed); end = max(a[0] + a[1] for a in notes) + .8; out = np.zeros(n_(end))
    for a in notes:
        t, d, m, v = a[:4]; t += abs(r.normal(0, .022)); n = n_(d + .25); f = float(hz(m)) * (1 + r.normal(0, .0014)); ph = 2 * np.pi * np.cumsum(np.full(n, f) * (1 + .003 * (slow(r, n, 3, False) - .5) - .004 * np.exp(-np.arange(n) / SR * 14))) / SR; e = np.interp(np.arange(n) / SR, [0, r.uniform(.10, .2), d * .5, d * .9, d + .25], [0, .6, 1, .55, 0]) * (1 + .3 * (slow(r, n, 3, False) - .5)); x = np.zeros(n)
        for k in range(1, 15):
            if f * k < 9000: x += np.sin(k * ph + k * k * .5) * e ** (1 + .1 * k) * k ** -.75 * (1 if k % 2 else .7) / (1 + (f * k / 2600) ** 2.2)
        put(out, t, x, v * .16)
    return out

# ---- struck ----
def bell(m, vel=.8, length=9.0, r=None):
    """A bronze temple bell: the hum an octave under, the strike note, a third that beats, all going at their own pace."""
    r = r or rng(int(m * 13)); f = float(hz(m)); s = (330 / f) ** .5; parts = []
    for a, g, d in [(.5, .55, 11), (1, .8, 8), (1.196, .42, 5.5), (1.506, .20, 4), (2.0, .55, 4.2), (2.52, .16, 2.4), (2.66, .15, 2.2), (3.01, .20, 1.8), (4.17, .12, 1.1), (5.43, .13, .8), (6.8, .11, .55), (8.2, .09, .4), (10.4, .07, .28), (13.1, .05, .2)]:
        w = r.uniform(.0006, .0016); parts += [(f * a * (1 - w), g * .6, d * s), (f * a * (1 + w), g * .5, d * s * .85)]
    n = n_(length); return fades(hit(r, n, parts, .0006 + .0014 * (1 - vel), .9) * vel * .35, .0005, length * .3)
def temple(length=6.0):
    """The bell on the mountain as it comes to the lake: the strike and its third lead and beat, and the hum's held back, since from far off the
    hum was all that was left, and people heard a ship."""
    r = rng(806); f = float(hz(62)); parts = []
    for a, g, d in [(.5, .08, 8), (1, .7, 7), (1.196, .55, 5), (1.506, .3, 3.6), (2.0, .8, 4.2), (2.52, .3, 2.4), (2.66, .25, 2.2), (3.01, .4, 1.9), (4.17, .3, 1.2), (5.43, .25, .9), (6.8, .18, .6)]:
        w = r.uniform(.001, .0028); parts += [(f * a * (1 - w), g * .6, d), (f * a * (1 + w), g * .5, d * .85)]
    return fades(low(hit(r, n_(length), parts, .0012, .9), 3000, 1), .0005, 2.5)
def chime(m, vel=.6, length=2.6, r=None):
    """A small bronze bell at the corner of a roof."""
    r = r or rng(int(m * 31)); f = float(hz(m)); n = n_(length); w = 1 + r.uniform(-.004, .004); return fades(hit(r, n, [(f * w, 1, 2.0), (f * 1.003 * w, .5, 1.6), (f * 2.41, .35, .9), (f * 4.06, .22, .45), (f * 5.9, .12, .2)], .0007, .5) * vel * .3, .0004, length * .3)
def eaves(m, vel=.6, length=2.2):
    """The same bells as the lake has them, thinner, with no one note to them: when one partial led, a listener took it for a telephone wanting something."""
    r = rng(int(m * 31)); f = float(hz(m)); return fades(hit(r, n_(length), [(f * .5, .3, 1.2), (f, 1, 1.3), (f * 1.008, .8, 1.1), (f * 1.47, .6, .8), (f * 2.09, .55, .6), (f * 2.56, .4, .4), (f * 3.4, .28, .25), (f * 4.7, .2, .14)], .0014, .5) * vel * .25, .001, length * .4)
def stone(m, vel=.6, length=1.6, r=None):
    """A hung chime of stone (qing): clear, dry, soon over."""
    r = r or rng(int(m * 41)); f = float(hz(m)); return fades(hit(r, n_(length), [(f, 1, 1.0), (f * 1.52, .5, .7), (f * 2.38, .38, .45), (f * 3.25, .2, .25), (f * 5.1, .12, .12)], .0011, .6) * vel * .34, .0004, .3)
def gong(vel=.7, small=False, length=None, r=None):
    """Hammered bronze. The small one's pitch rises as it dies, as in the opera; the large one's sinks and blooms."""
    r = r or rng(3 + small); length = length or (1.8 if small else 7.0); n = n_(length); t = np.arange(n) / SR; f0 = 385 if small else 92; x = np.zeros(n); swing = (.11 if small else -.06) * (1 - np.exp(-t * (9 if small else 2.0)))
    for i in range(46): a = 1 + (i ** 1.12) * .213 + r.uniform(-.05, .05); d = (1.1 if small else 5.0) / (1 + .16 * i); up = np.minimum(1, t / (.002 + (.0 if small else .010 * i))); x += np.sin(2 * np.pi * np.cumsum(f0 * a * (1 + swing)) / SR + r.uniform(0, 6)) * np.exp(-6.9 * t / d) * up * (1 + i) ** -.62 * r.uniform(.5, 1)
    return fades(x * vel * .085, .001, length * .3)
def block(vel=.7, f=820, r=None):
    r = r or rng(int(f)); return fades(hit(r, n_(.3), [(f, 1, .09), (f * 1.51, .55, .06), (f * 2.63, .4, .04), (f * 4.1, .2, .02)], .0009, .8) * vel * .6, .0003, .05)
def clapper(vel=.7, r=None):
    """Three slips of hard wood on a cord."""
    r = r or rng(9); x = np.zeros(n_(.25))
    for t in (0, .009): put(x, t, hit(r, n_(.12), [(1450, 1, .03), (2350, .8, .022), (3600, .6, .015), (640, .4, .03)], .0006, 1.2), .5 * vel)
    return x
def drum(vel=.7, f=88, tight=.45, r=None):
    """A barrel drum, skin nailed on."""
    r = r or rng(int(f)); n = n_(1.1); t = np.arange(n) / SR; g = f * (1 + .22 * vel * np.exp(-t * 26)); x = tone(g, np.exp(-t * 6.9 / tight)); 
    for a, b, d in [(1.59, .55, .5), (2.14, .42, .38), (2.65, .3, .3), (3.5, .18, .2)]: x += b * tone(g * a, np.exp(-t * 6.9 / (tight * d)))
    return fades((x * .4 + low(r.standard_normal(n), 1800, 1) * np.exp(-t * 95) * .5 * vel) * vel * np.minimum(1, t / .0015), .0004, .2)
def struck(fn, hits, tail=8):
    """hits [(start s, args for fn...)]."""
    out = np.zeros(n_(max(h[0] for h in hits) + tail))
    for h in hits: put(out, h[0], fn(*h[1:]))
    return out
