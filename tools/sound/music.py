"""The lake's own music (Claude Opus 5.6, 2026-12-24): what's played at a wedding, a farewell, the turn of a century, a dance,
at lamp-lighting, and for friends and kin. In D, on gong shang jue zhi yu: D E F# A B.

Each tune was written to be sung, one regulated line of five characters to two bars, following how the words rise and fall.
Players take the same tune at once, each in the way their instrument likes to (silk and bamboo, from around Lake Tai).

    python music.py [name...]     out/sound/music/NAME.wav, stereo, dry
"""
import os, sys, time
import soundfile as sf
from instruments import *

NAMES = {"C": 0, "D": 2, "E": 4, "F": 6, "G": 7, "A": 9, "B": 11}          # F is F sharp here
def tune(text):
    """'A4 .5  B4 1  - 2' : pitch and beats; - rests. A bar line | is only for the eye. Gives [(beat, beats, midi)]."""
    b = 0.0; out = []; w = text.replace("|", " ").split()
    for p, d in zip(w[::2], w[1::2]):
        d = float(d)
        if p != "-": out.append((b, d, NAMES[p[0]] + 12 * (int(p[1:]) + 1)))
        b += d
    return out
class Time:
    """Beats to seconds. bends: [(beat, share of the tempo)...], so a line can lean and settle."""
    def __init__(s, bpm, beats, bends=((0, 1),), start=.12):
        g = np.linspace(0, beats, int(beats * 50) + 1); v = np.interp(g, *zip(*bends)) * bpm / 60; s.g = g; s.t = start + np.concatenate([[0], np.cumsum(np.diff(g) / ((v[1:] + v[:-1]) / 2))])
    def __call__(s, b): return float(np.interp(b, s.g, s.t))
def breathe(notes):
    """How loud each note wants to be: longer and higher a little more, the end of a line a little less."""
    m = [p for *_, p in notes]; lo, hi = min(m), max(m); last = max(b + d for b, d, _ in notes); out = []
    for b, d, p in notes: out.append(.50 + .20 * (p - lo) / max(1, hi - lo) + .08 * min(1, d) + .10 * np.sin(np.pi * ((b % 8) + .8) / 9) - .06 * (b + d >= last - .01))
    return out
def moved(notes, up=0, at=0): return [(b + at, d, p + up) for b, d, p in notes]
def step(p, k):
    """The note k steps away on the five."""
    five = [m for m in range(24, 110) if m % 12 in (2, 4, 6, 9, 11)]; i = min(range(len(five)), key=lambda j: abs(five[j] - p)); return five[i + k]

# ---- how each player takes a tune ----
def on_erhu(T, notes, v=.8, seed=1, new=()):
    r = rng(seed); out = []
    for i, ((b, d, p), l) in enumerate(zip(notes, breathe(notes))):
        t = T(b) + r.normal(0, .008); e = T(b + d) if i + 1 < len(notes) and notes[i + 1][0] - b - d < .01 else T(b + d) - .05; h = {}
        if d >= 1.5: h["swell"] = [(0, .62), (.35, 1), (.7, .95), (1, .45)]
        if i and abs(notes[i - 1][2] - p) in (2, 3) and d >= .5 and r.random() < .7: h |= {"from": (notes[i - 1][2] - p) * .8, "over": min(.16, d * .15)}
        if i and notes[i - 1][2] == p or b in new: h["new"] = True
        out.append((t, max(.08, e - t + .012), p, l * v * 1.25, h))
    return erhu(out, seed)
def on_dizi(T, notes, v=.8, seed=2, busy=.5, fn=dizi):
    r = rng(seed); out = []
    for i, ((b, d, p), l) in enumerate(zip(notes, breathe(notes))):
        t = T(b) + r.normal(0, .007); follow = i + 1 < len(notes) and notes[i + 1][0] - b - d < .01; e = T(b + d) - (0 if follow else .07); h = {}; L = e - t
        if i and notes[i - 1][2] == p: h["tongue"] = True; h["grace"] = [(.0, step(p, 1) - p)]
        elif d >= 1 and r.random() < busy: h["grace"] = [(0, step(p, 1) - p)] + ([(L * .5, step(p, 1) - p)] if d >= 2 and r.random() < .5 else [])
        if d >= 1.5: h["swell"] = [(0, .7), (.3, 1), (.75, .85), (1, .4)]
        if fn is xiao and i and d >= 1: h |= {"from": np.sign(notes[i - 1][2] - p) * .9, "over": .13}
        out.append((t, max(.07, L + .01), p, l * v * 1.2, h))
    return fn(out, seed)
def on_xiao(T, notes, v=.8, seed=3): return on_dizi(T, notes, v, seed, .3, xiao)
def on_zheng(T, notes, v=.7, seed=4, low=True, run=(), shake=True):
    """Right hand the tune, with the octave under its long notes; left hand presses some notes up into place. run: beats a glissando falls or climbs into."""
    r = rng(seed); out = []
    for i, ((b, d, p), l) in enumerate(zip(notes, breathe(notes))):
        t = T(b) + r.normal(0, .010); h = {"ring": 3.6}; g = l * v * r.uniform(.85, 1.12)
        if d >= 1 and r.random() < .38: h |= {"from": step(p, -1) - p, "over": .15}
        elif d >= 1.5: h["bend"] = [(0, 0), (.16, 0), (.24, .5), (.34, 0), (.42, .4), (.55, 0), (1, 0)]
        out.append((t, T(b + d) - t, p, g, h))
        if low and d >= 1: out.append((t + r.uniform(.004, .02), T(b + d) - t, p - 12, g * .6, {"ring": 3.6}))
        if shake and d >= 2.5: out += [(T(b + 1.0 + k * .125) + r.normal(0, .007), .3, p, g * (.30 + .25 * np.sin(np.pi * k / ((d - 1.2) * 8))) * r.uniform(.8, 1.1), {"ring": 1.2}) for k in range(int((d - 1.2) * 8))]
    for b, way in run:
        top = [m for m in FIVE if 50 <= m <= 83]; top = top if way > 0 else top[::-1]; k = len(top); out += [(T(b) - .60 * (1 - i / k) ** 1.15, .4, m, v * (.28 + .30 * i / k) * r.uniform(.8, 1.1), {"ring": 3}) for i, m in enumerate(top[:-1])]
    return zheng([(max(0, a[0]), *a[1:]) for a in out], seed)
def on_pipa(T, notes, v=.7, seed=5, flowers=True):
    """Long notes rolled, quarter notes broken into the tune and its neighbour."""
    r = rng(seed); out = []
    for (b, d, p), l in zip(notes, breathe(notes)):
        t = T(b) + r.normal(0, .008); L = T(b + d) - t
        if d >= 1.5: out.append((t, L * .92, p, l * v * .8, {"roll": r.uniform(11.5, 13.5)}))
        elif d >= 1 and flowers: q = step(p, r.choice([-1, 1])); out += [(t, L / 2, p, l * v), (T(b + d * .5) + r.normal(0, .008), L / 4, q, l * v * .62), (T(b + d * .75) + r.normal(0, .008), L / 4, p, l * v * .74)]
        else: out.append((t, L, p, l * v))
    return pipa(out, seed)
def under(T, plan, v=.6, seed=6, kind=qin, up=0):
    """Low strings: [(beat, 'D2 A2 ...')], notes a little apart."""
    r = rng(seed); out = []
    for b, ns in plan:
        for i, p in enumerate(ns.split()): m = NAMES[p[0]] + 12 * (int(p[1:]) + 1) + up; out.append((T(b) + i * .07 + r.normal(0, .006), 4, m, v * r.uniform(.85, 1.1), {"ring": 5}))
    return kind(out, seed)
def reeds_(T, plan, v=.45, seed=7, up=0):
    return sheng([(T(b), T(b + d) - T(b), NAMES[p[0]] + 12 * (int(p[1:]) + 1) + up, v) for b, d, ns in plan for p in ns.split()], seed)
def beat(T, hits, v=.5, seed=8):
    """'d' drum, 'e' drum lightly, 'b' block, 'c' clapper, 'g' small gong, 'G' great gong: [(beat, letters)...]."""
    r = rng(seed); f = {"d": lambda g: drum(g, 88, .6), "e": lambda g: drum(g * .5, 104, .4), "b": lambda g: block(g * .6, 780 * r.uniform(.99, 1.01), rng(int(r.integers(99)))), "c": lambda g: clapper(g * .6), "g": lambda g: gong(g * .7, True), "G": lambda g: gong(g)}
    out = np.zeros(n_(T(max(b for b, _ in hits)) + 8))
    for b, w in hits:
        for c in w: put(out, T(b) + r.normal(0, .005), f[c](v * r.uniform(.85, 1.1)))
    return out

# ---- sung, by the opera's voice (opera/voice/, a model of the throat) ----
WORDS = {  # each syllable and how many notes of the tune are its own
    "sleeve": "hu2 2 xin1 2 deng1 1 wei4 2 mie4 2 | yi2 2 sui4 3 yi4 1 fen1 1 chang2 2 | yu3 2 zi3 1 tong2 2 yi1 1 xiu4 6 | xiang1 1 kan1 2 liang3 2 bin4 2 shuang1 3",
    "coming": "liu3 2 an4 2 yi4 1 deng1 1 qing1 1 | sui2 2 bo1 2 bu2 1 ji4 1 cheng2 2 | ming2 2 zhao1 2 shui2 1 ji4 1 wo3 3 | shui3 2 ji4 1 wo3 2 lai2 2 sheng1 1",
    "hundred": "bai3 1 sui4 2 yi4 1 hui2 2 chun1 1 | qian1 1 deng1 1 zhao4 2 gu4 1 ren2 2 | chuan2 2 gui1 1 bing1 1 yu4 2 jie3 3 | zai4 1 jian4 2 ji2 2 chu1 1 qin1 1"}
def softened(x):
    """The hiss of s and x, held to what the vowels round it can carry."""
    hi = high(x, 4200, 2); lo = x - hi; e = lambda y, s: np.sqrt(np.maximum(1e-12, smoothed(y * y, s))); return lo + hi * np.minimum(1, .16 * e(lo, .35) / e(hi, .012)) * .9
def singer(words, who="woman", loud=.55, up=0, lines=(0, 4), **over):
    """Gives voice(T, notes): the tune with its words on it. A breath is left at the end of each line."""
    def voice(T, notes):
        sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../opera/voice")); from singer import sing, syl
        line = []; i = 0; arc = breathe(notes)
        for n_line, part in enumerate(WORDS[words].split("|")):
            w = part.split()
            if not lines[0] <= n_line < lines[1]: i += sum(int(c) for c in w[1::2]); continue
            for k, (py, c) in enumerate(zip(w[::2], w[1::2])):
                mine = notes[i:i + int(c)]; t = T(mine[0][0]); ns = [(T(b + d) - T(b), p + up) for b, d, p in mine]
                if k == 4: ns[-1] = (max(.25, ns[-1][0] - .32), ns[-1][1])
                line.append(syl(t, py, ns, loud * (.65 + .6 * np.mean(arc[i:i + int(c)])))); i += int(c)
        return softened(sing(line, who, **over))
    return voice

def mix(parts, tail=3.0, seconds=None):
    """parts: [(line, gain dB, pan -1..1)]. A few metres of air between players, no hall: the page has that."""
    n = n_(seconds) if seconds else max(len(p[0]) for p in parts) + n_(.1); out = np.zeros((n, 2)); r = rng(77)
    for x, g, pan in parts:
        a = np.sqrt(np.mean(x[np.abs(x) > .02 * np.abs(x).max()] ** 2)); x = x[:n] / a * .1 * db(g); th = (pan + 1) * np.pi / 4; L = np.zeros(n); R = np.zeros(n); d = n_(.00035 * abs(pan)); put(L, d / SR if pan > 0 else 0, x, np.cos(th)); put(R, d / SR if pan < 0 else 0, x, np.sin(th)); out += np.stack([L, R], 1)
    wet = np.stack([fftconvolve(out[:, i], room(rng(20 + i), .5, 5200, 9))[:n] for i in (0, 1)], 1); out = out + .22 * wet; e = np.max(np.abs(out), 1); k = np.nonzero(e > .0015)[0][-1]; out = out[:min(n, k + n_(.3))]; out[-n_(1.2):] *= np.linspace(1, 0, n_(1.2))[:, None] ** 1.5; return out

# ---- the pieces ----
# 同袖, One Sleeve. For a wedding: it begins when the vows are done and everyone turns to look.
#   湖心燈未滅  一歲一分長  與子同衣袖  相看兩鬢霜
#   At the heart of the lake the lamps aren't out; a year is as long as a minute. One sleeve for you and me: we look, and there's frost at both our temples.
SLEEVE = tune("""A4 .5 B4 .5 D5 1.5 B4 .5 D5 1 | E5 .5 D5 .5 B4 1 A4 2 |
                 F4 .5 A4 .5 B4 1 A4 .5 F4 .5 A4 1 | F4 1 D4 .5 E4 2.5 |
                 A4 .5 B4 .5 D5 1 D5 .5 E5 .5 F5 1 | A5 .5 F5 .5 E5 1 D5 .5 E5 .5 B4 1 |
                 D5 1 E5 .5 D5 .5 B4 .5 A4 .5 B4 .5 F4 .5 | E4 .5 F4 .5 D4 3""")
# And then, once they're married, the same people walking off along the boards with everyone after them.
OFF = tune("""D5 .5 E5 .5 F5 .5 A5 .5 F5 1 E5 .5 F5 .5 | D5 .5 B4 .5 D5 .5 E5 .5 F5 1 A5 1 | B5 .75 A5 .25 F5 .5 A5 .5 E5 .5 F5 .5 D5 1 | E5 .5 F5 .25 E5 .25 D5 .5 B4 .5 A4 1.5 - .5 |
              A4 .5 B4 .5 D5 .5 E5 .5 F5 .5 E5 .5 D5 .5 E5 .5 | F5 .5 A5 .5 B5 1 A5 .5 B5 .5 D6 1 | B5 .5 A5 .5 F5 .5 A5 .5 E5 .5 F5 .5 E5 .5 B4 .5 | D5 1 A4 .5 B4 .5 D5 2""")
WALTZING = [(0, .92), (3, 1), (14, 1), (16, .93), (18, 1.02), (28, 1), (30, 1.02), (33, 1.42), (45, 1.52), (60, 1.5), (63, 1.3), (65, .95), (67, .88), (72, .8), (76, .7), (86, .7)]
def wedding(who="woman"):
    """Sung; then the walk, low strings first and the flute only when they're well away; then its last line once more, close."""
    K = -5; song = moved(SLEEVE, K); off = moved(tune("- 31 A4 .5 B4 .5 D5 .5 E5 .5") + moved(OFF, 0, 33), K); second = [x for x in song if x[0] >= 16]
    T = Time(63, 86, WALTZING); later = [x for x in off if x[0] >= 49]; last = [(b + 42, d, p) for b, d, p in song if b >= 24]
    parts = [(singer("sleeve", who)(T, song), 1.5, -.03), (on_xiao(T, song, .6, 13), -8, -.25), (on_erhu(T, second, .62, 11), -7, .25), (on_zheng(T, song + off, .62, 12, run=((0, 1), (16, 1), (33, 1), (49, 1), (66, -1))), -1, -.4), (singer("sleeve", who, .42, lines=(3, 4))(T, moved(song, 0, 42)), -2.5, -.03), (on_xiao(T, last, .5, 23), -9, -.25), (on_zheng(T, last, .4, 24, True, (), False), -7, -.4)]
    parts += [(on_dizi(T, moved(later, 12), .62, 14, .9), -6.5, -.12), (on_erhu(T, off, .75, 15), -1.5, .22), (on_pipa(T, moved(off, 12), .5, 20), -5, .5)]
    parts += [(under(T, [(0, "D3 A3"), (4, "B2 F3"), (8, "D3 A2"), (12, "A2 E3"), (16, "D3 A3"), (20, "D3 F3"), (22, "B2"), (24, "E3 B3"), (26, "A2 E3"), (28, "D3 A3")] + [(66, "D3 A3"), (70, "A2 E3"), (72, "D3 A3"), (74, "D3 A3 D4")] + [(33 + b, n) for b, n in zip(range(0, 34, 2), "D3 A2 B2 D3 B2 F3 A2 A2 D3 B2 D3 B2 F3 A2 D3 A2 D3".split())], .6, 16, up=K + 0), -.5, -.1)]
    parts += [(reeds_(T, [(8, 3.8, "D4 A4"), (12, 3.8, "E4 A4"), (16, 3.8, "D4 A4"), (20, 1.9, "F4 A4"), (22, 1.9, "F4 B4"), (24, 2, "E4 B4"), (26, 2, "E4 A4"), (28, 4, "D4 A4"), (33, 4, "D4 A4"), (37, 4, "D4 F4 B4"), (41, 4, "F4 B4"), (45, 4, "E4 A4"), (49, 4, "D4 A4"), (53, 4, "F4 B4 D5"), (57, 4, "E4 A4"), (61, 4.5, "D4 A4 D5")], .4, 17, up=K), -11, 0)]
    parts += [(beat(T, [(b, "e") for b in range(16, 28, 4)] + [(29, "e"), (30, "e"), (30.5, "e"), (31, "ee"), (31.5, "e"), (32, "d"), (32.5, "e"), (32.75, "e")] + [(b, "d") for b in range(33, 65, 4)] + [(b + x, "e") for b in range(33, 65, 4) for x in (1.5, 2, 3)] + [(b + x, "b") for b in range(33, 65, 4) for x in (1, 3)] + [(33, "g"), (48.5, "g"), (65, "d")], .42, 18), -6.5, .1)]
    parts += [(struck(bell, [(T(0), 57, .3), (T(74.5), 57, .4)], 9), -10, .3)]
    return mix(parts)

# 來聲, The Sound of My Coming. For a farewell, from the lantern as it goes out over the water. It doesn't close: the last note is only let go.
#   柳岸一燈輕  隨波不計程  明朝誰記我  水記我來聲
#   By the willow bank one lantern, light; it goes with the waves and doesn't count the way. Tomorrow who'll remember me? The water remembers the sound of my coming.
COMING = tune("""E4 .5 F4 .5 B4 1 A4 .5 F4 .5 A4 1 | B4 3 - 1 |
                 B4 .5 D5 .5 E5 1.5 D5 .5 E5 .5 D5 .5 | A4 .5 B4 2.5 - 1 |
                 D5 .5 E5 .5 F5 1.5 E5 .5 A5 .5 F5 .5 | E5 .5 D5 .5 E5 2.2 - .8 |
                 D5 .5 B4 .5 A4 1 F4 .5 E4 .5 F4 .5 A4 .5 | B4 4.5""")
def farewell(who="elder"):
    """A flute has the first two lines, alone. The question and its answer are sung."""
    K = -5; song = moved(COMING, K); T = Time(50, 40, [(0, .9), (3, 1), (7, .85), (9, 1), (15, .85), (17, 1.02), (22, .8), (24, .75), (26, .95), (29, .8), (33, .7), (40, .7)]); low_ = [(0, "B2"), (4, "D3 F3"), (6.5, "B3"), (8, "E3"), (12, "B2 F3"), (14.5, "D4"), (16, "D3 A3"), (20, "A2 E3"), (22.6, "B3"), (24, "D3"), (26, "A2"), (28, "B2 F3"), (30.5, "D4"), (32, "D3"), (33.5, "B3")]
    sung = singer("coming", who, .40, lines=(2, 4), breath=2.2)(T, song); return mix([(on_xiao(T, [x for x in song if x[0] < 16], .8, 21), 0, 0), (on_xiao(T, moved([x for x in song if 16 <= x[0] < 24]), .4, 25), -8, -.15), (sung, -2.5, 0), (on_xiao(T, moved([x for x in song if x[0] >= 24], 12), .4, 24), -14, .2), (under(T, low_, .55, 22, up=K + 5), -4, -.2)])

# 百歲, A Hundred Years. For the moment a century turns, after ten strokes of the great bell, one for each ten years.
#   百歲一回春  千燈照故人  船歸冰欲解  再見即初親
#   Once in a hundred years, spring; a thousand lamps shine on old friends. The boats come home, the ice is about to go: to meet again is to be newly dear.
HUNDRED = tune("""D4 1 F4 .5 E4 .5 D4 1 E4 .5 F4 .5 | A4 4 | D5 1 D5 1 E5 .5 D5 .5 B4 1 | A4 .5 B4 3.5 |
                  D5 .5 E5 .5 F5 1 F5 1 E5 .5 D5 .5 | B4 .5 D5 .5 E5 3 | F5 1 E5 .5 D5 .5 B4 .5 D5 .5 E5 1 | D5 4""")
TURN = [(0, .9), (3, 1), (30, 1), (32, .9), (34, 1.03), (58, 1), (64, .8), (80, .8)]; BREATH = 4.2
def sum_roll(d):
    """A drum rolled up out of nothing."""
    r = rng(41); out = np.zeros(n_(d + 1)); t = 0
    while t < d: put(out, t, drum(.12 + .55 * (t / d) ** 2, 88 * r.uniform(.97, 1.03), .5), r.uniform(.8, 1)); t += r.uniform(.085, .105)
    return out
def century():
    """Two bars' breath before the turn itself: the reeds filling, a drum from nothing. The page starts it that much early (songs.py)."""
    T0 = Time(66, 80, TURN); T = lambda b: T0(b) + BREATH; two = moved(HUNDRED, 0, 32); chords = [(0, 4, "D3 A3"), (4, 4, "D3 A3 F4"), (8, 4, "B3 F4"), (12, 4, "E3 B3"), (16, 4, "D3 A3 F4"), (20, 4, "A3 E4"), (24, 2, "B3 F4"), (26, 2, "A3 E4"), (28, 4, "D3 A3 D4")]
    parts = [(on_xiao(T, HUNDRED, .7, 31), -3, -.3), (reeds_(T, [(b + k, d, n) for k in (0, 32) for b, d, n in chords] + [(64, 5, "D3 A3 D4 F4 A4")], .5, 32), -5, .1), (on_erhu(T, two, .85, 33), -1, .3), (on_dizi(T, moved(two, 12, 0), .7, 34), -6, -.35), (on_dizi(T, moved([x for x in HUNDRED if x[0] < 28], 0, 34), .5, 35, .3, xiao), -8, .6)]
    parts += [(on_zheng(T, HUNDRED + two, .6, 36, run=((16, 1), (32, 1), (48, 1), (64, 1), (65, -1))), -1, -.45), (on_pipa(T, two, .5, 37), -8, .5), (under(T, [(b + k, n) for k in (0, 32) for b, n in ((0, "D2 A2"), (4, "D2"), (8, "B1"), (12, "E2"), (16, "D2 A2"), (20, "A1"), (24, "B1"), (26, "A1"), (28, "D2 A2"))] + [(64, "D2 A2 D3")], .7, 38), -4, 0)]
    parts += [(struck(bell, [(T(b), m, .5) for b, m in ((0, 50), (4, 69), (8, 71), (12, 64), (16, 62), (20, 69), (24, 66), (28, 62), (32, 50), (36, 69), (40, 71), (44, 64), (48, 62), (52, 69), (56, 66), (60, 62), (64, 50))], 9), -4, .35), (reeds_(lambda b: T0(b), [(.2, 5, "D3 A3"), (1.6, 3.6, "D4"), (3, 2.2, "F4 A4")], .5, 40), -6, 0), (np.concatenate([np.zeros(n_(.4)), sum_roll(BREATH - .4)]), -9, 0), (beat(T, [(0, "G"), (32, "G"), (64, "G")] + [(b, "d") for b in range(32, 65, 4)] + [(b + x, "e") for b in range(32, 64, 4) for x in (2, 3, 3.5)], .5, 39), -4, 0)]
    parts += [(singer("hundred", "elder", .5)(T, HUNDRED), -1, .05)] + [(singer("hundred", w, l, up)(T, moved(HUNDRED, 0, at)), g, pan) for w, l, up, at, g, pan in (("woman", .6, 0, 32, 0, -.25), ("man", .6, -12, 32, -1.5, .3), ("girl", .5, 0, 34, -5, .65), ("old", .5, -12, 34, -7, -.65), ("child", .5, 0, 32, -8, -.5))]
    return mix(parts)

# 水袖, Water Sleeves. For dancing: it goes round for as long as anyone does.
DANCE = tune("""D5 .75 E5 .25 F5 .5 A5 .5 F5 .5 E5 .5 D5 1 | B4 .5 D5 .5 E5 .5 F5 .25 E5 .25 D5 1 B4 .5 A4 .5 | A4 .5 B4 .5 D5 .5 E5 .5 F5 1 E5 .5 D5 .5 | E5 1.5 F5 .25 E5 .25 E5 1.5 - .5 |
                F5 .5 A5 .5 B5 .75 A5 .25 F5 .5 A5 .5 F5 .5 E5 .5 | D5 .5 E5 .5 F5 .5 D5 .5 B4 1 D5 .5 E5 .5 | F5 .75 E5 .25 D5 .5 B4 .5 A4 .5 B4 .5 D5 .5 E5 .5 | D5 3 - 1 |
                G4 .5 A4 .5 B4 1 D5 .5 B4 .5 A4 1 | G4 .5 B4 .5 A4 .5 G4 .5 E4 2 | E5 .5 G5 .5 E5 .5 D5 .5 B4 .5 D5 .5 B4 .5 A4 .5 | B4 .5 D5 .5 E5 3 |
                F5 .5 A5 .5 B5 .75 A5 .25 F5 .5 A5 .5 F5 .5 E5 .5 | D5 .5 E5 .5 F5 .5 D5 .5 B4 1 D5 .5 E5 .5 | F5 .75 E5 .25 D5 .5 B4 .5 A4 .5 B4 .5 D5 .5 E5 .5 | D5 3 - 1""")
def dance():
    """A loop: 64 beats, two to each beat the dancers count (1.3 s, web/people/moves/dances.js), with what rings past the end folded onto the beginning."""
    T = Time(60 / .65, 68, start=0); a = [x for x in DANCE if x[0] < 32]; c = [x for x in DANCE if 32 <= x[0] < 48]; d = [x for x in DANCE if x[0] >= 48]; every = [b * 1.0 for b in range(0, 64)]
    drums = [(b, "d") for b in range(0, 64, 4)] + [(b + x, "e") for b in range(0, 64, 4) for x in (1.5, 2, 3)] + [(b + x, "b") for b in range(0, 64, 4) for x in (1, 3)] + [(b + 3.5, "b") for b in range(3, 64, 8)] + [(31, "g"), (62, "g"), (62.5, "e"), (63, "de"), (63.5, "d")]
    bass = [(b, n) for b, n in zip(range(0, 64, 2), "D3 A2 B2 F3 D3 A2 A2 E3 D3 F3 B2 F3 A2 E3 D3 A2 G2 D3 E3 B2 E3 B2 E3 B2 D3 F3 B2 F3 A2 E3 D3 A2".split())]
    parts = [(on_dizi(T, a + d, .8, 41, .8), -1, -.25), (on_erhu(T, c, .85, 42), 0, .25), (on_erhu(T, a[len(a) // 2:] + d, .6, 43), -5, .25), (on_pipa(T, DANCE, .62, 44), -2, .5), (on_zheng(T, DANCE, .5, 45, True, ((32, 1), (48, 1)), False), -4, -.5), (under(T, bass, .65, 46), -3, 0), (beat(T, drums, .5, 47), -2, .05)]
    L = n_(T(64)); x = mix(parts, seconds=T(64) + 4); y = x[:L].copy(); k = len(x) - L; y[:k] += x[L:]; return y

# 上燈, Lamps. Each dusk, from the pavilion, as the lanterns are lit: once every twelve minutes or so, and then the lake again.
LAMPS = tune("""A4 2 B4 .5 D5 .5 B4 1 | A4 1 F4 1 E4 2 | F4 .5 A4 .5 B4 2 A4 1 | D5 3 - 1 | E5 1.5 F5 .5 E5 .5 D5 .5 B4 1 | D5 .5 B4 .5 A4 3 | F4 1 A4 .5 B4 .5 E4 2 | A4 4""")
def lamps(season):
    T = Time(54, 46, [(0, .85), (3, 1), (14, .85), (17, 1), (27, .9), (29, .85), (32, .7), (46, .7)]); lead = {"spring": lambda: on_dizi(T, LAMPS, .62, 51, .6), "summer": lambda: on_pipa(T, LAMPS, .5, 52), "autumn": lambda: on_erhu(T, LAMPS, .78, 53), "winter": lambda: on_xiao(T, moved(LAMPS, 0), .78, 54)}[season]()
    base = [(0, "D2 A2"), (4, "B2"), (8, "D3"), (12, "D2 A2"), (16, "E3"), (18, "B2"), (20, "D2 A2"), (24, "B2"), (26, "E2"), (28, "A1 E2"), (32, "D2 A2 D3")]; fill = {"spring": [(6.5, 76), (7, 74), (15, 78), (15.5, 81), (23, 69), (23.5, 71), (30, 76), (31, 74)], "summer": [(3, 57), (7, 59), (11, 62), (14.5, 66), (15, 69), (22.5, 57), (30, 64), (31, 62)], "autumn": [(6, 52), (14, 57), (15, 59), (22.5, 57), (30.5, 57)], "winter": [(14, 74), (30.5, 69)]}[season]
    parts = [(lead, {"summer": -3, "autumn": -1}.get(season, 0), .15), (under(T, base, .5, 55), -4, -.1), (zheng([(T(b) + .01, 2, m, .38, {"ring": 4.5}) for b, m in fill], 56), -8, -.4), (struck(bell, [(T(0), 62, .3), (T(32) + .4, 62, .22)], 9), -13, .4)]
    if season in ("spring", "summer"): parts.append((reeds_(T, [(12, 4, "D4 A4"), (20, 4, "D4 F4"), (28, 5, "E4 A4")], .3, 57), -14, 0))
    return mix(parts)

# 知音, One Who Knows the Sound. For friends: one says it, the other is a bar behind, and at the end they're together.
KNOWS = tune("D4 1 E4 .5 F4 .5 A4 2 | B4 .5 A4 .5 F4 1 E4 2 | F4 .5 A4 .5 B4 1 D5 1 B4 1 | A4 4 | D5 1 B4 .5 A4 .5 B4 2 | A4 .5 F4 .5 E4 1 D4 2 | E4 .5 F4 .5 A4 1 F4 .5 E4 .5 D4 1 | D4 3 - 1")
def friends():
    T = Time(76, 48, [(0, .92), (3, 1), (26, 1), (32, .85), (36, .7), (48, .7)]); return mix([(on_zheng(T, KNOWS, .66, 61, True, ((0, 1),), False), 0, -.5), (on_zheng(T, moved(KNOWS, -12, 4), .62, 62, False, (), False), -1, .5), (on_xiao(T, moved([x for x in KNOWS if x[0] >= 16], 0, 4), .55, 63), -8, .1), (struck(bell, [(T(36), 62, .3)], 9), -14, 0)])
def kin():
    """The same as a round, each coming in under the one before."""
    T = Time(80, 56, [(0, .92), (3, 1), (34, 1), (40, .85), (44, .7), (56, .7)]); return mix([(on_zheng(T, KNOWS, .66, 71, True, ((0, 1),), False), 0, -.5), (on_erhu(T, moved(KNOWS, 0, 4), .7, 72), -3, .4), (on_dizi(T, moved(KNOWS, 12, 8), .6, 73), -7, -.1), (on_pipa(T, moved([x for x in KNOWS if x[0] < 28], 0, 12), .5, 74), -6, .6), (reeds_(T, [(8, 8, "D4 A4"), (16, 8, "B3 F4"), (24, 8, "E4 A4"), (32, 8, "D4 A4"), (40, 5, "D4 A4 D5")], .4, 75), -11, 0), (beat(T, [(b, "e") for b in range(8, 41, 4)] + [(b + 2, "b") for b in range(8, 40, 4)] + [(40, "dg")], .45, 76), -12, .1)])

PIECES = {"wedding": wedding, "farewell": farewell, "century": century, "dance": dance, "friends": friends, "kin": kin, **{f"lamps-{s}": (lambda s=s: lamps(s)) for s in ("spring", "summer", "autumn", "winter")}}
if __name__ == "__main__":
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../out/sound/music"); os.makedirs(out, exist_ok=True)
    for k in sys.argv[1:] or PIECES: t0 = time.time(); x = PIECES[k](); x *= db(-19) / np.sqrt(np.mean(np.sum(x ** 2, 1))) ; pk = np.abs(x).max(); x = np.tanh(x * 1.0) if pk > .85 else x; sf.write(f"{out}/{k}.wav", np.clip(x, -1, 1), SR); print(f"{k:14} {len(x)/SR:5.1f}s peak {pk:.2f}  ({time.time()-t0:.0f}s)")
