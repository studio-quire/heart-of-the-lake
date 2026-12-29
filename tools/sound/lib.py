"""What every sound here is made of: noise, filters, grains, bubbles, struck and dispersive things. Mono, float64, SR."""
import numpy as np
from numba import njit
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve

SR = 44100
def n_(s): return int(round(s * SR))
def rng(seed): return np.random.default_rng(seed)
def db(x): return 10 ** (x / 20)

def white(r, n): return r.standard_normal(n)
def coloured(r, n, slope):
    """Noise whose power falls by `slope` in f^-slope; circular, so it loops."""
    f = np.fft.rfftfreq(n, 1 / SR); f[0] = f[1]
    return norm(np.fft.irfft(np.fft.rfft(white(r, n)) * (f / 1000) ** (-slope / 2), n))
def shaped(r, n, points):
    """Circular noise with the spectrum given as [(hz, dB)...]."""
    f = np.maximum(np.fft.rfftfreq(n, 1 / SR), 1)
    g = np.interp(np.log(f), np.log([p[0] for p in points]), [p[1] for p in points])
    return norm(np.fft.irfft(np.fft.rfft(white(r, n)) * db(g), n))
def norm(x): return x / (np.sqrt(np.mean(x * x)) + 1e-12)
def band(x, lo, hi, order=2, loop=False):
    s = butter(order, [lo, min(hi, SR * .49)], "band", fs=SR, output="sos"); return ring(s, x) if loop else sosfilt(s, x)
def low(x, f, order=2, loop=False):
    s = butter(order, f, "low", fs=SR, output="sos"); return ring(s, x) if loop else sosfilt(s, x)
def high(x, f, order=2, loop=False):
    s = butter(order, f, "high", fs=SR, output="sos"); return ring(s, x) if loop else sosfilt(s, x)
def ring(s, x):  # filter as if x had always been going round
    k = min(len(x), SR); return sosfilt(s, np.concatenate([x[-k:], x]))[k:]
def slow(r, n, hz, loop=True):
    """A smooth wander 0..1ish (mean .5) with nothing faster than hz."""
    f = np.fft.rfftfreq(n, 1 / SR); X = np.fft.rfft(white(r, n)) * np.exp(-(f / hz) ** 2); X[0] = 0
    x = np.fft.irfft(X, n); return np.maximum(0, .5 + x / (np.std(x) + 1e-12) * .22)

def env(n, pts):
    """Straight lines between (seconds, level)."""
    return np.interp(np.arange(n) / SR, [p[0] for p in pts], [p[1] for p in pts])
def bump(n, attack, power=2.0):
    """Rises over `attack` of its length, falls off over the rest."""
    t = np.linspace(0, 1, n, endpoint=False); return np.where(t < attack, np.sin(t / attack * np.pi / 2) ** 2, np.clip((1 - t) / (1 - attack), 0, 1) ** power)
def put(out, at, x, g=1.0, loop=False):
    at = max(0, at)
    i = int(at * SR); n = len(out)
    if loop:
        idx = (i + np.arange(len(x))) % n; np.add.at(out, idx, x * g)
    else:
        a, b = max(0, i), min(n, i + len(x))
        if b > a: out[a:b] += x[a - i:b - i] * g

@njit(cache=True)
def _bubbles(out, at, f0, amp, rise, loop):
    n = len(out)
    for k in range(len(at)):
        f = f0[k]; d = 0.13 * f + 0.0072 * f ** 1.5; m = int(6.5 / d * 44100); i0 = int(at[k] * 44100); ph = 0.0
        for j in range(m):
            t = j / 44100; ph += 2 * np.pi * f * (1 + rise[k] * d * t) / 44100
            i = i0 + j
            if i >= n:
                if not loop: break
                i -= n
                if i >= n: break
            out[i] += amp[k] * np.sin(ph) * np.exp(-d * t) * min(1.0, j / 22.0)
def bubbles(out, at, f0, amp, rise, loop=False):
    """Air caught in water: each rings at its size's pitch, dies at the rate water makes it, and climbs as it nears the top."""
    at, f0, amp, rise = [np.broadcast_to(np.asarray(a, float), (len(at),)).copy() for a in (at, f0, amp, rise)]; _bubbles(out, at, f0, amp, rise, loop)

@njit(cache=True)
def _grains(out, at, f, q, amp, seed, loop):
    """Short bursts of noise, each through its own resonance: leaf on leaf, snow giving way, a drop on a shingle."""
    np.random.seed(seed); n = len(out)
    for k in range(len(at)):
        w = 2 * np.pi * f[k] / 44100; r = np.exp(-w / (2 * q[k])); c = 2 * r * np.cos(w); m = int(min(6.9 / (w / (2 * q[k])), 8000)); y1 = 0.0; y2 = 0.0; i0 = int(at[k] * 44100); hit = max(8, int(m * .12)); g = amp[k] * (1 - r)
        for j in range(m):
            x = (np.random.random() * 2 - 1) * (1 - j / hit) if j < hit else 0.0
            y = x + c * y1 - r * r * y2; y2 = y1; y1 = y; i = i0 + j
            if i >= n:
                if not loop: break
                i -= n
                if i >= n: break
            out[i] += y * g
def grains(out, at, f, q, amp, seed=1, loop=False):
    at, f, q, amp = [np.broadcast_to(np.asarray(a, float), (len(at),)).copy() for a in (at, f, q, amp)]; _grains(out, at, f, q, amp, seed, loop)

def modes(n, parts, t0=0.0):
    """A struck thing: parts are (hz, level, seconds to fall 60 dB)."""
    t = np.arange(n) / SR; x = np.zeros(n)
    for i, (f, g, d) in enumerate(parts): x += g * np.sin(2 * np.pi * f * t + i * 1.7) * np.exp(-6.91 * t / d)
    return x
def hit(r, n, parts, soft=.002, noise=.3):
    """The same, struck with something of a softness: the blow itself shaped and passed through the thing's modes."""
    m = n_(max(.0006, soft)); e = np.zeros(n); e[:m] = np.sin(np.linspace(0, np.pi, m)) * (1 + noise * r.standard_normal(m)); e[:m] /= np.sum(np.abs(e[:m])) + 1e-9
    return fftconvolve(e, modes(n, parts))[:n]
def rand_log(r, a, b, n=None): return np.exp(r.uniform(np.log(a), np.log(b), n))
def poisson(r, rate, dur):
    k = r.poisson(rate * dur); return np.sort(r.uniform(0, dur, k))
def poisson_by(r, rate):
    """Times where `rate` (events a second, per sample) says how thick they fall."""
    hits = r.random(len(rate)) < rate / SR; return np.nonzero(hits)[0] / SR
def tone(freq, amp, ph0=0.0):
    """A sine whose pitch and level are given at every sample."""
    return amp * np.sin(ph0 + 2 * np.pi * np.cumsum(freq) / SR)
def fades(x, a=.003, b=.02):
    x = x.copy(); i, j = n_(a), n_(b); x[:i] *= np.linspace(0, 1, i); x[-j:] *= np.linspace(1, 0, j) ** 2; return x
def room(r, secs, dark=3500, early=6):
    """An impulse response: a small wooden room, or with more seconds a hall."""
    n = n_(secs); t = np.arange(n) / SR; x = r.standard_normal(n) * np.exp(-6.9 * t / secs); x = low(x, dark, 1); x[:n_(.004)] = 0; x = x / np.sqrt(np.sum(x * x)) * .7
    for i in range(early): x[n_(r.uniform(.003, .03))] += r.uniform(.15, .4) * r.choice([-1, 1])
    return x
def wetten(x, ir, wet=.3, tail=True):
    y = fftconvolve(x, ir); y = y if tail else y[:len(x)]; d = np.zeros(len(y)); d[:len(x)] = x; return d * (1 - wet * .5) + y * wet
