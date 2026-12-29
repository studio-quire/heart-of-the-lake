"""One scene, from its score to sound, captions and times.

    python opera/stage.py 5              sings scene 5 into opera/out/05/ (a line for each singer and one for the players,
                                         dry; and hear.mp3, all of it in a plain hall, for listening here)
    python opera/stage.py --publish      puts every finished scene into web/opera/

A scene is opera/scenes/sNN.py with BPM, BEATS, SUNG and players(T, sung). SUNG is one sung line to a line:

    8   渡 .5 | 水上有燈， | shui3 D4 1 E4 1, shang4 A4 2, you3 F4 .5 E4 .5, deng1 A4 3

the beat it starts, who, how loud, the words (they must be the libretto's, in its order), then each syllable with its notes and
beats. F is F sharp and C is C sharp, as in the lake's own music. `-` rests; `_` is a note with no word, left for a player.
After the loudness may come settings for the line: still (no vibrato), swell=.4, to=.2 (fade toward), speak=2 (more of the
spoken tone in it), breath=0.
"""
import importlib.util, json, os, re, subprocess, sys
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
for p in (HERE, os.path.join(HERE, "voice"), os.path.join(ROOT, "tools", "sound")): sys.path.insert(0, p)
from singer import sing, syl, room            # noqa: E402
import music                                   # noqa: E402
from music import Time, tune                   # noqa: E402
music.NAMES["C"] = 1
SR = 44100
OPENS = lambda n: 8 * n - 6                    # the year of the century a scene begins in

WHO = {"婆": ("old", "婆婆", "Old A-Du"), "渡": (None, "阿渡", "A-Du"), "青": ("man", "阿青", "A-Qing"), "滿": ("daughter", "小滿", "Xiaoman"),
       "眾": (None, "眾人", "The lakeside"), "合": (None, "", ""), "遠": (None, "遠處", "Across the water")}
AGE = {2: "child", 3: "girl", 4: "girl", 5: "woman", 6: "woman", 7: "woman", 8: "elder", 9: "elder", 10: "old", 11: "old", 12: "old"}


def libretto():
    scenes = {}
    for block in re.split(r"\n## ", open(os.path.join(HERE, "libretto.md"), encoding="utf-8").read())[1:]:
        top, *rows = block.split("\n"); n, zh, en = [x.strip() for x in top.split("·")]
        scenes[int(n)] = dict(n=int(n), zh=zh, en=en, note=rows[0], lines=[[c.strip() for c in r.split(" | ")] for r in rows[1:] if " | " in r],
                              acts=[r[2:] for r in rows if r.startswith("* ")])
    return scenes


HAN = re.compile(r"[\u3400-\u9fff□]")


def read(sung, lines):
    out = []; k = 0
    for row in [r for r in sung.split("\n") if r.strip() and not r.strip().startswith("#")]:
        left, words, notes = [x.strip() for x in row.split(" | ")]
        beat, who, loud, *how = left.split(); opt = {}
        for h in how: a, _, b = h.partition("="); opt[a] = float(b) if b else True
        i = next((j for j in range(k, len(lines)) if lines[j][1] == words), None)
        again = i is None                          # sung a second time
        if again: i = next((j for j in range(len(lines)) if lines[j][1] == words), None)
        assert i is not None, f"not in the libretto from here on: {words}"
        k = k if again else i + 1; b = float(beat); S = []; start = None
        for part in [p.strip() for p in notes.split(",")]:
            t = part.split(); py = t[0]
            if py == "-": b += float(t[1]); continue
            ns = [(float(d), p) for p, d in zip(t[1::2], t[2::2])]
            mid = [(d, music.NAMES[p[0]] + 12 * (int(p[1:]) + 1)) for d, p in ns]
            S.append((b, py, mid)); start = b if start is None else start; b += sum(d for d, _ in mid)
        assert len(S) == len(HAN.findall(words)), f"{words}: {len(S)} syllables sung"
        out.append(dict(who=who, loud=float(loud), opt=opt, zh=words, en=lines[i][2], start=start, end=b, syl=S))
    return out


def voices(n, sung, T, cast):
    """Each singer's lines, sung: {part: mono}, and which notes were left for a player."""
    parts, left = {}, []
    for s in sung:
        who = cast.get(s["who"], [s["who"]])
        for w in who: parts.setdefault(w, []).append(s)
        left += [(b, d, m) for b, py, ns in s["syl"] if py == "_" for d, m in ns]
    out = {}
    for w, ls in parts.items():
        ls.sort(key=lambda s: s["start"]); preset, over = (w if isinstance(w, tuple) else (w, {}))
        line, breaths, last = [], [], -9; air = np.random.default_rng(over.get("seed", 5) + n)
        if "round" in over:                      # a second group, coming in behind the first
            a, b, by = over["round"]; ls = [{**s, "start": s["start"] + by, "end": s["end"] + by, "syl": [(q + by, py, ns) for q, py, ns in s["syl"]]} for s in ls if a <= s["start"] < b]
        for s in ls:
            S = [x for x in s["syl"] if x[1] != "_"]
            if not S: continue
            t0 = T(S[0][0]); gap = t0 - last
            if s["opt"].get("breath", 0 if "still" in s["opt"] else 1) and gap > .9 and air.random() < .7:   # not before every scrap of talk
                L = min(.75, gap * .5) * air.uniform(.55, 1); breaths.append((t0 - air.uniform(.12, .3), L))
            up = over.get("up", 0)
            for j, (b, py, ns) in enumerate(S):
                at = T(b); q = b; notes = []
                for d, m in ns: notes.append((T(q + d) - T(q), m + up)); q += d
                o = {k: v for k, v in s["opt"].items() if k in ("still", "swell", "speak", "to", "vib")}
                if "to" in o and j < len(S) - 1: del o["to"]
                follows = j + 1 < len(S) and S[j + 1][0] - q < .01
                if not follows: notes[-1] = (max(.12, notes[-1][0] - min(.12, notes[-1][0] * .2)), notes[-1][1])
                arc = 1 + .10 * np.sin(np.pi * (j + .6) / len(S)) - .05
                line.append(syl(at + over.get("late", 0) * (.45 if "still" in o else 1), py, notes, s["loud"] * arc, **o))
            last = T(s["end"])
        out[w] = sing(line, voice_of(preset, n), breaths=breaths, **{k: v for k, v in over.items() if k not in ("up", "late", "gain", "part", "name", "round")})
    return out, left


def voice_of(w, n):
    return WHO[w][0] or AGE.get(n) if w in WHO else w


def crowd(n, w="眾"):
    """The lakeside: four neighbours, not quite together."""
    return [(p, dict(name=f"{w}{i}", late=l, seed=40 + i, waver=2.6, quick=4.6 + .5 * i, size=z, gain=g, up=u)) for i, (p, l, z, g, u) in enumerate(
        [("woman", .0, .99, .9, 0), ("daughter", .05, .95, .7, 0), ("man", .03, 1.12, .6, -12), ("elder", .085, 1.05, .7, 0)])]


class Key(tuple):
    """A singer and their settings, usable as a name."""
    def __new__(cls, preset, over): t = super().__new__(cls, (preset, over)); return t
    def __hash__(s): return hash(s[1]["name"])
    def __eq__(s, o): return isinstance(o, tuple) and s[1]["name"] == o[1]["name"]


def score(n):
    book = libretto()[n]
    spec = importlib.util.spec_from_file_location(f"s{n:02}", os.path.join(HERE, "scenes", f"s{n:02}.py")); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    T = Time(m.BPM, m.BEATS + 8, getattr(m, "BENDS", ((0, 1),)), start=.3)
    return book, m, T, read(m.SUNG, book["lines"])


def lips(sung, T, total):
    """How round the lips are, twenty times a second, 0 to 9, from the vowel being sung."""
    from singer import spell, FINALS
    r = np.zeros(int(total * 20) + 2)
    for s in sung:
        for b, py, ns in s["syl"]:
            if py == "_": continue
            v = FINALS[spell(py)[1]]; a, e = T(b), T(b + sum(d for d, _ in ns)); R = {"o": 5, "u": 9, "v": 8}; head = v.split(".")[0] if "." in v else ""; body, _, tail = v.split(".")[-1].partition(">")
            r[int(a * 20):int(e * 20)] = R.get(body, 0); r[int(a * 20) - 1:int((a + .12) * 20)] = max(R.get(head, 0), R.get(body, 0)); r[int((e - min(.3, (e - a) * .4)) * 20):int(e * 20)] = max(R.get(tail, 0), R.get(body, 0))
    return "".join(str(int(x)) for x in r)


def times(n):
    """What the page needs to know of when things happen: out/NN/scene.json, from the score alone."""
    book, m, T, sung = score(n); folder = os.path.join(HERE, "out", f"{n:02}"); order = ["old", "du", "qing", "xiaoman", "all", "chorus", "far", "players"]
    lines = [dict(at=round(T(s["start"]), 2), ms=int(1000 * (T(s["end"]) - T(s["start"]))), who=s["who"] if s["who"] in WHO else "眾", zh=s["zh"], en=s["en"]) for s in sung]
    json.dump(dict(n=n, zh=book["zh"], en=book["en"], opens=OPENS(n), seconds=round(T(m.BEATS) + 5, 2), beat=round(60 / m.BPM, 4), rounds=[[round(T(a), 3), round(T(b), 3)] for a, b in getattr(m, "DANCE", [])],
                   stems=[f for f in order if os.path.exists(os.path.join(folder, f + ".wav"))], lips=lips(sung, T, T(m.BEATS) + 5), lines=lines), open(os.path.join(folder, "scene.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def make(n):
    book, m, T, sung = score(n)
    cast = {w: ["渡" if w == "渡" else w] for w in WHO}
    cast["眾"] = [Key(*c) for c in crowd(n)]
    lead = Key(AGE.get(n, "old"), dict(name="遠", seed=77, gain=.3))
    cast["遠"] = [lead]
    cast.update({k: [Key(*c) if isinstance(c, tuple) else c for c in v] for k, v in getattr(m, "CAST", {}).items()})
    parts, left = voices(n, sung, T, cast)
    total = int((T(m.BEATS) + 5) * SR)
    fit = lambda x: np.pad(x, (0, max(0, total - len(x))))[:total]
    stems = {}
    for w, y in parts.items():
        if isinstance(w, tuple): name, g = re.sub(r"\d.*", "", w[1].get("part", w[1]["name"])), w[1].get("gain", 1)
        else: name, g = w, 1
        stems[name] = stems.get(name, 0) + fit(y) * g
    band = np.zeros(total)
    for x, g in m.players(T, sung, left):       # [(mono line, gain dB)]
        a = np.sqrt(np.mean(x[np.abs(x) > .02 * np.abs(x).max()] ** 2)); band += fit(x) / a * .06 * 10 ** (g / 20)
    stems["players"] = band
    folder = os.path.join(HERE, "out", f"{n:02}"); os.makedirs(folder, exist_ok=True)
    singing = sum(v for k, v in stems.items() if k != "players"); loud = singing[np.abs(singing) > .02]
    k = .115 / np.sqrt(np.mean(loud ** 2)); peak = max(np.abs(sum(stems.values()) * k).max(), 1e-9); k *= min(1, .82 / peak) if peak > .82 else 1
    for w, y in stems.items():
        f = {"婆": "old", "渡": "du", "青": "qing", "滿": "xiaoman", "眾": "chorus", "合": "all", "遠": "far", "players": "players"}[w]
        sf.write(os.path.join(folder, f + ".wav"), y * k, SR)
    times(n)
    dry = {w: y * k for w, y in stems.items()}
    wet = {"遠": .9, "players": .2}
    mix = sum(room(y, wet.get(w, .16), 1.5 if w != "遠" else 3.2)[: total] if True else 0 for w, y in dry.items())
    wav = os.path.join(folder, "hear.wav"); sf.write(wav, mix / max(1, np.abs(mix).max() / .95), SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-b:a", "192k", wav[:-3] + "mp3"], check=True); os.remove(wav)
    print(f"scene {n} {book['zh']}: {total / SR:.0f} s, parts {[*stems]}")


ABOUT = {   # for somebody who can't see the stage
    1: "a boat comes ashore with nobody rowing and a baby in it, and every house gives a scrap for her coat",
    2: "a child of eight sculls a boat for the first time, at night, with the old woman who brought her up as her passenger",
    3: "a dyer keeps calling the ferry from the far bank with nowhere to go",
    4: "a wedding in a boat, and a dance anyone can join",
    5: "an ordinary night: a lamp, a sail being mended, a shoe being mended, a child asleep",
    6: "the water rises; there's one more boatload on the far side, and the one who can't row straight goes",
    7: "eight years on she washes his clothes, and the print of his hand won't fade",
    8: "the daughter is leaving, and the mother won't talk about it, and cuts up her wedding dress",
    9: "a full boat, everyone paying their fare in cloth, and the wedding's dance again for anyone who comes up",
    10: "she's old and there's a word she can't find; an instrument plays it for her",
    11: "somebody calls the ferry on a winter evening, and it's her daughter, whom she doesn't know",
    12: "the sail is cut up and given back, a piece to each house, because someone is coming with nothing on",
}


def publish():
    """Every finished scene, to the page (web/opera/) and to the timetable everybody shares (shared/opera-scenes.js)."""
    web = os.path.join(ROOT, "web", "opera"); sound = os.path.join(web, "sound"); os.makedirs(sound, exist_ok=True); os.makedirs(os.path.join(web, "scenes"), exist_ok=True)
    table = []
    for n in range(1, 13):
        folder = os.path.join(HERE, "out", f"{n:02}"); f = os.path.join(folder, "scene.json")
        if not os.path.exists(f): continue
        times(n); s = json.load(open(f, encoding="utf-8")); mouths = {}
        for part in s["stems"]:
            wav = os.path.join(folder, part + ".wav"); mp3 = os.path.join(sound, f"{n:02}-{part}.mp3")
            if not os.path.exists(mp3) or os.path.getmtime(mp3) < os.path.getmtime(wav):
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-ac", "1", "-q:a", "4", mp3], check=True)
            if part == "players": continue
            y, _ = sf.read(wav); k = SR // 20; e = np.sqrt(np.mean(y[: len(y) // k * k].reshape(-1, k) ** 2, 1)); top = np.percentile(e[e > .01], 90)
            mouths[part] = "".join(str(int(v)) for v in np.clip(np.round(np.sqrt(e / top) * 7), 0, 9))     # twenty a second
        mix = os.path.join(sound, f"{n:02}-all-in-one.mp3")      # for phones: four long lines unpacked at once is a lot of memory
        if not os.path.exists(mix) or os.path.getmtime(mix) < os.path.getmtime(f):
            ins = [os.path.join(folder, p + ".wav") for p in s["stems"]]
            subprocess.run(["ffmpeg", "-v", "error", "-y", *[a for i in ins for a in ("-i", i)], "-filter_complex", f"amix=inputs={len(ins)}:normalize=0", "-ac", "1", "-q:a", "3", mix], check=True)
        json.dump({**{k: s[k] for k in ("n", "seconds", "stems", "lines", "rounds", "beat", "lips") if k in s}, "mouths": mouths}, open(os.path.join(web, "scenes", f"{n:02}.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        table.append(dict(n=n, id=f"opera-{n}", title=s["en"], zh=s["zh"], year=s["opens"], years=round(s["seconds"] / 60, 3), about=ABOUT[n], dance=[s["rounds"][0][0], s["rounds"][-1][1]] if s.get("rounds") else [], lines=[[l["at"], l["ms"], l["who"], l["zh"], l["en"]] for l in s["lines"]]))
    out = os.path.join(ROOT, "shared", "opera-scenes.js")        # written beside and moved over: a running lake reads it at once
    with open(out + ".new", "w", encoding="utf-8", newline="\n") as f:
        f.write("// Made by `python opera/stage.py --publish` from the opera's scores: change those, not this. A line is [seconds in, ms, who, Chinese, English].\n")
        f.write("export const SCENES = [\n" + ",\n".join(json.dumps(t, ensure_ascii=False) for t in table) + ",\n];\n")
    os.replace(out + ".new", out)
    print("published:", [t["n"] for t in table])


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    for a in sys.argv[1:]:
        if a.isdigit(): make(int(a))
        elif a == "--publish": publish()
