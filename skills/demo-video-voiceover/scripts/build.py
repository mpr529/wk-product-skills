"""Mix narration into the edited demo video, one script line per screen window.

  python3 build.py WORKDIR EDIT.mp4 OUT.mp4 --say Samantha [--fit-max 2.5]        # timing preview
  python3 build.py WORKDIR EDIT.mp4 OUT.mp4 --recording VOICE.m4a [--fit-max 2.5] # uses WORKDIR/boundaries.txt

Reads WORKDIR/voiceover.md and, if present, WORKDIR/intro.txt (title card). Each screen window runs from its
row's mm:ss to the next row's. When the narration is shorter than the window, the window is sped up (at most
--fit-max); when it is longer, the window's last frame is held. Also writes OUT.timeline.json for captions.
"""
import argparse, json, os, subprocess, sys, tempfile

sys.path.insert(0, os.path.dirname(__file__))
from _ff import duration, font, read_intro, run_ff, script_rows

LEAD, TAIL, CARD_MIN, FADE = 0.3, 0.5, 4.0, 0.4
VOICE_CLEANUP = "highpass=f=80,afftdn=nf=-35,acompressor=threshold=-20dB:ratio=3:attack=5:release=100"

p = argparse.ArgumentParser()
p.add_argument("workdir")
p.add_argument("video")
p.add_argument("out")
g = p.add_mutually_exclusive_group(required=True)
g.add_argument("--say")
g.add_argument("--recording")
p.add_argument("--rate", default="180")
p.add_argument("--fit-max", type=float, default=2.5)
a = p.parse_args()

segs = script_rows(f"{a.workdir}/voiceover.md")
intro = read_intro(f"{a.workdir}/intro.txt")
lines = ([intro["narration"]] if intro else []) + [t for _, t in segs]
n = len(lines)
tmp = tempfile.mkdtemp()

clips = []
if a.recording:
    iv = [tuple(map(float, l.split())) for l in open(f"{a.workdir}/boundaries.txt") if l.strip()]
    if len(iv) != n:
        sys.exit(f"boundaries.txt has {len(iv)} lines but the script has {n}. Re-run cut_lines.py.")
    for i, (s, e) in enumerate(iv):
        clip = f"{tmp}/rec{i:02d}.wav"
        run_ff(["-ss", f"{s:.3f}", "-to", f"{e:.3f}", "-i", a.recording,
                "-af", VOICE_CLEANUP + ",afade=t=in:d=0.05", "-ar", "48000", "-ac", "2", clip])
        clips.append(clip)
else:
    for i, text in enumerate(lines):
        clip = f"{tmp}/say{i:02d}.aiff"
        subprocess.run(["say", "-v", a.say, "-r", a.rate, "-o", clip, text], check=True)
        clips.append(clip)

vlen = duration(a.video)
windows = [(0.0 if i == 0 else t, segs[i + 1][0] if i + 1 < len(segs) else vlen) for i, (t, _) in enumerate(segs)]


def esc(s):
    return s.replace("\\", "\\\\").replace("'", "\u2019").replace(":", "\\:").replace("%", "\\%")


vf, af, timeline, out_t = [], [], [], 0.0
demo_clips = clips
if intro:
    d = duration(clips[0])
    card = max(CARD_MIN, LEAD + d + TAIL + 0.3)
    title = intro["title"]
    vf.append(
        f"color=c=white:s=1920x1080:r=30:d={card:.3f},"
        f"drawbox=x=760:y=585:w=400:h=6:color=0x0F5BD8:t=fill,"
        f"drawtext=fontfile={font()}:text='{esc(title)}':fontsize={88 if len(title) <= 26 else 72}:fontcolor=0x1F2937:x=(w-text_w)/2:y=420,"
        f"drawtext=fontfile={font()}:text='{esc(intro.get('subtitle', ''))}':fontsize=44:fontcolor=0x4B5563:x=(w-text_w)/2:y=630,"
        f"fade=t=in:st=0:d={FADE},fade=t=out:st={card - FADE:.3f}:d={FADE},format=yuv420p[vintro]")
    af.append(f"[1:a]aformat=channel_layouts=stereo,adelay={int(LEAD * 1000)}|{int(LEAD * 1000)}[a0]")
    timeline.append({"start": LEAD, "end": LEAD + d, "text": lines[0]})
    print(f" 1 title card {card:4.1f}s  speech {d:5.2f}s")
    out_t, demo_clips = card, clips[1:]

off = 1 if intro else 0
for j, (clip, (ws, we)) in enumerate(zip(demo_clips, windows)):
    i = j + off
    d = duration(clip)
    win = we - ws
    need = LEAD + d + TAIL
    speed = min(a.fit_max, win / need) if win > need else 1.0
    shown = win / speed
    hold = max(0.0, need - shown)
    if j == len(segs) - 1:
        hold = max(hold, 1.5)
    fade_in = f",fade=t=in:st=0:d={FADE}" if intro and j == 0 else ""
    vf.append(f"[0:v]trim=start={ws:.3f}:end={we:.3f},setpts=(PTS-STARTPTS)/{speed:.4f},fps=30,"
              f"tpad=stop_mode=clone:stop_duration={hold:.3f},format=yuv420p{fade_in}[v{i}]")
    ms = int((out_t + LEAD) * 1000)
    af.append(f"[{i + 1}:a]aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{i}]")
    timeline.append({"start": out_t + LEAD, "end": out_t + LEAD + d, "text": lines[i]})
    silent = shown + hold - need
    flag = "  <- silent gap, consider a longer line" if speed >= a.fit_max and silent > 2 else ""
    print(f"{i + 1:2d} screen {ws:5.1f}-{we:5.1f}s  speech {d:5.2f}s  speed {speed:4.2f}x  hold {hold:4.2f}s{flag}")
    out_t += shown + hold

vlabels = (["[vintro]"] if intro else []) + [f"[v{i}]" for i in range(off, n)]
graph = ";".join(vf + af + [
    "".join(vlabels) + f"concat=n={n}:v=1:a=0[vout]",
    "".join(f"[a{i}]" for i in range(n)) + f"amix=inputs={n}:normalize=0,loudnorm=I=-16:TP=-1.5,aresample=48000,apad[aout]",
])
run_ff(["-i", a.video, *sum([["-i", c] for c in clips], []), "-filter_complex", graph, "-map", "[vout]", "-map", "[aout]",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "medium", "-r", "30",
        "-c:a", "aac", "-b:a", "192k", "-t", f"{out_t:.2f}", "-movflags", "+faststart", a.out])
json.dump(timeline, open(a.out.rsplit(".", 1)[0] + ".timeline.json", "w"), indent=1)
print(f"original {vlen:.1f}s -> final {out_t:.1f}s: {a.out}")
