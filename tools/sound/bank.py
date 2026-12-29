"""Everything the page loads, made here: python bank.py [nature|notes|music|flight|players|loop NAME] writes web/sound/bank/*.mp3 and bank.json.

Each file opens with one sharp tick at 0.05 s and its contents are counted from there, because every browser unpacks an
mp3 with its own small delay: the page finds the tick and knows where it is. Loops have a little of their other end
before and after, so they go round cleanly whatever the packing did.
"""
import sys, os, json, subprocess, tempfile
import soundfile as sf
import nature, creatures, instruments as I, music
from lib import *

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.."); OUT = os.path.join(ROOT, "web/sound/bank"); os.makedirs(OUT, exist_ok=True)
LEAD, FIRST, PAD = .05, .15, .12  # tick; contents begin this long after it; silence between pieces
def level(x, peak): return x / (np.abs(x).max() + 1e-12) * peak
def write(name, x, kbps):
    """x: samples counted from the tick."""
    x = np.asarray(x, float); x = x[:, None] if x.ndim == 1 else x; y = np.concatenate([np.zeros((n_(LEAD), x.shape[1])), x, np.zeros((n_(.05), x.shape[1]))]); i = n_(LEAD); y[i] += .9; y[i + 1] -= .6
    with tempfile.TemporaryDirectory() as d:
        sf.write(f"{d}/a.wav", np.clip(y, -1, 1), SR, subtype="FLOAT"); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{d}/a.wav", "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", f"{kbps}k", f"{OUT}/{name}.mp3"], check=True)
    return os.path.getsize(f"{OUT}/{name}.mp3")
def sheet(name, groups, kbps=64):
    """Many short sounds in one file. groups {name: [arrays]} -> {name: [[start, length], ...]}."""
    x = [np.zeros(n_(FIRST))]; at = FIRST; where = {}
    for g, items in groups.items():
        for y in items: where.setdefault(g, []).append([round(at, 4), round(len(y) / SR, 4)]); pad = np.zeros(n_(PAD)); x += [y, pad]; at += (len(y) + len(pad)) / SR
    size = write(name, np.concatenate(x), kbps); print(f"{name:12} {at:6.1f}s {size/1024:6.0f} KB"); return where
def loop(name, x, kbps=48):
    e = n_(.25); x = x * db(-24) / np.sqrt(np.mean(x * x)); p = np.abs(x).max(); x = np.tanh(x / .8) * .8 if p > .8 else x; size = write(name, np.concatenate([np.zeros(n_(FIRST)), x[-e:], x, x[:e]]), kbps); print(f"{name:12} {len(x)/SR:6.1f}s {size/1024:6.0f} KB  peak {p:.2f}"); return [round(FIRST + .25, 4), round(len(x) / SR, 6)]

def nature_():
    B = {"loops": {}, "sheets": {}}; L = {**nature.LOOPS, **creatures.LOOPS}; every = {**nature.ONCE, **creatures.ONCE}
    for i, (k, f) in enumerate(L.items()): B["loops"][k] = loop(k, f(rng(500 + i)))
    def some(names): return {k: [y * .8 / m for y in ys] for k in names for ys in [[every[k][0](rng(700 + 37 * i + len(k))) for i in range(every[k][1])]] for m in [max(np.abs(y).max() for y in ys)]}
    B["sheets"]["feet"] = sheet("feet", some("boards stairs clay ground snow wade stroke".split())); B["sheets"]["water"] = sheet("water", some("lap drip fish oar rope lantern sail boom".split())); B["sheets"]["hands"] = sheet("hands", some("silk clap carve pour cup rings box brush".split()), 72); B["sheets"]["creatures"] = sheet("creatures", some("oriole cuckoo swallow crane goose owl magpie bugle".split()), 64); return B
def notes():
    g = {"zheng": [level(I.zheng([(0, 3.4, m, .62, {"ring": 3.4})], m)[:n_(3.4)], .7) for m in ZHENG], "bell": [level(I.bell(m, .7, 8), .7) for m in (50, 62)], "temple": [level(I.temple(), .7)], "chime": [level(I.eaves(m), .6) for m in (69, 73, 76)], "stone": [level(I.stone(74, .6), .6)], "drum": [level(I.drum(.8, 88, .6), .8)], "clapper": [level(I.clapper(), .7)], "gong": [level(I.gong(.7, True), .7)], "great": [level(I.gong(.8), .7)]}
    return sheet("notes", {k: [fades(y, .0003, .25) for y in v] for k, v in g.items()}, 80)
ZHENG = [50, 54, 57, 61, 64, 68, 71, 75, 78, 82]
PLAYERS = {"qin": range(50, 71, 4), **{k: range(62, 83, 4) for k in ("zheng", "pipa", "xiao", "dizi", "erhu", "sheng")}}
def players(only=()):
    """The instruments guests play (web/sound/players.js): a note every four half steps, bent by the page to those between. Breath, bow and reed are given steady,
    with a stretch (LOOP) made to go round, so that the page can swell them and let them go; a file each, fetched when somebody plays it."""
    out = {}
    for k, ms in PLAYERS.items():
        if only and k not in only: continue
        got = []
        for m in ms:
            r = rng(m * 7 + len(k))
            if k in ("qin", "zheng", "pipa"): x = I.strings_awake(I.pluck(k, m, .5, 3.2, r), I.FIVE if k == "zheng" else [], .05 if k == "zheng" else 0) if k == "zheng" else I.pluck(k, m, .55, 3.4 if k == "qin" else 2.0, r)
            else:
                x = getattr(I, k)([(.03, 4.2, m, .72, {"vib": None, "from": 0, "swell": [(0, .9), (.1, 1), (1, 1)]})], m); a, b, f = n_(1.4), n_(3.6), n_(.5); w = np.linspace(0, 1, f); x = x[:b + n_(.05)].copy(); x[b - f:b] = x[b - f:b] * np.cos(w * np.pi / 2) + x[a - f:a] * np.sin(w * np.pi / 2); x[b:] = x[a:a + len(x) - b]
                if k in ("dizi", "erhu", "sheng"): x = low(x, 5200, 1)
            got.append(x)
        if k in ("qin", "zheng", "pipa"): g = db(-20) / np.mean([np.sqrt(np.mean(x[:n_(1.5)] ** 2)) for x in got]); got = [fades(np.clip(x * g, -.95, .95), .0005, .2) for x in got]      # as they stand to one another: made equally loud, the short high ones hammered
        else: got = [fades(x / np.sqrt(np.mean(x[n_(.5):n_(2)] ** 2)) * db(-20), .0005, .004) for x in got]
        out[k] = {"notes": list(ms), "at": sheet(f"play-{k}", {"x": got}, 56)["x"], **({} if k in ("qin", "zheng", "pipa") else {"loop": [1.4, 3.6]})}
    return out
def music_(only=()):
    out = {}
    for k, f in music.PIECES.items():
        if only and k not in only: continue
        x = f(); x = x * db(-19) / np.sqrt(np.mean(np.sum(x ** 2, 1))); p = np.abs(x).max(); x = x * min(1, .85 / p)
        if k == "dance": e = n_(.25); x = np.concatenate([np.zeros((n_(FIRST), 2)), x[-e:], x, x[:e]]); at = [round(FIRST + .25, 4), round((len(x) - 2 * e - n_(FIRST)) / SR, 6)]
        else: at = [FIRST, round(len(x) / SR, 3)]; x = np.concatenate([np.zeros((n_(FIRST), 2)), x])
        size = write(k, x, 96); out[k] = at; print(f"{k:14} {at[1]:6.1f}s {size/1024:6.0f} KB")
    return out
if __name__ == "__main__":
    path = f"{OUT}/bank.json"; B = json.load(open(path)) if os.path.exists(path) else {}; what = sys.argv[1:] or ["nature", "notes", "music"]
    if "nature" in what: B.update({k: {**B.get(k, {}), **v} for k, v in nature_().items()})      # and keep what was made by itself: the waterfall, the flight
    if "notes" in what: B["notes"] = notes(); B["zheng"] = ZHENG
    if "players" in what: B["players"] = {**B.get("players", {}), **players([w for w in what if w in PLAYERS])}
    if what[0] == "loop":
        for k in what[1:]: B["loops"][k] = loop(k, getattr(nature, k)(rng(500 + sum(map(ord, k)))))      # one of nature's by itself, and nothing else changed
    if "flight" in what:
        import flight; one = {k: [f(rng(900 + 37 * j + len(k)), j) for j in range(m)] for k, (f, m) in flight.ONCE.items()}; B["loops"]["pouring"] = loop("pouring", flight.pouring(rng(931))); B["sheets"]["flight"] = sheet("flight", {k: [y * .8 / max(np.abs(z).max() for z in ys) for y in ys] for k, ys in one.items()}, 72)
    if "music" in what: B["music"] = {**B.get("music", {}), **music_([w for w in what if w in music.PIECES])}
    json.dump(B, open(path, "w", newline="\n"), separators=(",", ":")); print(f"all: {sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT))/1024:.0f} KB")
