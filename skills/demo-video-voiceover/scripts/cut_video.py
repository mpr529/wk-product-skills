"""Cut pauses and mistakes out of clean.mp4 (video only).

  python3 cut_video.py WORKDIR OUT.mp4 --keep 0-187.5 200.5-877 1098-1110@4 ...
      [--map script_src.md]

Each --keep range is source seconds, optionally @speed (speed up a slow stretch). Without cuts, pass one
range such as 0-159.5 to trim the end.
--map converts a draft script whose first column is source seconds (| 123.4 | screen | "text" |)
into WORKDIR/voiceover.md with edit-time mm:ss.
"""
import argparse, os, re, sys

sys.path.insert(0, os.path.dirname(__file__))
from _ff import run_ff

p = argparse.ArgumentParser()
p.add_argument("workdir")
p.add_argument("out")
p.add_argument("--keep", nargs="+", required=True)
p.add_argument("--map")
a = p.parse_args()

edl = []
for k in a.keep:
    rng, _, sp = k.partition("@")
    s, e = map(float, rng.split("-"))
    edl.append((s, e, float(sp or 1)))


def to_edit(t):
    cum = 0.0
    for s, e, sp in edl:
        if t < s:
            return cum
        if t < e:
            return cum + (t - s) / sp
        cum += (e - s) / sp
    return cum


if a.map:
    rows = [(to_edit(float(m[1])), m[2].strip(), m[3]) for l in open(a.map)
            if (m := re.match(r"\|\s*([\d.]+)\s*\|([^|]*)\|\s*(\".+\")\s*\|", l))]
    with open(f"{a.workdir}/voiceover.md", "w") as f:
        f.write("| Time | On screen | Narration |\n| --- | --- | --- |\n")
        f.writelines(f"| {int(t // 60):02d}:{int(t % 60):02d} | {sc} | {tx} |\n" for t, sc, tx in rows)
    print(f"wrote {a.workdir}/voiceover.md ({len(rows)} rows)")

parts = [f"[0:v]trim=start={s}:end={e},setpts=(PTS-STARTPTS)/{sp},fps=30[v{i}]" for i, (s, e, sp) in enumerate(edl)]
graph = ";".join(parts) + ";" + "".join(f"[v{i}]" for i in range(len(edl))) + f"concat=n={len(edl)}:v=1:a=0[out]"
run_ff(["-i", f"{a.workdir}/clean.mp4", "-filter_complex", graph, "-map", "[out]", "-c:v", "libx264", "-crf", "18",
        "-preset", "medium", "-pix_fmt", "yuv420p", "-movflags", "+faststart", a.out])
print(f"edit length {to_edit(1e9):.1f}s -> {a.out}")
