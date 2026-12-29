"""喚渡 Calling the Ferry. Quick, and he always comes in on the wrong beat. The call is a fourth, up, across water."""
from kit import *
BPM, BEATS = 90, 174
BENDS = ((0, 1), (98, 1), (99.5, .88), (117, .9), (119, 1.06), (123, 1.1), (128, .74), (148, .8), (153, .9), (161, .74), (174, .66))
CAST = {"眾": [("elder", dict(name="眾", seed=51, size=1.0, firm=1.1))]}

SUNG = """
4     青 .66 | 渡喲——！ | du4 A3 .5, yo1 D4 3 B3 .5
9     渡 .58 still | 來了！ | lai2 F4 .25 A4 .75, le5 F4 .75
14    渡 .50 still | 客人去哪裏？ | ke4 B4 .5, ren5 A4 .5, qu4 B4 .5, na3 E4 .5, li5 F4 1
18    青 .50 still | 去對岸。 | qu4 B3 .5, dui4 D4 .5, an4 D4 .5 B3 .75
21.5  渡 .52 still speak=1.5 | 你就在對岸。 | ni3 E4 .5, jiu4 B4 .5, zai4 B4 .5, dui4 D5 .5, an4 B4 .5 F4 1
26.5  青 .48 still | 那，去你那邊。 | na4 D4 .5 B3 .5, - 1, qu4 B3 .5, ni3 E3 .5, na4 B3 .5, bian1 D4 1.5
40    青 .68 | 渡喲——！ | du4 A3 .5, yo1 D4 3 B3 .5
45    渡 .54 still speak=1.5 | 又是你。去哪裏？ | you4 D5 .5, shi4 B4 .5, ni3 E4 1, - .5, qu4 B4 .5, na3 E4 .5, li5 F4 1
50.5  青 .46 still | 還沒想好。 | hai2 F3 .25 A3 .25, mei2 F3 .25 A3 .5, xiang3 E3 .75, hao3 D3 .25 E3 1.25
56    眾 .62 still speak=1.6 | 我先來的！給塊布行不行？ | wo3 B3 .5, xian1 E4 .75, lai2 B3 .25 D4 .25, de5 B3 .5, - .5, gei3 A3 .5, kuai4 E4 .5, bu4 E4 .5, xing2 B3 .25 D4 .25, bu5 B3 .5, xing2 B3 .25 E4 .75
63.5  渡 .50 still | 行。坐中間。 | xing2 F4 .25 B4 .75, - 1, zuo4 B4 .5, zhong1 A4 .5, jian1 A4 1.25
76    青 .72 | 渡喲——！ | du4 A3 .5, yo1 D4 4 B3 .5
82.5  渡 .52 | 你喊船，還是喊我？ | ni3 E4 .5, han3 D4 .75, chuan2 E4 .25 A4 1, - .5, hai2 F4 .25 A4 .25, shi5 A4 .5, han3 E4 .75, wo3 D4 .25 E4 1.25
89.5  青 .48 still | 我就喊了一聲， | wo3 E3 .5, jiu4 B3 .5, han3 E3 .5, le5 F3 .5, yi4 B3 .5, sheng1 A3 1.5
94    青 .50 still | 怎麼來了兩個？ | zen3 E3 .5, me5 F3 .5, lai2 F3 .25 A3 .5, le5 F3 .5, liang3 E3 .75, ge5 F3 1
99.5  渡 .52 still speak=1.4 | 你的手怎麼是藍的？ | ni3 E4 .5, de5 F4 .25, shou3 D4 .75, zen3 E4 .5, me5 F4 .25, shi4 B4 .5, lan2 F4 .25 A4 .75, de5 F4 .75
105   青 .52 | 這叫青。 | zhe4 B3 .5, jiao4 B3 .5, qing1 D4 2.25
109.5 青 .50 | 染一回是藍，染十回是青。 | ran3 E3 .5, yi4 B3 .5, hui2 F3 .25 A3 .5, shi4 B3 .5, lan2 F3 .25 A3 1.25, - .5, ran3 E3 .5, shi2 F3 .25 A3 .5, hui2 F3 .25 A3 .5, shi4 B3 .5, qing1 D4 2
120.5 渡 .66 still speak=1.5 | 別碰我的船！ | bie2 A4 .25 B4 .25, peng4 D5 .5, wo3 E4 .5, de5 F4 .5, chuan2 E4 .25 A4 .75
130   渡 .40 | 這裏， | zhe4 B4 .75, li5 F4 1.5
134   渡 .42 | 本來就有個手印。 | ben3 D4 .5, lai2 E4 .25 F4 .75, jiu4 B4 .75, you3 E4 .75, ge5 F4 .5, shou3 D4 1, yin4 B4 .5 F4 1.75
142.5 渡 .42 | 一樣大。 | yi2 F4 .25 A4 .75, yang4 B4 1, da4 D5 .75 A4 2.5
150   渡 .42 | 你叫什麼？ | ni3 E4 .5, jiao4 B4 .75, shen2 F4 .25 A4 .5, me5 F4 1
154   青 .44 | 也叫青。 | ye3 E3 .75, jiao4 B3 .75, qing1 D4 3
162   渡 .40 | 明天， | ming2 F4 .25 A4 1, tian1 A4 2
166.5 渡 .40 | 你還喊不喊？ | ni3 E4 .75, hai2 F4 .25 A4 .75, han3 E4 1, bu5 F4 .75, han3 D4 .25 E4 2.25
"""



def players(T, sung, left):
    step = "D3 .5 A3 .5 F4 .5 A3 .5 E3 .5 B3 .5 E4 .5 B3 .5 "
    p = on_pipa(T, many((0, step), (9, "- 1 " + step), (18, step + "D3 .5 A3 .5 D4 .5"), (31, step * 2), (45, "- 1.5 " + step), (56, "B2 .5 F3 .5 B2 .5 F3 .5 E3 .5 B3 .5 E3 .5 B3 .5"), (64.5, "A3 .5 D4 .5 F4 .5"), (67, step + "D4 .25 E4 .25 F4 .25 A4 .25 B4 .5 A4 .5"),
                         (82, "D3 .5 A3 .5 D4 1"), (89.5, step), (94, step), (103, "A4 .25 F4 .25 E4 .25 D4 .25 A3 1"), (112, "- 1 F3 .5 A3 .5 D4 1")), v=.55)
    d = on_dizi(T, many((0, "A5 .5 B5 .5 A5 .5 F5 .5 E5 1 D5 1"), (11, "D5 .5 E5 .5 F5 .5 A5 1"), (31.5, "F5 .5 A5 .5 B5 .5 A5 .5 F5 .5 E5 .5 F5 .5 D5 .5 E5 .5 F5 .5 E5 .5 D5 .5 B4 .5 A4 1.5"), (67, "F5 .5 A5 .5 B5 .5 A5 .5 F5 .5 E5 .5 F5 .5 A5 .5 D6 1 B5 .5 A5 2"), (97.5, "D5 .25 E5 .25 F5 .5 A5 1")), v=.42)
    x = on_xiao(T, many((127.5, "A4 2.5"), (146, "B4 .5 A4 .5 F4 .5 E4 2"), (157.5, "E4 .5 F4 .5 A4 .5 B4 .5 D5 1.5"), (170.5, "F4 .5 A4 .5 B4 .5 D5 3")), v=.5)
    low = under(T, [(128, "D2 A2"), (134, "B2 F3"), (138, "G2 D3"), (142.5, "D2 A2"), (145, "A2 E3"), (150, "B2 F3"), (154, "D2 A2"), (162, "G2 D3"), (166.5, "A2 E3"), (171, "D2 A2")], v=.5)
    h = beat(T, [(b, "c") for b in (0, 9, 13, 25, 31, 33, 35, 37, 45, 50, 63, 67, 69, 71, 82, 98.5)] + [(b, "b") for b in (32, 34, 36, 53.5, 55, 68, 70, 72, 104.5)] + [(123.3, "e"), (123.8, "e"), (124.2, "d"), (124.6, "e"), (125, "d"), (125.4, "d"), (125.8, "dg")], v=.42)
    s = reeds_(T, [(134, 8, "D4 F4"), (142.5, 6, "D4 A4"), (154, 7, "D4 A4"), (166, 9, "E4 A4")], v=.3)
    return [(p, -5), (d, -9), (x, -7), (low, -8), (h, -9), (s, -18)]
