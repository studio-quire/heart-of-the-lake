"""Where the tongue goes for each Mandarin vowel, found by bending the tube until it rings where a woman's does.

Each vowel starts from the shape a mouth really makes for it (areas along the throat, folds to lips) and moves no
further from that than it must. A sung vowel opens as the note rises above its first resonance, so every vowel is
found several times over, with its first resonance pushed up step by step. Kept in vowels.json; run this to remake.
"""
import json, os
import numpy as np
from scipy.optimize import least_squares
from tract import resonances, FS

HERE = os.path.dirname(os.path.abspath(__file__))
AT = np.array([.17, .24, .33, .42, .51, .60, .69, .78, .87, .94, 1.0])  # how far along, folds 0, lips 1
N = 38                                                                 # slices in a throat of any size

#        what it rings at (Hz)          throat .............. mouth ............. lips    length (cm)
VOWELS = {
    "a":  ([920, 1430, 2950, 3900], [2.0, 1.4, 0.8, 0.8, 1.4, 2.6, 4.0, 4.6, 4.2, 3.8, 3.4], 14.4),
    "A":  ([880, 1250, 2900, 3850], [1.8, 1.2, 0.7, 0.7, 1.2, 2.6, 4.2, 5.0, 4.4, 3.6, 3.0], 14.5),   # before ng
    "E":  ([880, 1720, 2950, 3950], [2.4, 2.1, 1.6, 1.4, 1.7, 2.2, 2.8, 3.2, 3.2, 3.2, 3.2], 14.4),   # before n, i
    "o":  ([560,  900, 2850, 3750], [2.0, 1.6, 1.0, 0.9, 1.2, 2.4, 3.8, 4.2, 3.0, 1.6, 0.8], 15.2),
    "e":  ([560, 1280, 2900, 3850], [2.6, 2.2, 1.5, 1.3, 1.3, 1.7, 2.4, 3.0, 2.6, 2.2, 2.0], 14.6),
    "@":  ([600, 1500, 2900, 3900], [2.6, 2.6, 2.2, 2.0, 1.9, 2.0, 2.2, 2.4, 2.4, 2.3, 2.2], 14.5),   # en, eng
    "i":  ([330, 2750, 3450, 4200], [3.5, 5.0, 5.4, 4.8, 3.0, 1.2, 0.5, 0.35, 0.5, 1.0, 1.6], 14.3),
    "u":  ([390,  800, 2800, 3700], [3.0, 3.6, 3.2, 1.8, 0.7, 0.8, 2.2, 3.8, 3.2, 1.2, 0.35], 15.6),
    "v":  ([335, 2150, 2850, 3850], [3.5, 5.0, 5.4, 4.8, 3.0, 1.2, 0.5, 0.42, 0.8, 0.9, 0.45], 15.3),
    "I":  ([580, 2200, 3050, 4000], [3.0, 3.8, 3.8, 3.0, 2.0, 1.3, 1.1, 1.2, 1.7, 2.2, 2.4], 14.4),   # ie, ye, ei
    "z":  ([400, 1550, 3050, 4050], [3.2, 3.6, 3.0, 2.2, 1.7, 1.7, 2.0, 1.9, 0.9, 0.45, 1.2], 14.4),   # zi ci si
    "r":  ([400, 1800, 2650, 3800], [3.2, 3.6, 3.0, 2.2, 1.8, 2.0, 1.7, 0.7, 0.6, 1.2, 1.1], 14.6),   # zhi chi shi ri
    "R":  ([620, 1420, 1980, 3700], [2.2, 2.0, 1.6, 1.6, 2.2, 2.4, 1.3, 0.8, 1.6, 2.2, 1.4], 14.7),   # er
}
STEPS = [0, 450, 560, 680, 800]


def faces(d, throat=0.38, N=N):
    """Control points (square roots of area) to the tube's faces, with the narrow collar just above the folds."""
    x = np.linspace(0, 1, N + 1)
    a = np.interp(x, AT, d) ** 2
    k = np.ones(3) / 3
    a[1:-1] = np.convolve(a, k, "valid")
    collar = np.where(x < .115, throat, np.where(x < .17, throat + (a - throat) * ((x - .115) / .055), a))
    collar[0] = throat * 1.1
    return np.maximum(collar, 0.12)


def heard(d, L):
    pk, (f, S) = resonances(faces(d), L / N)
    keep = []
    for i, (fr, s) in enumerate(pk):
        lo = max(0, int(fr / f[1]) - 60); hi = int(fr / f[1]) + 60
        if s > S[lo] + 1.2 and s > S[hi] + 1.2:
            keep.append(fr)
    return keep


def fit(target, prior, L, start=None):
    p0 = np.sqrt(np.array(prior)); st = p0 if start is None else start
    w = np.array([1.6, 1.5, .8, .35]) * 12

    def err(d):
        f = heard(d, L); f = (f + [6500] * 4)[:4]
        return np.concatenate([w * np.log(np.array(f) / np.array(target)), .32 * (d - p0), .25 * np.diff(d - p0, 2)])
    best = None
    for s in (st, st * 1.06, st * .95):
        r = least_squares(err, np.clip(s, .501, 2.69), bounds=(.5, 2.7), diff_step=.02, max_nfev=60)
        if best is None or r.cost < best.cost: best = r
    return best.x


if __name__ == "__main__":
    out = {}
    for name, (t, prior, L) in VOWELS.items():
        rows, d = [], None
        for lo in STEPS:
            tt = list(t); LL = L
            if lo > t[0]:
                tt[0] = lo; tt[1] = max(t[1], lo * 1.35)
                if t[1] > 1900: tt[1] = t[1] - .45 * (lo - t[0])   # an open i leans toward e
                LL = max(13.95, L - .3 * (lo - t[0]) / 400)                 # and the lips draw back
            if d is None or tt != rows[-1]['t']: d = fit(tt, prior, LL, d)
            rows.append({"t": tt, "f1": tt[0], "len": LL, "d": [round(float(x), 4) for x in d]})
            print(name, [round(x) for x in tt], "->", [round(x) for x in heard(d, LL)[:5]], np.round(np.array(d) ** 2, 2))
        out[name] = rows
    json.dump(out, open(os.path.join(HERE, "vowels.json"), "w"))
