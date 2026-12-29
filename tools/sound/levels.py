"""python levels.py FILE...: how loud each recording is and what leaps out of it: the middle of its loudness, its loudest 0.4 s, and
each moment that stands more than --leap LU over the ten seconds before; and how much of what's always there is hiss."""
import sys, subprocess, argparse, numpy as np
from scipy.signal import stft, bilinear, lfilter
p = argparse.ArgumentParser(); p.add_argument("files", nargs="+"); p.add_argument("--leap", type=float, default=9); a = p.parse_args(); SR = 44100
def shelf(x):   # the ear's weighting, as in LUFS
    f0, Q, G = 1681.97, .70717, 3.99984; K = np.tan(np.pi * f0 / SR); Vh = 10 ** (G / 20); Vb = Vh ** .49966; a0 = 1 + K / Q + K * K
    x = lfilter([(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], x, axis=0)
    f0, Q = 38.135, .50033; K = np.tan(np.pi * f0 / SR); a0 = 1 + K / Q + K * K; return lfilter([1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], x, axis=0)
print(f"{'':20} middle  quiet   loud  | always there, dB: <250 -1k  -4k  -16k | leaps (s: over what was before)")
for f in a.files:
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).reshape(-1, 2)
    y = (shelf(x) ** 2).sum(1); c = np.concatenate([[0], np.cumsum(y)]); h, w = SR // 10, int(.4 * SR); at = np.arange(0, len(y) - w, h); m = -.691 + 10 * np.log10((c[at + w] - c[at]) / w + 1e-9); m[:15] = m[15]
    F, _, Z = stft(x.mean(1), SR, nperseg=4096); P = np.median(np.abs(Z) ** 2, 1); bands = [10 * np.log10(P[(F >= lo) & (F < hi)].sum() * 2 + 1e-12) for lo, hi in ((20, 250), (250, 1000), (1000, 4000), (4000, 16000))]
    leaps, t = [], 20
    while t < len(m):
        d = m[t] - np.median(m[max(0, t - 100):t])
        if d > a.leap: j = t + int(np.argmax(m[t:t + 30])); leaps.append(f"{j/10:.0f}s +{m[j] - np.median(m[max(0, t - 100):t]):.0f}"); t = j + 40
        else: t += 1
    print(f"{f.replace(chr(92), '/').split('/')[-1][:-4]:20} {np.median(m):6.1f} {np.percentile(m, 5):6.1f} {m.max():6.1f}  | " + " ".join(f"{b:5.0f}" for b in bands) + " | " + ", ".join(leaps))
