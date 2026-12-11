"""Original score + sound design + VO mix for every cut. Everything is synthesised here (no third-party audio).
usage: python3 audio.py <cut>  ->  build/mix_<cut>.wav (48 kHz stereo, -14 LUFS, <= -1.5 dBTP)"""
import json, sys, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
cut = sys.argv[1]
CUTS = json.load(open("cuts.json")); C = CUTS[cut]; DUR = C["dur"]
N = int((DUR + 1.5) * SR)
rng = np.random.default_rng(7)
mus = np.zeros((N, 2)); sfx = np.zeros((N, 2))

def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x, axis=0)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)
def tt(d): return np.arange(int(d * SR)) / SR
def place(buf, x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(x) <= 0: return
    if i < 0: x = x[-i:]; i = 0
    x = x[: len(buf) - i]
    if x.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        buf[i:i + len(x), 0] += x * g * l * 1.414; buf[i:i + len(x), 1] += x * g * r * 1.414
    else: buf[i:i + len(x)] += x * g
def adsr(n, a, r, sus=1.0):
    e = np.ones(n) * sus; na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    e[:na] = np.linspace(0, 1, na) if na else 1
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------- instruments ----------
def add(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o
def pad(notes, d, bright=.3, g=1.0):
    t = tt(d); out = np.zeros((len(t), 2))
    for m in notes:
        for det, side in ((-.06, 0), (.0, None), (.07, 1)):
            f = hz(m + det)
            ph = rng.random()
            saw = 2 * ((f * t + ph) % 1) - 1
            tri = 2 * np.abs(saw) - 1
            x = tri * (1 - bright) + saw * bright
            if side is None: out += x[:, None] * .5
            else: out[:, side] += x
    out = lp(out, 900 + 2500 * bright, 2)
    return out * adsr(len(t), min(1.2, d / 3), min(1.5, d / 3))[:, None] * g / (len(notes) * 2)
def pluck(m, d=1.2, g=1.0, bright=.5):
    t = tt(d); f = hz(m)
    x = sum(np.sin(2 * np.pi * f * k * t) * (bright ** (k - 1)) / k for k in (1, 2, 3, 4))
    return x * np.exp(-t * 5.5) * adsr(len(t), .004, .05) * g
def piano(m, d=2.5, g=1.0):
    t = tt(d); f = hz(m)
    x = sum(np.sin(2 * np.pi * f * k * (1 + .0004 * k * k) * t) * np.exp(-t * (1.6 + k * .9)) / k ** 1.3 for k in range(1, 7))
    return x * adsr(len(t), .003, .3) * g
def bell(f, d=2.0, g=1.0):
    t = tt(d)
    x = sum(np.sin(2 * np.pi * f * p * t) * a * np.exp(-t * dec) for p, a, dec in ((1, 1, 2.2), (2.0, .45, 3.5), (2.76, .3, 5), (5.4, .12, 8)))
    return x * adsr(len(t), .002, .2) * g
def sub(m, d, g=1.0):
    t = tt(d); return np.sin(2 * np.pi * hz(m) * t) * adsr(len(t), .05, .4) * g
def kick(g=1.0):
    t = tt(.45); f = 45 + 90 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * g
def heartbeat(g=1.0):
    t = tt(.5); f = 52 + 30 * np.exp(-t * 30)
    b = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14)
    out = np.zeros(int(.75 * SR)); out[:len(b)] += b; i = int(.24 * SR); out[i:i + len(b)] += b[: len(out) - i] * .7
    return lp(out, 160) * g
def boom(g=1.0):
    t = tt(3.0); f = 38 + 50 * np.exp(-t * 9)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    n = lp(rng.standard_normal(len(t)), 300) * np.exp(-t * 4) * .5
    return (x + n) * g
def noise(d): return rng.standard_normal(int(d * SR))
def whoosh(d=.6, lo=300, hi=5000, g=1.0, rev=False):
    n = noise(d); t = tt(d); out = np.zeros_like(n)
    k = 12; seg = len(n) // k
    for i in range(k):  # stepped band sweep
        a = i / (k - 1); f = lo * (hi / lo) ** a
        s = bp(n[i * seg:(i + 1) * seg + 400], f * .7, min(f * 1.4, 20000))
        out[i * seg:i * seg + len(s)] += s[: len(out) - i * seg]
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    if rev: env = (t / d) ** 2.5 * (t < d)
    return out * env * g
def riser(d=1.6, g=1.0):
    t = tt(d); f = 120 * (12 ** (t / d))
    tone = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k for k in (1, 2, 3))
    return (tone * .35 + add(whoosh(d, 200, 9000, 1, True), np.zeros(len(t)))[: len(t)]) * (t / d) ** 2 * g
def click(g=1.0, f=3000):
    x = hp(noise(.012), f) * np.exp(-tt(.012) * 400); return x * g
def tick(g=1.0): return add(bell(2600, .12, g * .5), click(g * .6))
def ding(g=1.0): return add(bell(1318, 1.4, g), bell(1975, 1.0, g * .5))
def chime(g=1.0): return add(bell(2349, 2.5, g), bell(3136, 2.0, g * .5), bell(1760, 2.2, g * .4))
def shimmer(d=1.2, g=1.0):
    out = np.zeros(int(d * SR))
    for i in range(24):
        f = hz(rng.choice([86, 88, 90, 93, 95, 98])); s = bell(f, .6, 1) ; j = int(rng.random() * (len(out) - len(s)))
        out[j:j + len(s)] += s * (.3 + .7 * rng.random())
    return out * np.sin(np.pi * np.linspace(0, 1, len(out))) * g / 6
def typing(d, rate=14, g=1.0):
    out = np.zeros(int(d * SR)); t = 0.0
    while t < d - .02:
        c = click(.5 + .5 * rng.random(), 1800 + 2500 * rng.random()); j = int(t * SR); out[j:j + len(c)] += c[: len(out) - j]
        t += (1 / rate) * (.5 + rng.random())
    return out * g
def scratch(d=.35, g=1.0): return bp(noise(d), 1500, 4000) * np.exp(-tt(d) * 6) * g

# ---------- music plan per scene ----------
Dm = [50, 57, 60, 65]; Bb = [46, 58, 62, 65]; F = [53, 57, 60, 65]; C_ = [48, 55, 60, 64]
D = [50, 57, 62, 66]; Bm = [47, 54, 62, 66]; G = [43, 55, 59, 62]; A = [45, 57, 61, 64]; Gmaj7 = [43, 54, 59, 62]
BPM = 100; BEAT = 60 / BPM

def scene_music(name, t0, d):
    k = d
    if name.startswith("hook"):
        place(mus, pad([38, 45, 53], d + .6, .15, 1.0), t0, .9)
        place(mus, sub(38, d + .4, .5), t0, .35)
        for b in np.arange(.15, d, .86): place(sfx, heartbeat(1), t0 + b, .55)
        place(mus, piano(62, 3), t0 + d * .25, .18, -.2); place(mus, piano(57, 3), t0 + d * .6, .15, .2)
    elif name == "problem":
        place(mus, pad([38, 45, 53, 60], d + .4, .2), t0, .9)
        for i, b in enumerate(np.arange(0, d - .2, BEAT)):  # restrained percussion
            place(mus, kick(.5 if i % 2 == 0 else .25), t0 + b, .55)
            place(mus, hp(noise(.05), 6000) * np.exp(-tt(.05) * 80), t0 + b + BEAT / 2, .08, .3)
        for i, m in enumerate([62, 65, 69, 65, 62, 60, 57, 60]): place(mus, pluck(m, 1.0, 1, .3), t0 + i * d / 8, .16, (-1) ** i * .3)
        place(mus, riser(1.8, 1), t0 + d - 1.8, .5)
    elif name == "intro":
        place(mus, pad(Bb + [70], d + .5, .35), t0 + .3, 1.0)
        place(mus, sub(34, d, .5), t0 + .3, .4)
        place(mus, pad(F + [69], d * .5, .4), t0 + d * .55, .7)
    elif name in ("build", "ats", "rewrite", "coach"):
        prog_ = {"build": [D, Bm], "ats": [G, A], "rewrite": [Bm, G], "coach": [Gmaj7, A]}[name]
        half = d / 2
        for j, ch in enumerate(prog_):
            place(mus, pad(ch, half + .5, .35), t0 + j * half, .8)
            place(mus, sub(ch[0] - 12 + (12 if ch[0] < 45 else 0), half, .6), t0 + j * half, .35)
            arp = [ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[2] + 12]
            for i, b in enumerate(np.arange(0, half, BEAT / 2)): place(mus, pluck(arp[i % 4], .8, 1, .55), t0 + j * half + b, .13, (-1) ** i * .35)
        for i, b in enumerate(np.arange(0, d, BEAT)):
            place(mus, kick(.6), t0 + b, .45)
            place(mus, hp(noise(.04), 7000) * np.exp(-tt(.04) * 90), t0 + b + BEAT / 2, .1, .25)
    elif name == "transform":
        seq = [G, D, Bm, A] if d > 6 else [G, A]
        seg = d * (7.0 / 10.8) if d > 6 else d
        for j, ch in enumerate(seq):
            a = t0 + j * seg / len(seq)
            place(mus, pad(ch + [ch[1] + 12], seg / len(seq) + .6, .45), a, 1.0)
            place(mus, sub(ch[0] - 12 if ch[0] > 45 else ch[0], seg / len(seq), .7), a, .4)
            arp = [ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[1] + 24]
            for i, b in enumerate(np.arange(0, seg / len(seq), BEAT / 2)): place(mus, pluck(arp[i % 4], .9, 1, .6), a + b, .15, (-1) ** i * .4)
            for b in np.arange(0, seg / len(seq), BEAT): place(mus, kick(.7), a + b, .5)
        if d > 6:  # central message: space, one held chord
            place(mus, pad([43, 55, 62, 66, 71], d - seg + .8, .25), t0 + seg, .9)
            place(mus, piano(74, 4), t0 + seg + .1, .25); place(mus, piano(71, 4), t0 + seg + 1.6, .2)
            place(sfx, boom(1), t0 + seg, .55)
    elif name == "end":
        place(mus, pad(D + [69, 74], d + 1, .3), t0, .95)
        place(mus, sub(38, d + .5, .7), t0, .45)

def scene_sfx(name, t0, d):
    if name == "hookH":
        k = d / 5
        place(sfx, boom(1), t0 + .45 * k, .8); place(sfx, click(1, 1500), t0 + .45 * k, .5)
        place(sfx, ding(1), t0 + 1.55 * k, .22, .4); place(sfx, ding(1), t0 + 2.35 * k, .2, .45)
        place(sfx, whoosh(.5, 200, 3000), t0 + 3.2 * k, .35)
    elif name == "hookA":
        k = d / 4.2
        for i in range(40): place(sfx, tick(.7), t0 + .1 * k + eo(i / 40) * 1.6 * k, .25, rng.random() - .5)
        place(sfx, boom(1), t0 + 1.7 * k, .55)
        place(sfx, ding(1), t0 + 2.2 * k, .15, .5)
    elif name == "hookB":
        k = d / 4.2; place(sfx, boom(1), t0, .5)
        for i in range(3): place(sfx, shimmer(.8), t0 + (.5 + .35 * i) * k, .5, -.3 + .3 * i)
    elif name == "hookC":
        k = d / 4.2; place(sfx, boom(1), t0, .45)
        for i in range(6): place(sfx, tick(1) if i < 2 else bell(330, .3, 1), t0 + (.5 + .2 * i) * k, .35, -.5 + .2 * i)
        place(sfx, boom(1), t0 + 1.6 * k, .45)
    elif name == "problem":
        k = d / 8
        place(sfx, whoosh(1.4, 300, 2500), t0, .35); place(sfx, typing(1.5, 16), t0 + .1, .25, .2)
        for c in (1.6, 3.4, 6.0): place(sfx, kick(1), t0 + c * k, .35); place(sfx, whoosh(.3, 800, 6000), t0 + c * k - .15, .25)
        place(sfx, whoosh(1.7, 400, 7000), t0 + 3.4 * k, .25)
        for i in range(4): place(sfx, tick(1), t0 + (3.4 + .3 + i * .3) * k, .3, .3)
        for i in range(4): place(sfx, add(bell(311, .35, 1), bell(294, .35, .5)), t0 + (3.4 + .5 + .3 * i) * k, .35, -.3)
        for i in range(5): place(sfx, ding(1), t0 + (6.05 + .28 * i) * k, .09, rng.random() - .5)
    elif name == "intro":
        k = d / 6
        place(sfx, riser(1.6), t0 - 1.5, .55)
        place(sfx, boom(1), t0 + .35 * k, .7); place(sfx, shimmer(1.6), t0 + .35 * k, .6)
        for i, m in enumerate([74, 78, 81]):  # SONIC LOGO: three faders rise (D F# A), ribbon chime
            tt_ = .45 + 1.65 * (.5 + .12 * i)
            place(sfx, click(.6, 2500), t0 + tt_ * k, .4); place(sfx, bell(hz(m), 2.2, 1), t0 + tt_ * k, .32, -.3 + .3 * i)
        place(sfx, chime(1), t0 + (.45 + 1.65 * .92) * k, .4)
        place(sfx, whoosh(.9, 200, 4000), t0 + 2.9 * k, .4)
    elif name in ("build", "ats", "rewrite", "coach"):
        place(sfx, whoosh(.7, 300, 5000), t0 - .15, .35, .4)
        if name == "build":
            step = (d - .9) / 4
            for i in range(4): place(sfx, click(1, 2500), t0 + .5 + i * step, .45); place(sfx, typing(step * .7, 18), t0 + .5 + i * step + .05, .14)
        if name == "ats":
            place(sfx, tick(1), t0 + .6, .3)
            place(sfx, ding(1), t0 + d * .62, .3); place(sfx, shimmer(.9), t0 + d * .62, .35)
        if name == "rewrite":
            place(sfx, scratch(.4), t0 + 1.5, .5)
            place(sfx, shimmer(min(1.4, d - 2)), t0 + 2.0, .45)
        if name == "coach":
            place(sfx, typing(d * .3, 15), t0 + d * .05, .18)
            place(sfx, click(1, 2000), t0 + d * .36, .5)
            place(sfx, chime(1), t0 + d * .62, .3)
    elif name == "transform":
        k = d / 10.8
        place(sfx, shimmer(1.6), t0, .4); place(sfx, whoosh(1.2, 200, 3000), t0, .25)
        if d > 6:
            segA, segB = 3.4 * k, 7.0 * k
            u = lambda x: t0 + segA + x * (segB - segA)
            place(sfx, click(1, 1800), u(.2), .55); place(sfx, ding(1), u(.27), .22)
            place(sfx, whoosh(.6, 300, 4000), u(.45), .3); place(sfx, chime(1), u(.66), .3)
    elif name == "end":
        short = d < 8; mEnd = .9 if short else 2.0; span = (.8 if short else 1.3)
        place(sfx, whoosh(1.0, 200, 3000), t0, .35)
        for i, m in enumerate([74, 78, 81]):
            tt_ = mEnd - .1 + span * (.5 + .12 * i)
            place(sfx, click(.6, 2500), t0 + tt_, .4); place(sfx, bell(hz(m), 2.4, 1), t0 + tt_, .36, -.3 + .3 * i)
        place(sfx, chime(1), t0 + mEnd - .1 + span * .92, .45)
        place(sfx, boom(1), t0 + mEnd + .55, .5)
        place(sfx, shimmer(1.5), t0 + (.6 if d < 5 else 1.2 if short else 3.2) + .8, .3)

def eo(x): x = min(max(x, 0), 1); return 1 - (1 - x) ** 3

for s in C["scenes"]:
    scene_music(s["scene"], s["t0"], s["d"]); scene_sfx(s["scene"], s["t0"], s["d"])

# ---------- reverb ----------
def reverb(x, rt=2.2, mix=.25):
    n = int(rt * SR); t = np.arange(n) / SR
    ir = np.stack([rng.standard_normal(n), rng.standard_normal(n)], 1) * np.exp(-t * 6.9 / rt)[:, None]
    ir = lp(ir, 6000); ir /= np.sqrt((ir ** 2).sum(0))
    wet = np.stack([fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in (0, 1)], 1)
    return x * (1 - mix) + wet * mix * 2.2
mus = reverb(hp(mus, 28), 2.6, .3)
sfx = reverb(hp(sfx, 25), 1.6, .18)

# ---------- voice ----------
dur = json.load(open("build/vo/durations.json"))
vo = np.zeros(N)
for key, t in C["vo"]:
    a, sr = sf.read(f"build/vo/{key}.wav"); assert sr == SR
    i = int(t * SR); vo[i:i + len(a)] += a[: N - i]
sf.write("build/_vo_raw.wav", vo, SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "build/_vo_raw.wav", "-af",
                "highpass=f=80,equalizer=f=200:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1:g=2,acompressor=threshold=0.08:ratio=3:attack=5:release=120:makeup=2,alimiter=limit=0.8:level=disabled",
                "build/_vo.wav"], check=True)
vo, _ = sf.read("build/_vo.wav")
# ducking envelope from voice activity
win = int(.02 * SR); rms = np.sqrt(np.convolve(vo ** 2, np.ones(win) / win, "same"))
act = (rms > .02).astype(float); duck = np.zeros_like(act); a_up, a_dn = 1 - np.exp(-1 / (.04 * SR)), 1 - np.exp(-1 / (.45 * SR))
v = 0.0
for i in range(0, len(act), 48):  # 1 ms control rate
    tgt = act[i]; v += (tgt - v) * (1 - (1 - (a_up if tgt > v else a_dn)) ** 48); duck[i:i + 48] = v
mix = mus * (.15 * (1 - .6 * duck))[:, None] + sfx * (.2 * (1 - .3 * duck))[:, None] + np.stack([vo, vo], 1) * .9
# end tail fade, trim to exact duration
L = int(DUR * SR); mix = mix[:L]; f = int(.6 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
sf.write("build/_mix_pre.wav", mix.astype(np.float32), SR, subtype="FLOAT")
sf.write("build/_st_mus.wav", (mus * (.15 * (1 - .6 * duck))[:, None])[:L].astype(np.float32), SR, subtype="FLOAT")
sf.write("build/_st_sfx.wav", (sfx * (.2 * (1 - .3 * duck))[:, None])[:L].astype(np.float32), SR, subtype="FLOAT")
sf.write("build/_st_vo.wav", (np.stack([vo, vo], 1) * .9)[:L].astype(np.float32), SR, subtype="FLOAT")
# loudness to -14 LUFS (two-pass), true peak <= -1.5 dBTP
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", "build/_mix_pre.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
js = json.loads(meas[meas.rindex("{"):meas.rindex("}") + 1])
gain = -14 - float(js["input_i"])
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "build/_mix_pre.wav", "-af", f"volume={gain:.2f}dB,alimiter=limit=0.74:level=disabled:attack=2:release=60", "-ar", "48000", "-c:a", "pcm_s24le", f"build/mix_{cut}.wav"], check=True)
chk = subprocess.run(["ffmpeg", "-hide_banner", "-i", f"build/mix_{cut}.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
summ = chk[chk.rindex("Summary:"):]
print(cut, "I/LRA/TP:", " ".join(l.strip() for l in summ.splitlines() if l.strip().startswith(("I:", "LRA:", "Peak:"))))
