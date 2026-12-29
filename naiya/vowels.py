"""Hindi's vowels, found as opera/voice/vowels.py finds Mandarin's: bend the tube until it rings where a woman's does.
Kept in vowels.json; run this to remake (a few minutes)."""
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "opera", "voice"))
from vowels import fit, heard, STEPS

#         what it rings at (Hz)          throat .............. mouth ............. lips               length (cm)
V = {
    "aa": ([900, 1390, 2900, 3900], [2.0, 1.4, 0.8, 0.8, 1.4, 2.6, 4.0, 4.6, 4.2, 3.8, 3.4], 14.4),   # आ
    "a":  ([690, 1390, 2850, 3900], [2.4, 2.0, 1.4, 1.2, 1.4, 2.0, 2.8, 3.2, 2.8, 2.6, 2.4], 14.5),   # अ
    "i":  ([330, 2750, 3450, 4200], [3.5, 5.0, 5.4, 4.8, 3.0, 1.2, 0.5, 0.35, 0.5, 1.0, 1.6], 14.3),  # ई
    "u":  ([400,  850, 2800, 3700], [3.0, 3.6, 3.2, 1.8, 0.7, 0.8, 2.2, 3.8, 3.2, 1.2, 0.4], 15.5),   # ऊ
    "e":  ([480, 2400, 3100, 4050], [3.2, 4.4, 4.6, 3.8, 2.4, 1.2, 0.8, 0.8, 1.2, 1.7, 2.0], 14.3),   # ए
    "E":  ([720, 2020, 2950, 4000], [2.6, 2.8, 2.4, 1.9, 1.7, 1.6, 1.7, 2.0, 2.4, 2.8, 2.9], 14.3),   # ऐ
    "o":  ([510,  930, 2800, 3700], [2.2, 1.9, 1.3, 0.9, 1.0, 2.0, 3.5, 4.0, 3.0, 1.5, 0.7], 15.3),   # ओ
    "O":  ([700, 1120, 2850, 3750], [2.0, 1.5, 0.9, 0.8, 1.2, 2.5, 3.9, 4.4, 3.5, 2.3, 1.5], 14.9),   # औ
}
if __name__ == "__main__":
    out = {}
    for name, (t, prior, L) in V.items():
        rows, d = [], None
        for lo in STEPS:
            tt = list(t); LL = L
            if lo > t[0]:
                tt[0] = lo; tt[1] = max(t[1], lo * 1.35)
                if t[1] > 1900: tt[1] = t[1] - .45 * (lo - t[0])
                LL = max(13.95, L - .3 * (lo - t[0]) / 400)
            if d is None or tt != rows[-1]["t"]: d = fit(tt, prior, LL, d)
            rows.append({"t": tt, "f1": tt[0], "len": LL, "d": [round(float(x), 4) for x in d]})
        out[name] = rows; print(name, t, "->", [round(x) for x in heard(rows[0]["d"], rows[0]["len"])[:4]], flush=True)
    json.dump(out, open(os.path.join(HERE, "vowels.json"), "w"))
