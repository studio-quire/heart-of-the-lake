"""Who else lives here. Orioles, a cuckoo, swallows and frogs in spring; cicadas by day and frogs by night in summer; crickets
and geese in autumn; cranes, most of all in the cold; a magpie, which is luck at a wedding; an owl; and the far bell at midnight."""
from lib import *

def voice(r, n, f, a, partials, rough=0.0, breath=0.0):
    """A throat: a pitch curve, a level curve, its overtones, some unsteadiness and air."""
    f = f * (1 + rough * (slow(r, n, 60, False) - .5) + .004 * (slow(r, n, 8, False) - .5)); ph = 2 * np.pi * np.cumsum(f) / SR; x = np.zeros(n)
    for k, g in enumerate(partials, 1): x += np.where(f * k < 17000, g, 0) * np.sin(k * ph + k * k * .6) * np.clip(a, 0, None) ** (1 + .15 * (k - 1))
    if breath: x += breath * low(r.standard_normal(n), 300, 1) * np.sin(ph) * 4 * a
    return x
def curve(n, pts, smooth=.006): 
    x = np.linspace(0, 1, n); y = np.interp(x, [p[0] for p in pts], [p[1] for p in pts]); k = max(3, n_(smooth) | 1); w = np.hanning(k + 2)[1:-1]; w /= w.sum(); return np.convolve(np.pad(y, k // 2, mode="edge"), w, "valid")[:n]
def note(r, out, t, d, pts, level, partials=(1, .06, .02), arch=(.15, .7), **k):
    n = n_(d); put(out, t, voice(r, n, curve(n, pts), curve(n, [(0, 0), (arch[0], 1), (arch[1], .85), (1, 0)]), partials, **k), level)

def oriole(r):
    """Black-naped oriole, in the willows: three or four full, round, unhurried notes, more flute than whistle."""
    x = np.zeros(n_(1.9)); f = r.uniform(1080, 1280); t = .02; tunes = [((.20, 1.0, 1.04, 1.0), (.16, 1.19, 1.22, 1.18), (.36, .94, 1.0, .88)), ((.15, 1.12, 1.15, 1.1), (.15, .94, .96, .93), (.20, 1.22, 1.28, 1.2), (.34, 1.02, 1.05, .95)), ((.26, .9, 1.12, 1.1), (.34, 1.14, 1.0, .9))]
    for d, a, b, c in tunes[int(r.integers(0, 3))]: note(r, x, t, d, [(0, f * a), (.4, f * b * r.uniform(.98, 1.02)), (1, f * c)], .30 * r.uniform(.7, 1), (1, .10, .02), arch=(.25, .6), breath=.05); t += d + r.uniform(.04, .10)
    return x
def cuckoo(r):
    x = np.zeros(n_(.95)); f = r.uniform(690, 720); note(r, x, .02, .20, [(0, f * .96), (.3, f), (1, f * .97)], .3, (1, .05, .02), breath=.12); note(r, x, .37, .34, [(0, f * .80), (.2, f * .795), (1, f * .76)], .27, (1, .05, .02), breath=.12); return x
def swallow(r):
    """A quick dry twitter going past."""
    x = np.zeros(n_(1.3)); t = .01
    low_, k = r.uniform(2400, 3600), r.uniform(1.2, 1.6)
    for _ in range(int(r.integers(2, 11))): d = r.uniform(.03, .10); f = r.uniform(low_, low_ * k); note(r, x, t, d, [(0, f), (.5, f * r.uniform(1.05, 1.35)), (1, f * r.uniform(.8, 1.1))], r.uniform(.06, .16), (1, .2, .06), rough=.05); t += d + r.uniform(.01, .06)
    return x
def crane(r):
    """A crane, some way off: a short note and a long one that leaps up out of it, rolled in a windpipe longer than the bird; or three
    small ones, one after another. Few overtones: with a brass's worth of them, nasal, on a note that rose and fell, it was a cat."""
    x = np.zeros(n_(2.6)); P = (1, .35, .10, .03)
    def call(t, d, f0, f1, g, roll):
        n = n_(d); a = curve(n, [(0, 0), (.1, 1), (.6, .8), (1, 0)]); tt = np.arange(n) / SR
        put(x, t, voice(r, n, curve(n, [(0, f0 * .96), (.12, f0), (.3, f0 * 1.01), (.42, f1), (1, f1 * .985)]), a * (1 - roll * (.5 + .5 * np.sin(2 * np.pi * 27 * tt * (1 - .05 * tt))) ** 1.5), P, rough=.02, breath=.2), g * .2)
    if r.random() < .6: f = r.uniform(490, 560); a = r.uniform(.18, .26); call(.02, a, f, f, .7, .6); call(.08 + a, r.uniform(.65, .9), f, f * r.uniform(1.3, 1.37), 1, .6)
    else:
        f = r.uniform(570, 640); t = .02
        for g, d in ((1, .28), (.8, .28), (.65, .5)): call(t, d, f, f * 1.33, g, .15); t += d + r.uniform(.10, .16)
    return x
def bugle(r):
    """The tame crane, close by, in its dance: a short low note and a longer high one, rattled a little in the throat, with nothing between them.
    Gliding from the one to the other it was a dog, howling; rolled all through, a horse."""
    x = np.zeros(n_(1.05)); f = 659.3      # E and then A, which the tune has too: a call out of its key was a hinge
    for t, d, a, g in ((.01, .17, f, .75), (.25, r.uniform(.55, .70), 880, 1)):
        n = n_(d); tt = np.arange(n) / SR; e = 1 - .4 * (np.sin(2 * np.pi * 30 * tt) > .1); put(x, t, voice(r, n, curve(n, [(0, a * 1.02), (.1, a), (1, a * .985)], .004), curve(n, [(0, 0), (.03 / d, 1), (.7, .8), (1, 0)], .004) * low(e, 240, 1), (1, .30, .09, .02), rough=.015, breath=.25), g * .2)
    return x
def goose(r):
    """Wild geese going over, some way up: each honk breaks upward from a low note to a high one."""
    x = np.zeros(n_(3.2)); own = r.uniform(360, 450, 3); t = r.uniform(0, .3)
    while t < 2.8: f = own[int(r.integers(0, 3))]; d = r.uniform(.20, .30); note(r, x, t, d, [(0, f), (.28, f * 1.02), (.42, f * 1.42), (1, f * 1.36)], r.uniform(.03, .09), (1, .5, .16, .05), arch=(.2, .7), rough=.03, breath=.25); t += r.uniform(.22, .9)
    return x
def owl(r):
    """A scops owl, small, in the pines: three notes, the first the lowest, never quite in the same time twice."""
    x = np.zeros(n_(1.9)); f = r.uniform(640, 740); s = r.uniform(.9, 1.15)
    for t, d, k, g in [(.02, .15, .87, .7), (.36, .14, 1.0, .85), (.74, .26, .97, 1)]: note(r, x, t * s + r.uniform(0, .05), d, [(0, f * k * .96), (.35, f * k), (1, f * k * .94)], .24 * g, (1, .05, .01), arch=(.3, .55), breath=.2)
    return x
def magpie(r):
    x = np.zeros(n_(1.1)); t = .01
    for _ in range(int(r.integers(5, 10))): n = n_(.075); m = band(r.standard_normal(n), 1300, 3600, 1) * bump(n, .3, 1.2) * .22; f = r.uniform(1500, 1700); m += voice(r, n, np.linspace(f, f * .8, n), bump(n, .15, 1.4), (.3, .5, .3, .1), rough=.3) * .16; put(x, t, m, r.uniform(.6, 1)); t += r.uniform(.105, .135)
    return x
def cicadas(r, dur=14):
    """Summer noon: two or three trees of them, across the water, each swelling and stopping when it likes."""
    n = n_(dur); t = np.arange(n) / SR; x = np.zeros(n)
    for i in range(5): lo = r.uniform(2700, 3700); c = band(white(r, n), lo, lo * 1.22, 2, True) * (.7 + .6 * slow(r, n, 12)); rate = round(r.uniform(60, 95) * dur) / dur; x += c * (.8 + .2 * np.sin(2 * np.pi * rate * t + r.uniform(0, 6))) * slow(r, n, .16) ** 2.4 * r.uniform(.3, 1) * .10
    return low(x, 5200, 2, True)
def crickets(r, dur=10):
    """Autumn, after dark, in the grass."""
    n = n_(dur); x = np.zeros(n)
    for i in range(6):
        f = r.uniform(4100, 5000); every = dur / round(dur / r.uniform(.55, .95)); at = r.uniform(0, every); g = r.uniform(.015, .07) * (1 if i else 1.4); k = int(r.integers(3, 5))
        for j in range(round(dur / every)):
            if r.random() < .12: continue
            for q in range(k): m = n_(.021); put(x, at + j * every + q * .034 + r.normal(0, .0015), np.sin(2 * np.pi * f * (1 - .015 * np.linspace(0, 1, m)) * np.arange(m) / SR) * np.sin(np.linspace(0, np.pi, m)) ** 1.2, g, True)
    return x
def frogs(r, dur=16):
    """Pond frogs in the lotus: one says something, another agrees, and then for a good while nobody does."""
    n = n_(dur); x = np.zeros(n)
    for i in range(3):
        f = r.uniform(380, 640); g = r.uniform(.05, .2); at = r.uniform(0, 7)
        while at < dur - 1:
            for c in range(int(r.integers(1, 5))):
                m = n_(r.uniform(.16, .26)); tt = np.arange(m) / SR; rate = r.uniform(48, 66); e = np.maximum(0, np.sin(2 * np.pi * np.cumsum(np.full(m, rate) * (1 + .5 * (slow(r, m, 40, False) - .5))) / SR)) ** 2 * bump(m, .4, 1) * (1 + .5 * low(r.standard_normal(m), 500, 1) * 4); y = sum(q * np.sin(2 * np.pi * f * h * tt * (1 + .04 * tt)) for h, q in ((1, 1), (2.05, .3), (3.1, .05))); put(x, at, low(y * e, 1100, 2), g * r.uniform(.5, 1) * .5, True); at += r.uniform(.3, .55)
                if at > dur - .8: break
            at += r.uniform(4, 11)
    return x
LOOPS = {"cicadas": cicadas, "crickets": crickets, "frogs": frogs}
ONCE = {"oriole": (oriole, 6), "cuckoo": (cuckoo, 4), "swallow": (swallow, 5), "crane": (crane, 5), "bugle": (bugle, 2), "goose": (goose, 3), "owl": (owl, 3), "magpie": (magpie, 2)}
