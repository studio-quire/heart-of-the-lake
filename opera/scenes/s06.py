"""第四船 The Fourth Boat. On E, no home note under it. His line is the lamp's: the storm stops for it, and it's the only thing in the scene in D."""
from kit import *
BPM, BEATS = 116, 170
BENDS = ((0, .82), (34, .84), (52, .9), (59.5, .9), (60.8, .54), (68.5, .54), (69.5, 1.05), (88, 1), (96, .7), (105, .8), (121, .72), (129, .8), (148, .68), (170, .54))

SUNG = """
4     眾 .56 still | 水漲了，水漲了， | shui3 E4 .5, zhang3 G4 .5, le5 G4 1, shui3 E4 .5, zhang3 A4 .5, le5 A4 1
8     眾 .58 still | 淹了柳，淹了橋， | yan1 B4 .5, le5 A4 .5, liu3 E4 1, yan1 B4 .5, le5 A4 .5, qiao2 G4 .25 B4 .75
12    眾 .60 still | 對岸還有人在叫。 | dui4 D5 .5, an4 B4 .5, hai2 G4 .25 A4 .25, you3 E4 .5, ren2 G4 .25 A4 .25, zai4 B4 .5, jiao4 D5 .5 B4 1
20    眾 .64 still | 水漲了，水漲了， | shui3 E4 .5, zhang3 A4 .5, le5 A4 1, shui3 G4 .5, zhang3 B4 .5, le5 B4 1
24    眾 .66 still | 淹了柳，淹了橋， | yan1 D5 .5, le5 B4 .5, liu3 G4 1, yan1 D5 .5, le5 B4 .5, qiao2 A4 .25 D5 .75
28    眾 .68 still | 對岸還有人在叫。 | dui4 E5 .5, an4 D5 .5, hai2 A4 .25 B4 .25, you3 G4 .5, ren2 A4 .25 B4 .25, zai4 D5 .5, jiao4 E5 .5 B4 1
36    眾 .58 still | 一船，兩船，三船人， | yi4 B4 .5, chuan2 G4 .25 A4 .75, - .5, liang3 E4 .5, chuan2 G4 .25 A4 .75, - .5, san1 B4 .5, chuan2 G4 .25 A4 .75, ren2 A4 .25 B4 .75
43    眾 .56 still | 老的，小的，抱著雞的。 | lao3 E4 .5, de5 G4 .5, - .5, xiao3 E4 .5, de5 G4 .5, - .5, bao4 D5 .5, zhe5 B4 .25, ji1 B4 .75, de5 G4 .75
50    渡 .72 still | 孩子給我！ | hai2 G4 .25 B4 .5, zi5 A4 .25, gei3 E4 .5, wo3 E4 1
53    青 .60 still | 還有一船。我去。 | hai2 G3 .25 A3 .25, you3 E3 .5, yi4 B3 .5, chuan2 G3 .25 A3 .75, - .25, wo3 E3 .5, qu4 B3 .5 G3 .75
57.5  渡 .78 still speak=1.6 | 你搖不直！ | ni3 E4 .5, yao2 G4 .25 B4 .5, bu4 D5 .5, zhi2 A4 .25 B4 1
61    青 .46 | 那就慢慢到。 | na4 B3 .75, jiu4 A3 .5, man4 F3 1.25, man4 E3 1.25, dao4 D3 3
70    渡 .85 | 等我！ | deng3 E4 .5, wo3 E4 .5 D5 2
90    眾 .54 to=.12 | 第四船—— | di4 B4 .75, si4 B4 .75, chuan2 G4 .5 A4 4.5
99    渡 .34 still | 第四船呢？ | di4 B4 .5, si4 B4 .5, chuan2 G4 .25 A4 .75, ne5 G4 1.25
106   渡 .78 | 渡喲——！ | du4 A4 .75, yo1 D5 4 B4 .75
114   眾 .30 still | 從來是人喊她。 | cong2 E4 .25 G4 .5, lai2 G4 .25 A4 .5, shi4 A4 .75, ren2 G4 .25 A4 .75, han3 E4 1, ta1 G4 2
122   渡 .88 | 渡喲——！ | du4 B4 .75, yo1 E5 4.5 D5 .75
131   渡 .95 | 阿青——！ | a1 B4 1, qing1 E5 5 D5 .5
139   遠 .46 breath=0 | 阿青…… | a1 B4 1, qing1 E5 4
151   眾 .30 still | 船來了。 | chuan2 B3 .25 E4 .75, lai2 E4 .25 F4 1, le5 E4 1.75
158   渡 .30 still to=.12 | 船上沒有人。 | chuan2 B3 .25 E4 .75, shang4 F4 1, mei2 D4 .25 E4 .75, you3 B3 1, ren2 A3 .25 B3 3.5
"""



def players(T, sung, left):
    run = "E3 .25 G3 .25 B3 .25 E4 .25 B3 .25 G3 .25 E3 .25 B3 .25 "
    r2 = "E3 .25 A3 .25 D4 .25 E4 .25 D4 .25 A3 .25 E3 .25 A3 .25 "
    p = on_pipa(T, many((0, (run + run + r2 + run) * 7 + run), (71, (run + r2) * 4 + run)), v=.55, flowers=False)
    held = on_pipa(T, many((16, "E5 4"), (32, "B4 2 D5 2"), (72, "E5 4 D5 4 B4 4 E5 4"),), v=.5)
    f = on_dizi(T, many((18, "B5 .25 D6 .25 E6 1.5"), (33, "E6 .5 D6 .5 B5 .5 A5 .5 G5 .5 A5 .5"), (73, "E6 1 D6 .5 B5 .5 D6 .5 E6 1.5 B5 .5 A5 .5 G5 .5 A5 .5 B5 1 G5 .5 E5 2.5")), v=.45)
    e = on_erhu(T, many((61, "D4 3 A3 1 F3 3.5"), (94.5, "G4 1 E4 1 D4 3"), (108, "- 3.5 A4 1 G4 .5 E4 2"), (126, "- 2 D5 1 B4 1"), (143.5, "E5 1.5 D5 .5 B4 1 A4 .5 G4 .5 E4 2.5")), v=.5)
    hits = [(b, "d") for b in range(0, 60, 2)] + [(b + 1, "e") for b in range(0, 60, 2)] + [(b + 1.5, "e") for b in range(1, 60, 4)] + [(16, "G"), (32, "G"), (52, "g"), (71, "Gd")] + [(b, "d") for b in range(72, 88)] + [(b + .5, "e") for b in range(72, 88)] + [(80, "G"), (88, "dG"), (90, "d"), (92, "e"), (106, "d"), (110.5, "e"), (122, "dG"), (131, "dG"), (133, "d"), (135, "e")]
    h = beat(T, hits, v=.55)
    n = int((T(BEATS) + 2) * 44100); rg = np.random.default_rng(6)          # wind and water, in noise
    from lib import band
    lev = np.interp(np.arange(n) / 44100, [T(b) for b in (0, 16, 50, 60, 61.5, 68, 70, 80, 90, 104, 122, 134, 150, 170)], [.25, .5, .8, .9, .16, .16, .9, 1, .7, .34, .4, .36, .16, .05])
    t = np.arange(n) / 44100; air = (band(rg.normal(size=n), 160, 900, 1) * (1 + .5 * np.sin(t * .9) * np.sin(t * .37)) + .4 * band(rg.normal(size=n), 900, 3800, 1) * (1 + .7 * np.sin(t * 1.3 + 2))) * lev
    low = under(T, [(61, "D2 A2"), (65, "D2 A2"), (99, "E2"), (114, "E2 B2"), (151, "A2 E3"), (158, "E2 B2"), (165, "A2")], v=.5)
    return [(p, -7), (held, -10), (f, -11), (e, -8), (h, -4), (air, -13), (low, -8)]
