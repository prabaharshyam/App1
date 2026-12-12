# Campaign film: "Your CV deserves to be seen."

Source for the CV Tweak brand film (60 s hero + 30 s / 15 s cuts × 4 hooks, 16:9 and 9:16, native 4K).
Creative rationale, storyboard, VO script and QC are in `PRODUCTION_BIBLE.md`.
Rendered videos are not stored in git (too large); rebuild them with the steps below.

## Rebuild (Linux, Node 20+, Python 3.11+, ffmpeg 6, Playwright Chromium)

From this folder:

```bash
pip install skia-python kokoro-onnx soundfile scipy numpy
mkdir -p assets/fonts assets/tts ui build/vo build/seg && cp ../../app/fonts/*.woff2 assets/fonts/
curl -sSL -o assets/tts/kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -sSL -o assets/tts/voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
(cd ../.. && npm ci && npx next build && npx next start -p 3100 &)   # the real site, locally
node capture.js            # real UI screens with sample data -> ui/
python3 narration.py       # guide VO (replace with the human recording, same file names)
python3 cuts.py            # edit plan for every cut
./render_all.sh            # 4K frames -> build/seg (about 40 min on 4 cores)
for c in hero60 cut30_H cut30_A cut30_B cut30_C cut15_H cut15_A cut15_B cut15_C; do python3 audio.py $c; done
python3 assemble.py        # out/*.mp4 masters, out/preview/*_1080p.mp4, out/captions/*.srt
python3 verify_audio.py out/*.mp4   # audio audible every second, A/V lengths match, clean decode
```

Preview any moment without rendering video:
`node render.js stills hero60 l 1 12.5` (orientation `l` or `v`, scale, then times in seconds).
