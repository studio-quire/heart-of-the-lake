"""A song for six voices and a few players, from its score to sound.

    python naiya/stage.py ferry               naiya/out/ferry/: hear.mp3, and song.json (every sung line and when)
    python naiya/stage.py ferry --only 0 24      some beats of it (the voices only for those lines), quicker

A song is naiya/songs/NAME.py with TEMPO [(beat, bpm)...], BEATS, SUNG and players(T, S). A sung line in SUNG:

    8 | lead women | .7 | आगे कौन? | aa F4 .25 G4 .25, g.e A4 .25 B4 .25, k.O.n D5 1

its first beat; who; how loud (and settings: scoop=0 fade=.3 to=.3); the words; then syllables, each with its notes and beats.
C and F are sharp, c and f are not; b is B flat. D5/.2 slides there over .2 beats. - rests.
"""
import hashlib, importlib.util, json, os, pickle, re, subprocess, sys, time
import numpy as np
import soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from voice import sing, syl, parse, SINGERS, SR, CONS, HEAD
import players as P
from lib import *

NOTE = {"C": 1, "c": 0, "D": 2, "e": 3, "E": 4, "f": 5, "F": 6, "G": 7, "g": 8, "A": 9, "b": 10, "B": 11}
mid = lambda p: NOTE[p[0]] + 12 * (int(p[1:]) + 1)
class Time:
    """Beats to seconds: tempo in straight lines between [(beat, bpm)], with sixteenths a little late (swing .5 is even)."""
    def __init__(s, tempo, beats, swing=.5, start=.4, holds=()):
        g = np.arange(0, beats + 16, .01); v = np.interp(g, *zip(*tempo)) / 60; s.g = g; s.t = start + np.concatenate([[0], np.cumsum(.01 / ((v[1:] + v[:-1]) / 2))]); s.w = swing
        for b, secs in holds: s.t[g > b + 1e-6] += secs                    # everybody waits
    def __call__(s, b):
        h = np.floor(b * 2 + 1e-9) / 2; f = (b - h) * 2; f = f / .5 * s.w if f < .5 else s.w + (f - .5) / .5 * (1 - s.w)
        return float(np.interp(h + f / 2, s.g, s.t))

# the women who answer: voice, how far off the beat, how much out of tune (cents), level, where they sit (-1..1), octave
WOMEN = [("aunt", .012, -7, 1.0, -.55, 0), ("young", -.006, 8, .8, .55, 0), ("low", .022, 5, .85, .25, 0), ("granny", .035, -13, .6, -.85, 0), ("young", .02, -9, .6, .85, 0), ("drummer", .010, 4, .75, .1, -12)]
WHO = {"lead": [("lead", 0, 0, 1.0, 0, 0)], "women": WOMEN, "girl": [("girl", 0, 0, 1.0, .12, 0)], "altos": [("low", .01, 6, .9, .3, 0), ("aunt", -.01, -5, .9, -.6, 0), ("drummer", .02, 3, .9, .1, -12)], "granny": [("granny", 0, 0, 1, -.4, 0)], "aunt": [("aunt", 0, 0, 1, -.55, 0)], "drummer": [("drummer", 0, 0, 1, .1, -12)]}

def read(text, key=0):
    out = []
    for row in [r.strip() for r in text.split("\n") if r.strip() and not r.strip().startswith("#")]:
        b, who, how, zi, notes = [x.strip() for x in row.split("|")]; b = float(b); loud, *opt = how.split(); S = []; q = b
        for part in notes.split(","):
            w = part.split()
            if w[0] == "-": q += float(w[1]); continue
            ns = []
            for p, d in zip(w[1::2], w[2::2]): p, _, sl = p.partition("/"); ns.append((float(d), mid(p) + key, float(sl or 0)))
            S.append((q, w[0], ns)); q += sum(d for d, *_ in ns)
        out.append(dict(at=S[0][0], end=q, who=who.split(), loud=float(loud), opt={a: float(v or 1) for a, _, v in (o.partition("=") for o in opt)}, words=zi, syl=S))
    return out

def lines_of(rows, T, k, group):
    """One singer's rows as syllables and breaths, in runs with a rest between: [(starts s, [syl], [breath])], times from the run's own start."""
    r = np.random.default_rng(100 + k); v, late, cents, lev, pan, up = WHO[group][k]; runs = []; last = -9
    for s in rows:
        if group == "women" and s["loud"] > .45 and r.random() < .10: continue                       # out of breath, or laughing
        wob = r.normal(0, .020) if group in ("women", "altos") else 0; t0 = T(s["at"]); gap = t0 - last
        if gap > .7: runs.append((max(0, t0 - .8), [], []))
        if not runs: runs.append((max(0, t0 - .8), [], []))
        z, line, breaths = runs[-1]
        if gap > .55 and group in ("lead", "girl") and "nobreath" not in s["opt"]: breaths.append((t0 - .10 - sum(HEAD[CONS[c][4]] for c in parse(s["syl"][0][1])[0]) - z, min(.45, gap * .5)))
        for j, (b, ph, ns) in enumerate(s["syl"]):
            q = b; notes = []
            for d, m, sl in ns: notes.append((T(q + d) - T(q), m + up + cents / 100, sl * (T(q + 1) - T(q)))); q += d
            if j + 1 == len(s["syl"]) or s["syl"][j + 1][0] - q > .01: d, m, sl = notes[-1]; notes[-1] = (max(.12, d - min(.09, d * .22)), m, sl)
            push = 1 + .12 * (abs(b - round(b)) < .01) - .05 + .06 * np.sin(np.pi * (j + .6) / len(s["syl"]))
            line.append(syl(max(.05, T(b) - z + late + wob + (r.normal(0, .013) if group == "women" else 0)), ph, notes, s["loud"] * push, **{a: z for a, z in s["opt"].items() if a in ("scoop", "fade", "to", "vib", "still")}))
        last = T(s["end"])
    return runs

def laughter(at, strength, seed):
    """Five women laughing, nobody together: [(starts s, voice, [syl], pan)]."""
    r = np.random.default_rng(seed); out = []
    for v, m in (("aunt", 64), ("young", 71), ("low", 60), ("granny", 58), ("young", 68)):
        if r.random() > .55 + .4 * strength: continue
        t = .5; line = []; p = m + r.uniform(-2, 3); gap = r.uniform(.155, .21); L = r.uniform(.45, .7) * strength; n = int(r.integers(4, 6 + 4 * strength))
        for i in range(n): d = gap * r.uniform(.45, .62); line.append(syl(t, r.choice(["h.a", "h.a", "h.E", "h.a~"]), [(d * .5, p), (d * .5, p - 1.5)], max(.12, L * (1 - .75 * i / n)) * r.uniform(.8, 1.15), fade=.03, still=1)); t += gap * r.uniform(.9, 1.12); p -= r.uniform(.2, 1.1)
        out.append((at + r.uniform(0, .5) - .5, v, line, r.uniform(-.8, .8)))
    return out

def sung_run(job):
    f, v, line, breaths, seed = job
    if not os.path.exists(f): np.save(f[:-4] + ".new.npy", sing(line, v, breaths, seed=seed).astype(np.float32)); os.replace(f[:-4] + ".new.npy", f)

def voices(sung, T, folder, window=None, hands=3, laughs=()):
    """Every singer's part: [(line, level, pan, who)]. A run is kept by what went into it, so changing a line sings only that. window: only runs that touch these seconds."""
    from concurrent.futures import ProcessPoolExecutor
    os.makedirs(folder, exist_ok=True); src = open(os.path.join(HERE, "voice.py"), "rb").read() + open(os.path.join(HERE, "vowels.json"), "rb").read(); jobs, plan = [], []
    for group in WHO:
        rows = [s for s in sung if group in s["who"]]
        for k, (v, late, cents, lev, pan, up) in enumerate(WHO[group] if rows else []):
            mine = []
            for i, (z, line, breaths) in enumerate(lines_of(rows, T, k, group)):
                if window and (z > window[1] or z + line[-1]["at"] + 2 < window[0]): continue
                seed = SINGERS[v]["seed"] + 7 * k + 100 * i; key = hashlib.md5(src + repr((v, [{a: (np.round(x, 3).tolist() if a in ("at", "notes", "loud") else x) for a, x in s.items()} for s in line], breaths, seed)).encode()).hexdigest()[:16]
                f = os.path.join(folder, key + ".npy"); jobs.append((f, v, line, breaths, seed)); mine.append((z, f))
            if mine: plan.append((mine, lev, pan, group))
    for b, strength, seed in laughs:
        for i, (z, v, line, pan) in enumerate(laughter(T(b), strength, seed)):
            f = os.path.join(folder, hashlib.md5(src + repr((v, line, seed)).encode()).hexdigest()[:16] + ".npy"); jobs.append((f, v, line, [], seed + i)); plan.append(([(max(0, z), f)], strength, pan, "laugh"))
    todo = [j for j in jobs if not os.path.exists(j[0])]
    if todo: print(f"{len(todo)} runs to sing", flush=True)
    if len(todo) > 3:
        with ProcessPoolExecutor(hands) as ex: list(ex.map(sung_run, sorted(todo, key=lambda j: -j[2][-1]["at"])))
    else: [sung_run(j) for j in todo]
    out = []
    for mine, lev, pan, group in plan:
        x = np.zeros(max(int(z * SR) + len(np.load(f, mmap_mode="r")) for z, f in mine) + 10)
        for z, f in mine: put(x, z, np.load(f).astype(float))
        out.append((x, lev, pan, group))
    return out

def hiss_held(x):
    hi = high(x, 4500, 2); lo = x - hi; e = lambda y, s: np.sqrt(np.maximum(1e-12, low(y * y, 1 / s, 1)).clip(1e-12)); return lo + hi * np.minimum(1, .30 * e(lo, .3) / e(hi, .02))

def place(x, pan, dist=1.0):
    """A sound at a place round you: a little earlier and brighter in the nearer ear."""
    th = (np.clip(pan, -1, 1) * .8 + 1) * np.pi / 4; d = n_(.00045 * abs(pan)); far = low(x, 6500 - 3000 * abs(pan), 1) if abs(pan) > .15 else x; far = np.concatenate([np.zeros(d), far])[:len(x)]
    return np.stack([(far if pan > 0 else x) * np.cos(th), (far if pan < 0 else x) * np.sin(th)], 1)

def air(seed):
    """A bowl of a boat with cloth over it, and past that open water with something a long way off to answer."""
    r = rng(seed); n = n_(2.6); t = np.arange(n) / SR; x = low(r.standard_normal(n) * np.exp(-6.91 * t / .42), 4800, 1); x[:n_(.005)] = 0; x *= .8 / np.sqrt(np.sum(x * x))
    y = low(r.standard_normal(n) * np.exp(-6.91 * t / 2.4) * np.minimum(1, t / .09), 2600, 1); y = high(y, 250, 1); y *= .42 / np.sqrt(np.sum(y * y))
    for _ in range(7): x[n_(r.uniform(.004, .028))] += r.uniform(.15, .35) * r.choice([-1, 1])
    return x, y

def comp(x, thr=-18, ratio=2.2, att=.012, rel=.16):
    e = np.sqrt(np.max(x * x, 1) if x.ndim > 1 else x * x); k = max(1, n_(.002)); m = len(e) // k; e = e[:m * k].reshape(m, k).max(1); g = np.zeros(m); s = 0.0; a, b = np.exp(-.002 / att), np.exp(-.002 / rel)
    for i in range(m): s = max(e[i], 1e-6) + (a if e[i] > s else b) * (s - max(e[i], 1e-6)); over = 20 * np.log10(s + 1e-9) - thr; g[i] = -max(0, over) * (1 - 1 / ratio)
    g = db(np.interp(np.arange(len(x)), np.arange(m) * k + k / 2, g)); return x * (g[:, None] if x.ndim > 1 else g)

def desk(parts, total, end_fade=1.5):
    """parts [(line, gain dB, pan, wet near, wet far)]. A gain is against the line's own level where it's sounding."""
    n = n_(total); dry = np.zeros((n, 2)); near = np.zeros((n, 2)); far = np.zeros((n, 2))
    for x, g, pan, wn, wf in parts:
        x = np.pad(x, (0, max(0, n - len(x))))[:n]; a = np.sqrt(np.mean(x[np.abs(x) > .02 * np.abs(x).max()] ** 2)) + 1e-9; y = place(x / a * .1 * db(g), pan); dry += y; near += y * wn; far += y * wf
    out = dry
    for i in (0, 1): a, b = air(40 + i); out[:, i] += fftconvolve(near[:, i], a)[:n] + fftconvolve(far[:, i], b)[:n]
    out = high(out.T, 32, 2).T; out = comp(out, -19, 1.9); out *= db(-15.5) / np.sqrt(np.mean(np.sum(out ** 2, 1)) + 1e-12); out = np.tanh(out * 1.05) * .94
    e = n_(end_fade); out[-e:] *= np.linspace(1, 0, e)[:, None] ** 1.5; return out

def makes_way(parts, voices, much):
    """Players dropping by up to `much` dB while anybody's singing, a moment before each word: with none of this the words are lost under them, though alone they're clear."""
    n = max(len(x) for x, *_ in parts); v = np.zeros(n)
    for x, *_ in voices: m = min(n, len(x)); v[:m] = np.maximum(v[:m], np.abs(x[:m]) / (np.percentile(np.abs(x[np.abs(x) > .02 * np.abs(x).max()]), 80) + 1e-9))
    e = low(v, 7, 1); e = np.clip(np.concatenate([e[n_(.05):], np.zeros(n_(.05))]) / .30, 0, 1); g = db(-much * e)
    return [(x * g[:len(x)], *more) for x, *more in parts]

class Hands:
    """The players, and when hands meet: for the bodies on the page."""
    def __init__(s): s.claps_, s.drum_ = [], []
    def __getattr__(s, k): return getattr(P, k)
    def claps(s, T, hits, *a, **k): s.claps_ = sorted({round(T(b), 2) for b, _ in hits}); return P.claps(T, hits, *a, **k)
    def dholak(s, T, bars, *a, **k):
        for at, pat, L in bars:
            cells = re.findall(r"(\([^)]*\)|[^'!\s])(['!]*)", pat)
            for q, (c, how) in enumerate(cells):
                for side, of in (("L", "gGhk"), ("R", "nTtp")):                        # the low head under one hand, the high under the other
                    if any(x in of for x in c) and "'" not in how: s.drum_.append([round(T(at + q * L / len(cells)), 2), side])
        s.drum_.sort(); return P.dholak(T, bars, *a, **k)

CAST = {"lead": "lead", "girl": "girl", "aunt": "aunt women altos", "granny": "granny women", "low": "women altos", "drummer": "drummer women altos"}      # the six who are seen, and whose lines are theirs
OPEN = {"aa": 9, "a": 6, "E": 7, "O": 7, "e": 5, "o": 6, "i": 3, "u": 3}
def mouths(sung, T, total):
    """How open each one's mouth is, 0 to 9, twenty times a second."""
    out = {}
    for who, of in CAST.items():
        m = np.zeros(int(total * 20) + 2)
        for s in sung:
            if not set(s["who"]) & set(of.split()): continue
            for b, ph, ns in s["syl"]:
                on, v, _, coda = parse(ph); a, e = T(b), T(b + sum(d for d, *_ in ns)); i, j = int(a * 20), max(int(a * 20) + 1, int(e * 20) - (1 if coda else 0)); m[i:j] = OPEN[v]
                if on and on[0] in ("p", "ph", "b", "bh", "m") and i: m[i - 1] = 0
        out[who] = "".join(str(int(x)) for x in np.convolve(np.pad(m, 1), [.2, .6, .2], "same")[1:-1])
    return out

def sway(m):
    """When whoever's singing is as far to one side as they go, and then to the other: twice in a bar, on the song's own beat, slow verse and all."""
    T = Time(m.TEMPO, m.BEATS, getattr(m, "SWING", .5), holds=getattr(m, "HOLDS", ())); return [round(float(T(b)), 2) for b in range(0, m.BEATS + 1, getattr(m, "SIDE", 2))]

def load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, "songs", name + ".py")); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

def make(name, only=None, solo=None):
    m = load(name); T = Time(m.TEMPO, m.BEATS, getattr(m, "SWING", .5), holds=getattr(m, "HOLDS", ())); key = getattr(m, "KEY", 0); sung = read(m.SUNG, key); folder = os.path.join(HERE, "out", name); t0 = time.time()
    V = voices(sung, T, os.path.join(folder, "sung"), only and (T(only[0]), T(only[1])), laughs=getattr(m, "LAUGHS", ())); print(f"sung {time.time() - t0:.0f}s", flush=True)
    parts = [(hiss_held(x), m.LEVELS[g] + 20 * np.log10(l), p, *((.20, .12) if g == "lead" else (.34, .18))) for x, l, p, g in V]
    H = Hands()
    if solo != "voices": parts += makes_way(m.players(T, H, lambda p: mid(p) + key), parts, getattr(m, "WAY", 0))
    total = T(m.BEATS) + getattr(m, "TAIL", 3.0); x = desk(parts, total)
    if only: x = x[n_(max(0, T(only[0]) - .2)):n_(T(only[1]))]
    wav = os.path.join(folder, "hear.wav" if not only and not solo else "bit.wav"); sf.write(wav, x, SR); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-b:a", "224k", wav[:-3] + "mp3"], check=True)
    if not only and not solo: json.dump(dict(seconds=round(total, 2), lines=[dict(at=round(T(s["at"]), 2), end=round(T(s["end"]), 2), who=s["who"], words=s["words"]) for s in sung], mouths=mouths(sung, T, total), claps=H.claps_, drum=H.drum_), open(os.path.join(folder, "song.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print(f"{name} {len(x) / SR:.1f}s peak {np.abs(x).max():.2f} ({time.time() - t0:.0f}s)")

if __name__ == "__main__":
    if os.name == "nt": import ctypes; k = ctypes.windll.kernel32; k.GetCurrentProcess.restype = ctypes.c_void_p; k.SetPriorityClass(ctypes.c_void_p(k.GetCurrentProcess()), 0x40)      # idle, and so are the hands it starts: somebody may be playing something
    a = sys.argv[1:]
    i = a.index("--only") if "--only" in a else None
    make(a[0], tuple(map(float, a[i + 1:i + 3])) if i else None, "voices" if "--voices" in a else None)
