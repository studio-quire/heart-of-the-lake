"""燈下 Under the Lamp. An ordinary night, the one she'll remember. Everything here is close and small: a zheng picking at the
silence like a needle, a xiao that answers when they don't. The lamp's tune is the opera's heart; scene 10 sings it with a word gone."""
from music import tune, moved, under, on_zheng, on_xiao, reeds_, plucked
import numpy as np
BPM, BEATS = 58, 151
BENDS = ((0, .92), (8, 1), (36, 1), (41, .9), (44, 1.06), (76, 1.04), (80, .8), (88, .9), (110, .92), (114, .8), (121, .94), (134, .85), (151, .72))

SUNG = """
8     渡 .50 | 水上有燈， | shui3 D4 .5 E4 .5, shang4 A4 1, you3 F4 .5 E4 .5, deng1 A4 .75 B4 .25 A4 2
15    渡 .56 | 燈下有人。 | deng1 D5 1, xia4 D5 .5 B4 .5, you3 A4 .5 F4 .25 E4 .5, ren2 E4 .5 F4 .25 D4 2.5
23    渡 .46 | 一個補帆，一個補鞋， | yi2 F4 .5, ge4 E4 .5, bu3 D4 .5, fan1 A4 1.75, - .25, yi2 F4 .5, ge4 E4 .5, bu3 D4 .5, xie2 E4 .5 F4 1.5
32    渡 .50 | 一根線，兩頭用。 | yi4 F4 .5, gen1 A4 1, xian4 D5 .75 B4 1.25, - .5, liang3 F4 .75, tou2 E4 .25 F4 .75, yong4 F4 .5 E4 .5 D4 1.75
43    青 .40 still | 她睡了？ | ta1 A3 .5, shui4 B3 .5, le5 A3 1
46    渡 .34 still | 睡了。 | shui4 A4 .5, le5 F4 .75
48.5  青 .42 still | 像誰？ | xiang4 B3 .5, shei2 F3 .25 A3 1
51    渡 .45 still speak=1.6 | 像討債的。 | xiang4 A4 .5, tao3 E4 .5, zhai4 B4 .5, de5 F4 .75
56    青 .42 still | 今天渡了幾個人？ | jin1 A3 .5, tian1 A3 .5, du4 B3 .5, le5 A3 .5, ji3 F3 .5, ge5 F3 .25, ren2 F3 .25 A3 1.25
61.5  渡 .45 still | 七個人，一隻羊。 | qi1 B4 .75, ge5 A4 .25, ren2 F4 .25 A4 1, - .25, yi4 F4 .25, zhi1 A4 .75, yang2 E4 .25 F4 1.25
67.5  青 .45 still speak=1.5 | 羊給錢了嗎？ | yang2 F3 .25 A3 .5, gei3 E3 .5, qian2 F3 .25 A3 .5, le5 A3 .25, ma5 B3 1
71.5  渡 .48 still speak=1.5 | 給了。在你鞋上。 | gei3 E4 .5, le5 F4 .75, - .5, zai4 B4 .5, ni3 F4 .5, xie2 F4 .25 A4 1, shang5 F4 .75
83    渡 .42 | 燈暗了。 | deng1 A4 1.25, an4 B4 .5 A4 .5, le5 F4 1.5
92    青 .46 | 老了怎麼辦？ | lao3 E3 .5, le5 F3 1, - .25, zen3 F3 .5, me5 A3 .5, ban4 B3 .5 A3 1.75
98    渡 .50 | 老了，換你搖船。 | lao3 E4 .5, le5 F4 1.25, - .25, huan4 B4 .75 A4 .25, ni3 F4 .5, yao2 A4 .25 B4 .75, chuan2 B4 .25 D5 2
105.5 青 .44 | 我搖不直。 | wo3 E3 .5, yao2 F3 .25 A3 .5, bu4 B3 .5, zhi2 F3 .25 A3 2
110   渡 .48 | 那就慢慢到。 | na4 B4 .75, jiu4 A4 .5, man4 F4 1.25, man4 E4 1.25, dao4 D4 3
122   渡 .44 | 水上有燈，燈下有人。 | shui3 D4 .5 E4 .5, shang4 A4 1, you3 F4 .5 E4 .5, deng1 A4 .75 B4 .25 A4 2, - 1, deng1 D5 1, xia4 D5 .5 B4 .5, you3 A4 .5 F4 .25 E4 .5, ren2 E4 .5 F4 .25 D4 2.5
138.5 渡 .36 | 別吹。再坐一會兒。 | bie2 A4 .25 B4 .5, chui1 D5 2, - 1, zai4 B4 .75, zuo4 A4 .75, yi2 F4 .25 A4 .5, hui4 F4 .25 E4 .75, er2 D4 3
"""



def players(T, sung, left):
    needle = tune("""A3 .5 D4 .5 E4 1 - 2 | A3 .5 D4 .5 F4 1 - 2 | - 4 | A3 .5 D4 .5 E4 1 - 2 | - 4 | A3 .5 B3 .5 F4 1 - 2 | - 4 | B3 .5 D4 .5 A4 1 - 2 | - 2 A3 .5 E4 .5 D4 1 |
                     - 4 | F4 .5 E4 .5 D4 1 - 2 | - 4 | - 2 A4 .25 B4 .25 A4 .25 F4 .25 E4 1 | - 4 | - 4 | - 4 | - 4 | - 4 | - 2 A4 .25 F4 .25 E4 .25 D4 .25 B3 1""")
    late = tune("""D4 .5 F4 .5 A4 .5 D5 .5 E5 2 | - 4 | - 4 | - 4 | - 4 | - 2.5 A3 .5 D4 1 | - 4 | - 4 | - 1 E4 .5 F4 .5 D4 2 | A3 .5 D4 .5 E4 1 - 2 | - 4 | A3 .5 D4 .5 F4 1 - 2 | - 4 | - 4 | - 4 | A4 .5 F4 .5 E4 .5 D4 .5 A3 2""")
    z = on_zheng(T, needle + moved(late, at=87), v=.5, low=False, shake=False)
    low = under(T, [(b, p) for b, p in [(4, "D2 A2"), (8, "D2 A2"), (15, "B2 F3"), (19.75, "D2 A2"), (23, "G2 D3"), (27, "A2 E3"), (32, "B2 F3"), (36, "D2 A2"), (42, "D3 A3"),
                    (50, "B2 F3"), (56, "G2 D3"), (62, "D3"), (67.5, "B2"), (74, "E2 B2"), (83, "F2 B2"), (88, "D2 A2 D3"), (92, "G2 D3"), (98, "D2 A2"), (103, "B2 F3"), (105.5, "G2 D3"),
                    (110, "B2"), (112, "A2"), (114, "D2 A2"), (122, "D2 A2"), (127, "D2 A2"), (130, "B2 F3"), (134, "D2 A2"), (139, "G2 D3"), (143, "A2 E3"), (146.5, "D2 A2")]], v=.5)
    breath = tune("""D4 .5 E4 .5 A4 1.5 B4 .5 A4 1 F4 .5 E4 3""") + moved(tune("E5 .5 D5 .5 B4 .5 A4 1.5"), at=36.5) + moved(tune("B4 .5 A4 .5 F4 .5 E4 1.5"), at=77) \
        + moved(tune("A4 1 D5 1.5 B4 .5 A4 .5 F4 .5 E4 .5 F4 .5 D4 3"), at=114) + moved(tune("D5 .5 B4 .5 A4 .5 F4 .5 E4 .5 D4 2.5"), at=146)
    x = on_xiao(T, breath, v=.6)
    warm = reeds_(T, [(88, 9, "D4 A4"), (97.5, 6, "D4 F4"), (104, 5, "G3 D4"), (110, 8, "D4 A4"), (122, 7.5, "D4 A4"), (130, 6, "B3 F4"), (136.5, 13, "D4 A4")], v=.35)
    return [(z, -4), (low, -7), (x, -5), (warm, -17)]
