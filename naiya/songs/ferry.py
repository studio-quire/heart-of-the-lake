"""नाव चली, The Boat's Away. A small song to try the voices with: one calls and the rest answer, once over, once slowly, once again.

    python naiya/stage.py ferry        some minutes the first time; naiya/out/ferry/hear.mp3

SUNG is the whole of the tune: how a line's written is at the top of stage.py. players() is who plays under it. (Claude Opus 5.6)
"""
KEY = -5                                              # written in D, sung in A
SWING = .56
CALL, SLOW, LAST, BEATS = 4, 20, 36, 46; TAIL = 2.5; WAY = 6                   # WAY: how far the players drop under the words (dB)
TEMPO = [(0, 104), (18, 104), (20, 80), (34, 76), (36, 104), (46, 108)]

def call(at, loud): return f"""
    {at} | girl | {loud} | नाव चली रे, | n.aa.v D4 1, ch.a F4 .5, l.i A4 .5, r.e A4 .5 G4 .5
    {at + 3.5} | women | {loud * .95:.2f} | नाव चली! | n.aa.v A4 .75, ch.a B4 .5, l.i A4 1.2
    {at + 8} | girl | {loud * 1.04:.2f} | पार कहाँ है? | p.aa.r F4 1, k.a G4 .5, h.aa~ A4 1, h.E B4 .75
    {at + 11.5} | women altos | {loud:.2f} | पार वहीं! | p.aa.r D5 .75, v.a B4 .5, h.i~ A4 1.4"""
SUNG = call(CALL, .72) + f"""
    {SLOW} | lead | .5 fade=.25 | पानी काला, रात अकेली, | p.aa F4 .75, n.i G4 .75, k.aa A4 1, l.aa A4 1, - .5, r.aa.t B4 1, a A4 .5, k.e B4 .75, l.i A4 1.5
    {SLOW + 8} | lead | .46 fade=.25 | धीरे धीरे पार चलो। | dh.i A4 .75, r.e G4 .5, dh.i F4 .75, r.e E4 .5, - .5, p.aa.r F4 1, ch.a E4 .5, l.o D4 2
    {LAST} | girl women altos | .82 | नाव चली रे, | n.aa.v D4 1, ch.a F4 .5, l.i A4 .5, r.e A4 .5 G4 .5
    {LAST + 4} | girl lead women altos | .9 fade=.1 | नाव चली! | n.aa.v D5 1, ch.a B4 .5, l.i A4 .5 D5 2.2
"""
LEVELS = {"girl": .5, "lead": .5, "women": -5, "granny": -1.5, "aunt": -1, "drummer": -1.5, "altos": -8}

def players(T, P, mid):
    span, bars = (lambda b, d: T(b + d) - T(b)), lambda at, n, pat: [(at + 4 * i, pat, 4) for i in range(n)]
    loud = [*range(CALL, SLOW), *range(LAST, LAST + 8)]
    drum = [(0, "n.t't'n.t'.nnt'nG!nn!n!", 4)] + bars(CALL, 4, "(ng).t't' g'.nt' n.kt' (GT).ng'") + bars(SLOW, 4, "g'.............t'.") + bars(LAST, 2, "(ng).t't' g'.nt' n.kt' (GT).ng'") + [(LAST + 8, "(gn)!", .5)]
    chords = [(CALL + 8 * k + b + .5, .32, c) for k in (0, 1) for b, c in enumerate(("D3 A3 D4 F4", "D3 A3 D4 F4", "D3 G3 B3 D4", "E3 A3 C4 E4") * 2)] + [(LAST + b + .5, .32, "D3 A3 D4 F4") for b in range(8)] + [(SLOW + 4 * i, 3.5, c) for i, c in enumerate(("D3 A3 D4", "G3 B3 D4", "D3 A3 F4", "A2 E3 A3"))]
    bass = [(b, .9, "D2" if b % 4 < 2 else "A2") for b in loud if b % 2 == 0] + [(SLOW + 4 * i, 3, n) for i, n in enumerate(("D2", "G2", "D2", "A2"))]
    return [
        (P.dholak(T, drum, .8, 41), -.5, .08, .2, .1),
        *[(x, -13, pan, .4, .22) for x, pan in P.claps(T, [(b, .7) for b in loud if b % 2 == 1], 7, 42)],
        (P.harmonium([(T(b), span(b, d), mid(p), .4) for b, d, c in chords for p in c.split()], 46, ((0, 1.0), (12, .3))), -11.5, -.35, .18, .1),
        (P.low_string([(T(b), span(b, d), mid(p) + 12 * (mid(p) < 37), .8) for b, d, p in sorted(bass)], 48), -6, 0, .08, .02),
        (P.lapping(T(BEATS) + TAIL, 52), -27, 0, .2, .2),
    ]

TITLE = ("नाव चली", "Nāv chalī", "The Boat's Away", "船開了")
SAYS = {                                              # a line by its words: (roman letters, English, Chinese)
    "नाव चली रे,": ("nāv chalī re,", "The boat's away,", "船開了喲，"),
    "नाव चली!": ("nāv chalī!", "the boat's away!", "船開了！"),
    "पार कहाँ है?": ("pār kahā̃ hai?", "Where's the other side?", "對岸在哪？"),
    "पार वहीं!": ("pār vahī̃!", "Right over there!", "就在那邊！"),
    "पानी काला, रात अकेली,": ("pānī kālā, rāt akelī,", "Black water, and the night by itself;", "水黑黑的，夜一個人，"),
    "धीरे धीरे पार चलो।": ("dhīre dhīre pār chalo.", "slowly, slowly, go across.", "慢慢地，慢慢地，過去吧。"),
}
