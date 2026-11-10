"""Blur screen regions during time ranges (for example, a file picker showing personal folders).

  python3 blur.py IN.mp4 OUT.mp4 --region X,Y,W,H [--region ...] --during A-B [--during ...]

Coordinates are in the 1920x1080 frame; times are seconds in IN.mp4. Each range is padded by 0.2 s.
"""
import argparse, os, sys

sys.path.insert(0, os.path.dirname(__file__))
from _ff import run_ff

p = argparse.ArgumentParser()
p.add_argument("src")
p.add_argument("out")
p.add_argument("--region", action="append", required=True)
p.add_argument("--during", action="append", required=True)
p.add_argument("--pad", type=float, default=0.2)
a = p.parse_args()

if os.path.abspath(a.src) == os.path.abspath(a.out):
    sys.exit("Write to a new file, then replace the original.")
regions = [tuple(map(int, r.split(","))) for r in a.region]
en = "+".join(f"between(t,{float(s) - a.pad:.2f},{float(e) + a.pad:.2f})" for s, e in (d.split("-") for d in a.during))
n = len(regions)
g = f"[0:v]split={n + 1}[base]" + "".join(f"[r{i}]" for i in range(n)) + ";"
g += "".join(f"[r{i}]crop={w}:{h}:{x}:{y},boxblur=18:3[b{i}];" for i, (x, y, w, h) in enumerate(regions))
prev = "base"
for i, (x, y, _, _) in enumerate(regions):
    nxt = "out" if i == n - 1 else f"o{i}"
    g += f"[{prev}][b{i}]overlay={x}:{y}:enable='{en}'[{nxt}]" + (";" if nxt != "out" else "")
    prev = nxt
run_ff(["-i", a.src, "-filter_complex", g, "-map", "[out]", "-c:v", "libx264", "-crf", "18", "-preset", "medium",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", a.out])
print(a.out)
