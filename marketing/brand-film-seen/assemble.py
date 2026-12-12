"""Joins rendered segments into each deliverable, muxes the mix, writes captions and 1080p previews.
Output: out/<name>.mp4 (4K master), out/preview/<name>_1080.mp4, out/captions/<name>.srt"""
import json, os, subprocess, importlib.util
os.makedirs("out/preview", exist_ok=True); os.makedirs("out/captions", exist_ok=True)
CUTS = json.load(open("cuts.json")); DUR = json.load(open("build/vo/durations.json"))
spec = importlib.util.spec_from_file_location("nar", "narration.py")
TXT = {}
for line in open("narration.py"):
    line = line.strip()
    if line.startswith('"') and '": "' in line:
        k, v = line.split('": "', 1); TXT[k.strip('"')] = v.rstrip('",')
TXT["hA"] = TXT["hA"].replace("fifty", "50"); TXT["s15b"] = "Start free at cvtweak.in"
NAMES = {"hero60": "CVTweak_Hero_60s", "cut30_H": "CVTweak_30s_HookQualified", "cut30_A": "CVTweak_30s_HookA_Pain", "cut30_B": "CVTweak_30s_HookB_Realisation", "cut30_C": "CVTweak_30s_HookC_Curiosity",
         "cut15_H": "CVTweak_15s_HookQualified", "cut15_A": "CVTweak_15s_HookA_Pain", "cut15_B": "CVTweak_15s_HookB_Realisation", "cut15_C": "CVTweak_15s_HookC_Curiosity", "reel25": "CVTweak_InstaReel_25s"}
def segs(cut, o):
    if cut == "hero60": return [f"build/seg/hero60_{o}_{i}.mp4" for i in range(6)]
    if cut == "reel25": return [f"build/seg/reel25_{o}_{i}.mp4" for i in range(3)] if o == "v" else ["__none__"]
    h = cut[-1]; n = cut[:5]
    body = [f"build/seg/body30_{o}_{i}.mp4" for i in range(3)] if n == "cut30" else [f"build/seg/body15_{o}_{i}.mp4" for i in range(2)]
    return [f"build/seg/hook{n[3:]}_{h}_{o}.mp4"] + body
def ts(t): h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60; return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"
def run(*a): subprocess.run(a, check=True)
import sys
ONLY = sys.argv[1:]
for cut, c in CUTS.items():
    if ONLY and cut not in ONLY: continue
    name = NAMES[cut]
    # captions: one cue per VO line
    with open(f"out/captions/{name}.srt", "w") as f:
        for i, (k, t) in enumerate(sorted(c["vo"], key=lambda x: x[1])):
            f.write(f"{i + 1}\n{ts(max(0, t - .05))} --> {ts(min(c['dur'], t + DUR[k] + .35))}\n{TXT[k]}\n\n")
    for o, tag in (("l", "16x9_3840x2160"), ("v", "9x16_2160x3840")):
        parts = segs(cut, o)
        if not all(os.path.exists(p) for p in parts): print("missing", cut, o); continue
        lst = f"build/concat_{cut}_{o}.txt"; open(lst, "w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
        master = f"out/{name}_{tag}.mp4"
        # master: ONE continuous re-encode (stream-copy joins confused some players and lost audio midway), fresh AAC 256k stereo,
        # bitrate capped at 35 Mb/s, keyframe every 2 s
        run("ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-i", f"build/mix_{cut}.wav",
            "-map", "0:v:0", "-map", "1:a:0", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-maxrate", "35M", "-bufsize", "70M",
            "-profile:v", "high", "-level", "5.1", "-pix_fmt", "yuv420p", "-g", "60", "-keyint_min", "60", "-sc_threshold", "0", "-bf", "2",
            "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
            "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", "-t", str(c["dur"]), master)
        pv = f"out/preview/{name}_{'16x9' if o == 'l' else '9x16'}_1080p.mp4"
        run("ffmpeg", "-y", "-loglevel", "error", "-i", master, "-vf", "scale=" + ("1920:1080" if o == "l" else "1080:1920") + ":flags=lanczos",
            "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", pv)
        print("ok", master)
