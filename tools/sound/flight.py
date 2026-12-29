"""What the hall's flight sounds like: two carp as long as a street, who sing to each other under the floor; the lake pouring off
the rim; the shudder as it lets go; and the sleeper waking and nodding. One file and one loop, fetched only when a flight is near."""
from lib import *
from scipy.signal import fftconvolve

def _sing(r, dur, line, vowel, level=1.0):
    """One long note that wanders. line: [(s, midi)], vowel: [(s, Hz)] where its colour is. Low down, but with enough above for a telephone."""
    n = n_(dur); t = np.arange(n) / SR; s, m = zip(*line); midi = np.interp(t, s, m); k = n_(.35); w = np.hanning(k); midi = np.convolve(np.pad(midi, k, "edge"), w / w.sum(), "same")[k:-k]
    midi = midi + .10 * np.sin(6.283 * 4.3 * t + 2 * np.sin(1.1 * t)) * np.clip(t / dur * 1.6 - .2, 0, 1) + .30 * slow(r, n, .7, False) + .10 * slow(r, n, 2.6, False) - .8 * np.exp(-t / .5); f = 440 * 2 ** ((midi - 69) / 12); ph = 2 * np.pi * np.cumsum(f) / SR
    vs, vf = zip(*vowel); v = np.interp(t, vs, vf); x = np.zeros(n)
    for h in range(1, 15): g = np.exp(-(np.log2(h * f / v) / .62) ** 2) + .55 * np.exp(-(np.log2(h * f / 118) / .55) ** 2) + .16 * np.exp(-(np.log2(h * f / (v * 2.7)) / .3) ** 2); x += np.sin(h * ph + r.uniform(0, 6.28) + .9 * slow(r, n, 1.1, False)) * g * np.clip(.65 + .8 * slow(r, n, 1.7, False), .1, 2) / h ** .25
    breath = band(white(r, n), 180, 1500) * .11 * (1 + slow(r, n, 2, False)); a = np.sin(np.pi * np.clip(t / dur, 0, 1) ** .7) ** 1.1; return (x * .22 + breath) * a * level
def _under(r, x, secs=3.4, wet=.55):
    """Heard through water and a floor, with the mountains answering."""
    ir = room(r, secs, 1500, 5); y = np.concatenate([x, np.zeros(n_(secs * .8))]); return low(y, 2400) * .8 + fftconvolve(y, ir)[:len(y)] * wet
GROAN = .5                                                                      # how loud the stone is as the lake lets go of it: at 1 it was heard as an engine
GOLD = [([(0, 38), (1.6, 38), (3.0, 42), (5.2, 42), (7.4, 38)], [(0, 210), (3, 420), (7.4, 190)], 7.4), ([(0, 42), (1.2, 45), (3.6, 45), (6.4, 38)], [(0, 300), (2.4, 560), (6.4, 200)], 6.4), ([(0, 38), (2.6, 33), (6.8, 33)], [(0, 260), (2, 330), (6.8, 170)], 6.8)]
RED = [([(0, 45), (1.0, 47), (2.6, 50), (4.8, 50), (6.0, 47)], [(0, 380), (2.6, 760), (6, 330)], 6.0), ([(0, 50), (1.4, 54), (3.4, 52), (5.6, 45)], [(0, 520), (1.6, 900), (5.6, 330)], 5.6), ([(0, 45), (2.0, 45), (3.0, 42), (5.8, 45)], [(0, 340), (2.4, 600), (5.8, 360)], 5.8)]
def gold(r, i): line, v, d = GOLD[i % 3]; return _under(r, _sing(r, d, line, v))
def red(r, i): line, v, d = RED[i % 3]; return _under(r, _sing(r, d, line, v, .9))
def lets_go(r, i=0):
    """The shudder, and the lake letting go of a thing that size: a groan of stone, then all the edges of the water at once."""
    d = 13; n = n_(d); t = np.arange(n) / SR; k = env(n, [(0, 0), (.4, .7), (2.6, 1), (5, .35), (9, .1), (d, 0)]); x = low(coloured(r, n, -1.2), 140) * k * 1.5
    for j in range(26): at = r.uniform(.2, 5.5); m = n_(r.uniform(.5, 1.6)); f0 = r.uniform(38, 120); q = np.sin(np.cumsum(2 * np.pi * f0 * (1 - .25 * np.linspace(0, 1, m)) / SR)); q = np.tanh(q * 3) * bump(m, .2) * r.uniform(.05, .22); put(x, at, band(q, 45, 900), GROAN)
    w = shaped(r, n, [(80, -14), (300, -4), (700, 0), (1800, -5), (4500, -15), (9000, -28), (15000, -40)]); x += w * env(n, [(0, 0), (1.6, .02), (3.2, .30), (6, .36), (9, .15), (d, 0)]) * (.7 + .6 * slow(r, n, 1.4, False)) * .8
    at = np.sort(r.uniform(1.6, 10, 900)); fs = rand_log(r, 170, 1500, len(at)); bubbles(x, (at * SR).astype(int), fs, .05 * (500 / fs) ** .5 * r.pareto(2, len(at)).clip(.05, 5), r.uniform(0, .12, len(at))); return fades(x, .02, 1.2)
def wakes(r, i=0):
    """The sleeper opens their eyes: a breath in, that goes on. (Steps before it, seven thuds, were heard as a giant running.)"""
    d = 8.5; n = n_(d); x = np.zeros(n)
    b = band(white(r, n), 160, 900) * env(n, [(0, 0), (3.6, 0), (6.4, 1), (7.2, .8), (d, 0)]) * .5; return _under(r, x + b, 2.8, .7)
def nods(r, i=0):
    d = 6; n = n_(d); k = env(n, [(0, 0), (1.2, .8), (2.4, .2), (3.6, 1), (4.8, .3), (d, 0)]); g = low(coloured(r, n, -1), 260) * k * 1.3 + band(white(r, n), 260, 1100) * k ** 2 * .10 * (1 + slow(r, n, 9, False)); b = band(white(r, n), 140, 700) * env(n, [(0, 0), (3.8, 0), (4.6, .7), (d, 0)]) * .4; return _under(r, g + b, 2.8, .5)
def hums(r, i=0):
    """The sleeper, passed by night: a breath let go, the first line of A Hundred Years (music.py) hummed through a shut mouth, and a breath in. The opera's old throat half as big again gives it somebody's
    breath and buzz; by itself its slides were comic, so under it there are plain notes, which by themselves were a horn."""
    import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../opera/voice")); from singer import sing, syl
    d = 14; n = n_(d); t = np.arange(n) / SR; notes = [(2.0, 1.05, 50), (3.05, .5, 53), (3.55, .5, 52), (4.05, 1.1, 50), (5.15, .55, 52), (5.7, .6, 53), (6.3, 3.6, 57)]
    y = sing([syl(at - 1, "hum", [(l * .94, m)], .42) for at, l, m in notes], "old", size=1.45, vib=(4.2, 12), breath=2.6, waver=.5); x = np.zeros(n); put(x, 1.0, low(y / np.abs(y).max(), 1100))
    midi = np.interp(t, [q for at, l, m in notes for q in (at + .03, at + l - .04)], [m for _, _, m in notes for _ in (0, 1)]); a = np.zeros(n)
    for k, (at, l, m) in enumerate(notes): u = (t - at) / l; a = np.maximum(a, np.clip(u * l / .12, 0, 1) * np.clip((1 - u) * l / (.10 if k < 6 else 1.6), 0, 1) * (u > 0) * (u < 1))
    k = n_(.06); a = np.convolve(a, np.hanning(k) / np.hanning(k).sum(), "same"); f = 440 * 2 ** ((midi + .2 * (slow(r, n, 1.6, False) - .5) - 69) / 12); ph = 2 * np.pi * np.cumsum(f) / SR
    x = x * .55 + .30 * a * sum(np.sin(h * ph + r.uniform(0, 6.28)) / h ** 1.1 * np.exp(-(np.log2(h * f / 230) / .7) ** 2) for h in range(1, 7)); b = band(white(r, n), 160, 900)
    return _under(r, x + b * a * .02 + b * env(n, [(0, 0), (.6, .8), (1.3, .4), (1.9, 0), (10.4, 0), (11.6, .6), (12.6, .15), (d, 0)]) * .06, 2.6, .45)
ONCE = {"gold": (gold, 3), "red": (red, 3), "letsgo": (lets_go, 1), "wakes": (wakes, 1), "nods": (nods, 1), "hums": (hums, 1)}
def pouring(r, dur=9):
    """All round the rim at once, near to: a weir more than a waterfall, with threads in it."""
    n = n_(dur); go = .75 + .4 * slow(r, n, .8); x = shaped(r, n, [(70, -18), (200, -7), (600, -1), (1600, 0), (4200, -4), (9000, -13), (16000, -28)]) * .05 * go
    at = poisson_by(r, 420 * go); fs = rand_log(r, 260, 2600, len(at)); bubbles(x, at, fs, .05 * (700 / fs) ** .5 * r.pareto(2.0, len(at)).clip(.05, 6), r.uniform(0, .10, len(at)), True); return x
