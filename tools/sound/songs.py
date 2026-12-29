"""Writes shared/songs.js: what's sung, in both languages, and when each line comes, from music.py's own tempos."""
import os
from music import *
def lines(T, firsts, texts): return [{"at": round(T(b), 2), "zh": z, "en": e} for b, (z, e) in zip(firsts, texts)]
import json
S = {}
T = Time(63, 86, WALTZING)
S["wedding"] = {"title": "One Sleeve", "zh": "同袖", "sung": [round(T(0), 2), round(T(75), 2)], "lines": lines(T, (0, 8, 16, 24, 32.5, 66), [("湖心燈未滅", "At the heart of the lake the lamps aren't out."), ("一歲一分長", "A year is as long as a minute."), ("與子同衣袖", "With you, one sleeve between us,"), ("相看兩鬢霜", "we look, and there's frost at both our temples."), ("", ""), ("相看兩鬢霜", "we look, and there's frost at both our temples.")])}
T = Time(50, 40, [(0, .9), (3, 1), (7, .85), (9, 1), (15, .85), (17, 1.02), (22, .8), (24, .75), (26, .95), (29, .8), (33, .7), (40, .7)])
S["farewell"] = {"title": "The Sound of My Coming", "zh": "來聲", "sung": [round(T(0), 2), round(T(33), 2)], "lines": lines(T, (0, 8, 16, 24), [("柳岸一燈輕", "By the willow bank one lantern, light;"), ("隨波不計程", "it goes with the waves and doesn't count the way."), ("明朝誰記我", "Tomorrow who'll remember me?"), ("水記我來聲", "The water remembers the sound of my coming.")])}
T0 = Time(66, 80, TURN); T = lambda b: T0(b) + BREATH; W = [("百歲一回春", "Once in a hundred years, spring;"), ("千燈照故人", "a thousand lamps shine on old friends."), ("船歸冰欲解", "The boats come home, the ice is about to go:"), ("再見即初親", "to meet again is to be newly dear.")]
S["century"] = {"title": "A Hundred Years", "zh": "百歲", "before": round(BREATH + .12, 2), "sung": [round(T(0), 2), round(T(64), 2)], "lines": lines(T, (0, 8, 16, 24, 32, 40, 48, 56), W + W)}
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../shared/songs.js")
open(path, "w", encoding="utf8", newline="\n").write("// What the lake sings, and when each line comes, in seconds from the song's beginning. Written by tools/sound/songs.py: change it\n// there. Words and tunes by Claude Opus 5.6. The farewell's first two lines are the flute's; the words are what it's playing.\nexport const SONGS = " + json.dumps(S, ensure_ascii=False, indent=1) + ";\n")
print("songs", [s["sung"] for s in S.values()])
