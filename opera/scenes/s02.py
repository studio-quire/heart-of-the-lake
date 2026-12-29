"""頭一個客人 The First Passenger. Two notes up and two down, over and over, in the dark. At the end the same two notes with less in the boat."""
from kit import *
BPM, BEATS = 56, 166
BENDS = ((0, .95), (100, 1), (107, .9), (124, .85), (140, .9), (166, .78))

SUNG = """
6     婆 .42 | 一推，一拉。 | yi4 B3 .5, tui1 E4 1.5, yi4 B3 .5, la1 A3 1.5
10    渡 .46 | 一推，一拉。 | yi4 E4 .5, tui1 A4 1.5, yi4 E4 .5, la1 D4 1.5
18    婆 .42 | 別看手，聽水。 | bie2 A3 .25 B3 .5, kan4 D4 .5, shou3 A3 1, - .5, ting1 E4 1, shui3 A3 .5 B3 1.75
26    渡 .42 | 水黑。 | shui3 D4 .5, hei1 A4 1.5
29.5  婆 .44 | 黑，才聽得見。 | hei1 E4 1.25, - .25, cai2 B3 .25 D4 .5, ting1 E4 .75, de5 D4 .5, jian4 E4 .5 B3 1.75
38    渡 .48 | 婆婆，我娘是誰？ | po2 E4 .25 A4 .5, po5 F4 .75, - .5, wo3 D4 .5, niang2 E4 .25 A4 .75, shi4 B4 .5, shei2 F4 .25 A4 1.5
45.5  婆 .42 | 衣上有幾塊布？ | yi1 E4 .5, shang4 D4 .5, you3 B3 .5, ji3 A3 .5, kuai4 D4 .5, bu4 D4 .25 B3 1
51    渡 .46 still | 一塊，兩塊，三塊……數不完。 | yi2 E4 .25 A4 .25, kuai4 F4 .75, - .5, liang3 D4 .5, kuai4 F4 .75, - .5, san1 A4 .75, kuai4 F4 .75, - 1.25, shu3 D4 .5, bu4 A4 .5, wan2 F4 .25 A4 1.5
62    婆 .44 | 有幾塊，就有幾個娘。 | you3 B3 .5, ji3 A3 .5, kuai4 E4 .5 D4 .75, - .5, jiu4 D4 .5, you3 B3 .5, ji3 A3 .5, ge5 B3 .5, niang2 B3 .25 D4 2
73    渡 .46 | 今晚渡誰呀？ | jin1 A4 .5, wan3 D4 .5, du4 B4 .75, shei2 F4 .25 A4 .5, ya5 F4 1
78    婆 .40 | 渡我。 | du4 E4 .5 D4 .5, wo3 B3 .25 A3 2
83    渡 .46 | 對岸有什麼？ | dui4 A4 .5, an4 F4 .5, you3 D4 .5, shen2 E4 .25 F4 .25, me5 E4 1
87    婆 .40 | 有人等。 | you3 B3 .5, ren2 B3 .25 D4 .75, deng3 A3 2.25
92    渡 .46 | 等多久了？ | deng3 D4 .5, duo1 A4 .75, jiu3 D4 .5, le5 F4 1
96    婆 .42 | 一件衣裳那麼久。 | yi2 B3 .25 D4 .25, jian4 E4 .5, yi1 E4 .75, shang5 D4 .5, na4 E4 .75, me5 D4 .5, jiu3 B3 .5 A3 2.75
111   婆 .42 | 到了。你回去吧。 | dao4 E4 .75 B3 .5, le5 A3 1, - 1, ni3 A3 .5, hui2 B3 .25 D4 .5, qu4 D4 .5, ba5 B3 1.75
119.5 婆 .40 | 你喊我，我就應。 | ni3 A3 .5, han3 B3 .75, wo3 A3 1.25, - .5, wo3 A3 .5, jiu4 D4 .5, ying4 E4 .75 D4 .5 A3 3
133   渡 .72 | 婆婆——！ | po2 E4 .25 A4 .75, po2 A4 .25 D5 2.75
138   遠 .40 breath=0 | 婆婆…… | po2 E4 .25 A4 .75, po2 A4 .25 D5 2.75
144   渡 .46 | 婆婆應了。 | po2 E4 .25 F4 .5, po5 E4 .5, ying4 A4 .5 F4 .5, le5 E4 1.5
150   渡 .42 | 一推，一拉。 | yi4 E4 .5, tui1 A4 1.5, yi4 E4 .5, la1 D4 1.5
156   渡 .38 | 船輕了。 | chuan2 E4 .25 F4 .75, qing1 A4 2.25, le5 F4 .5 E4 .5 D4 3
"""



def players(T, sung, left):
    a = rowing(T, 2, 107, v=.5)
    b = rowing(T, 148, 162, low="D3", up="A3", on="E4", v=.3)
    x = on_xiao(T, many((14, "A4 .5 B4 .5 D5 1.5"), (35.5, "D5 .5 B4 .5 A4 1.5"), (68.5, "F4 .5 E4 .5 D4 .5 E4 .5 A4 2"), (103, "E5 1 D5 .5 B4 .5 A4 1 F4 .5 E4 .5 D4 3"), (126.5, "A4 1 F4 1 E4 3")), v=.5)
    d = drops(T, [(24, "D6"), (28, "A5"), (57, "E6"), (70, "D6"), (81.5, "A5"), (90.5, "F5"), (117, "D6"), (129, "A5"), (131, "E6"), (143, "D6"), (154.5, "A5"), (163, "D6"), (164.5, "A5")], .32)
    s = reeds_(T, [(78, 8, "D3 A3"), (96, 10, "B2 F3"), (119, 8, "D3 A3"), (156, 8, "D4 A4")], v=.3)
    return [(a, -4), (b, -8), (x, -8), (d, -15), (s, -18)]
