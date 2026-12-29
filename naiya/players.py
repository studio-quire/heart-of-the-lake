"""Who plays, each a small physical model, dry and mono at 44.1 kHz. (The lake's own bench: tools/sound/.)

    dholak   a barrel drum lying across a lap: a palm pressed into the slack head, fingers on the tight one
    claps    several people's hands, never quite together
    manjira  two small cups of bronze;  spoon  on the drum's wooden side
    harmonium, tanpura, dotara (four strings, plucked), sarangi, bansuri
"""
import os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "tools", "sound"))
from lib import *
from instruments import pluck, plucked, erhu, blown, strings_awake, hz, body

SHELL = body(31, 140, 1900, 26, .07, .62, -.3)

def _head(f, parts, n, r, soft, noise, lo, hi, nd):
    """A skin: parts [(ratio, level, seconds to fall 60 dB)] at a pitch f that may move, and the slap that set it off."""
    t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, n)) / SR; x = np.zeros(n)
    for a, g, d in parts: x += g * np.sin(a * ph + r.uniform(0, .5)) * np.exp(-6.91 * t / (d * r.uniform(.92, 1.08)))
    return x * np.minimum(1, t / soft) + noise * band(r.standard_normal(n), lo, hi, 1) * np.exp(-6.91 * t / nd)

def stroke(k, v, r, tune=64):
    """g open bass; G bass with the palm pressed in after, so it climbs; h the same, falling; k bass shut; n rim of the tight head, ringing; T the middle of it; t a dead finger; p a dead flat hand."""
    n = n_(.75); t = np.arange(n) / SR; hi = float(hz(tune)); lo = 77 * (1 + .015 * r.standard_normal())
    if k in "gGh":
        rise = {"g": .10, "G": .62, "h": -.16}[k]; p = lo * (1 + rise * np.interp(t, [0, .05, .22, .5], [0, .12 if k == "G" else .5, 1, 1.02])) * (1 + .22 * v * np.exp(-t * 48))
        x = _head(p, [(1, 1, .52), (1.62, .26, .20), (2.2, .16, .12), (3.1, .08, .07)], n, r, .0025, .7, 90, 900, .035); x = np.tanh(1.9 * x * (.55 + .6 * v)) * .85
    elif k == "k": x = _head(lo * 1.7, [(1, .5, .07), (2.1, .4, .05)], n, r, .0015, 1.6, 180, 1100, .045) * .6
    elif k == "n": x = _head(hi * (1 + .02 * np.exp(-t * 60)), [(1, .30, .16), (1.98, .75, .20), (2.96, .55, .15), (3.95, .34, .11), (4.9, .22, .08), (6.1, .12, .05)], n, r, .0007, .85, 1700, 6500, .012) * .72
    elif k == "T": x = _head(hi * (1 + .03 * np.exp(-t * 50)), [(1, .95, .30), (1.98, .42, .17), (2.96, .2, .1), (3.95, .1, .06)], n, r, .0012, .45, 900, 4200, .014) * .72
    elif k == "p": x = _head(hi * .8, [(1, .35, .05), (1.7, .4, .045), (2.6, .3, .03)], n, r, .0008, 1.9, 700, 5200, .03) * .55
    else: x = _head(hi * 1.1, [(1.3, .25, .035), (2.4, .3, .03), (3.8, .2, .02)], n, r, .0006, 1.1, 1300, 5200, .016) * .42
    return fades(fftconvolve(x, SHELL)[:n] * v ** 1.15, .0004, .15)

def dholak(T, bars, v=.8, seed=1, loose=.005):
    """bars [(beat, 'pattern', beats in all)]: the pattern's cells share the time evenly; a cell is . or strokes in brackets or one letter;
    an apostrophe after makes it light, an exclamation mark strong."""
    r = rng(seed); hits = []
    for at, pat, L in bars:
        cells = []; i = 0; pat = pat.replace(" ", "")
        while i < len(pat):
            if pat[i] == "(": j = pat.index(")", i); c = pat[i + 1:j]; i = j + 1
            else: c = pat[i]; i += 1
            g = 1.0
            while i < len(pat) and pat[i] in "'!": g *= .5 if pat[i] == "'" else 1.3; i += 1
            cells.append((c, g))
        for q, (c, g) in enumerate(cells):
            for s in c:
                if s != ".": hits.append((T(at + q * L / len(cells)), s, g))
    out = np.zeros(n_(max(h[0] for h in hits) + 1.5)); last = {}
    for t, s, g in sorted(hits):
        x = stroke(s, min(1.25, v * g * r.uniform(.84, 1.1)), r); t += r.normal(0, loose); side = "lo" if s in "gGhk" else "hi"
        if side in last:                                                   # a skin that's struck again stops what it was saying
            a = max(0, int(t * SR) - 60); z = np.exp(-np.arange(len(out) - a) / (SR * (.02 if side == "lo" else .012))); last[side][a:] *= z
        lane = last.setdefault(side, np.zeros(len(out))); put(lane, t, x)
    return sum(last.values())

def clap(v, r, who):
    """One pair of hands: air shut between two palms, some cupped and some flat."""
    f, q, tail = who; n = n_(.16); t = np.arange(n) / SR; x = np.zeros(n); f = f * r.uniform(.95, 1.05)
    for k, (d, g) in enumerate([(0, .5), (r.uniform(.004, .008), .75), (r.uniform(.010, .016), 1.0)]):
        i = n_(d); m = n - i; x[i:] += g * r.standard_normal(m) * np.exp(-6.91 * t[:m] / (.012 if k < 2 else tail))
    return (band(x, f / q, f * q, 1) * 1.0 + .9 * band(x, 330, 720, 1) + .08 * high(x, 3500, 1)) * v * .5

def claps(T, hits, people=5, seed=1, v=.7, spread=.024):
    """Each person's hands as a line of their own: [(line, pan)]. hits [(beat, loudness)]."""
    r = rng(seed); out = []
    for p in range(people):
        who = (r.uniform(720, 1700), r.uniform(1.3, 1.9), r.uniform(.05, .10)); lean = r.normal(0, spread * .6); x = np.zeros(n_(T(max(b for b, _ in hits)) + 1))
        for b, g in hits:
            if r.random() < .96: put(x, max(0, T(b) + lean + r.normal(0, spread * .7)), clap(v * g * r.uniform(.45, 1.15), r, who))
        out.append((x, -0.85 + 1.7 * (p + .5) / people))
    return out

def manjira(T, hits, seed=2, v=.5):
    """[(beat, loudness, open?)]"""
    r = rng(seed); f = 2350.0; out = np.zeros(n_(T(max(h[0] for h in hits)) + 3))
    for b, g, o in hits:
        n = n_(1.8 if o else .09); L = 1.5 if o else .06; parts = [(f * a * w, c, L * d) for a, c, d in [(1, .7, 1), (1.51, .5, .8), (2.02, .8, .7), (2.74, .5, .5), (3.42, .4, .35), (4.3, .25, .22)] for w in (1 - .0016, 1 + .0019)]
        put(out, T(b) + r.normal(0, .004), fades(hit(r, n, parts, .0005, .6), .0003, n / SR * .4), v * g * r.uniform(.75, 1.1) * .25)
    return out

def spoon(T, hits, seed=3, v=.5):
    r = rng(seed); out = np.zeros(n_(T(max(b for b, _ in hits)) + 1))
    for b, g in hits: w = r.uniform(.97, 1.03); put(out, T(b) + r.normal(0, .004), hit(r, n_(.12), [(1240 * w, 1, .05), (1980 * w, .7, .035), (3150 * w, .5, .025), (4700, .3, .015)], .0005, .9), v * g * r.uniform(.7, 1.15) * .5)
    return out

def harmonium(notes, seed=4, reeds=((0, 1.0), (-12, .55), (12, .16))):
    """Brass tongues beating against a frame, under a hand bellows. notes [(s, s long, midi, loudness)], and they may overlap."""
    r = rng(seed); end = max(a[0] + a[1] for a in notes) + .6; N = n_(end); out = np.zeros(N); air = 1 + .10 * (slow(r, N, 1.1, False) - .5) * 2
    for t, d, m, v in [a[:4] for a in notes]:
        n = n_(d + .12); q = np.arange(n) / SR; e = np.minimum(1, q / .028) * np.clip((d + .10 - q) / .09, 0, 1); e = e ** 1.2
        for up, g in reeds:
            f0 = float(hz(m + up)) * (1 + r.normal(0, .0011)); ph = 2 * np.pi * np.cumsum(f0 * (1 - .006 * np.exp(-q * 40) + .0012 * (slow(r, n, 2, False) - .5))) / SR + r.uniform(0, 6)
            for k in range(1, int(min(22, 8200 / f0)) + 1): out_ = np.sin(k * ph + .35 * k * k) * k ** -.62 * (1.15 if k in (3, 4, 5) else 1) / (1 + (f0 * k / 2900) ** 2.4); put(out, t, out_ * e ** (1 + .05 * k), v * g * .10)
        put(out, t, hit(r, n_(.05), [(310, 1, .03), (740, .6, .02)], .001, 1), .02 * v)                  # the key
    x = out * air; return .75 * x + .5 * band(x, 420, 1500, 1)

def tanpura(T, a, b, every, notes=(57, 62, 62, 50), v=.5, seed=5):
    """Long strings over a curved bridge: each one, let go, opens from its low sounds up through its high ones and back."""
    r = rng(seed); out = np.zeros(n_(T(b) + 6)); k = 0; at = a
    while at < b:
        m = notes[k % len(notes)]; f = float(hz(m)); n = n_(5.0); t = np.arange(n) / SR; x = np.zeros(n)
        for h in range(1, int(min(34, 6500 / f))):
            peak = .10 + .62 * np.log1p(h) / 3.5 + .1 * np.sin(h * 1.3); x += np.sin(2 * np.pi * f * h * (1 + .00004 * h * h) * t + r.uniform(0, 6)) * h ** -.55 * np.exp(-((t - peak) / (.30 + .9 / h ** .4)) ** 2 * (t < peak) - np.maximum(0, t - peak) * (1.0 + .09 * h)) * r.uniform(.6, 1.1)
        put(out, T(at) + r.normal(0, .02), fades(x, .02, 1.5), v * .06 * r.uniform(.85, 1.1)); k += 1; at += every
    return out

def dotara(notes, seed=6): return strings_awake(plucked("pipa", [(t, d, m, v, {"ring": max(.5, min(1.4, d * 1.6)), "at": .2}) for t, d, m, v in notes], seed), [50, 57, 62, 69], .05)
def low_string(notes, seed=7): return plucked("qin", [(t, d, m, v, {"ring": d + .3, "stop": d}) for t, d, m, v in notes], seed)
def sarangi(notes, seed=8):
    x = erhu(notes, seed, .045); return strings_awake(low(x, 5200, 1), [50, 54, 57, 59, 62, 64, 66, 69, 74], .12)
def bansuri(notes, seed=9): return blown(notes, rng(seed), [.80, .30, .13, .05, .025, .012], .12, 0, .035, (16, 5.0, .22)) * .5
def bangles(T, hits, seed=11, v=.5):
    """An arm of glass bangles, moved. [(beat, loudness, seconds it goes on)]"""
    r = rng(seed); out = np.zeros(n_(T(max(h[0] for h in hits)) + 3)); glass = r.uniform(3100, 7200, 9)
    for b, g, L in hits:
        for t in np.sort(r.uniform(0, L, r.integers(4, 6 + int(L * 14)))):
            f = r.choice(glass) * r.uniform(.995, 1.005); put(out, T(b) + t, hit(r, n_(.16), [(f, 1, .09), (f * 1.47, .5, .05), (f * 2.1, .25, .03)], .0004, .5), v * g * r.uniform(.15, 1) * .22)
    return out
def thump(T, hits, seed=12, v=.8):
    """A heel on the bottom of a basket. [(beat, loudness)]"""
    r = rng(seed); out = np.zeros(n_(T(max(b for b, _ in hits)) + 1.5))
    for b, g in hits: n = n_(.4); t = np.arange(n) / SR; f = 72 * (1 + .5 * np.exp(-t * 60)); put(out, T(b), np.tanh(2 * _head(f, [(1, 1, .16), (2.3, .45, .07), (3.9, .2, .04)], n, r, .003, .9, 120, 900, .03)), v * g * .6)
    return out
def lapping(secs, seed=10, v=1.0):
    """The lake at the side of a basket boat: drops and gulps under the rim, nothing that could be taken for breath; and the withies giving, now and then."""
    r = rng(seed); n = n_(secs); x = np.zeros(n); at = .1
    while at < secs - 1:
        j = r.integers(3, 9); big = r.uniform(.3, 1); bubbles(x, at + np.sort(r.gamma(2, .09, j)), rand_log(r, 300, 1500, j), big * r.uniform(.02, .10, j) ** 1.1, r.uniform(.01, .13, j)); at += r.gamma(4, .13)
    for t in poisson(r, .22, max(.1, secs - 1)):
        k = n_(r.uniform(.12, .3)); f = r.uniform(170, 300) * np.linspace(1, r.uniform(1.05, 1.3), k); g = np.maximum(0, np.sin(2 * np.pi * np.cumsum(f / 7) / SR)) ** 8; put(x, t, band(g * r.standard_normal(k), 250, 1400, 1) * bump(k, .3, 1.5), .10)
    return x * v
