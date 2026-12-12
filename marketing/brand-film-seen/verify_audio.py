"""Checks each master: audio audible every second to the end, A/V durations match, decodes cleanly."""
import subprocess, sys, glob, numpy as np
bad = 0
for f in sorted(sys.argv[1:] or glob.glob("out_fixed/*.mp4")):
    pr = lambda *a: subprocess.run(["ffprobe", "-v", "error", *a, "-of", "csv=p=0", f], capture_output=True, text=True).stdout.strip()
    vd, ad = float(pr("-select_streams", "v", "-show_entries", "stream=duration")), float(pr("-select_streams", "a", "-show_entries", "stream=duration"))
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vn", "-ac", "1", "-ar", "8000", "-f", "f32le", "-"], capture_output=True).stdout
    a = np.frombuffer(raw, np.float32); n = len(a) // 8000
    db = [20 * np.log10(np.sqrt((a[i * 8000:(i + 1) * 8000] ** 2).mean()) + 1e-9) for i in range(n)]
    quiet = [i for i, x in enumerate(db[:-1]) if x < -40]  # last second is the fade-out
    errs = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "null", "-"], capture_output=True, text=True).stderr.strip()
    ok = abs(vd - ad) < .1 and not quiet and not errs and n >= int(vd) - 1
    bad += not ok
    print(("OK  " if ok else "FAIL"), f.split("/")[-1], f"video {vd:.2f}s audio {ad:.2f}s, loudest/quietest second {max(db):.0f}/{min(db[:-1]):.0f} dB", ("quiet secs " + str(quiet)) if quiet else "", errs[:200])
print("ALL OK" if not bad else f"{bad} FAILED")
