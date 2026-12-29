"""剪子 Scissors. The daughter sings; the mother has three notes and won't be moved off them, until the last line needs more."""
from kit import *
BPM, BEATS = 80, 170
BENDS = ((0, 1), (66, 1.08), (67, .8), (99, .84), (101, .9), (119, .95), (127, .8), (133, .84), (141, .9), (148, .8), (170, .62))

SUNG = """
4     滿 .54 | 娘，我要走了。 | niang2 A4 .25 D5 1, - .5, wo3 E4 .5, yao4 B4 .5, zou3 E4 .75, le5 F4 1
9.5   渡 .44 still | 飯在鍋裏。 | fan4 E4 .5, zai4 E4 .5, guo1 E4 .75, li5 B3 .75
14    滿 .58 | 娘，我說我要走了。 | niang2 A4 .25 D5 .75, - .25, wo3 E4 .5, shuo1 A4 .5, wo3 E4 .5, yao4 B4 .75, zou3 E4 .75, le5 F4 1
20    渡 .48 still | 我說飯在鍋裏。 | wo3 B3 .5, shuo1 E4 .5, fan4 E4 .5, zai4 E4 .5, guo1 E4 .75, li5 B3 .75
26    滿 .56 | 城裏的河都有橋， | cheng2 F4 .25 A4 .5, li5 F4 .25, de5 F4 .25, he2 F4 .25 A4 .75, dou1 D5 .75, you3 F4 .5, qiao2 A4 .25 D5 1.75
32.5  滿 .56 | 不用喊，就過得去。 | bu2 A4 .25 B4 .25, yong4 D5 .75, han3 F4 1.25, - .25, jiu4 B4 .5, guo4 B4 .5, de5 A4 .5, qu4 B4 .5 F4 1.5
40.5  渡 .42 still | 不用喊？ | bu2 B3 .25 E4 .25, yong4 F4 .5, han3 B3 1.25
44    渡 .48 still | 那你走丟了，喊誰？ | na4 F4 .5, ni3 B3 .5, zou3 B3 .5, diu1 E4 .75, le5 D4 .5, - .5, han3 B3 .75, shei2 B3 .25 E4 1.25
52    滿 .56 | 娘，你跟我走。 | niang2 A4 .25 D5 1, - .25, ni3 E4 .5, gen1 A4 .5, wo3 E4 .5, zou3 D4 1.25
57    渡 .46 still | 我走了，誰應？ | wo3 B3 .5, zou3 B3 .5, le5 D4 .75, - .5, shei2 B3 .25 E4 .75, ying4 F4 .5 D4 1
62    滿 .74 still speak=1.4 | 應誰？他不會喊了！ | ying4 D5 .75, shei2 F4 .25 B4 .75, - .5, ta1 B4 .5, bu2 A4 .25 B4 .25, hui4 D5 .75, han3 E4 .75, le5 F4 1.5
75    渡 .38 still | 剪子拿來。 | jian3 B3 .5, zi5 D4 .5, na2 B3 .25 D4 .5, lai2 B3 .25 E4 1.25
80    渡 .42 | 短襖你穿， | duan2 B3 .25 D4 .5, ao3 B3 .75, ni3 B3 .75, chuan1 E4 2
85.5  渡 .42 | 長裙補帆。 | chang2 B3 .25 E4 .75, qun2 D4 .25 E4 .75, bu3 B3 1, fan1 E4 2
91.5  渡 .36 | 袖口，我留著。 | xiu4 F4 .5 E4 .5, kou3 B3 1.25, - 1, wo3 B3 .5, liu2 B3 .25 D4 .75, zhe5 B3 1.75
102   滿 .40 | 娘，這是你成親穿的。 | niang2 F4 .25 A4 1, - .5, zhe4 B4 .5, shi5 A4 .25, ni3 E4 .5, cheng2 E4 .25 F4 .5, qin1 A4 1, chuan1 A4 1, de5 F4 1
110.5 渡 .44 | 衣裳是給人走路穿的。 | yi1 E4 1, shang5 D4 .5, shi4 D4 .5, gei3 B3 .5, ren2 B3 .25 D4 .5, zou3 B3 .75, lu4 F4 .75, chuan1 E4 1, de5 D4 1.25
120   滿 .40 | 娘，你罵我兩句。 | niang2 F4 .25 A4 1, - .5, ni3 E4 .5, ma4 B4 .75, wo3 E4 .5, liang3 D4 .5, ju4 A4 .5 F4 1.25
127   渡 .42 | 路上冷，多穿。 | lu4 F4 .75, shang5 D4 .5, leng3 B3 1.25, - .5, duo1 E4 1, chuan1 E4 .5 D4 2
142   滿 .40 | 我到了就喊你！ | wo3 E4 .5, dao4 B4 .75, le5 A4 .5, jiu4 B4 .5, han3 F4 .75, ni3 E4 .25 F4 1.75
148.5 渡 .70 | 喊大聲一點。 | han3 B3 1, da4 F4 1.5, sheng1 A4 1, yi4 E4 .5, dian3 D4 .5 B3 1.5
158   渡 .30 | 喊大聲一點。 | han3 B3 1, da4 F4 1.75, sheng1 E4 1.25, yi4 D4 .5, dian3 B3 2.5
"""



def players(T, sung, left):
    z = on_zheng(T, many((0, "D4 .5 A3 .5 F4 .5 E4 .5 D4 1 A3 1"), (12, "B3 1 E3 1"), (22.8, "- .7 B3 1 E3 1"), (26, "D3 1 A3 1 F4 1 A3 1 G3 1 D4 1"), (32.5, "- .5 G3 1 D4 1 B3 1 F4 1 A3 1 E4 1 A4 1"), (42.5, "B3 .5 E3 1"), (50, "E4 .5 B3 1"), (133, "D4 1 F4 1 A4 1 B4 1 D5 1 F5 1 E5 1 D5 2")), v=.5, low=False, shake=False)
    x = on_xiao(T, many((97.8, "D5 1 B4 .5 A4 .5 F4 1.5"), (117, "D4 .5 E4 .5 F4 1.5"), (133.5, "- .5 D5 1.5 B4 .5 A4 1 F4 1 E4 1 F4 2"), (155, "B4 1 A4 .5 F4 .5 E4 1"), (166, "B4 .5 A4 .5 F4 .5 D4 2")), v=.5)
    low = under(T, [(4, "D3"), (9.5, "E2 B2"), (14, "D3"), (20, "E2 B2"), (26, "D2 A2"), (32.5, "G2 D3"), (40.5, "E2 B2"), (48, "E2"), (52, "D3"), (57, "B2 F3"), (75, "E2 B2"), (80, "B2 E3"), (85.5, "A2 E3"), (91.5, "B2 F3"), (97, "E2 B2"), (102, "D2 A2"), (107, "G2 D3"), (110.5, "E2 B2"), (115, "B2 F3"), (120, "D2 A2"), (127, "B2 F3"), (131, "G2 D3"), (142, "D3 A3"), (148.5, "B2 F3"), (152, "E2 B2"), (158, "B2 F3"), (164, "G2 D3"), (166, "B2")], v=.5)
    from lib import band
    def snip(t, r=np.random.default_rng(8)):                               # two blades
        n = int(.34 * 44100); q = np.arange(n) / 44100; return band(r.normal(size=n), 2600, 7000, 1) * (.35 * (q < .26) * (q / .26) ** 2 + np.exp(-np.maximum(0, q - .27) * 90) * (q > .27))
    cut = np.zeros(int((T(BEATS) + 1) * 44100))
    for b in (78.8, 79.4, 84.2, 90.2, 90.9, 95.2): y = snip(b); i = int(T(b) * 44100); cut[i:i + len(y)] += y
    s = reeds_(T, [(80, 17, "B3 E4"), (110.5, 8, "B3 D4"), (127, 14, "B3 F4"), (148.5, 20, "B3 E4")], v=.3)
    return [(z, -5), (x, -8), (low, -8), (cut, -15), (s, -18)]
