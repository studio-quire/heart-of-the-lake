"""對岸 The Other Side. The call from scene 3, the push and pull from scene 2, the lullaby from scene 1, and scolding for love from scene 8."""
from kit import *
BPM, BEATS = 63, 172
BENDS = ((0, 1), (26, 1), (27, .86), (42, 1), (90, 1.04), (129, .95), (144, .9), (152, .85), (172, .7))
CAST = {"合": [("old", dict(name="合1", part="合", seed=7)), ("daughter", dict(name="合2", part="合", seed=21, late=.03))]}

SUNG = """
4     滿 .62 | 渡喲——！ | du4 A4 .5, yo1 D5 3 B4 .5
10    渡 .40 | 來了。 | lai2 B3 .25 E4 1, le5 C4 1.5
21    渡 .42 | 客人去哪裏？ | ke4 F4 .5, ren5 E4 .5, qu4 F4 .5, na3 B3 .5, li5 C4 1.25
27    滿 .42 | 娘。 | niang2 F4 .5 A4 2.75
33    渡 .40 | 娘不在。我是搖船的。 | niang2 C4 .25 E4 .75, bu2 C4 .25 E4 .25, zai4 F4 1, - 1, wo3 B3 .5, shi4 E4 .5, yao2 C4 .25 E4 .5, chuan2 C4 .25 E4 .75, de5 C4 1.25
43    滿 .42 | 那，去對岸。 | na4 A4 .5 F4 .75, - 1, qu4 A4 .5, dui4 B4 .75, an4 B4 .5 F4 1.5
51    渡 .42 | 坐穩。一推，一拉。 | zuo4 E4 .5, wen3 B3 1.25, - .25, yi4 B3 .5, tui1 E4 1.5, yi4 B3 .5, la1 A3 1.75
59    滿 .44 | 船走得真直啊。 | chuan2 F4 .25 A4 .75, zou3 E4 .5, de5 F4 .5, zhen1 A4 1, zhi2 F4 .25 A4 .75, a5 F4 2
67    渡 .42 | 有個人，搖不直。 | you3 B3 .5, ge5 C4 .5, ren2 C4 .25 E4 1, - .5, yao2 C4 .25 E4 .75, bu4 F4 .5, zhi2 C4 .25 E4 2
74.5  滿 .38 | 誰？ | shei2 F4 .5 A4 1.25
78.5  渡 .42 | 慢慢就到了。 | man4 F4 1, man4 E4 1, jiu4 C4 .75, dao4 B3 1, le5 A3 3
92    滿 .42 | 東家一塊布， | dong1 F4 2, jia1 E4 1, yi2 C4 .5 E4 .5, kuai4 F4 .5 E4 .5, bu4 C4 .5 B3 2.5
101   滿 .44 | 西家一塊布， | xi1 A4 2, jia1 F4 1, yi2 E4 1, kuai4 F4 1, bu4 E4 .5 C4 2.5
110   渡 .42 | 沒有一塊是新的， | mei2 E4 .5 F4 .5, you3 C4 1, yi2 C4 .5 E4 .5, kuai4 F4 .75 E4 .25, shi4 E4 1, xin1 A4 2.5, de5 F4 1
119   合 .44 | 每一塊都暖過人。 | mei3 B3 1, yi2 B3 .5 C4 .5, kuai4 E4 .75 C4 .25, dou1 E4 1, nuan3 B3 1, guo5 C4 1, ren2 B3 .5 C4 .5 A3 3
133   渡 .40 | 你怎麼會唱？ | ni3 B3 .5, zen3 B3 .5, me5 C4 .25, hui4 F4 .75, chang4 F4 .5 C4 1.5
139   滿 .40 | 我娘唱的。 | wo3 E4 .5, niang2 F4 .25 A4 1, chang4 B4 .75, de5 F4 1.5
146   渡 .42 | 你娘唱得好。 | ni3 B3 .5, niang2 C4 .25 E4 .75, chang4 F4 .75, de5 E4 .5, hao3 B3 .25 A3 2.25
154   渡 .42 | 路上冷，多穿。 | lu4 F4 .75, shang5 C4 .5, leng3 B3 1.25, - .5, duo1 E4 1, chuan1 E4 .5 C4 2
162.5 滿 .36 | 我穿著呢。 | wo3 E4 .75, chuan1 A4 1.75, zhe5 F4 .75, ne5 E4 .5 C4 2.5
"""



def players(T, sung, left):
    r = rowing(T, 13, 27, low="A2", up="E3", on="C4", v=.42) ; r2 = rowing(T, 50, 90, low="A2", up="E3", on="C4", v=.42, seed=7)
    lull = "A3 1 E4 1 C4 1 B3 1 E4 1 F4 1 A3 1 E4 1 B3 1 "
    z = on_zheng(T, many((29, "- 1.5 E4 .5 C4 .5 B3 1"), (92, lull), (101, "F3 1 A3 1 E4 1 C4 1 F4 1 E4 1 A3 1 E4 1 A4 1"), (110, "D3 1 A3 1 F4 1 E4 1 F4 1 A4 1 E3 1 B3 1 E4 1"), (119, "D3 1 A3 1 C4 1 E3 1 B3 1 C4 1 A3 1 E4 1 A4 1 E4 1 C4 1 A3 1"), (169, "A3 .5 C4 .5 E4 .5 A4 2")), v=.46, low=False, shake=False)
    low = under(T, [(33, "F2 C3"), (38, "A2 E3"), (43, "D3 A3"), (47, "E2 B2"), (92, "A2"), (98, "A2"), (101, "F2 C3"), (107, "A2"), (110, "D2 A2"), (116, "E2 B2"), (119, "D2 A2"), (122, "E2"), (125, "A2 E3"), (133, "A2 E3"), (139, "F2 C3"), (146, "D2 A2"), (150, "E2 B2"), (154, "F2 C3"), (158.5, "E2 B2"), (162.5, "D2 A2"), (165.5, "E2"), (167.5, "A2 E3")], v=.45)
    x = on_xiao(T, many((14, "E5 1 C5 .5 B4 .5 A4 1 F4 .5 E4 2.5"), (64.8, "- 1 C5 .5 B4 .5"), (84.5, "E4 1 F4 1 A4 1 C5 .5 B4 .5 A4 2.5"), (129, "E5 1 C5 1 B4 .5 A4 1"), (150.5, "C5 .5 B4 .5 A4 1.5"), (168, "E5 1 C5 .5 B4 .5 A4 2")), v=.5)
    s = reeds_(T, [(110, 9, "A3 F4"), (119, 6, "A3 E4"), (125, 5, "A3 C4 E4"), (154, 8, "A3 C4"), (162.5, 9, "A3 C4 E4")], v=.32)
    return [(r, -5), (r2, -5), (z, -5), (low, -8), (x, -7), (s, -17)]
