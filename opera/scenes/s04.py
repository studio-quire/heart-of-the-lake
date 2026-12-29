"""一船紅 A Boatful of Red. The one loud, happy scene. The dance goes left, right, forward, back, as it says, two beats to a step."""
from kit import *
BPM, BEATS = 108, 234
BENDS = ((0, .95), (8, 1), (76, 1), (80, .9), (110, .84), (114, 1), (204, 1), (207, .8), (234, .66))
from stage import crowd
DANCE = [(116, 148), (164, 204)]
CAST = {"眾": crowd(4) + [(p, {**o, "name": o["name"] + "b", "seed": o["seed"] + 50, "gain": o["gain"] * .85, "round": (160, 196, 8)}) for p, o in crowd(4)]}
SUNG = """
8     眾 .62 | 一船紅，一船紅， | yi4 A4 1, chuan2 A4 .25 B4 .75, hong2 A4 .5 D5 1.5, yi4 B4 1, chuan2 F4 .25 A4 .75, hong2 F4 .5 A4 1.5
16    眾 .62 | 太陽出來不敢紅。 | tai4 B4 1, yang2 A4 .5 B4 .5, chu1 D5 1, lai2 A4 .5 B4 .5, bu4 A4 .75, gan3 F4 .75, hong2 F4 .5 A4 2
24    眾 .64 | 新娘自己搖船來， | xin1 D5 1, niang2 A4 .5 B4 .5, zi4 B4 .5, ji3 F4 .5, yao2 F4 .5 A4 .5, chuan2 A4 .5 B4 .5, lai2 A4 .5 D5 2.5
32    眾 .60 | 新郎坐在船當中。 | xin1 B4 1, lang2 A4 .5 B4 .5, zuo4 A4 .5, zai4 F4 .5, chuan2 E4 .5 F4 .5, dang1 E4 1, zhong1 D4 3
48    渡 .60 | 一身紅，袖口青， | yi4 B4 1, shen1 D5 1, hong2 A4 .5 D5 1.5, xiu4 D5 .5 B4 .5, kou3 F4 1, qing1 A4 2
56    渡 .56 | 人問我怎麼不洗。 | ren2 A4 .5 B4 .5, wen4 D5 .5 B4 .5, wo3 F4 1, zen3 E4 .5, me5 F4 .5, bu4 B4 1, xi3 F4 .5 E4 1.75
64    渡 .60 still speak=1.6 | 我說洗什麼洗， | wo3 E4 .5, shuo1 A4 .75, xi3 E4 .75, shen2 F4 .25 A4 .25, me5 F4 .5, xi3 E4 1
69    渡 .58 | 這是他的聘禮。 | zhe4 D5 1, shi4 B4 .5, ta1 A4 .75, de5 F4 .5, pin4 B4 1, li3 E4 .5 D4 2
80    青 .54 | 我沒有金，沒有銀， | wo3 E3 .5, mei2 F3 .25 A3 .5, you3 F3 .75, jin1 A3 1.5, - .5, mei2 F3 .5 A3 .5, you3 F3 1, yin2 A3 .5 B3 1.5
88    青 .54 | 只有洗不淨的手。 | zhi3 E3 .5, you3 F3 .5, xi3 E3 1, bu2 F3 .5 A3 .5, jing4 B3 1, de5 A3 .5, shou3 F3 .5 E3 2.5
96    青 .60 | 牽了你，你也青， | qian1 D4 1.5, le5 B3 .5, ni3 F3 1.5, - .5, ni3 F3 .5, ye3 E3 .5, qing1 D4 2.75
104   青 .60 | 青到白頭。 | qing1 D4 2, dao4 B3 1, bai2 F3 .5 A3 .5, tou2 F3 .5 A3 .5 D4 3
116   眾 0.62 | 左一步，右一步， | zuo3 F4 1, yi2 F4 .25 A4 .75, bu4 D5 1, - 1, you4 D5 1, yi2 F4 .25 A4 .75, bu4 B4 1, - 1
124   眾 0.62 | 船上跳舞別怕翻。 | chuan2 A4 .5 B4 .5, shang4 A4 1, tiao4 B4 1, wu3 F4 1, bie2 A4 .5 B4 .5, pa4 B4 1, fan1 A4 2
132   眾 0.62 | 前一步，後一步， | qian2 A4 .5 B4 .5, yi2 F4 .25 A4 .75, bu4 F4 1, - 1, hou4 B4 1, yi2 E4 .25 F4 .75, bu4 A4 1, - 1
140   眾 0.62 | 翻了一起濕衣衫。 | fan1 D5 1, le5 B4 1, yi4 A4 1, qi3 E4 1, shi1 A4 1, yi1 F4 1, shan1 D4 2
164   眾 0.66 | 左一步，右一步， | zuo3 F4 1, yi2 F4 .25 A4 .75, bu4 D5 1, - 1, you4 D5 1, yi2 F4 .25 A4 .75, bu4 B4 1, - 1
172   眾 0.66 | 船上跳舞別怕翻。 | chuan2 A4 .5 B4 .5, shang4 A4 1, tiao4 B4 1, wu3 F4 1, bie2 A4 .5 B4 .5, pa4 B4 1, fan1 A4 2
180   眾 0.66 | 前一步，後一步， | qian2 A4 .5 B4 .5, yi2 F4 .25 A4 .75, bu4 F4 1, - 1, hou4 B4 1, yi2 E4 .25 F4 .75, bu4 A4 1, - 1
188   眾 0.66 | 翻了一起濕衣衫。 | fan1 D5 1, le5 B4 1, yi4 A4 1, qi3 E4 1, shi1 A4 1, yi1 F4 1, shan1 D4 2
208   渡 .54 | 你喊我，我就來。 | ni3 E4 1, han3 F4 1, wo3 E4 1.75, - .25, wo3 E4 1, jiu4 B4 1, lai2 A4 .5 D5 2.5
218   青 .50 | 我不喊，你也在。 | wo3 E3 1, bu4 B3 1, han3 F3 1.5, - .5, ni3 F3 1, ye3 E3 1, zai4 B3 1 A3 .5 D3 3.5
"""



def players(T, sung, left):
    head = "A4 1 B4 1 A4 .5 D5 1.5 B4 1 A4 1 F4 .5 A4 1.5 "
    A = head + "B4 1 A4 .5 B4 .5 D5 1 A4 .5 B4 .5 A4 1 F4 1 A4 2 "
    B = "D5 1 A4 .5 B4 .5 B4 .5 F4 .5 F4 .5 A4 .5 A4 .5 B4 .5 A4 .5 D5 2.5 B4 1 A4 .5 B4 .5 A4 .5 F4 .5 E4 .5 F4 .5 E4 1 D4 3 "
    st = "F4 1 A4 1 D5 2 D5 1 A4 1 B4 2 A4 .5 B4 .5 A4 1 B4 1 F4 1 A4 .5 B4 .5 B4 1 A4 2 A4 .5 B4 .5 A4 1 F4 2 B4 1 F4 1 A4 2 D5 1 B4 1 A4 1 E4 1 A4 1 F4 1 D4 2 "
    busy = "D5 .5 E5 .5 F5 .5 A5 .5 F5 .5 E5 .5 D5 1 B4 .5 D5 .5 E5 .5 F5 .5 E5 .5 D5 .5 B4 1 A4 .5 B4 .5 D5 .5 E5 .5 F5 .5 A5 .5 B5 .5 A5 .5 F5 .5 E5 .5 F5 .5 E5 .5 D5 2 "
    d = on_dizi(T, [(b, k, p + 12) for b, k, p in many((0, "A4 1 B4 1 D5 2 B4 1 A4 1 D5 2"), (8, A + B), (40, head), (116, st), (164, st))] + many((148, busy), (180, "- 16 D5 1 B4 1 A4 1 E4 1 A4 1 F4 1 D4 2")) + many((76, "A5 .5 F5 .5 E5 .5 D5 2.5"), (112, "D5 .5 E5 .5 F5 .5 A5 .5 D6 2")), v=.42)
    s = reeds_(T, [(b + k, 3.7, c) for b, cs in [(8, ["D4 A4", "D4 F4", "B3 F4", "D4 A4", "D4 A4", "B3 F4", "A3 E4", "D4 F4", "D4 A4", "D4 F4"]), (48, ["D4 A4", "B3 F4", "D4 F4", "A3 E4", "A3 E4", "B3 F4", "A3 D4"]), (116, ["D4 A4", "B3 F4", "D4 A4", "D4 F4", "D4 F4", "B3 F4", "D4 A4", "A3 D4"]), (148, ["D4 A4", "B3 F4", "D4 A4", "A3 E4"]), (164, ["D4 A4", "B3 F4", "D4 A4", "D4 F4", "D4 F4", "B3 F4", "D4 A4", "A3 D4"]), (196, ["D4 A4", "A3 D4"]), (208, ["A3 E4", "B3 F4", "D4 A4", "D4 F4", "D4 A4", "D4 A4"])] for k, c in zip(range(0, 99, 4), cs)], v=.4)
    p = on_pipa(T, many((8, A + B), (48, "D4 1 A3 1 " * 14), (148, busy), (116, st), (164, st)), v=.5, flowers=False)
    e = on_erhu(T, many((80, "D4 2 F4 2 A4 2 B4 2 A4 1.5 F4 .5 E4 2 B4 2 A4 2 D5 2 B4 1 A4 1 F4 2 A4 2 B4 1 A4 1 F4 1 E4 1 D4 4"), (164, st), (208, "A4 2 B4 2 D5 4 B4 1 A4 1 F4 2 A4 2 F4 2 E4 2 D4 5")), v=.5)
    low = under(T, [(b, c) for b, c in zip(range(80, 112, 4), ["D2 A2", "B2 F3", "A2 E3", "G2 D3", "B2 F3", "G2 D3", "D2 A2", "D2 A2"])] + [(208, "A2 E3"), (212, "G2 D3"), (218, "D2 A2"), (222, "A2 E3"), (226, "D2 A2")], v=.55)
    two = lambda a, b: [(k, "d") for k in range(a, b, 4)] + [(k + 2, "eb") for k in range(a, b, 4)] + [(k + 3, "b") for k in range(a, b, 4)]
    h = beat(T, two(0, 78) + two(116, 204) + [(k + q, c) for k in range(164, 204, 4) for q, c in ((1, "c"), (1.5, "b"), (3.5, "e"))] + [(0, "g"), (4, "g"), (40, "g"), (112, "e"), (113, "e"), (114, "d"), (115, "dg"), (148, "gd"), (163, "g"), (196, "g"), (204, "g"), (230, "G")], v=.5)
    return [(d, -9), (s, -14), (p, -10), (e, -6), (low, -8), (h, -7)]
