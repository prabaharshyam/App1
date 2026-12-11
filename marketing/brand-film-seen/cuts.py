"""Edit decision list for every deliverable. Scenes are parameterised by duration; VO times are cut-relative."""
import json
def seq(*parts):
    out, t = [], 0.0
    for name, d in parts:
        out.append({"scene": name, "t0": round(t, 3), "d": d}); t += d
    return out, round(t, 3)

CUTS = {}
s, T = seq(("hookH", 5.0), ("problem", 8.0), ("intro", 6.0), ("build", 4.3), ("ats", 4.3), ("rewrite", 4.2), ("coach", 4.4), ("transform", 10.8), ("end", 13.0))
CUTS["hero60"] = {"dur": T, "scenes": s, "vo": [["h1", .2], ["h2", 3.0], ["p1", 6.0], ["p2", 9.05], ["i1", 13.9], ["i2", 15.55],
    ["d1", 19.3], ["d2", 23.55], ["d3", 27.9], ["d4", 32.0], ["t1", 37.4], ["t2", 40.4], ["e1", 47.5], ["e2", 51.3], ["e3", 54.4]]}

HOOKVO = {"hookH": [["h2", .35]], "hookA": [["hA", .25]], "hookB": [["hB", .3]], "hookC": [["hC", .3]]}
for h in ["hookH", "hookA", "hookB", "hookC"]:
    tag = h[-1]
    s, T = seq((h, 4.2), ("intro", 2.8), ("build", 3.0), ("ats", 3.5), ("rewrite", 3.3), ("coach", 3.6), ("transform", 3.6), ("end", 6.0))
    CUTS[f"cut30_{tag}"] = {"dur": T, "scenes": s, "vo": HOOKVO[h] + [["i1", 4.45], ["d1", 7.1], ["d2", 10.15], ["d3", 13.65], ["d4", 16.95], ["t1", 20.7], ["e2", 24.35], ["e3", 27.1]]}
    s, T = seq((h, 4.0), ("intro", 1.6), ("ats", 3.2), ("coach", 2.2), ("end", 4.0))
    CUTS[f"cut15_{tag}"] = {"dur": T, "scenes": s, "vo": HOOKVO[h] + [["s15a", 4.15], ["s15b", 11.45]]}

# Instagram Reel, 25 s, vertical only: snappy, music-forward, long end card
s, T = seq(("hookH", 3.6), ("intro", 2.2), ("build", 2.6), ("ats", 3.2), ("rewrite", 3.0), ("coach", 3.2), ("end", 7.2))
CUTS["reel25"] = {"dur": T, "scenes": s, "vo": [["h2", .3], ["i1", 3.85], ["d1", 5.95], ["d2", 8.6], ["d3", 11.8], ["d4", 14.75], ["e2", 18.5], ["e3", 21.1]]}

for k, c in CUTS.items(): assert abs(c["dur"] - (60 if k == "hero60" else 25 if k == "reel25" else 30 if "30" in k else 15)) < 1e-6, (k, c["dur"])
json.dump(CUTS, open("cuts.json", "w"), indent=1)
open("cuts.js", "w").write("window.CUTS=" + json.dumps(CUTS) + ";window.RECTS=" + open("ui/rects.json").read() + ";")
dur = json.load(open("build/vo/durations.json"))
for k, c in CUTS.items():  # no overlapping VO, nothing past the end
    vo = sorted(c["vo"], key=lambda x: x[1])
    for (a, ta), (b, tb) in zip(vo, vo[1:]):
        if ta + dur[a] + .12 > tb: print("OVERLAP", k, a, b, round(ta + dur[a] - tb, 2))
    last = vo[-1]; assert last[1] + dur[last[0]] < c["dur"] - .5, (k, last)
print({k: v["dur"] for k, v in CUTS.items()})
