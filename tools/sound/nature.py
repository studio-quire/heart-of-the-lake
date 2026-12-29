"""Water, rain, willows, snow, ice, flames, feet, oars, silk, cups. Loops go round without a seam; the rest are single events."""
from lib import *

# ---- water ----
def splash(r, dur, thick, size=(350, 2600), level=.05, when=(.3, .18)):
    """Water breaking up: hundreds of bubbles, most of them small and quiet, crowding where the wave meets something."""
    x = np.zeros(n_(dur)); k = int(thick * dur); at = r.normal(when[0], when[1], k) * dur; at = at[(at > .005) & (at < dur * .92)]; k = len(at); fs = rand_log(r, *size, k); bubbles(x, at, fs, level * (700 / fs) ** .7 * r.pareto(2.2, k).clip(.05, 6) * .5, r.uniform(0, .05, k)); return x
def slosh(r, dur, f=420, wet=1.0, boards=0.0):
    """One small wave coming up against something: a push of water, a few glugs of caught air, the run back."""
    n = n_(dur); x = band(coloured(r, n, 1.6), f * .4, f * 1.6, 1) * bump(n, r.uniform(.25, .4), 2.2) * (.5 + slow(r, n, 12, False)) * .022
    x += splash(r, dur, 70 * wet, (420, 3200), .030, (r.uniform(.3, .4), .17))
    k = int(r.integers(2, 6) * wet) + 1; at = np.clip(r.normal(.38, .16, k), .04, .85) * dur; fs = rand_log(r, 230, 760, k); bubbles(x, at, fs, .10 * (450 / fs) ** .5 * r.uniform(.25, 1, k), r.uniform(.02, .12, k))
    if boards: x = x + fftconvolve(x, modes(n_(.3), [(118, 1, .12), (187, .7, .1), (263, .4, .08), (410, .3, .06)]) / 160)[:n] * boards
    return fades(x, .02, .08)
def lick(r):
    """A little water at a post: a few small bright drops of it, no two alike, some hardly there. No push of noise (a brush), no glug (a drain)."""
    d = r.uniform(.5, 1.4); x = np.zeros(n_(d + .1))
    for _ in range(int(r.integers(1, 4))): put(x, r.uniform(0, d * .5), splash(r, r.uniform(.25, .7), r.uniform(60, 190), (r.uniform(380, 700), r.uniform(1500, 3000)), .05, (r.uniform(.2, .5), r.uniform(.12, .25))), r.uniform(.2, 1))
    ir = room(r, .25, 2600); return fades(x * .7 + fftconvolve(x, ir)[:len(x)] * .5, .01, .1)
def lake(r, dur=14):
    """The edge of the lake on a quiet day, always some of it moving. The best-liked thing here, and left alone: remade out of drops, it was
    heard as something croaking; all it wanted was not to come round every seven seconds, which is desk.bed's to see to."""
    n = n_(dur); x = shaped(r, n, [(40, -30), (150, -12), (350, 0), (800, -8), (2500, -20), (9000, -40)]) * .008 * (.6 + .8 * slow(r, n, .4))
    t = 0.0
    while t < dur - .5: put(x, t, slosh(r, r.uniform(.9, 2.0), r.uniform(240, 460), .35), r.uniform(.2, .7) ** 1.4, loop=True); t += r.uniform(.7, 1.9)
    ir = room(r, .5, 2600); return fftconvolve(np.concatenate([x[-len(ir):], x]), ir)[len(ir):len(ir) + n] * .8 + x * .45     # some way off, not at your ear
def waves(r, dur=18):
    """Wind-driven water on a shore: short waves, one over another, breaking small. No hiss on them: bright froth, going round, is heard as a stiff brush."""
    n = n_(dur); x = np.zeros(n); t = 0.0
    while t < dur - .4:
        d = r.uniform(1.6, 3.2); m = n_(d); w = band(white(r, m), 260, 1300, 1) * bump(m, .3, 2.2) * .10 + low(white(r, m), 260, 2) * bump(m, .22, 2) * .14
        put(x, t, fades(low(w, 2600, 2), .08, .3), r.uniform(.25, 1), loop=True); put(x, t + d * .2, slosh(r, d * .6, 360, 1.4), .7, loop=True); t += r.uniform(.6, 1.2) + r.exponential(.5)
    return x + shaped(r, n, [(40, -20), (120, -4), (400, 0), (1200, -12), (4000, -34), (9000, -60)]) * .014 * (.4 + slow(r, n, .3, True))

def fall(r, dur=19):
    """A thin waterfall into a small pool, close to: hardly a hiss, all of it separate drops and threads, gathering and thinning as the wind has them."""
    n = n_(dur); go = .35 + .9 * slow(r, n, .55); x = shaped(r, n, [(90, -34), (260, -14), (700, -3), (1600, 0), (3600, -5), (8000, -15), (16000, -32)]) * .0065 * go
    at = poisson_by(r, 210 * go); fs = rand_log(r, 420, 3400, len(at)); bubbles(x, at, fs, .030 * (900 / fs) ** .6 * r.pareto(2.0, len(at)).clip(.05, 7), r.uniform(0, .10, len(at)), True)
    at = poisson_by(r, 26 * go); fs = rand_log(r, 210, 620, len(at)); bubbles(x, at, fs, .034 * r.uniform(.4, 1, len(at)), r.uniform(.03, .14, len(at)), True)
    ir = room(r, .28, 4200); y = fftconvolve(np.concatenate([x[-len(ir):], x]), ir)[len(ir):len(ir) + n]; return x * .8 + y * .4                 # the hollow behind it

# ---- rain ----
def rain_lake(r, dur=14):
    """Rain on open water: a soft breath of far drops run together, and near ones that each ring, low and round."""
    n = n_(dur); x = shaped(r, n, [(100, -34), (400, -14), (1000, -3), (2200, 0), (4000, -4), (7000, -14), (12000, -30)]) * .0085 * (.7 + .6 * slow(r, n, .4))
    at = poisson_by(r, 420 * (.6 + .8 * slow(r, n, .5))); grains(x, at, rand_log(r, 900, 3600, len(at)), 1.4, .10 * r.pareto(2.2, len(at)).clip(0, 6) * .35, 3, True)
    at = poisson_by(r, 22 * (.6 + .8 * slow(r, n, .5))); fs = rand_log(r, 900, 3400, len(at)); bubbles(x, at, fs, .018 * (1300 / fs) ** .6 * r.pareto(2.0, len(at)).clip(.05, 6), r.uniform(0, .12, len(at)), True); return x
def rain_leaves(r, dur=14):
    """Rain in willows and on wet earth: duller taps, and drops that gather and fall."""
    n = n_(dur); x = shaped(r, n, [(100, -30), (300, -10), (800, -1), (1800, 0), (4000, -9), (9000, -30)]) * .0095 * (.7 + .6 * slow(r, n, .4))
    at = poisson_by(r, 260 * (.6 + .8 * slow(r, n, .5))); grains(x, at, rand_log(r, 450, 2400, len(at)), 1.8, .15 * r.pareto(2.1, len(at)).clip(0, 6) * .4, 5, True)
    at = poisson(r, 8, dur); grains(x, at, rand_log(r, 260, 900, len(at)), 3, r.uniform(.1, .45, len(at)), 6, True); return x
def rain_roof(r, dur=14):
    """The same rain from under a tiled roof: clay ticking, a soft roar in the timbers, and none of the hiss."""
    n = n_(dur); x = shaped(r, n, [(50, -24), (130, -8), (300, -2), (800, 0), (2000, -4), (4000, -14), (9000, -38)]) * .020 * (.85 + .3 * slow(r, n, .5))
    at = poisson(r, 230, dur); fs = rand_log(r, 420, 2300, len(at)); grains(x, at, fs, r.uniform(1.2, 2.4, len(at)), .36 * r.pareto(2.1, len(at)).clip(0, 6) * .4, 7, True)
    ir = room(r, .35, 3000); y = fftconvolve(np.concatenate([x[-len(ir):], x]), ir)[len(ir):len(ir) + n]; return x * .7 + y * .6
def drip(r):
    """A drop from the eaves into standing water."""
    n = n_(.35); x = np.zeros(n); f = rand_log(r, 700, 1900); grains(x, [.02], [f * 2.3], [2], [.12], int(r.integers(1e6)))
    bubbles(x, [.03, .03 + r.uniform(.02, .05)], [f, f * r.uniform(1.2, 1.6)], [.22, .07], [.14, .2]); return fades(x, .001, .05)

# ---- wind ----
def leaves(r, dur=16):
    """Willows: one long sigh of thousands of soft leaves, dark, rising and going off slowly. No ticks in it (heard as rain), nothing
    quick in it (heard as a brush on cloth), and next to nothing over 3 kHz (heard, for an hour, as hiss)."""
    n = n_(dur); x = np.zeros(n)
    for lo, hi, g, hz in ((260, 560, .25, .35), (500, 1100, .7, .5), (1000, 2000, .7, .7), (1800, 3000, .28, .9)): x += norm(band(white(r, n), lo, hi, 1, True)) * g * (.25 + 1.3 * slow(r, n, hz) ** 1.6)
    return low(x, 3800, 2, True) * .05
def boughs(r, dur=12):
    """Wind in bare twigs and needles: a breath with wandering, half-heard notes in it."""
    n = n_(dur); t = np.arange(n) / SR; x = shaped(r, n, [(60, -14), (200, -4), (500, 0), (1100, -4), (2500, -14), (7000, -30)]) * .05 * (.5 + slow(r, n, .6))
    for f0 in (370, 560, 820, 1230):
        s = np.exp(1j * 2 * np.pi * np.cumsum(f0 * (1 + .16 * (slow(r, n, .35) - .5))) / SR); b = low(white(r, n), 26, 2, True) + 1j * low(white(r, n), 26, 2, True)
        x += np.real(b * s) * .55 * slow(r, n, .5).clip(0, None) ** 2 * (370 / f0) ** .5
    k = n_(.5); w = np.linspace(0, 1, k); x[:k] = x[:k] * w + 0 * x[:k]; return x
def air(r, dur=12):
    """Wind over open water and the hills behind it: low, dark and wide. More than this between 250 and 1000 Hz is a ventilator; much under 80, an engine."""
    n = n_(dur); x = shaped(r, n, [(30, -30), (70, -8), (130, 0), (220, -1), (420, -10), (1200, -23), (4000, -40)]); return x * .07 * (.45 + 1.1 * slow(r, n, .5) ** 1.5)
def reeds(r, dur=9):
    """Dry reeds: long hollow stalks and paper leaves."""
    n = n_(dur); x = np.zeros(n); at = poisson_by(r, 700 * (.2 + 1.5 * slow(r, n, 1.1) ** 2)); grains(x, at, rand_log(r, 700, 2600, len(at)), r.uniform(1.2, 3, len(at)), .13 * r.pareto(2.6, len(at)).clip(0, 4) * .5, 11, True)
    at = poisson(r, 5, dur); grains(x, at, rand_log(r, 500, 1100, len(at)), 9, r.uniform(.03, .16, len(at)), 12, True); return x + shaped(r, n, [(200, -24), (700, -4), (1400, 0), (2600, -8), (5000, -26), (9000, -50)]) * .016

# ---- fire, ice, snow ----
def fire(r, dur=11):
    """A brazier: a flutter, and wood cracking."""
    n = n_(dur); x = shaped(r, n, [(40, -8), (90, 0), (220, -5), (600, -16), (2500, -30), (9000, -44)]) * .024 * (.3 + 1.4 * slow(r, n, 7) ** 1.5)
    at = poisson(r, 5, dur); at = np.concatenate([at] + [a + r.exponential(.05, r.integers(1, 7)) for a in at[::4]]); at = at[at < dur]
    grains(x, at, rand_log(r, 900, 6000, len(at)), r.uniform(1.2, 4, len(at)), .30 * r.pareto(1.7, len(at)).clip(.02, 5) * .4, 13, True); return x + fftconvolve(x, modes(n_(.12), [(410, 1, .08), (655, .7, .07), (1130, .5, .05)]) / 200)[:n] * .6
def ice_ping(r):
    """A crack somewhere on the ice, heard along it: a tick, and after it the low notes trailing the high ones."""
    n = n_(1.8); f = np.fft.rfftfreq(n, 1 / SR); far = r.uniform(.05, .11); delay = far * np.sqrt(700 / np.maximum(f, 60)) + .012 * np.interp(f, np.linspace(0, SR / 2, 300), r.standard_normal(300)); ph = -2 * np.pi * np.cumsum(delay) * (f[1] - f[0])
    mag = np.exp(-((np.log(np.maximum(f, 1)) - np.log(1100)) / 1.0) ** 2) * (f > 70) * np.interp(f, np.linspace(0, SR / 2, 900), r.uniform(.15, 1, 900)); x = np.fft.irfft(mag * np.exp(1j * ph), n); x /= np.abs(x).max(); x = np.roll(x, n_(.01)); return fades(wetten(x * .5 * np.exp(-np.arange(n) / SR * 3), room(r, 1.6, 1800), .7, False), .002, .3)
def ice_boom(r):
    """The whole sheet shifting, a long way out: it comes up out of nothing, low, and goes."""
    n = n_(4.2); return fades(band(r.standard_normal(n), 44, 150, 2) * env(n, [(0, 0), (.5, .7), (.9, 1), (1.6, .45), (4.1, 0)]) * (.5 + slow(r, n, 5, False)) * .8, .1, .9)
# ---- feet ----
def plank(r, f=1.0, ring_s=.06):
    """What a board answers when it's struck: dozens of short resonances, the lowest the strongest."""
    k = 60; fs = np.sort(rand_log(r, 85, 3800, k)) * f; n = n_(ring_s * 4); x = modes(n, [(a, r.uniform(.2, 1) * r.choice([-1, 1]) * (a / 300) ** -.55 if a > 140 else r.uniform(.5, 1) * .9, ring_s * (300 / a) ** .35 * r.uniform(.7, 1.3)) for a in fs]); return x / np.sqrt(np.sum(x * x))
def tread(r, x, at, p, soft, level):
    """A sole meeting a surface: pressure over a few milliseconds, rough."""
    m = n_(soft); e = np.sin(np.linspace(0, np.pi, m)) ** 1.5 * (1 + .45 * r.standard_normal(m)); put(x, at, fftconvolve(e / np.sqrt(np.sum(e * e)), p), level)
def on_boards(r, stairs=False):
    """A silk-soled shoe on red boards: heel, then ball, a little scuff; under the boards, a hollow."""
    n = n_(.5); x = np.zeros(n); p = plank(r, r.uniform(.9, 1.12) * (1.25 if stairs else 1), .085 if stairs else .055); gap = r.uniform(.05, .085); tread(r, x, .004, p, r.uniform(.004, .008), .10); tread(r, x, .004 + gap, p, r.uniform(.009, .016), .055)
    x += band(white(r, n), 1100, 5200, 1) * env(n, [(0, 0), (.01, .5), (.03, .15), (gap + .02, 1), (.17, 0)]) * r.uniform(.0008, .003); x = high(x, 230, 2)          # the hollow is there, not the thud: in a crowd, thuds were heard as a heart
    if stairs and r.random() < .5 or r.random() < .10: put(x, .05, creak(r, .2, r.uniform(60, 90), r.uniform(110, 170)), .25)
    return fades(x, .001, .06)
def on_clay(r):
    """The terrace: fired clay, flat and dry, with grit on it."""
    n = n_(.32); x = np.zeros(n); p = plank(r, 1.7, .016); gap = r.uniform(.05, .08); tread(r, x, .004, p, .004, .07); tread(r, x, .004 + gap, p, .010, .04); at = np.clip(r.gamma(2, .035, 18), 0, .25); grains(x, at, rand_log(r, 2200, 7000, 18), 2, .018 * r.uniform(.2, 1, 18), int(r.integers(1e6))); return fades(high(x, 200, 2), .001, .05)
def on_ground(r):
    """Grass and earth: hardly a blow, more of a brush."""
    n = n_(.36); x = low(white(r, n), 150, 2) * env(n, [(0, 0), (.02, 1), (.09, 0)]) * .30; k = 70; at = np.clip(r.gamma(2.2, .042, k), 0, .3); grains(x, at, rand_log(r, 700, 4200, k), r.uniform(1.5, 4, k), .13 * r.pareto(2.2, k).clip(.05, 4) * .6, int(r.integers(1e6))); return fades(x, .004, .06)
def on_snow(r):
    """Dry snow: it packs down in hundreds of small breaks, with a creak in the cold."""
    n = n_(.46); x = np.zeros(n); dur = r.uniform(.2, .28); t = np.sort(r.beta(1.6, 1.9, 210) * dur) + .01; f0 = r.uniform(1300, 1900); fs = f0 * (1 + .5 * t / dur) * np.exp(r.normal(0, .28, 210)); grains(x, t, fs, r.uniform(2, 6, 210), .13 * r.pareto(2.5, 210).clip(.1, 4) * .5, int(r.integers(1e6)))
    x += low(white(r, n), 210, 2) * env(n, [(0, 0), (.03, 1), (dur, .3), (dur + .05, 0)]) * .22; x += band(white(r, n), 1500, 7000, 1) * env(n, [(0, 0), (.02, .7), (dur * .6, 1), (dur + .06, 0)]) * .02; return fades(x, .003, .06)
def in_water(r):
    """Wading, shin deep: in, a swirl, and the drops coming off the foot."""
    n = n_(.95); x = band(coloured(r, n, 1.4), 150, 800, 1) * env(n, [(0, 0), (.04, 1), (.14, .4), (.35, .3), (.7, 0)]) * .06; put(x, 0, splash(r, .35, 420, (450, 4200), .05, (.18, .14))); put(x, .12, splash(r, .8, 150, (350, 2600), .045, (.35, .22))); return fades(x, .004, .12)
def stroke(r):
    """An arm's pull, swimming."""
    n = n_(1.5); x = np.zeros(n); put(x, 0, splash(r, .3, 300, (500, 4000), .035, (.2, .15))); put(x, .15, splash(r, 1.1, 170, (260, 1500), .06, (.35, .2))); x += band(coloured(r, n, 1.6), 120, 620, 1) * bump(n, .35, 1.8) * .05; return fades(x, .01, .25)
# ---- boats and hands ----
def creak(r, dur, f0, f1, wood=1.0):
    """Stick and slip: rope or a peg turning in wood, catching and letting go, never twice alike."""
    n = n_(dur); f = np.interp(np.linspace(0, 1, n), [0, .3, .75, 1], [f0, f1, f1 * .8, f0 * .7]) * (1 + 1.1 * (slow(r, n, 18, False) - .5)).clip(.3, 2); ph = np.cumsum(f) / SR; k = np.nonzero(np.diff(np.floor(ph + .35 * low(r.standard_normal(n), 60, 1) * 12), prepend=0) > 0)[0]; e = np.zeros(n); e[k] = r.pareto(2, len(k)).clip(.1, 4); e *= bump(n, .45, 1.1)
    return fades(high(fftconvolve(e, plank(r, 1.8, .03))[:n], 250, 1) * .09 * wood, .01, .04)
def oar(r):
    """One stroke: the oar turns in its lock, goes in, pulls, comes out and drips."""
    n = n_(3.0); x = np.zeros(n); put(x, .02, creak(r, r.uniform(.24, .36), 26, r.uniform(55, 80)), .9); tread(r, x, .16, plank(r, 1.3, .04), .005, .05)
    put(x, .34, splash(r, .5, 420, (380, 3400), .05, (.2, .15))); m = n_(.95); put(x, .55, band(coloured(r, m, 1.5), 140, 700, 1) * bump(m, .35, 1.6) * .06); put(x, .6, splash(r, .9, 130, (300, 1500), .045, (.4, .2))); put(x, .75, creak(r, .5, 22, r.uniform(38, 52), .6), .5)
    k = 13; at = 1.55 + np.sort(r.gamma(1.4, .28, k)).clip(0, 1.3); fs = rand_log(r, 900, 2700, k); bubbles(x, at, fs, .05 * r.uniform(.2, 1, k) * np.exp(-(at - 1.5)), .12); return fades(x, .004, .2)
def rope(r):
    n = n_(1.1); x = np.zeros(n); put(x, .02, creak(r, r.uniform(.5, .9), 18, r.uniform(34, 60)), .8); tread(r, x, r.uniform(.1, .5), plank(r, .9, .07), .008, .06); return fades(x, .01, .1)
def sail(r):
    """Sewn cloth filling: a soft clap and the flutter down its edge."""
    n = n_(1.5); x = low(white(r, n), 240, 2) * env(n, [(0, 0), (.03, 1), (.16, .2), (.5, 0)]) * .5; t = .12
    while t < 1.0: m = n_(.07); put(x, t, band(white(r, m), 250, 2600, 1) * bump(m, .15, 2), .10 * (1.1 - t)); t += r.uniform(.045, .09)
    return fades(x, .004, .2)
def silk(r):
    """Layers of silk as somebody turns: high, dry, whispering, in folds rather than one sweep."""
    n = n_(.9); x = np.zeros(n)
    for _ in range(int(r.integers(3, 6))): m = n_(r.uniform(.12, .34)); put(x, r.uniform(0, .5), band(white(r, m), r.uniform(1800, 3000), r.uniform(6500, 11000), 1) * bump(m, r.uniform(.2, .6), 1.6) * (.3 + slow(r, m, 30, False)), r.uniform(.02, .06))
    k = 60; at = np.clip(r.normal(.4, .16, k), 0, .8); grains(x, at, rand_log(r, 2500, 8000, k), 2, .05 * r.uniform(.1, 1, k), int(r.integers(1e6))); return fades(x, .02, .15)
def pour(r):
    """Wine into a small cup, the note rising as it fills."""
    n = n_(2.1); x = np.zeros(n); d = 1.5; at = np.sort(r.uniform(.05, d, 420)); fs = np.interp(at, [0, d], [520, 1500]) * np.exp(r.normal(0, .35, 420)); bubbles(x, at, fs, .03 * (900 / fs) ** .5 * r.pareto(2.3, 420).clip(.05, 4), r.uniform(0, .02, 420)); t = np.arange(n) / SR; res = np.interp(t, [0, d], [640, 1750]); w = r.standard_normal(n); c = np.cos(2 * np.pi * np.cumsum(res) / SR); x += low(w * c, 130, 2) * c * env(n, [(0, 0), (.08, 1), (d, 1), (d + .1, 0)]) * .22; return fades(x, .01, .2)
def cup(r):
    """Two cups touched together."""
    f = r.uniform(2350, 2750); n = n_(.7); return fades(hit(r, n, [(f, 1, .35), (f * 1.013, .7, .3), (f * 1.93, .5, .16), (f * 2.71, .4, .1), (f * .43, .3, .06), (f * 3.9, .2, .05)], .0005, 1) * .16, .0003, .1)
def rings(r):
    """Two rings, one put on after the other: small, gold, high."""
    n = n_(1.8); x = np.zeros(n)
    for t, f in ((.0, 4180), (.42, 5010)): put(x, t, hit(r, n_(1.2), [(f, 1, .8), (f * 1.006, .6, .7), (f * 1.62, .35, .4), (f * 2.4, .2, .2)], .0004, .6), .08)
    return fades(x, .0003, .3)
def box(r):
    """A lacquer lid lifted, and what's inside unwrapped."""
    n = n_(1.5); x = np.zeros(n); tread(r, x, .01, plank(r, 2.4, .03), .003, .05); tread(r, x, .10, plank(r, 2.2, .03), .004, .03); put(x, .3, silk(r), .9); put(x, .7, silk(r), .6); return fades(x, .001, .2)
def brush(r):
    """A brush on paper: three strokes."""
    n = n_(1.7); x = np.zeros(n); t = .02
    for _ in range(3): m = n_(r.uniform(.18, .42)); put(x, t, band(white(r, m), 700, 4200, 1) * bump(m, .25, 1.2) * (.4 + slow(r, m, 40, False)), .025); t += m / SR + r.uniform(.08, .2)
    return fades(x, .005, .1)
def clap(r):
    n = n_(.16); return fades(hit(r, n, [(r.uniform(720, 1150), 1, .035), (r.uniform(1400, 2100), .7, .02), (r.uniform(2600, 3600), .4, .012)], .0012, 2.5) * .5 + band(white(r, n), 900, 6000, 1) * np.exp(-np.arange(n) / SR * 130) * .3, .0005, .03) * .7
def carve(r):
    """A knife along the grain."""
    n = n_(.5); x = np.zeros(n); d = r.uniform(.2, .34); at = np.sort(r.uniform(.01, d, 120)); grains(x, at, rand_log(r, 1400, 4600, 120), r.uniform(2, 5, 120), .10 * r.uniform(.3, 1, 120) * (at / d) ** .5, int(r.integers(1e6))); put(x, d, hit(r, n_(.14), [(720, 1, .04), (1480, .5, .03)], .002), .05); return fades(x, .003, .05)
def set_down(r):
    """A paper lantern put on the water and given a push."""
    n = n_(1.8); x = np.zeros(n); put(x, .02, slosh(r, .6, 360, 1.1), .6); put(x, .7, slosh(r, 1.0, 260, .7), .4); m = n_(.35); put(x, 0, band(white(r, m), 700, 3500, 1) * bump(m, .3, 2) * .02); return fades(x, .005, .3)
def fish(r):
    n = n_(1.2); x = np.zeros(n); put(x, .01, slosh(r, .38, 640, 1.8), 1.0); bubbles(x, [.03, .06, .12], [430, 610, 820], [.2, .12, .08], .12); put(x, .4, slosh(r, .7, 300, .5), .25); return fades(x, .002, .2)

LOOPS = {"lake": lake, "waves": waves, "rain-lake": rain_lake, "rain-leaves": rain_leaves, "rain-roof": rain_roof, "leaves": leaves, "boughs": boughs, "air": air, "reeds": reeds, "fire": fire}
ONCE = {"boards": (on_boards, 9), "stairs": (lambda r: on_boards(r, True), 7), "clay": (on_clay, 7), "ground": (on_ground, 7), "snow": (on_snow, 7), "wade": (in_water, 6), "stroke": (stroke, 4), "lap": (lick, 10), "drip": (drip, 6), "oar": (oar, 4), "rope": (rope, 4), "sail": (sail, 3), "silk": (silk, 8), "clap": (clap, 6), "carve": (carve, 4), "lantern": (set_down, 2), "fish": (fish, 2), "ping": (ice_ping, 4), "boom": (ice_boom, 2), "pour": (pour, 1), "cup": (cup, 2), "rings": (rings, 1), "box": (box, 1), "brush": (brush, 3)}
