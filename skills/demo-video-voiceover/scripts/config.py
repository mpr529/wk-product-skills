"""Saved defaults and per-video settings.

  python3 config.py show                           # saved defaults as JSON, and whether setup has been done
  python3 config.py summary [WORKDIR]              # the same in plain language (a video's settings if WORKDIR)
  python3 config.py set key=value [key=value ...]  # change saved defaults; values are JSON when they parse
  python3 config.py video WORKDIR [key=value ...]  # create or update WORKDIR/video.json from the defaults
"""
import json, os, sys

sys.path.insert(0, os.path.dirname(__file__))
from _ff import CONFIG, DEFAULTS, load_config

CHOICES = {
    "title_card": {"auto", "off"},
    "script_style": {"polished", "close", "concise"},
    "blur": {"ask", "always", "never"},
    "captions": {"off", "srt", "burned", "both"},
    "confirm_each_video": {True, False},
}
WORDS = {
    "title_card": {"auto": "added at the start, unless your recording already opens on a title slide", "off": "none"},
    "script_style": {"polished": "polished (your narration rewritten into clear sentences)",
                     "close": "close to your words (only mistakes and filler removed)",
                     "concise": "concise (the shortest clear version)"},
    "blur": {"ask": "I'll ask when a file picker or personal info shows on screen",
             "always": "blurred automatically", "never": "never blurred"},
    "captions": {"off": "none", "srt": "a separate subtitle file (.srt)", "burned": "shown in the video",
                 "both": "shown in the video, plus a separate subtitle file (.srt)"},
    "confirm_each_video": {True: "yes", False: "no, start right away"},
}


def parse(pairs):
    out = {}
    for p in pairs:
        k, v = p.split("=", 1)
        if k not in DEFAULTS:
            sys.exit(f"Unknown setting {k}. Known: {', '.join(DEFAULTS)}")
        try:
            v = json.loads(v)
        except json.JSONDecodeError:
            pass
        if k in CHOICES and v not in CHOICES[k]:
            sys.exit(f"{k} must be one of: {', '.join(sorted(json.dumps(c) for c in CHOICES[k]))}")
        if k == "final_speeds" and not isinstance(v, list):
            v = [v]
        out[k] = v
    return out


def summary(s):
    pace = s["fit_max"]
    lines = []
    if "home" in s:
        lines.append(f"Videos folder: {s['home']} (drop new recordings and voiceovers in {s['inbox']}/)")
    lines += [
        f"Title card: {WORDS['title_card'][s['title_card']]}",
        f"Final speed: {', '.join(f'{x:.1f}x' if x == round(x, 1) else f'{x:g}x' for x in s['final_speeds'])}",
        "Screen pacing: " + ("screens never speed up; they pause on the last frame until your line ends" if pace <= 1
                             else f"screens can play up to {pace:g}x faster so they keep up with your narration"),
        f"Script style: {WORDS['script_style'][s['script_style']]}",
        f"Privacy blur: {WORDS['blur'][s['blur']]}",
        f"Captions: {WORDS['captions'][s['captions']]}",
        f"Preview voice: {s['preview_voice']}",
    ]
    if "confirm_each_video" in s:
        lines.append(f"Show these settings before each video: {WORDS['confirm_each_video'][s['confirm_each_video']]}")
    return "\n".join(lines)


cmd, rest = sys.argv[1], sys.argv[2:]
if cmd == "show":
    print(CONFIG, "(saved)" if os.path.exists(CONFIG) else "(not saved yet: run first-time setup)")
    print(json.dumps(load_config(), indent=2))
elif cmd == "summary":
    print(summary(json.load(open(f"{rest[0]}/video.json")) if rest else load_config()))
elif cmd == "set":
    saved = json.load(open(CONFIG)) if os.path.exists(CONFIG) else {}
    saved.update(parse(rest))
    os.makedirs(os.path.dirname(CONFIG), exist_ok=True)
    json.dump(saved, open(CONFIG, "w"), indent=2)
    print(summary({**DEFAULTS, **saved}))
elif cmd == "video":
    wd = rest[0]
    path = f"{wd}/video.json"
    skip = ("home", "inbox", "confirm_each_video")
    s = json.load(open(path)) if os.path.exists(path) else {k: v for k, v in load_config().items() if k not in skip}
    s.update(parse(rest[1:]))
    os.makedirs(wd, exist_ok=True)
    json.dump(s, open(path, "w"), indent=2)
    print(summary(s))
else:
    sys.exit(__doc__)
