import json, os, re, shutil, subprocess, sys

CONFIG = os.path.expanduser(os.environ.get("DEMO_VIDEO_CONFIG", "~/.demo-video/preferences.json"))
DEFAULTS = {
    "home": None,
    "inbox": "Videos",
    "title_card": "auto",
    "final_speeds": [1.1],
    "fit_max": 2.5,
    "script_style": "polished",
    "blur": "ask",
    "captions": "off",
    "preview_voice": "Samantha",
    "confirm_each_video": True,
}
ROW = re.compile(r'\|\s*(\d\d):(\d\d)\s*\|[^|]*\|\s*"(.+)"\s*\|')


def load_config():
    cfg = dict(DEFAULTS)
    if os.path.exists(CONFIG):
        cfg.update(json.load(open(CONFIG)))
    return cfg


def tools_dir():
    cfg = load_config()
    base = os.environ.get("DEMO_TOOLS") or (os.path.join(cfg["home"], "tools") if cfg["home"] else "~/.cache/demo-video")
    return os.path.expanduser(base)


def ffmpeg():
    for c in (os.environ.get("FFMPEG"), f"{tools_dir()}/node_modules/ffmpeg-static/ffmpeg", shutil.which("ffmpeg")):
        if c and os.path.exists(c):
            return c
    sys.exit("ffmpeg not found. Run scripts/setup.sh, or set FFMPEG.")


def font():
    for f in ("/System/Library/Fonts/HelveticaNeue.ttc", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
        if os.path.exists(f):
            return f
    sys.exit("No font found for the title card.")


def run_ff(args):
    r = subprocess.run([ffmpeg(), "-y", "-loglevel", "error", *args], capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr[-3000:])


def duration(path):
    err = subprocess.run([ffmpeg(), "-i", path], capture_output=True, text=True).stderr
    h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", err).groups()
    return int(h) * 3600 + int(m) * 60 + float(s)


def read_intro(path):
    if not path or not os.path.exists(path):
        return {}
    return dict(l.rstrip("\n").split("=", 1) for l in open(path) if "=" in l)


def script_rows(path):
    """(edit seconds, narration) for each row of voiceover.md."""
    return [(int(m[1]) * 60 + int(m[2]), m[3]) for l in open(path) if (m := ROW.match(l))]


def script_lines(workdir):
    """Spoken lines in recording order: the intro narration (if there is a title card), then voiceover.md rows."""
    intro = read_intro(f"{workdir}/intro.txt")
    return ([intro["narration"]] if intro else []) + [t for _, t in script_rows(f"{workdir}/voiceover.md")]
