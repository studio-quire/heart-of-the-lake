"""The air in a singing throat, solved in time.

A tube from the vocal folds to the lips, cut into about forty slices, with a second tube for the nose joined to it
at the velum. Pressure lives in the slices and flow at their faces, stepped alternately at 96 kHz. The folds are a
moving opening under lung pressure: how much air gets through depends on the pressure the tube sends back, so the
voice and the throat pull on each other as they do in life. Breath noise and hiss come from the air itself wherever
it goes fast through somewhere narrow. Everything is in centimetres, grams and seconds.
"""
import numpy as np
from numba import njit

FS = 96000
RHO, C, MU = 1.14e-3, 35000.0, 1.86e-4
DXMIN = C / FS  # a slice thinner than sound travels in one step would be unstable

# The nose, velum to nostrils, in areas at its faces, for a woman; spread over however many slices it needs.
NOSE = np.array([0.6, 1.2, 1.9, 2.6, 3.0, 2.6, 2.0, 1.7, 1.6, 1.5, 1.2, 0.8, 0.55, 0.7])


@njit(cache=True, fastmath=True)
def run(area, dx, nose_area, vel, kv, f0, ps, amax, oq, skew, cut, chink, hiss, fric, edge, top, hop, seed, probe):
    """area [frames, faces]; dx, vel (velum opening) and everything after per frame; hop samples per frame.
    probe: put one click of flow in at closed folds instead of singing, to hear the tube's own resonances."""
    np.random.seed(seed)
    F, NF = area.shape
    N = NF - 1
    M = len(nose_area) - 1
    n = (F - 1) * hop
    dt = 1.0 / FS
    p = np.zeros(N); u = np.zeros(NF); w = np.zeros(N); wx = np.zeros(N)
    q = np.zeros(M); v = np.zeros(M + 1)
    out = np.zeros(n); flow = np.zeros(n)
    rc2 = RHO * C * C
    visc = np.sqrt(RHO * MU * 2 * np.pi * 1200 / 2) * 2 * np.sqrt(np.pi) * 1.6
    ph = 0.0; jit = 1.0; shim = 1.0
    g1 = 0.0; g2 = 0.0; vg = 0.0
    lipL = 0.0; noseL = 0.0; olip = 0.0; onose = 0.0
    n1 = 0.0; n2 = 0.0; f1 = 0.0; f2 = 0.0; f0n = 0.0
    tight = 6
    A = np.zeros(NF); l1 = 0.0; l2 = 0.0; l3 = 0.0
    Mw, Rw, Kw = 1.5, 1400.0, 1.2e5   # the walls: soft flesh, per square centimetre
    for t in range(n):
        k = t // hop; a = (t - k * hop) / hop; b = 1 - a
        for i in range(NF):
            A[i] = b * area[k, i] + a * area[k + 1, i]
        if t % hop == 0:   # air only hisses at the tightest place
            tight = 6
            for i in range(6, N):
                if A[i] < A[tight]: tight = i
        h = b * dx[k] + a * dx[k + 1]
        ff = b * f0[k] + a * f0[k + 1]; P = b * ps[k] + a * ps[k + 1]
        am = b * amax[k] + a * amax[k + 1]; o = b * oq[k] + a * oq[k + 1]
        sk = b * skew[k] + a * skew[k + 1]; fc = b * cut[k] + a * cut[k + 1]
        ch = b * chink[k] + a * chink[k + 1]; av = b * vel[k] + a * vel[k + 1]

        # the folds
        ph += ff * dt * jit
        if ph >= 1.0:
            ph -= 1.0
            jit = 1 + 0.0035 * np.random.randn(); shim = 1 + 0.025 * np.random.randn()
        s = ph / o
        op = np.sin(np.pi * s ** sk) if s < 1 else 0.0
        c1 = 1 - np.exp(-2 * np.pi * fc * dt)
        g1 += c1 * (op * am * shim - g1); g2 += c1 * (g1 - g2)
        Ag = g2 + ch + 1e-5

        # pressure in each slice
        for i in range(N):
            S = 0.5 * (A[i] + A[i + 1])
            per = 2 * np.sqrt(np.pi * S) * h
            wx[i] += dt * w[i]
            w[i] = (w[i] + dt / Mw * (p[i] - Kw * wx[i])) / (1 + dt * Rw / Mw)
            net = u[i] - u[i + 1] - per * w[i]
            if i == kv:
                net -= v[0]
            p[i] += dt * rc2 / (S * h) * net
        for i in range(M):
            S = 0.5 * (nose_area[i] + nose_area[i + 1])
            q[i] += dt * rc2 / (S * h) * (v[i] - v[i + 1])

        # flow between them
        jet = 0.0
        for i in range(1, N):
            Ai = A[i]
            R = visc * h / (Ai * np.sqrt(Ai))
            grow = 1 - Ai / A[i + 1] if A[i + 1] > Ai else 0.0
            R += RHO * abs(u[i]) / (2 * Ai * Ai) * grow * grow + 12 * MU * h / (Ai * Ai) * 0.6
            src = 0.0
            if Ai < 0.45 and i > 5 and abs(i - tight) < 2:
                Re = abs(u[i]) * RHO / (MU * np.sqrt(Ai))
                if Re > 1700 and grow > 0.02:
                    jet = max(jet, 1.0)
                    e = 5e-5 * (Re * Re - 2.9e6)
                    src = fric[k] * min(e, 30000.0) * f2
            L = RHO * h / Ai
            if i == 2:
                Rg = abs(u[0]) * RHO / (MU * np.sqrt(Ag))
                if Rg > 700:
                    src += hiss[k] * 1.3e-6 * (Rg * Rg - 4.9e5) * n2
            u[i] = (u[i] + dt / L * (p[i - 1] - p[i] + src)) / (1 + dt * R / L)
        r = np.random.randn(); n1 += 0.35 * (r - n1); n2 = 0.8 * n1 + 0.2 * r
        r = np.random.randn(); ct = 1 - np.exp(-2 * np.pi * top[k] * dt); f0n += ct * (r - f0n); f1 += ct * (f0n - f1)
        # against the teeth air hisses high (edge and top are where the hiss begins and ends, Hz); at the back of the mouth it's a breath
        ce = 1 - np.exp(-2 * np.pi * edge[k] * dt); l1 += ce * (f1 - l1); x1 = f1 - l1; l2 += ce * (x1 - l2); x1 -= l2; l3 += ce * (x1 - l3); f2 = x1 - l3
        # into the nose
        if av > 1e-3:
            L = RHO * h / av
            R = visc * h / (av * np.sqrt(av)) * 2 + RHO * abs(v[0]) / (2 * av * av) * 0.5
            v[0] = (v[0] + dt / L * (p[kv] - q[0])) / (1 + dt * R / L)
        else:
            v[0] = 0.0
        for i in range(1, M):
            Ai = nose_area[i]; L = RHO * h / Ai; R = 3.5 * visc * h / (Ai * np.sqrt(Ai))
            v[i] = (v[i] + dt / L * (q[i - 1] - q[i])) / (1 + dt * R / L)

        # through the folds
        if probe:
            u[0] = 100.0 if t == 0 else 0.0
        else:
            d = 0.3
            L = RHO * (d + 0.5 * h * Ag / A[0]) / dt
            kin = 0.55 * RHO
            # kin*x|x| + (L + visc) x = drive, x the speed of the air
            bb = L + 12 * MU * d * 1.96 / (Ag * Ag)
            drive = P - p[0] + L * vg
            x = (-bb + np.sqrt(bb * bb + 4 * kin * abs(drive))) / (2 * kin)
            vg = x if drive >= 0 else -x
            u[0] = vg * Ag

        # out at the lips and the nostrils: the open air pushes back
        Al = A[N]; Rr = 128 * RHO * C / (9 * np.pi ** 2 * Al); Lr = 8 * RHO / (3 * np.pi * np.sqrt(np.pi * Al))
        L = RHO * 0.5 * h / Al
        lipL += dt / Lr * Rr * (u[N] - lipL) / (1 + dt * Rr / Lr)
        R = Rr + visc * h / (Al * np.sqrt(Al)) + RHO * abs(u[N]) / (2 * Al * Al)
        u[N] = (u[N] + dt / L * (p[N - 1] + Rr * lipL)) / (1 + dt * R / L)
        An = nose_area[M]; Rr = 128 * RHO * C / (9 * np.pi ** 2 * An); Lr = 8 * RHO / (3 * np.pi * np.sqrt(np.pi * An))
        L = RHO * 0.5 * h / An
        noseL += dt / Lr * Rr * (v[M] - noseL) / (1 + dt * Rr / Lr)
        v[M] = (v[M] + dt / L * (q[M - 1] + Rr * noseL)) / (1 + dt * Rr / L)
        out[t] = (u[N] - olip + v[M] - onose) * FS
        olip = u[N]; onose = v[M]; flow[t] = u[0]
    return out, flow


def nose_faces(h, scale=1.0):
    M = max(6, int(round(10.8 * scale / h)))
    return np.interp(np.linspace(0, 1, M + 1), np.linspace(0, 1, len(NOSE)), NOSE)


def resonances(faces, h, vel=0.0, kv=20, n=6144):
    """The tube's own resonances with the folds shut: [(frequency, level dB)], and the spectrum."""
    z = np.zeros(2); hop = n
    a = np.vstack([faces, faces]); one = np.ones(2)
    y, _ = run(a, h * one, nose_faces(h), vel * one, kv, 100 * one, z, z, .5 * one, one, 1000 * one, z, z, z, one, one, hop, 1, True)
    S = 20 * np.log10(np.abs(np.fft.rfft(y, 4 * n)) + 1e-9); f = np.arange(len(S)) * FS / (4 * n)
    pk = np.where((S[1:-1] > S[:-2]) & (S[1:-1] >= S[2:]) & (f[1:-1] < 7000) & (f[1:-1] > 120))[0] + 1
    return [(f[i], S[i]) for i in pk], (f, S)
