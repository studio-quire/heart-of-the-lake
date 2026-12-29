"""From a line of Mandarin and its notes to what a singer's throat, folds and lungs do, and so to sound.

    sing([syl(0.5, "deng1", [(1.2, 69), (0.3, 71)], 0.6), ...], singer="woman") -> mono, 44.1 kHz

A syllable's time is when its vowel lands; its consonant comes before that, out of the note before, as singers do it.
Notes are (seconds, midi). A syllable is sung head, belly and tail: the head quick, the belly held, the tail closed late.
"""
import json, os, re
import numpy as np
from scipy.signal import resample_poly, butter, sosfilt, lfilter
from tract import run, nose_faces, FS, DXMIN
from vowels import AT

HERE = os.path.dirname(os.path.abspath(__file__))
TABLE = {k: [(r["f1"], r["len"], np.array(r["d"])) for r in v] for k, v in json.load(open(os.path.join(HERE, "vowels.json"))).items()}
CR = 500                 # control frames a second
HOP = FS // CR
SR = 44100

FINALS = {
    "a": "a", "o": "u.o", "e": "e", "ai": "E>i", "ei": "I>i", "ao": "A>o", "ou": "o>u", "an": "E>n", "en": "@>n", "ang": "A>N", "eng": "@>N",
    "ong": "o>N", "er": "R", "i": "i", "ia": "i.a", "ie": "i.I", "iao": "i.A>o", "iu": "i.o>u", "ian": "i.I>n", "in": "i>n", "iang": "i.A>N",
    "ing": "i>N", "iong": "v.o>N", "io": "i.o", "u": "u", "ua": "u.a", "uo": "u.o", "uai": "u.E>i", "ui": "u.I>i", "uan": "u.E>n", "un": "u.@>n",
    "uang": "u.A>N", "v": "v", "ve": "v.I", "van": "v.E>n", "vn": "v>n", "z": "z", "r": "r",
    # sung without words
    "ah": "a", "oh": "o", "eh": "I", "hum": "N",
}
# centimetres back from the lips, how wide, how open at its closest, how long it's held, kind
CONS = {
    "b": (0.0, .7, 0, .06, "stop"), "p": (0.0, .7, 0, .07, "asp"), "m": (0.0, .7, 0, .085, "nasal"), "f": (.25, .55, .10, .11, "fric"),
    "d": (1.4, .8, 0, .055, "stop"), "t": (1.4, .8, 0, .065, "asp"), "n": (1.4, .8, 0, .08, "nasal"), "l": (1.5, .8, .09, .085, "side"),
    "g": (5.4, 1.5, 0, .06, "stop"), "k": (5.4, 1.5, 0, .07, "asp"), "h": (5.8, 1.8, .24, .10, "fric"),
    "j": (2.7, 1.5, .09, .07, "aff"), "q": (2.7, 1.5, .10, .08, "affh"), "x": (2.7, 1.5, .09, .15, "fric"),
    "zh": (2.2, .8, .09, .07, "aff"), "ch": (2.2, .8, .10, .08, "affh"), "sh": (2.2, .8, .085, .15, "fric"), "r": (2.2, .9, .20, .08, "side"),
    "z": (1.1, .7, .08, .07, "aff"), "c": (1.1, .7, .09, .08, "affh"), "s": (1.1, .6, .08, .15, "fric"),
}

# where each one's hiss begins and ends (Hz), and how strongly its air is heard: set by measuring against real speech's levels
SHARP = {"s": (4600, 5200), "z": (4400, 5000), "c": (4400, 5000), "x": (2600, 2400), "j": (2600, 2400), "q": (2600, 2400), "sh": (2300, 3000), "zh": (2200, 3000),
         "ch": (2200, 3000), "f": (900, 3500), "h": (400, 1100), "t": (1800, 3500), "d": (1800, 3500), "k": (700, 1800), "g": (700, 1800), "p": (500, 2000), "b": (500, 2000)}

HISS = {"sh": 4.72, "s": 1.83, "x": 4.54, "f": 3.0, "h": 2.34, "zh": 5.81, "ch": 5.0, "z": 5.26, "c": 3.12, "j": 7.94, "q": 4.22, "t": 1.6, "k": 1.33, "p": 1.0, "d": 10.49, "g": 21.11, "b": 1.24}

SINGERS = {
    # size of the throat, air behind it, how firmly the folds meet, breath in the tone, wobble (rate, cents), how it starts notes
    "child":    dict(size=.84, press=.85, firm=.80, breath=1.5, vib=(6.0, 8),  collar=.40, live=2.0, swell=.25, beat=.02, waver=1.9, seed=5),
    "girl":     dict(size=.96, press=.95, firm=.95, breath=1.2, vib=(5.8, 34), collar=.39, live=1.6, swell=.30, beat=.05, seed=4),
    "woman":    dict(size=1.0, press=1.0, firm=.97, breath=1.2, vib=(5.4, 46), collar=.38, live=1.6, swell=.32, beat=.06, seed=3),
    "elder":    dict(size=1.03, press=.95, firm=.90, breath=1.7, vib=(5.0, 56), collar=.40, live=2.0, swell=.32, beat=.09, waver=1.3, seed=9),
    "old":      dict(size=1.09, press=.90, firm=.80, breath=3.0, vib=(4.7, 66), collar=.42, live=2.6, swell=.30, beat=.15, waver=1.9, quick=4.8, seed=7),
    "daughter": dict(size=.95, press=1.0, firm=1.1, breath=.9,  vib=(5.9, 36), collar=.36, live=1.6, swell=.25, beat=.05, seed=21),
    "man":      dict(size=1.13, press=1.0, firm=.92, breath=1.1, vib=(5.2, 36), collar=.43, gasp=.35, live=1.6, swell=.28, beat=.05, seed=11),
}


def syl(at, py, notes, loud=.55, **kw):
    return dict(at=at, py=py, notes=notes, loud=loud, **kw)


def spell(py):
    """'shuang1' -> ('sh', 'uang', 1)"""
    m = re.fullmatch(r"([a-zü:]+?)([0-5]?)", py.strip().lower()); s, tone = m[1].replace("u:", "v").replace("ü", "v"), int(m[2] or 0)
    if s in ("ah", "oh", "eh", "hum", "er"): return "", s, tone
    if s[0] == "y":
        s = {"yi": "i", "yin": "in", "ying": "ing", "yu": "v", "yue": "ve", "yuan": "van", "yun": "vn", "you": "iu", "yong": "iong"}.get(s) or "i" + s[1:]
        return "", s, tone
    if s[0] == "w":
        s = {"wu": "u", "wei": "ui", "wen": "un", "weng": "ong"}.get(s) or "u" + s[1:]
        return "", s, tone
    ini = next((c for c in ("zh", "ch", "sh") if s.startswith(c)), s[0] if s[0] in CONS else "")
    fin = s[len(ini):]
    if ini in ("j", "q", "x") and fin[:1] == "u": fin = "v" + fin[1:]
    if fin == "i" and ini in ("z", "c", "s"): fin = "z"
    if fin == "i" and ini in ("zh", "ch", "sh", "r"): fin = "r"
    if ini in ("b", "p", "m", "f") and fin == "o": fin = "uo"
    return ini, fin, tone


def smooth(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)


def ramp(t, a, b): return smooth((t - a) / max(b - a, 1e-4))


def drift(n, rng, slow=.6):
    """Slow wandering, more of it the slower: nobody holds anything still."""
    x = np.zeros(n); t = np.arange(n) / CR
    for f in (.35, .7, 1.3, 2.4, 4.1, 7.3): x += rng.normal() * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) / f ** slow
    return x / 2


def shape(v, f0, table=TABLE):
    """A vowel's control points as they are at this pitch: the mouth opens to keep the first resonance above the note."""
    rows = table[v]; need = f0 * 1.06
    if need <= rows[0][0]: return rows[0][2], rows[0][1]
    for (a, la, da), (b, lb, db) in zip(rows, rows[1:]):
        if need <= b and b > a:
            k = (need - a) / (b - a); return da + k * (db - da), la + k * (lb - la)
    return rows[-1][2], rows[-1][1]


def sing(line, singer="woman", breaths=(), tail=.5, give=False, **over):
    S = {**SINGERS[singer], **over}; rng = np.random.default_rng(S["seed"])
    line = sorted(line, key=lambda s: s["at"])
    end = max(s["at"] + sum(d for d, _ in s["notes"]) for s in line) + tail
    n = int(end * CR) + 2; t = np.arange(n) / CR
    size = S["size"]; NS = int(np.floor(13.95 * size / DXMIN / 1.0)); NS = min(NS, int(round(38 * size)))

    # which syllables run on without a breath
    for i, s in enumerate(line):
        s["ini"], s["fin"], s["tone"] = spell(s["py"])
        s["end"] = s["at"] + sum(d for d, _ in s["notes"])
        s["head"] = {"stop": .075, "asp": .15, "nasal": .1, "side": .115, "fric": .175, "aff": .12, "affh": .19}[CONS[s["ini"]][4]] if s["ini"] else 0
    for a, b in zip(line, line[1:]): a["runs"] = b["at"] - a["end"] < .06; b["tied"] = a["runs"]
    line[0]["tied"] = False; line[-1]["runs"] = False
    for a, b in zip(line, line[1:]): a["shut"] = min(a["end"], b["at"] - b["head"])   # the tail makes way for the next head
    line[-1]["shut"] = line[-1]["end"]

    # ---- pitch
    goal = np.zeros(n); last = 0
    first = line[0]["notes"][0][1]; goal[:] = first
    vib = np.zeros(n); inflect = np.zeros(n)
    for s in line:
        at = s["at"]
        for j, (d, m) in enumerate(s["notes"]):
            lead = .045 if j else (.07 if s["tied"] else .25)
            goal[max(0, int((at - lead) * CR)):] = m
            if d > .38 and not s.get("still"):
                on = min(.26, d * .35); x = ramp(t, at + on, at + on + .40) * (1 - ramp(t, at + d - .09, at + d))
                vib = np.maximum(vib, x * min(1, .55 + d * .3) * s.get("vib", 1))
            at += d
        T, D = s["tone"], min(.2, s["notes"][0][0] * .5); a = s["at"] - .03
        z = np.where((t >= a - .1), 1 - ramp(t, a, a + D), 0) * (t < a + D)
        k = s.get("speak", 1)
        inflect += {2: -1.5, 3: -1.0, 4: 1.0}.get(T, 0) * k * z
    # pitch moves like something with weight: a little past the note, and back
    wn, ze = 2 * np.pi * S.get("quick", 5.6), .74; y, vy = first, 0.0; f = np.zeros(n)
    G = goal + inflect
    for i in range(n):
        for _ in range(2):
            ac = wn * wn * (G[i] - y) - 2 * ze * wn * vy; vy += ac / CR / 2; y += vy / CR / 2
        f[i] = y
    rate, cents = S["vib"]; phv = np.cumsum(rate * (1 + .05 * drift(n, rng))) / CR
    f = f + vib * cents / 100 * (1 + .18 * drift(n, rng)) * np.sin(2 * np.pi * phv) + .07 * drift(n, rng, .5) * S.get("waver", 1)
    f0 = 440 * 2 ** ((f - 69) / 12)

    # ---- how loud, and what the folds do
    loud = np.zeros(n)
    for s in line:
        a, e = s["at"], s["end"]; d = e - a; L = s["loud"]
        x = (t - a) / d; swell = 1 + s.get("swell", S.get("swell", .16)) * (np.sin(np.pi * np.clip(x, 0, 1) ** .8) - .35)
        if "to" in s: swell = 1 + (s["to"] / L - 1) * np.clip(x, 0, 1)
        on = ramp(t, a - s["head"] - .04, a + .02) if s["tied"] else ramp(t, a - .05 - (s['head'] if s['ini'] in ('m', 'n', 'l', 'r') else 0), a + .09 - (s['head'] * .8 if s['ini'] in ('m', 'n', 'l', 'r') else 0))
        off = 1 - ramp(t, e - .04, e + .03) if s["runs"] else 1 - ramp(t, e - min(.4, d * .4), e + .05)
        loud = np.maximum(loud, L * swell * on * off)
    loud = lfilter([.12], [1, -.88], loud) * (1 + .05 * drift(n, rng))
    wob = np.sin(2 * np.pi * phv + .6) * vib
    loud = np.clip(loud * (1 + S.get("beat", 0) * wob), 0, 1.1); up = np.clip((f - 62) / 20, -.2, 1)   # higher notes take more air and firmer folds
    ps = (loud > .003) * (2200 + 8600 * loud * (1 + .35 * up)) * S["press"] * smooth(loud / .1)
    amax = (.045 + .085 * loud) * (1 - .35 * up) * smooth(loud / .12) * size
    cut = (900 + 4600 * loud ** 1.1) * S["firm"] * (1 + S.get('high', -.12) * up)
    oq = np.clip(.74 - .16 * loud * S["firm"] + .06 * up, .45, .85); skew = 1.25 + .5 * loud * S["firm"]
    chink = (.006 + .012 * (1 - loud)) * S["breath"] * (loud > .004)
    gate = np.ones(n); spread = np.zeros(n); vel = np.zeros(n); hiss = np.ones(n); fric = np.full(n, .006); edge = np.full(n, 300.0); top = np.full(n, 3000.0)

    # ---- the mouth
    d = np.zeros((n, len(AT))); ln = np.zeros(n); keys = [(-1.0, None)]
    for s in line:
        parts = FINALS[s["fin"]]; med, rest = parts.split(".") if "." in parts else ("", parts)
        nuc, coda = rest.split(">") if ">" in rest else (rest, "")
        a, e = s["at"], s["shut"]; D = e - a
        s["nuc"] = nuc; s["coda"] = coda
        if nuc == "N": keys += [(a - .05, "@")]; continue
        if med in ("u", "v") and s["ini"] in ("sh", "zh", "ch", "s", "z", "c", "r"):   # the lips come round only once the hiss is made
            keys += [(a - s["head"] - .02, "r"), (a - .05, "r"), (a + .02, med), (a + min(.06, D * .13), med), (a + min(.17, D * .32), nuc)]
        elif med: keys += [(a - s["head"] * .6 - .02, med), (a + min(.05, D * .12), med), (a + min(.15, D * .3), nuc)]
        else: keys += [(a - s["head"] * .6 - .02, nuc), (a + .02, nuc)]
        if coda in ("i", "u", "o"):
            L = min(.32, D * .42); keys += [(e - L - .05, nuc), (e - .06, {"i": "i", "u": "u", "o": "o"}[coda])]
        else: keys += [(max(a + .16, e - .05), nuc)]
    keys = keys[1:]
    kt = np.array([k[0] for k in keys]); order = np.argsort(kt, kind="stable"); kt = kt[order]; kv = [keys[i][1] for i in order]
    idx = np.clip(np.searchsorted(kt, t, "right") - 1, 0, len(kt) - 1)
    for i in range(n):
        j = idx[i]; da, la = shape(kv[j], f0[i] / 1.0 * (size ** .5))
        if j + 1 < len(kt) and t[i] > kt[0] and kv[j + 1] != kv[j]:
            k = smooth((t[i] - kt[j]) / max(kt[j + 1] - kt[j], .02)); db, lb = shape(kv[j + 1], f0[i] * size ** .5)
            da = da + k * (db - da); la = la + k * (lb - la)
        d[i] = da; ln[i] = la
    # muscles don't jump
    for c in range(d.shape[1]): d[:, c] = np.convolve(np.pad(d[:, c], 8, "edge"), np.hanning(19)[1:-1] / np.hanning(19).sum(), "valid")[:n]
    ln = np.maximum(ln, 13.9) * size; dx = np.maximum(ln / NS, DXMIN * 1.002)
    x = np.linspace(0, 1, NS + 1)
    collar = S["collar"] * size ** 1.3
    area = np.empty((n, NS + 1))
    B = np.array([[1 - abs(np.interp(xx, AT, np.arange(len(AT))) - j) if abs(np.interp(xx, AT, np.arange(len(AT))) - j) < 1 else 0 for j in range(len(AT))] for xx in x])
    area[:] = (d @ B.T) ** 2 * size ** 1.2
    area[:, 1:-1] = (area[:, :-2] + area[:, 1:-1] + area[:, 2:]) / 3
    w1 = np.clip((x - .115) / .055, 0, 1); area = collar + (area - collar) * w1; area[:, 0] = collar * 1.1
    live = S.get("live", 1)   # flesh is never still: the tongue wanders, the throat rides the vibrato
    for q in range(1, 5): area *= 1 + .022 * live * np.outer(drift(n, rng), np.cos(np.linspace(0, np.pi * q, NS + 1)))
    ln = ln * (1 - .006 * live * wob) ; dx = np.maximum(ln / NS, DXMIN * 1.002)

    def squeeze(back, wide, opening, act):
        """Bring the tongue or lips to within `opening` at a place, by `act` (0..1 over time)."""
        z = (1 - x) * 14.4 - back
        g = np.where(np.abs(z) < wide, .5 + .5 * np.cos(np.pi * z / wide), 0) ** .6
        if back == 0: g = np.where(z < wide, smooth(1 - z / wide), 0) ** .5
        k = act[:, None] * g[None]
        r = np.sqrt(area); area[:] = ((1 - k) * r + k * np.minimum(r, np.sqrt(max(opening, 1.5e-4)))) ** 2

    for s in line:
        a, e, ini = s["at"], s["shut"], s["ini"]; D = e - a
        if s["nuc"] == "N" or s["coda"] in ("n", "N"):
            hum = s["nuc"] == "N"; L = D if hum else min(max(.16, D * .30), .7); c0 = a - .04 if hum else e - L
            act = ramp(t, c0, c0 + (.09 if hum else min(.13, L * .6))) * (1 - ramp(t, e - .02, e + .04))
            if hum: squeeze(0, .7, 0, act)
            elif s["coda"] == "n": squeeze(1.4, .8, 0, act)
            else: squeeze(5.0, 1.5, 0, act)
            vel += .75 * ramp(t, c0 - (.0 if hum else .10), c0 + .10) * (1 - ramp(t, e + .0, e + .09))
        if not ini: continue
        back, wide, op, hold, kind = CONS[ini]
        front = FINALS[s["fin"]][0]
        if ini in "gkh" and front in "uo": back += .5
        if ini in "gkh" and front in "I@E": back -= .5
        rel = {"asp": a - .085, "affh": a - .075, "aff": a - .03, "fric": a - .025, "stop": a - .012}.get(kind, a - .015)
        c0 = rel - hold
        if ini in SHARP: z = (t > c0 - .06) & (t < rel + .08); edge[z], top[z] = SHARP[ini]
        if kind not in ("nasal", "side"): fric = np.maximum(fric, HISS.get(ini, 1) * ramp(t, c0 - .05, c0 - .02) * (1 - ramp(t, rel + .03, rel + .07)))
        if kind in ("stop", "asp", "nasal", "side"):
            act = ramp(t, c0 - .055, c0) * (1 - ramp(t, rel, rel + (.018 if ini in "bpdt" else .05)))
            squeeze(back, wide, op, act)
        elif kind == "fric":
            act = ramp(t, c0 - .06, c0 + .01) * (1 - ramp(t, rel - .01, rel + .045)); squeeze(back, wide, op, act)
        else:   # shut, then let to a hiss
            fr = hold * .75 if kind == "affh" else hold * .5; c0 = rel - hold - .045
            squeeze(back, wide, op, ramp(t, c0 - .05, c0) * (1 - ramp(t, rel - .005, rel + .05)))
            squeeze(back, wide * .8, 0, ramp(t, c0 - .05, c0) * (1 - ramp(t, rel - fr, rel - fr + .014)))
        if kind == "nasal": vel += .8 * ramp(t, c0 - .07, c0) * (1 - ramp(t, rel - .01, rel + .07))
        if kind in ("stop", "aff"):
            shut = ramp(t, c0 - .03, c0 + .01) * (1 - ramp(t, rel - .002, rel + .022)); gate *= 1 - shut; spread += .07 * shut
        if kind in ("asp", "affh", "fric"):
            off = 1 - ramp(t, a - .03, a + .02); on = ramp(t, c0 - .05, c0 + .0)
            gate *= 1 - on * off; spread += (.20 if kind == "asp" else .16) * on * off; hiss += (1.2 if kind == "asp" else 0) * on * off
        # air is there before the voice is
        ps = np.maximum(ps, (2200 + 8600 * s["loud"] * .8) * S["press"] * ramp(t, c0 - .05, c0) * (1 - ramp(t, a, a + .05)))
    for b in breaths:   # (when it ends, how long): air drawn in through an open throat
        at, L = b; z = ramp(t, at - L, at - L * .45) * (1 - ramp(t, at - .12, at))
        ps = np.where(z > .001, -1000 * z, ps); spread += .30 * z; hiss += 1.3 * z * S.get('gasp', 1) * rng.uniform(.5, 1.1); gate *= 1 - ramp(t, at - L - .02, at - L) * (1 - ramp(t, at - .02, at))
    gate = np.clip(gate, 0, 1)
    area = np.maximum(area, 1.5e-4)
    out, flow = run(area, dx, nose_faces(14.4 * size / NS, size), np.clip(vel, 0, .8), int(NS * .49), f0, ps, amax * gate, oq, skew,
                    np.maximum(cut, 500), chink + spread, hiss, fric, edge, top, HOP, S["seed"], False)
    y = resample_poly(out, 147, 320)
    y = sosfilt(butter(2, 75, "high", fs=SR, output="sos"), y)
    y = even(y / 60000)
    return (y, dict(f0=f0, loud=loud, area=area, flow=flow, ps=ps, t=t)) if give else y


def even(y, ratio=.45, at=.25):
    """A singer leans into the vowels that don't carry: slow levelling, about half the difference made up."""
    e = np.sqrt(sosfilt(butter(1, 3.2, "low", fs=SR, output="sos"), y ** 2).clip(1e-12))
    e = np.roll(e, -int(.04 * SR)); top = np.percentile(e[e > .02 * e.max()], 92)
    g = (top / np.maximum(e, .10 * top)) ** ratio
    return y * sosfilt(butter(1, 9, "low", fs=SR, output="sos"), g) * at / top


def room(y, wet=.22, long=1.7, seed=1):
    """A plain hall, for listening here; the lake has its own."""
    rng = np.random.default_rng(seed); m = int(SR * long); tt = np.arange(m) / SR; L = []
    from scipy.signal import fftconvolve
    for c in range(2):
        h = rng.normal(size=m) * np.exp(-tt * 6.9 / long); h[: int(.012 * SR)] = 0
        h = sosfilt(butter(1, 4200, "low", fs=SR, output="sos"), h); h = sosfilt(butter(1, 180, "high", fs=SR, output="sos"), h)
        h /= np.sqrt((h ** 2).sum()); L.append(np.pad(y, (0, m)) + wet * 2.2 * np.pad(fftconvolve(y, h), (0, 1))[: len(y) + m])
    return np.stack(L, 1)


def save(path, y, peak=.8):
    import soundfile as sf
    sf.write(path, y / np.abs(y).max() * peak, SR)
