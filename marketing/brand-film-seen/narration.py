"""Temp guide narration (Kokoro TTS). One wav per line + durations.json.
The final ad needs a human Indian-English VO artist recorded to the same timings (see VO_SCRIPT.md)."""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro
VOICE = sys.argv[1] if len(sys.argv) > 1 else "af_heart"
LINES = {
 "h1": "You have the skills. You have the experience.",
 "h2": "So why isn't your CV getting noticed?",
 "hA": "Applied to fifty jobs. Still waiting for that one callback?",
 "hB": "Your resume might be hiding your best achievements.",
 "hC": "Would your resume match the job you're applying for?",
 "p1": "Sometimes, your experience isn't the problem.",
 "p2": "Your resume simply isn't showing your value clearly.",
 "i1": "Meet CV Tweak.",
 "i2": "Your smarter way to build, check, and improve your resume.",
 "d1": "Build a resume that stands out.",
 "d2": "See exactly what it's missing for the job.",
 "d3": "Turn your experience into impact.",
 "d4": "And let Spotlight Coach bring your achievements to light.",
 "t1": "Your skills. Your achievements. Your story.",
 "t2": "Presented with clarity.",
 "e1": "Don't let a weak resume speak for your potential.",
 "e2": "Build smarter. Apply with confidence.",
 "e3": "Start with CV Tweak.",
 # short-cut lines
 "s30a": "Build it, check it against the job, and turn your work into impact.",
 "s15a": "CV Tweak shows what your resume is missing, and helps you fix it.",
 "s15b": "Start free, at CV Tweak dot in.",
}
SPEED = {"h1": 1.0, "h2": 1.0, "hA": 1.02, "s15a": 1.02}
k = Kokoro("assets/tts/kokoro-v1.0.onnx", "assets/tts/voices-v1.0.bin")
out = {}
for key, txt in LINES.items():
    say = txt.replace("resume", "résumé")  # noun, not the verb "re-zoom"
    a, sr = k.create(say, voice=VOICE, speed=SPEED.get(key, 0.96), lang="en-us")
    a = np.asarray(a, np.float32)
    nz = np.where(np.abs(a) > 0.012)[0]
    a = a[max(0, nz[0] - 240): nz[-1] + 1200]
    a = resample_poly(a, 2, 1).astype(np.float32)  # 24k -> 48k
    a = a / (np.abs(a).max() + 1e-9) * 0.89
    sf.write(f"build/vo/{key}.wav", a, 48000)
    out[key] = round(len(a) / 48000, 3)
json.dump(out, open("build/vo/durations.json", "w"), indent=1)
print(out)
