"""From a line of Hindi and its notes to a singer's throat, folds and lungs, and so to sound.

    sing([syl(0.5, "g.o.l", [(0.4, 69)], .7), syl(0.9, "h.E", [(0.4, 69)]), ...], "lead") -> mono, 44.1 kHz

The throat is the opera's (opera/voice/tract.py). What's here is another language in it and another way of singing: the voice
forward and open, near a call; little vibrato and that late; the pitch slid and turned about rather than shaken; voiced
consonants really voiced. A syllable is its sounds with dots between them, the vowel the one that carries the note:
    aa a i u e E(ai) o O(au), with ~ after for through the nose;   k kh g gh  ch chh j jh  T Th D Dh (tongue curled back)
    t th d dh  p ph b bh  m n  r R(flapped, curled back) l y v s sh h.
at is when the vowel lands. A note is (seconds, midi) or (seconds, midi, slide): slide, seconds taken to come to it from the last one.
"""
import json, os, sys
import numpy as np
from scipy.signal import resample_poly, butter, sosfilt, lfilter
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "opera", "voice"))
from tract import run, nose_faces, FS, DXMIN
from vowels import AT
from singer import smooth, ramp, drift, shape, CR, HOP, SR

VOW = {k: [(r["f1"], r["len"], np.array(r["d"])) for r in v] for k, v in json.load(open(os.path.join(HERE, "vowels.json"))).items()}
# centimetres back from the lips, how wide, how open at its closest, how long it's held, kind
CONS = {
    "p": (0, .7, 0, .075, "stop"), "ph": (0, .7, 0, .075, "asp"), "b": (0, .7, 0, .07, "voiced"), "bh": (0, .7, 0, .065, "breathy"), "m": (0, .7, 0, .092, "nasal"), "v": (0, .7, .12, .075, "side"),
    "t": (1.0, .8, 0, .075, "stop"), "th": (1.0, .8, 0, .07, "asp"), "d": (1.0, .8, 0, .06, "voiced"), "dh": (1.0, .8, 0, .06, "breathy"), "n": (1.3, .8, 0, .07, "nasal"), "l": (1.5, .8, .08, .085, "side"),
    "T": (2.3, .8, 0, .06, "stop"), "Th": (2.3, .8, 0, .06, "asp"), "D": (2.3, .8, 0, .05, "voiced"), "Dh": (2.3, .8, 0, .05, "breathy"), "R": (2.4, .8, .008, .024, "side"), "r": (1.6, .7, .008, .024, "side"),
    "k": (5.4, 1.5, 0, .07, "stop"), "kh": (5.4, 1.5, 0, .065, "asp"), "g": (5.4, 1.5, 0, .085, "voiced"), "gh": (5.4, 1.5, 0, .055, "breathy"),
    "ch": (2.5, 1.2, .09, .10, "aff"), "chh": (2.5, 1.2, .10, .08, "affh"), "j": (2.5, 1.2, .09, .10, "vaff"), "jh": (2.5, 1.2, .10, .06, "vaff"),
    "s": (1.1, .6, .08, .12, "fric"), "sh": (2.4, 1.0, .09, .12, "fric"), "h": (0, 0, 0, .07, "h"), "y": (0, 0, 0, .06, "y"),
}
HEAD = {"stop": .085, "asp": .15, "voiced": .08, "breathy": .10, "nasal": .09, "side": .06, "fric": .15, "aff": .11, "affh": .17, "vaff": .09, "h": .07, "y": .07}
# where each one's hiss begins and ends (Hz), and how strongly its air is heard
SHARP = {"s": (4600, 5200), "sh": (2300, 3000), "ch": (2300, 2800), "chh": (2300, 2800), "j": (2300, 2600), "jh": (2300, 2600), "t": (1700, 3500), "th": (1700, 3500), "d": (1700, 3500), "dh": (1700, 3500),
         "T": (1700, 3200), "Th": (1700, 3200), "D": (1700, 3000), "Dh": (1700, 3000), "k": (700, 1900), "kh": (700, 1900), "g": (700, 1900), "gh": (700, 1900), "p": (500, 2000), "ph": (500, 2000), "b": (500, 2000), "bh": (500, 2000)}
HISS = {"s": 1.5, "sh": 4.2, "ch": 7.5, "chh": 4.4, "j": 14, "jh": 12, "t": 9, "th": 2.4, "T": 11, "Th": 3.6, "k": 17, "kh": 4.5, "p": 3, "ph": 1.1, "d": 1.0, "dh": 1.5, "D": 4, "Dh": 4, "g": 19, "gh": 17, "b": 1.5, "bh": 1.3}
LATE = {"kh": .095, "k": .032, "g": .030, "gh": .045, "ch": .040, "j": .030, "T": .018}      # the back of the tongue lets go slowly: how long before the vowel (s), where not the kind's own

SINGERS = {   # as the opera's: size of the throat, air behind it, how firmly the folds meet, breath, wobble (rate, cents), collar, how still, swell; quick: how fast the pitch gets there
    "lead":   dict(size=1.09, press=.95, firm=.76, breath=2.4, oq=.80, skew=.3, even=.28, vib=(5.3, 36), collar=.45, live=4.2, swell=.2, beat=.05, quick=7.6, waver=1.4, seed=3),
    "girl":   dict(size=.97, press=.97, firm=.85, breath=1.8, oq=.78, skew=.35, even=.28, vib=(5.8, 12), collar=.43, live=4.2, swell=.18, beat=.03, quick=7.4, waver=2.6, shake=.10, seed=91),
    "young":  dict(size=1.0, press=.95, firm=.82, breath=1.5, vib=(5.9, 18), collar=.41, live=3.2, swell=.14, beat=.04, quick=8.0, waver=1.9, seed=14),
    "low":    dict(size=1.10, press=1.0, firm=.82, breath=1.4, vib=(5.2, 22), collar=.44, live=3.2, swell=.14, beat=.05, quick=7.2, waver=1.8, seed=25),
    "aunt":   dict(size=1.045, press=1.05, firm=.95, breath=1.5, vib=(5.5, 30), collar=.38, live=3.2, swell=.12, beat=.06, quick=7.6, waver=1.9, seed=36),
    "granny": dict(size=1.10, press=.92, firm=.9, breath=2.6, vib=(4.8, 46), collar=.42, live=2.8, swell=.14, beat=.14, quick=5.6, waver=2.6, seed=47),
    "child":  dict(size=.84, press=.88, firm=.85, breath=1.6, vib=(6.2, 5), collar=.40, live=2.4, swell=.15, beat=.02, quick=8.0, waver=2.2, seed=58),
    "drummer": dict(size=1.17, press=1.0, firm=.9, breath=1.2, vib=(5.0, 20), collar=.45, live=1.8, swell=.12, beat=.04, quick=7.0, waver=1.6, seed=69),
}


def syl(at, ph, notes, loud=.6, **kw): return dict(at=at, ph=ph, notes=[(n + (0,))[:3] for n in map(tuple, notes)], loud=loud, **kw)


def parse(ph):
    """'n.aa~' -> onset ['n'], vowel 'aa', through the nose, coda []"""
    p = ph.split("."); i = next(k for k, x in enumerate(p) if x.rstrip("~") in VOW)
    return p[:i], p[i].rstrip("~"), p[i].endswith("~"), p[i + 1:]


def flicker(n, rng, lo, hi):
    """What no throat can hold still: noise between two rates (Hz), standard deviation 1."""
    F = np.fft.rfftfreq(n, 1 / CR); X = np.fft.rfft(rng.normal(size=n)) * (F > lo) * (F < hi) * (np.maximum(F, 1) ** -.5); x = np.fft.irfft(X, n); return x / (x.std() + 1e-9)


def sing(line, singer="lead", breaths=(), tail=.4, **over):
    S = {**SINGERS[singer], **over}; rng = np.random.default_rng(S["seed"])
    line = sorted((dict(s) for s in line), key=lambda s: s["at"])
    n = int((max(s["at"] + sum(d for d, *_ in s["notes"]) for s in line) + tail) * CR) + 2; t = np.arange(n) / CR
    size = S["size"]; NS = min(int(np.floor(13.95 * size / DXMIN)), int(round(38 * size)))

    for s in line:
        s["on"], s["v"], s["nasal"], s["coda"] = parse(s["ph"]); s["end"] = s["at"] + sum(d for d, *_ in s["notes"]); s["head"] = sum(HEAD[CONS[c][4]] for c in s["on"])
    for a, b in zip(line, line[1:]): a["runs"] = b["at"] - a["end"] < .06; b["tied"] = a["runs"]; a["shut"] = min(a["end"], b["at"] - b["head"] * .9)
    line[0]["tied"] = False; line[-1]["runs"] = False; line[-1]["shut"] = line[-1]["end"]

    # ---- pitch
    goal = np.full(n, float(line[0]["notes"][0][1])); vib = np.zeros(n); nudge = np.zeros(n); hu = S.get("human", 1)
    for s in line:
        at = s["at"]; was = None
        for j, (d, m, sl) in enumerate(s["notes"]):
            m = m + hu * (rng.normal(0, .07)); lapse = hu * rng.normal(-.12, .22)     # nobody lands dead on a note, or twice the same
            i = max(0, int((at - (.035 if j else .06 if s["tied"] else .25)) * CR)); was = goal[max(0, i - 1)] if i else m
            goal[i:] = m; nudge[i:] = lapse * np.exp(-np.arange(n - i) / CR / .11)
            if sl: k = int(sl * CR); goal[i:i + k] = (was + (m - was) * smooth(np.linspace(0, 1, k)))[:max(0, n - i)]
            if d > .42 and not s.get("still"):
                a = min(.42, d * .5); vib = np.maximum(vib, ramp(t, at + a, at + a + .3) * (1 - ramp(t, at + d - .08, at + d)) * min(1, .4 + d * .35) * s.get("vib", 1))
            at += d
        if not s["runs"]: goal -= hu * 1.4 * ramp(t, s["end"] - .10, s["end"] + .05) * (t < s["end"] + .3)      # and lets it drop at the end
        if not s["tied"] and s.get("scoop", 1): goal += -1.3 * s.get("scoop", 1) * (1 - ramp(t, s["at"] - .05, s["at"] + .06)) * (t > s["at"] - .3) * (t < s["at"] + .1)
    goal = goal + nudge; wn, ze = 2 * np.pi * S["quick"] * np.exp(hu * (.22 * drift(n, rng) - .12)), .80; y, vy = goal[0], 0.0; f = np.zeros(n)
    for i in range(n):
        for _ in range(2): vy += (wn[i] ** 2 * (goal[i] - y) - 2 * ze * wn[i] * vy) / CR / 2; y += vy / CR / 2
        f[i] = y
    rate, cents = S["vib"]; phv = np.cumsum(rate * (1 + .09 * drift(n, rng))) / CR
    f = f + vib * cents / 100 * np.clip(1 + .45 * drift(n, rng), .2, 2) * np.sin(2 * np.pi * phv) + .05 * drift(n, rng, .5) * S["waver"] + S.get("shake", .075) * flicker(n, rng, 1.5, 22)
    f0 = 440 * 2 ** ((f - 69) / 12)

    # ---- how loud, and what the folds do
    loud = np.zeros(n)
    for s in line:
        a, e = s["at"], s["end"]; d = e - a; L = s["loud"]; soft = s["on"] and CONS[s["on"][0]][4] in ("nasal", "side", "voiced", "breathy", "vaff", "y", "h"); q = s["head"] if soft else 0; c = s["on"][0] if s["on"] else ""
        if soft and CONS[c][4] in ("voiced", "breathy", "vaff"): q = CONS[c][3] + LATE.get(c, .015) - .05 + (s["head"] - HEAD[CONS[c][4]])       # not before the mouth has shut, or there's a vowel in front
        if c in ("r", "R") and not s["tied"]: q = .08                             # a little voice before the tongue taps
        x = np.clip((t - a) / d, 0, 1); env = (1 + S["swell"] * (np.sin(np.pi * x ** .8) - .35)) * (1 + .16 * np.exp(-(((t - a - .05) / .07) ** 2)))    # each one struck a little, as folk singers do
        if "to" in s: env = env * (1 + (s["to"] / L - 1) * x)
        on = ramp(t, a - s["head"] - .04, a + .02) if s["tied"] else ramp(t, a - .04 - q, a + .05 - q * .8)
        off = 1 - ramp(t, e - .04, e + .03) if s["runs"] else 1 - ramp(t, e - min(s.get("fade", .12), d * .4), e + .05)
        loud = np.maximum(loud, L * env * on * off)
    puff = flicker(n, rng, .8, 14)                                          # the air behind it, never quite even; the tone's edge and breath go with it
    loud = lfilter([.16], [1, -.84], loud) * (1 + .05 * drift(n, rng) + .085 * puff)
    wob = np.sin(2 * np.pi * phv + .6) * vib
    loud = np.clip(loud * (1 + S["beat"] * wob), 0, 1.15); up = np.clip((f - 64) / 20, -.2, 1)
    ps = (loud > .003) * (2200 + 8600 * loud * (1 + .30 * up)) * S["press"] * smooth(loud / .1)
    amax = (.045 + .085 * loud) * (1 - .30 * up) * smooth(loud / .12) * size
    cut = (900 + 4600 * loud ** 1.1) * S["firm"] * (1 + .10 * puff + .07 * flicker(n, rng, .5, 9))
    oq = np.clip(S.get("oq", .72) - .20 * loud * S["firm"] + .05 * up, .40, .85); skew = 1.25 + S.get("skew", .55) * loud * S["firm"]
    chink = (.005 + .012 * (1 - loud)) * S["breath"] * (loud > .004) * np.clip(1 + .35 * flicker(n, rng, .7, 12), .2, 2.4)
    gate = np.ones(n); spread = np.zeros(n); vel = np.zeros(n); hiss = np.ones(n); fric = np.full(n, .006); edge = np.full(n, 300.0); top = np.full(n, 3000.0)

    # ---- the mouth
    keys = []
    for s in line:
        a, e, v = s["at"], s["shut"], s["v"]; D = e - a; q = s["head"]
        if "y" in s["on"]: keys += [(a - .10, "i"), (a - .035, "i"), (a + .06, v)]
        elif s["on"] and s["on"][-1] in PALATE and v not in ("i", "e"): keys += [(a - q * .7 - .02, "e"), (a - .025, "e"), (a + .045, v)]      # the tongue's at the roof of the mouth, and has to come down
        elif s["on"] and s["on"][-1] in ("t", "th", "d", "dh", "n", "l", "s", "r") and v in ("o", "u", "O"): keys += [(a - q * .7 - .02, "a"), (a - .02, "a"), (a + .035, v)]     # nor can its tip leave the teeth with the lips already round
        elif s["on"] and s["on"][-1] in ("g", "gh", "kh") and v in ("aa", "a"): keys += [(a - q * .7 - .02, "E"), (a - .03, "E"), (a + .03, v)]
        else: keys += [(a - q * .7 - .02, v), (a + .02, v)]
        keys.append((max(a + .08, e - (.12 if s["coda"] and s["coda"][0] in PALATE else .03)), v))
        if s["coda"] and s["coda"][0] in PALATE and v not in ("i", "e"): keys += [(e - .12, v), (e - .05, "e")]
        if "y" in s["coda"]: keys += [(e - min(.15, D * .4), v), (e - .02, "i")]
    keys.sort(key=lambda k: k[0]); kt = np.array([k[0] for k in keys]); kv = [k[1] for k in keys]; idx = np.clip(np.searchsorted(kt, t, "right") - 1, 0, len(kt) - 1)
    d = np.zeros((n, len(AT))); ln = np.zeros(n); r5 = size ** .5
    for i in range(n):
        j = idx[i]; da, la = shape(kv[j], f0[i] * r5, VOW)
        if j + 1 < len(kt) and t[i] > kt[0] and kv[j + 1] != kv[j]:
            k = smooth((t[i] - kt[j]) / max(kt[j + 1] - kt[j], .02)); db, lb = shape(kv[j + 1], f0[i] * r5, VOW); da = da + k * (db - da); la = la + k * (lb - la)
        d[i] = da; ln[i] = la
    w = np.hanning(27)[1:-1]; w /= w.sum()
    for c in range(d.shape[1]): d[:, c] = np.convolve(np.pad(d[:, c], 12, "edge"), w, "valid")[:n]      # muscles don't jump
    ln = np.maximum(ln, 13.9) * size; dx = np.maximum(ln / NS, DXMIN * 1.002); x = np.linspace(0, 1, NS + 1); collar = S["collar"] * size ** 1.3
    B = np.stack([np.interp(x, AT, np.eye(len(AT))[j]) for j in range(len(AT))], 1); area = (d @ B.T) ** 2 * size ** 1.2
    area[:, 1:-1] = (area[:, :-2] + area[:, 1:-1] + area[:, 2:]) / 3
    area = collar + (area - collar) * np.clip((x - .115) / .055, 0, 1); area[:, 0] = collar * 1.1
    for q in range(1, 5): area *= 1 + .022 * S["live"] * np.outer(drift(n, rng), np.cos(np.linspace(0, np.pi * q, NS + 1)))
    dx = np.maximum(ln * (1 - .004 * S["live"] * wob) / NS, DXMIN * 1.002)

    def squeeze(back, wide, opening, act):
        z = (1 - x) * 14.4 - back
        g = np.where(z < wide, smooth(1 - z / wide), 0) ** .5 if back == 0 else np.where(np.abs(z) < wide, .5 + .5 * np.cos(np.pi * z / wide), 0) ** .6
        k = act[:, None] * g[None]; r = np.sqrt(area); area[:] = ((1 - k) * r + k * np.minimum(r, np.sqrt(max(opening, 1.5e-4)))) ** 2

    bursts, bars = [], []
    def consonant(c, rel, a, v, loud_, coda=False, hold=None):
        """One consonant, let go at rel; a is when the vowel after it lands."""
        nonlocal ps, fric, hiss, vel, gate, spread
        back, wide, op, h0, kind = CONS[c]; h = hold or h0; c0 = rel - h
        if kind == "y": return
        if kind == "h":
            z = ramp(t, a - .10, a - .05) * (1 - ramp(t, a - .02, a + .05)); spread += .12 * z; hiss += .9 * z; gate *= 1 - .35 * z; ps = np.maximum(ps, 5200 * S["press"] * loud_ / .6 * z * (loud > .02)); return
        if c in ("k", "kh", "g", "gh"): back += .5 if v in ("u", "o", "O") else -.5 if v in ("i", "e", "E") else 0
        if kind in ("stop", "asp", "voiced", "breathy"): bursts.append((rel, c, v, loud_ * (.45 if coda else 1)))
        if kind in ("voiced", "breathy", "vaff"): bars.append((c0, rel, loud_))
        if c in SHARP: z = (t > c0 - .06) & (t < rel + .08); edge[z], top[z] = SHARP[c]
        if kind not in ("nasal", "side"): fric = np.maximum(fric, HISS.get(c, 1) * ramp(t, c0 - .05, c0 - .02) * (1 - ramp(t, rel + .03, rel + .07)))
        if kind in ("stop", "asp", "nasal", "side", "voiced", "breathy"):
            squeeze(back, wide, op, ramp(t, c0 - (.03 if c in "rR" else .05), c0) * (1 - ramp(t, rel, rel + (.02 if back < 3 and kind not in ("side", "nasal") else .03 if c in "rR" else .045))))
        elif kind == "fric": squeeze(back, wide, op, ramp(t, c0 - .06, c0 + .01) * (1 - ramp(t, rel - .01, rel + .045)))
        else:
            fr = h * (.75 if kind == "affh" else .45 if kind == "vaff" else .55); c0 = rel - h - .035
            squeeze(back, wide, op, ramp(t, c0 - .05, c0) * (1 - ramp(t, rel - .005, rel + .045))); squeeze(back, wide * .8, 0, ramp(t, c0 - .05, c0) * (1 - ramp(t, rel - fr, rel - fr + .014)))
        if c in "rR": gate *= 1 - (.25 if a < .6 or np.interp(c0 - .06, t, loud) < .1 else .75) * ramp(t, c0 - .015, c0 + .004) * (1 - ramp(t, rel - .004, rel + .018))
        if kind == "nasal": vel += .8 * ramp(t, c0 - .06, c0) * (1 - ramp(t, rel - .01, rel + .06))
        if kind in ("stop", "aff"): z = ramp(t, c0 - .02, c0 + .015) * (1 - ramp(t, rel - .002, rel + .02)); gate *= 1 - z; spread += .06 * z
        if kind == "voiced": z = ramp(t, c0, c0 + .02) * (1 - ramp(t, rel - .004, rel + .015)); gate *= 1 - .3 * z
        if kind in ("voiced", "vaff"):                                      # the folds slacken as it's let go, or no air gets through to be heard
            v = kind == "vaff"; w0 = rel - (h * .45 + .012 if v else .030); z = ramp(t, w0, w0 + .012) * (1 - ramp(t, rel - .002, rel + (.028 if v else .02))); spread += (.12 if v else .06) * z; gate *= 1 - (.85 if v else 1) * z
        if kind in ("asp", "affh", "fric"):
            z = (1 - ramp(t, a - .03, a + .02) if not coda else 1 - ramp(t, rel, rel + .04)) * ramp(t, c0 - .04, c0); gate *= 1 - z; spread += (.20 if kind == "asp" else .16) * z; hiss += (1.2 if kind == "asp" else 0) * z
        if kind == "breathy": z = ramp(t, rel - .02, rel + .01) * (1 - ramp(t, a + .01, a + .09)); spread += .11 * z; hiss += 1.2 * z; gate *= 1 - .3 * z
        if kind not in ("nasal", "side"): ps = np.maximum(ps, (2200 + 8600 * loud_ * .8) * S["press"] * ramp(t, c0 - .05, c0) * (1 - ramp(t, a, a + .05)) * (not coda or .6))

    for s in line:
        a, e, v = s["at"], s["shut"], s["v"]; D = e - a
        if s["nasal"]: vel += .32 * ramp(t, a, a + .10) * (1 - ramp(t, e, e + .06))
        end = a
        for c in reversed(s["on"]):
            kind = CONS[c][4]; rel = end - {"asp": .07, "affh": .065, "aff": .025, "vaff": .02, "fric": .02, "stop": .012, "breathy": .03}.get(kind, .008) if c not in LATE else end - LATE[c]
            consonant(c, rel, end, v, s["loud"]); end = rel - CONS[c][3] - .02
        end = e
        for c in reversed(s["coda"]):
            if c == "y": continue
            kind = CONS[c][4]; h = min(max(.07, D * .22), .28) if kind in ("nasal", "side") and c not in "rR" else None
            consonant(c, end, end, v, s["loud"], True, h); end -= (h or CONS[c][3]) + .02
    for at, L in breaths:
        z = ramp(t, at - L, at - L * .45) * (1 - ramp(t, at - .12, at)); ps = np.where(z > .001, -1000 * z, ps); spread += .30 * z; hiss += 1.3 * z * rng.uniform(.5, 1.1); gate *= 1 - ramp(t, at - L - .02, at - L) * (1 - ramp(t, at - .02, at))
    area = np.maximum(area, 1.5e-4)
    out, _ = run(area, dx, nose_faces(14.4 * size / NS, size), np.clip(vel, 0, .8), int(NS * .49), f0, ps, amax * np.clip(gate, 0, 1), oq, skew, np.maximum(cut, 500), chink + spread, hiss, fric, edge, top, HOP, S["seed"], False)
    # two things the tube leaves out: a voice going on behind a shut mouth, heard through cheeks and throat, and the pop as it's let go
    y = sosfilt(butter(2, 90, "high", fs=SR, output="sos"), resample_poly(out, 147, 320))
    e = np.sqrt(sosfilt(butter(1, 5, "low", fs=SR, output="sos"), y * y).clip(1e-9)); full = np.percentile(e[e > .05 * e.max()], 75) / .62
    tt = np.arange(len(y)) / SR; ph = 2 * np.pi * np.cumsum(np.interp(tt, t, f0)) / SR; bar = np.zeros(len(y))
    for a, b, L in bars: bar = np.maximum(bar, L * ramp(tt, a - .01, a + .012) * (1 - .45 * np.clip((tt - a) / max(b - a, .01), 0, 1)) * (1 - ramp(tt, b - .012, b + .004)))
    y = y + full * WALL * bar * (np.sin(ph) + .35 * np.sin(2 * ph + 1) + .10 * np.sin(3 * ph + 2))
    for rel, c, v, L in bursts:
        f = {"k": BACK[v], "g": BACK[v], "t": 3900, "d": 3600, "T": 2300, "D": 2200, "p": 900, "b": 800}[c[0]]; g, d_ = {"k": (1, .016), "g": (1.1, .014), "t": (.55, .008), "d": (.4, .007), "T": (.8, .009), "D": (.6, .008), "p": (.35, .008), "b": (.3, .007)}[c[0]]
        m = int(d_ * 3 * SR); q = np.arange(m) / SR; i = int(rel * SR); b = sosfilt(butter(2, [f * .8, min(f * 1.28, 15000)], "band", fs=SR, output="sos"), rng.normal(size=m)) * np.exp(-q / d_ * 2.2) * np.minimum(1, q / .001)
        if 0 <= i < len(y) - m: y[i:i + m] = y[i:i + m] + b / (np.sqrt(np.mean(b[:m // 3] ** 2)) + 1e-9) * POP * g * L * full
    return level(y / 60000, S.get("even", .40))


PALATE = ("ch", "chh", "j", "jh", "sh")
WALL, POP = .32, .30       # against a full voice
BACK = {"aa": 1500, "a": 1500, "i": 2900, "e": 2600, "E": 2200, "u": 900, "o": 1000, "O": 1150}      # where a k pops, by the vowel it's going to (Hz)
TOP = .25                # what a full voice comes to here before levelling (measured on `lead`)
def level(y, ratio=.40):
    """A singer leans into the vowels that don't carry: part of the difference made up. Against a fixed mark, so quiet lines stay quiet."""
    e = np.sqrt(sosfilt(butter(1, 3.2, "low", fs=SR, output="sos"), y ** 2).clip(1e-12)); e = np.roll(e, -int(.04 * SR))
    return y * sosfilt(butter(1, 9, "low", fs=SR, output="sos"), (TOP / np.maximum(e, .08 * TOP)) ** ratio) * .25 / TOP
