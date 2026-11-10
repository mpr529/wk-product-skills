"""Make the final versions of a mixed video: speed changes, captions, and a check transcript.

  python3 finalize.py MIX.mp4 --speeds 1.1 [1.0 ...] [--captions off|srt|burned|both] [--no-verify]

For each speed writes MIX-<speed>x.mp4 (1.0 keeps MIX.mp4 unless captions are burned in). Captions use the
script text and timings from MIX.timeline.json (written by build.py): "srt" writes a matching .srt beside
each video, "burned" draws them into the picture, "both" does both. Verification re-transcribes each output
with Whisper base.en so you can check every line is there and no retake survived.
"""
import argparse, json, os, re, subprocess, sys

sys.path.insert(0, os.path.dirname(__file__))
from _ff import duration, run_ff, tools_dir

p = argparse.ArgumentParser()
p.add_argument("mix")
p.add_argument("--speeds", nargs="+", type=float, default=[1.1])
p.add_argument("--captions", default="off", choices=["off", "srt", "burned", "both"])
p.add_argument("--no-verify", action="store_true")
a = p.parse_args()

stem = a.mix.rsplit(".", 1)[0]
timeline = json.load(open(stem + ".timeline.json")) if a.captions != "off" else []


def chunks(text, limit=84):
    """Split a line into caption-sized pieces: sentences first, then near-equal parts at commas or spaces."""
    out = []
    for sent in re.split(r"(?<=[.!?:])\s+", text):
        while len(sent) > limit:
            target = len(sent) / -(-len(sent) // limit)
            spaces = [i for i, c in enumerate(sent) if c == " " and i <= limit]
            cut = min(spaces, key=lambda i: abs(i - target) - (8 if sent[i - 1] == "," else 0))
            out.append(sent[:cut].strip())
            sent = sent[cut:].strip()
        if sent:
            out.append(sent)
    return out


def wrap(s, width=42):
    if len(s) <= width:
        return s
    mid = s.rfind(" ", 0, len(s) // 2 + 6)
    return s[:mid] + "\n" + s[mid + 1:]


def ts(t):
    return f"{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{int(t % 60):02d},{int(t % 1 * 1000):03d}"


def write_srt(path, speed):
    cues = []
    for item in timeline:
        parts = chunks(item["text"])
        total = sum(len(x) for x in parts)
        t = item["start"]
        for x in parts:
            d = (item["end"] - item["start"]) * len(x) / total
            cues.append((t / speed, (t + d) / speed, wrap(x)))
            t += d
    with open(path, "w") as f:
        for i, (s, e, x) in enumerate(cues, 1):
            f.write(f"{i}\n{ts(s)} --> {ts(e)}\n{x}\n\n")


outputs = []
for sp in a.speeds:
    out = a.mix if sp == 1.0 else f"{stem}-{sp:g}x.mp4"
    burn = a.captions in ("burned", "both")
    srt = out.rsplit(".", 1)[0] + ".srt"
    if a.captions != "off":
        write_srt(srt, sp)
    if burn:
        out = out.rsplit(".", 1)[0] + "-captions.mp4"
    if sp != 1.0 or burn:
        style = "FontName=Helvetica Neue,FontSize=12,PrimaryColour=&H00FFFFFF,BackColour=&H99000000,BorderStyle=4,Outline=0,MarginV=40"
        sub = f",subtitles='{srt}':force_style='{style}'" if burn else ""
        run_ff(["-i", a.mix, "-filter_complex", f"[0:v]setpts=PTS/{sp},fps=30{sub}[v];[0:a]atempo={sp}[a]",
                "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out])
    if a.captions == "burned":
        os.remove(srt)
    d = duration(out)
    print(f"{sp:g}x  {int(d // 60)}:{d % 60:04.1f}  {out}" + (f"  (+ {os.path.basename(srt)})" if a.captions in ("srt", "both") else ""))
    outputs.append(out)
    sys.stdout.flush()

if not a.no_verify:
    py = f"{tools_dir()}/venv/bin/python"
    here = os.path.dirname(__file__)
    for out in outputs:
        print(f"\n--- {os.path.basename(out)}", flush=True)
        subprocess.run([py, f"{here}/transcribe.py", out, "-", "--model", "base.en"], stderr=subprocess.DEVNULL)
