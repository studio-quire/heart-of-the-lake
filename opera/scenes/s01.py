"""拾 Found. In A, where her voice has settled with age. A lullaby in threes, because of the boat; scenes 11 and 12 have it too."""
from kit import *
BPM, BEATS = 66, 172
BENDS = ((0, .9), (6, 1), (38, 1), (42, 1.06), (78, 1.02), (82, .92), (104, .96), (112, .9), (120, 1), (142, .85), (152, .9), (172, .74))
CAST = {"甲": [("man", dict(name="甲", part="眾", seed=61, size=1.18, firm=.8, breath=1.8, waver=2.2))], "乙": [("elder", dict(name="乙", part="眾", seed=62, size=.98))], "丙": [("girl", dict(name="丙", part="眾", seed=63))], "遠": [("man", dict(name="遠", seed=77, gain=.6))]}

SUNG = """
6     婆 .42 | 船來了。 | chuan2 B3 .25 E4 .75, lai2 E4 .25 F4 1, le5 E4 1.5
11    婆 .42 | 船上沒有人。 | chuan2 B3 .25 E4 .5, shang4 F4 .75, mei2 C4 .25 E4 .5, you3 B3 .75, ren2 A3 .25 B3 1.75
17.5  婆 .40 | 櫓上還有水。 | lu3 A3 .5, shang4 E4 .75, hai2 B3 .25 C4 .5, you3 B3 .5, shui3 A3 .5 B3 1.25
23.5  婆 .40 | 誰在哭？ | shei2 C4 .25 E4 .5, zai4 F4 .5, ku1 A4 1.75
28    婆 .50 | 誰家的？ | shei2 C4 .25 E4 .5, jia1 A4 .75, de5 E4 .75
31    眾 .40 still | 不是我家的。 | bu2 B3 .25 E4 .25, shi4 F4 .5, wo3 B3 .5, jia1 E4 .5, de5 C4 .75
34.5  婆 .52 | 那就是大家的。 | na4 F4 .5, jiu4 E4 .5, shi4 E4 .5, da4 F4 .75 E4 .5, jia1 E4 1.25, de5 C4 1.25
42    婆 .46 | 東家一塊布， | dong1 F4 2, jia1 E4 1, yi2 C4 .5 E4 .5, kuai4 F4 .5 E4 .5, bu4 C4 .5 B3 2.5
51    婆 .48 | 西家一塊布， | xi1 A4 2, jia1 F4 1, yi2 E4 1, kuai4 F4 1, bu4 E4 .5 C4 2.5
60    婆 .52 | 沒有一塊是新的， | mei2 E4 .5 F4 .5, you3 C4 1, yi2 C4 .5 E4 .5, kuai4 F4 .75 E4 .25, shi4 E4 1, xin1 A4 2.5, de5 F4 1
69    婆 .46 | 每一塊都暖過人。 | mei3 B3 1, yi2 B3 .5 C4 .5, kuai4 E4 .75 C4 .25, dou1 E4 1, nuan3 B3 1, guo5 C4 1, ren2 B3 .5 C4 .5 A3 3
84    甲 .46 | 這是我爹的袖子。 | zhe4 F3 .5, shi4 E3 .5, wo3 B2 .75, die1 E3 1, de5 C3 .5, xiu4 F3 .5 E3 .5, zi5 C3 1.25
90    乙 .42 | 這是我兒的肚兜。 | zhe4 F4 .5, shi4 E4 .5, wo3 B3 .5, er2 C4 .25 E4 .75, de5 C4 .5, du4 F4 .5, dou1 E4 1.5
96    丙 .42 | 這是我捨不得的紅。 | zhe4 F4 .5, shi4 E4 .5, wo3 B3 .5, she3 B3 .5, bu5 C4 .5, de2 C4 .25 E4 .5, de5 C4 .5, hong2 E4 .5 A4 2.25
104   婆 .42 | 這一塊，有個手印。 | zhe4 F4 .5, yi2 C4 .25 E4 .5, kuai4 F4 .5 E4 1, - .5, you3 B3 .5, ge5 C4 .5, shou3 B3 .75, yin4 E4 .5 C4 1.5
112   眾 .34 still | 誰的手？ | shei2 C4 .25 E4 .5, de5 C4 .5, shou3 B3 1
115   婆 .36 | 還熱著呢。 | hai2 B3 .25 E4 .5, re4 F4 1, zhe5 E4 .5, ne5 C4 1.75
121   婆 .55 | 百家衣，百家衣， | bai3 B3 1, jia1 E4 2, yi1 F4 2.5, - .5, bai3 C4 1, jia1 F4 2, yi1 A4 2.5
133   婆 .55 | 穿上就有家了。 | chuan1 A4 1, shang4 F4 1, jiu4 E4 1, you3 C4 1, jia1 E4 .5 F4 .5 E4 2, le5 C4 .5 A3 2.5
146   遠 .70 breath=0 | 渡喲——！ | du4 A3 .5, yo1 D4 2.75 B3 .5
152   婆 .48 | 好。就叫阿渡。 | hao3 A3 .5 B3 1, - .5, jiu4 E4 .5, jiao4 F4 .75, a1 E4 .75, du4 F4 .5 C4 2
160   婆 .42 | 有人喊船，就是喊你。 | you3 B3 .5, ren2 B3 .25 C4 .5, han3 B3 .75, chuan2 C4 .25 E4 1.5, - .5, jiu4 F4 .5, shi4 E4 .5, han3 B3 1, ni3 B3 .5 A3 3.5
"""



def players(T, sung, left):
    lull = "A3 1 E4 1 C4 1 B3 1 E4 1 F4 1 A3 1 E4 1 B3 1 "
    z = on_zheng(T, many((0, "A3 .5 E4 .5 A4 .5 B4 .5 C5 1 E5 2"), (9, "E4 .5 C4 .5 B3 1"), (15, "- .5 A4 .5 E4 1"), (25.5, "C5 .25 B4 .25 A4 .5 E4 1"), (40, "A3 .5 C4 .5 E4 1"), (42, lull), (51, "F3 1 A3 1 E4 1 C4 1 F4 1 E4 1 A3 1 E4 1 A4 1"),
                        (60, "D3 1 A3 1 F4 1 E4 1 F4 1 A4 1 E3 1 B3 1 E4 1"), (69, "D3 1 A3 1 C4 1 E3 1 B3 1 C4 1 A3 1 E4 1 A4 1 E4 1 C4 1 A3 1"), (88.5, "E4 .5 F4 .5 A4 .5"), (94.5, "E4 .5 F4 .5 A4 .5"), (101, "B4 .5 A4 .5 F4 .5 E4 1"),
                        (121, "A3 1 C4 1 E4 1 A3 1 C4 1 F4 1 F3 1 A3 1 C4 1 D3 1 A3 1 F4 1"), (133, "D3 1 A3 1 F4 1 E3 1 B3 1 E4 1 A3 1 E4 1 A4 1 C5 1 A4 1 E4 1"), (167, "A3 .5 E4 .5 A4 .5 E5 2")), v=.5, low=False, shake=False)
    low = under(T, [(b, p) for b, p in [(6, "A2 E3"), (17, "D3 A3"), (28, "E3"), (34.5, "D3 A3"), (38, "A2 E3"), (42, "A2"), (48, "A2"), (51, "F2 C3"), (57, "A2"), (60, "D2 A2"), (66, "E2 B2"), (69, "D2 A2"), (72, "E2"), (75, "A2 E3"),
                    (84, "A2 E3"), (90, "F2 C3"), (96, "D2 A2"), (100, "E2"), (104, "F2 C3"), (109, "A2"), (116, "D3 A3"), (121, "A2 E3"), (127, "F2 C3"), (130, "D2 A2"), (133, "D2"), (136, "E2 B2"), (139, "A2 E3"), (152, "A2 E3"), (158, "F2 C3"), (163, "D2 A2"), (168.5, "A2 E3")]], v=.5)
    x = on_xiao(T, many((1.5, "E4 1 A4 1.5 B4 .5 A4 1"), (20.5, "- 2 C5 .25 B4 .25 A4 1"), (78, "E5 1 C5 1 B4 1 A4 2.5"), (118, "B4 1 A4 1.5"), (133, "- 6 A4 1 B4 1 C5 1 E5 2.5"), (168, "E5 .5 C5 .5 B4 .5 A4 2")), v=.55)
    s = reeds_(T, [(60, 6, "A3 F4"), (66, 3, "B3 E4"), (69, 6, "A3 E4"), (75, 5, "A3 C4 E4"), (121, 6, "A3 E4"), (127, 6, "A3 C4 F4"), (133, 5, "A3 F4"), (138, 6, "A3 C4 E4")], v=.35)
    return [(z, -4), (low, -8), (x, -7), (s, -17)]
