"""裁帆 Cutting the Sail. Everything comes back. The note that was the erhu's in scene 10 is hers again: a word, on A."""
from kit import *
BPM, BEATS = 66, 190
BENDS = ((0, .95), (36, 1), (71, 1), (80, .95), (96, .85), (111, .9), (117, 1), (137, 1), (146, .95), (157, .95), (162, .8), (171, .8), (190, .66))
CAST = {"甲": [("man", dict(name="甲", part="眾", seed=61, size=1.12, breath=1.4))], "丙": [("girl", dict(name="丙", part="眾", seed=63))], "遠": [("man", dict(name="遠", seed=77, gain=.6))], "合": [("old", dict(name="合1", part="合", seed=7)), ("daughter", dict(name="合2", part="合", seed=21, late=.03)), ("woman", dict(name="合3", part="合", seed=31, late=.05, gain=.7)), ("man", dict(name="合4", part="合", seed=33, up=-12, late=.02, gain=.7))]}
SUNG = """
4     渡 .44 still | 剪子拿來。 | jian3 B3 .5, zi5 C4 .5, na2 B3 .25 C4 .5, lai2 B3 .25 E4 1.25
9     滿 .44 | 娘，好好的帆…… | niang2 F4 .25 A4 1, - .5, hao3 E4 .75, hao3 E4 .5, de5 F4 .5, fan1 A4 2.25
17    渡 .42 | 有人要來。 | you3 B3 .5, ren2 B3 .25 C4 .5, yao4 F4 .75, lai2 C4 .25 E4 1.5
22    滿 .38 | 誰？ | shei2 F4 .5 A4 1
25    渡 .42 still | 沒穿衣裳的。 | mei2 B3 .25 C4 .25, chuan1 E4 .75, yi1 E4 .5, shang5 C4 .5, de5 B3 1.25
38    渡 .48 | 東家一塊布， | dong1 F4 2, jia1 E4 1, yi2 C4 .5 E4 .5, kuai4 F4 .5 E4 .5, bu4 C4 .5 B3 2.5
47    渡 .50 | 西家一塊布， | xi1 A4 2, jia1 F4 1, yi2 E4 1, kuai4 F4 1, bu4 E4 .5 C4 2.5
57    甲 .50 | 這塊是鹽，這塊是旗， | zhe4 F3 .5, kuai4 E3 .5, shi4 E3 .5, yan2 C3 .25 E3 1.25, - .5, zhe4 F3 .5, kuai4 E3 .5, shi4 E3 .5, qi2 E3 .25 F3 1.5
64.5  丙 .46 | 這塊唱過半齣戲。 | zhe4 F4 .5, kuai4 E4 .5, chang4 A4 .75, guo4 F4 .5, ban4 F4 .75, chu1 E4 .75, xi4 F4 .5 C4 1.5
73    滿 .42 | 這一塊，我穿回來的。 | zhe4 B4 .5, yi2 F4 .25 A4 .25, kuai4 B4 .5 A4 .75, - .5, wo3 E4 .5, chuan1 A4 1, hui2 E4 .25 F4 .5, lai2 F4 .25 A4 .75, de5 F4 1.25
82    渡 .42 | 這一塊，有個手印。 | zhe4 F4 .5, yi2 C4 .25 E4 .5, kuai4 F4 .5 E4 1, - .5, you3 B3 .5, ge5 C4 .5, shou3 B3 .75, yin4 E4 .5 C4 1.5
91    滿 .38 | 是爹的手。 | shi4 B4 .75, die1 A4 1.5, de5 F4 .5, shou3 E4 2
101   渡 .30 | 青。 | qing1 A4 3
107   渡 .62 | 阿青。 | a1 E4 1, qing1 A4 5
119   渡 .52 | 沒有一塊是新的， | mei2 E4 .5 F4 .5, you3 C4 1, yi2 C4 .5 E4 .5, kuai4 F4 .75 E4 .25, shi4 E4 1, xin1 A4 2.5, de5 F4 1
128   合 .52 | 每一塊都暖過人。 | mei3 B3 1, yi2 B3 .5 C4 .5, kuai4 E4 .75 C4 .25, dou1 E4 1, nuan3 B3 1, guo5 C4 1, ren2 B3 .5 C4 .5 A3 3
144   遠 .70 breath=0 | 渡喲——！ | du4 A3 .5, yo1 D4 2.75 B3 .5
150   滿 .42 | 娘，有人喊你。 | niang2 F4 .25 A4 1, - .5, you3 E4 .5, ren2 E4 .25 F4 .5, han3 E4 .75, ni3 D4 .25 E4 1.5
157   渡 .42 | 喊她呢。 | han3 B3 .75, ta1 E4 1.25, ne5 C4 1.5
163   渡 .46 | 又要教一個人搖船了。 | you4 F4 .75, yao4 F4 .5, jiao1 E4 .75, yi2 C4 .25 E4 .25, ge5 C4 .5, ren2 C4 .25 E4 .75, yao2 C4 .25 E4 .5, chuan2 C4 .25 E4 1.25, le5 C4 .5 A3 2.25
175   合 .68 | 來了——！ | lai2 C4 .5 A4 3.5, le5 F4 .5 E4 3.5
"""



def players(T, sung, left):
    lull = "A3 1 E4 1 C4 1 B3 1 E4 1 F4 1 A3 1 E4 1 B3 1 "
    z = on_zheng(T, many((0, "A3 .5 E4 .5 A4 .5 B4 .5 C5 1"), (30, "A4 .5 B4 .5 C5 .5 E5 .5 F5 .5 E5 .5 C5 .5 B4 .5 A4 1 E4 1"), (38, lull), (47, "F3 1 A3 1 E4 1 C4 1 F4 1 E4 1 A3 1 E4 1 A4 1"), (57, "D3 .5 A3 .5 D4 1 E3 .5 B3 .5 E4 1 D3 .5 A3 .5 D4 1 F3 .5 C4 .5 F4 1"), (71, "C5 .5 A4 .5 E4 1"),
                        (112, "A3 .5 C4 .5 E4 .5 A4 .5 C5 .5 E5 .5 F5 1 E5 1"), (119, "D3 1 A3 1 F4 1 E4 1 F4 1 A4 1 E3 1 B3 1 E4 1 D3 1 A3 1 C4 1 E3 1 B3 1 C4 1 A3 1 E4 1 A4 1 E4 1 C4 1 A3 1"), (175, "A3 .5 C4 .5 E4 .5 A4 .5 C5 .5 E5 .5 A5 3")), v=.5, low=False, shake=False)
    low = under(T, [(4, "A2 E3"), (9, "F2 C3"), (13, "D2 A2"), (17, "A2 E3"), (25, "F2 C3"), (38, "A2"), (44, "A2"), (47, "F2 C3"), (53, "A2"), (57, "D2 A2"), (61, "E2 B2"), (64.5, "D2 A2"), (69, "A2 E3"), (73, "D2 A2"), (77, "F2 C3"), (82, "F2 C3"), (87, "A2"), (91, "E2 B2"), (107, "D2 A2"), (109.5, "F2 C3"), (112, "A2 E3"), (119, "D2 A2"), (125, "E2 B2"), (128, "D2 A2"), (131, "E2"), (134, "A2 E3"), (150, "F2 C3"), (157, "A2 E3"), (163, "D2 A2"), (167, "E2 B2"), (170, "A2 E3"), (175, "F2 C3"), (178, "D2 A2"), (180, "A2 E3")], v=.5)
    e = on_erhu(T, many((109, "- .5 E4 1 A4 2 C5 1 B4 .5 A4 .5 F4 1 E4 2"), (119, "E4 1 C4 1 E4 1 F4 1 E4 1 A4 2.5 F4 1.5 E4 1 C4 1 E4 1 E4 1 B3 1 C4 1 A3 3"), (137.5, "A4 1 C5 .5 B4 .5 A4 2"), (176, "E4 2 A4 2 F4 1 E4 4")), v=.45)
    x = on_xiao(T, many((29, "- 5 C5 1 B4 .5 A4 1.5"), (56, "- .5"), (94.8, "- 1 E5 .5 C5 .5 A4 2"), (137, "E5 1 C5 1 B4 1 A4 2.5"), (160.5, "C5 .5 B4 .5 A4 1.5"), (178, "E5 1.5 C5 .5 B4 .5 A4 4")), v=.5)
    s = reeds_(T, [(57, 7, "A3 F4"), (64.5, 7, "A3 E4"), (107, 5, "A3 F4"), (112, 6, "A3 C4 E4"), (119, 9, "A3 F4"), (128, 6, "A3 E4"), (134, 6, "A3 C4 E4"), (163, 8, "A3 F4"), (175, 5, "A3 C4 F4"), (180, 7, "A3 C4 E4")], v=.4)
    from lib import band
    rg = np.random.default_rng(12); cut = np.zeros(int((T(BEATS) + 1) * 44100))
    for b in (29.5, 30.6, 31.7, 33.4, 34.5, 56.2, 71.6):
        n = int(.5 * 44100); q = np.arange(n) / 44100; y = band(rg.normal(size=n), 1800, 6500, 1) * (.4 * (q < .42) * (q / .42) + np.exp(-np.maximum(0, q - .43) * 80) * (q > .43)); i = int(T(b) * 44100); cut[i:i + n] += y
    h = beat(T, [(140.5, "e"), (175, "d"), (178, "e"), (180, "G")], v=.35)
    return [(z, -4), (low, -8), (e, -8), (x, -7), (s, -15), (cut, -17), (h, -14)]
