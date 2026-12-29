"""What several scenes' players share. All pitches as in the lake's music: F is F sharp, C is C sharp."""
import numpy as np
from music import tune, moved, under, on_zheng, on_xiao, on_dizi, on_erhu, on_pipa, reeds_, beat, NAMES
from instruments import struck, stone, chime, bell, qin, zheng, erhu

mid = lambda p: NAMES[p[0]] + 12 * (int(p[1:]) + 1)
def many(*bits):
    """[(beat, 'tune')...] to one tune."""
    return [n for at, t in bits for n in moved(tune(t), at=at)]
def rowing(T, a, b, low="D2", up="A2", on="E3", v=.45, every=4, seed=6):
    """The scull: a push that lifts and a pull that settles, two bars of the boat for one of hers."""
    r = np.random.default_rng(seed); out = []
    for k in np.arange(a, b, every):
        out += [(T(k), 3, mid(low), v * r.uniform(.85, 1.1), {"ring": 4}), (T(k + .5), 3, mid(up), v * .8, {"ring": 4}), (T(k + every / 2), 3, mid(on), v * .7 * r.uniform(.8, 1.1), {"ring": 4, "from": -2, "over": .3}), (T(k + every / 2 + .5), 3, mid(up), v * .55, {"ring": 4})]
    return qin(out, seed)
def drops(T, at, v=.4):
    """Single stones, like water falling back into a basin: [(beat, note)...]"""
    return struck(stone, [(T(b), mid(p), v) for b, p in at], 3)
def words_left(T, left, v=.8):
    """The notes whose words are gone, on the erhu, as near a voice as wood gets."""
    return erhu([(T(b), T(b + d) - T(b) + .012, m, v, {"vib": (22, 4.8, .3)} if d > .8 else {}) for b, d, m in left], 14)
