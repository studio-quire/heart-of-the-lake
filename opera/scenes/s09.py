"""船錢 The Fare. A patter song; each passenger pays in their own voice. The wedding's dance comes back with strangers in it."""
from kit import *
BPM, BEATS = 116, 207
BENDS = ((0, .8), (58, .8), (65, .84), (81, .86), (94, 1), (176, 1), (179, .74), (212, .6))
PAID = {"甲": ("man", dict(name="甲", part="眾", seed=61, size=1.1)), "乙": ("girl", dict(name="乙", part="眾", seed=62, firm=1.15)), "丙": ("woman", dict(name="丙", part="眾", seed=63)),
        "丁": ("man", dict(name="丁", part="眾", seed=64, size=1.2, firm=.8, breath=1.6)), "戊": ("man", dict(name="戊", part="眾", seed=65, size=1.17, collar=.5))}
from stage import crowd
CAST = {k: [v] for k, v in PAID.items()} | {"眾": crowd(9) + [(p, {**o, "name": o["name"] + "b", "seed": o["seed"] + 50, "gain": o["gain"] * .85, "round": (132, 168, 8)}) for p, o in crowd(9)]}
DANCE = [(96, 128), (136, 176)]
SUNG = """
4     渡 .62 still speak=1.4 | 上船上船，坐穩坐穩， | shang4 A4 .5, chuan2 F4 .25 A4 .75, shang4 B4 .5, chuan2 F4 .25 A4 .75, - 1, zuo4 A4 .5, wen3 E4 1, zuo4 A4 .5, wen3 D4 1
12    渡 .64 still speak=1.4 | 沒錢的，給塊布！ | mei2 E4 .25 F4 .25, qian2 F4 .25 A4 .75, de5 F4 .5, - .5, gei3 E4 .5, kuai4 B4 .5, bu4 B4 .5 A4 1
20    甲 .60 still speak=1.4 | 賣鹽的，給你塊圍裙。 | mai4 B3 .5, yan2 F3 .25 A3 .75, de5 F3 .5, gei3 E3 .5, ni3 E3 .5, kuai4 B3 .5, wei2 F3 .25 A3 .5, qun2 A3 .25 B3 1
28    乙 .66 still speak=1.5 | 這蓋頭不要了，快搖！ | zhe4 D5 .5, gai4 D5 .5, tou5 B4 .25, bu2 A4 .25 B4 .25, yao4 D5 .5, le5 B4 .75, - .5, kuai4 E5 .5, yao2 B4 .25 D5 1.25
36    丙 .58 | 唱戲的，給你半截袖。 | chang4 D5 .5 B4 .25 D5 .25, xi4 B4 .5 A4 .5, de5 F4 .5, gei3 E4 .5, ni3 F4 .5, ban4 B4 .5, jie2 A4 .25 B4 .5, xiu4 D5 .5 E5 .25 D5 .25 B4 1.5
45    丁 .56 still | 仗打完了，旗拿去。 | zhang4 A3 .5, da3 D3 .5, wan2 E3 .25 F3 .75, le5 E3 .75, - .5, qi2 F3 .25 A3 .75, na2 F3 .25 A3 .5, qu4 A3 .5 D3 1.25
53    戊 .54 still speak=0 | 出家人，只有補丁。 | chu1 A3 .5, jia1 A3 .5, ren2 A3 1, - .5, zhi2 A3 .5, you3 A3 .5, bu3 A3 .5, ding1 A3 1.75
60    渡 .62 | 補丁最好！ | bu3 E4 .5, ding1 A4 1, zui4 B4 .75, hao3 F4 1.5
66    渡 .52 | 鹽挨著旗，旗挨著袖， | yan2 F4 .25 A4 .75, ai1 A4 .75, zhe5 F4 .25, qi2 F4 .25 A4 1.25, - .5, qi2 F4 .25 A4 .75, ai1 B4 .75, zhe5 A4 .25, xiu4 B4 .5 A4 1.5
75    渡 .52 | 誰也不認得誰， | shei2 F4 .25 A4 .75, ye3 E4 .75, bu2 E4 .25 A4 .5, ren4 B4 .5, de5 A4 .5, shei2 F4 .25 A4 1.75
82    渡 .68 | 風一來，都鼓起來。 | feng1 D5 2, yi4 B4 .5, lai2 A4 .5 B4 1.5, - .5, dou1 B4 1, gu3 E4 1, qi3 F4 .5, lai2 A4 .5 D5 3.5
96   眾 0.62 | 左一步，右一步， | zuo3 F4 1, yi2 F4 .25 A4 .75, bu4 D5 1, - 1, you4 D5 1, yi2 F4 .25 A4 .75, bu4 B4 1, - 1
104   眾 0.62 | 船上跳舞別怕翻。 | chuan2 A4 .5 B4 .5, shang4 A4 1, tiao4 B4 1, wu3 F4 1, bie2 A4 .5 B4 .5, pa4 B4 1, fan1 A4 2
112   眾 0.62 | 前一步，後一步， | qian2 A4 .5 B4 .5, yi2 F4 .25 A4 .75, bu4 F4 1, - 1, hou4 B4 1, yi2 E4 .25 F4 .75, bu4 A4 1, - 1
120   眾 0.62 | 翻了一起濕衣衫。 | fan1 D5 1, le5 B4 1, yi4 A4 1, qi3 E4 1, shi1 A4 1, yi1 F4 1, shan1 D4 2
136   眾 0.66 | 左一步，右一步， | zuo3 F4 1, yi2 F4 .25 A4 .75, bu4 D5 1, - 1, you4 D5 1, yi2 F4 .25 A4 .75, bu4 B4 1, - 1
144   眾 0.66 | 船上跳舞別怕翻。 | chuan2 A4 .5 B4 .5, shang4 A4 1, tiao4 B4 1, wu3 F4 1, bie2 A4 .5 B4 .5, pa4 B4 1, fan1 A4 2
152   眾 0.66 | 前一步，後一步， | qian2 A4 .5 B4 .5, yi2 F4 .25 A4 .75, bu4 F4 1, - 1, hou4 B4 1, yi2 E4 .25 F4 .75, bu4 A4 1, - 1
160   眾 0.66 | 翻了一起濕衣衫。 | fan1 D5 1, le5 B4 1, yi4 A4 1, qi3 E4 1, shi1 A4 1, yi1 F4 1, shan1 D4 2
179   丙 .42 still | 你一個人，不悶嗎？ | ni3 E4 .5, yi2 F4 .25 A4 .25, ge5 F4 .5, ren2 F4 .25 A4 .75, - .5, bu2 F4 .25 A4 .25, men4 B4 .75, ma5 A4 1.25
186   渡 .46 | 誰說我一個人？ | shei2 E4 .25 F4 .5, shuo1 A4 .75, wo3 E4 .5, yi2 E4 .25 F4 .25, ge5 E4 .5, ren2 E4 .25 F4 1.75
193   渡 .52 | 你看這帆。 | ni3 D4 1, kan4 B4 1, zhe4 F4 1, fan1 A4 5
"""



def players(T, sung, left):
    from importlib import import_module
    vamp = "D3 .5 A3 .5 F4 .5 A3 .5 D3 .5 A3 .5 E4 .5 A3 .5 "
    st = "F4 1 A4 1 D5 2 D5 1 A4 1 B4 2 A4 .5 B4 .5 A4 1 B4 1 F4 1 A4 .5 B4 .5 B4 1 A4 2 A4 .5 B4 .5 A4 1 F4 2 B4 1 F4 1 A4 2 D5 1 B4 1 A4 1 E4 1 A4 1 F4 1 D4 2 "
    p = on_pipa(T, many((0, vamp * 5), (20, "B2 .5 F3 .5 B3 .5 F3 .5 " * 3 + "D4 .5 B3 .5 A3 1"), (28, "D4 .25 D5 .25 " * 12 + "B4 .5 A4 .5 F4 1"), (45, "D3 1 A3 1 D3 1 A3 1 D3 1 A3 1 D3 .5 D3 .5 D3 1"), (60, vamp), (96, st), (136, st)), v=.5, flowers=False)
    d = on_dizi(T, many((0, "A5 .5 F5 .5 A5 .5 B5 .5 A5 1 F5 1"), (18, "D5 .5 E5 .5 F5 1"), (26, "F5 .5 E5 .5 D5 1"), (34.5, "D6 .5 B5 .5 A5 .5"), (64, "F5 .5 A5 .5 D6 1"), (128, "D5 .5 E5 .5 F5 .5 A5 .5 F5 .5 E5 .5 D5 1 B4 .5 D5 .5 E5 .5 F5 .5 A5 2"))
                 + [(b, k, q + 12) for b, k, q in many((96, st), (136, st))], v=.42)
    e = on_erhu(T, many((36, "B4 1 D5 1 B4 1 A4 1.5 F4 1.5 B4 2.5"), (66, "D4 2 F4 2 E4 2 A4 2.5"), (75, "F4 2 E4 2 F4 3"), (82, "A4 2 F4 2.5 D5 1 E4 1 A4 1 F4 4"), (136, st), (198, "- 1 D5 1.5 B4 .5 A4 1 F4 1 D4 3")), v=.5)
    s = reeds_(T, [(66, 9, "D4 F4"), (75, 7, "B3 F4"), (82, 5, "G3 D4"), (87, 8, "D4 A4")] + [(b + k, 3.7, c) for b in (96, 136) for k, c in zip(range(0, 32, 4), ["D4 A4", "B3 F4", "D4 A4", "D4 F4", "D4 F4", "B3 F4", "D4 A4", "A3 D4"])] + [(193, 12, "D4 A4")], v=.4)
    two = lambda a, b: [(k, "d") for k in range(a, b, 4)] + [(k + 2, "eb") for k in range(a, b, 4)] + [(k + 3, "b") for k in range(a, b, 4)]
    h = beat(T, two(0, 18) + [(26, "b"), (26.5, "b"), (34.5, "g"), (43.5, "c"), (45, "e"), (47, "e"), (49, "e"), (51.5, "d"), (52, "d"), (55.6, "b"), (58.5, "b"), (59, "b"), (63.8, "g")] + two(94, 176) + [(k + q, c) for k in range(136, 176, 4) for q, c in ((1, "c"), (1.5, "b"), (3.5, "e"))] + [(94, "g"), (128, "g"), (135, "g"), (168, "g"), (176, "g")], v=.48)
    low = under(T, [(66, "D2 A2"), (70, "G2 D3"), (75, "B2 F3"), (79, "A2 E3"), (82, "G2 D3"), (86, "A2 E3"), (90, "D2 A2 D3"), (179, "B2 F3"), (186, "G2 D3"), (190, "A2 E3"), (193, "G2 D3"), (196, "D2 A2 D3")], v=.5)
    return [(p, -8), (d, -10), (e, -8), (s, -15), (h, -7), (low, -8)]
