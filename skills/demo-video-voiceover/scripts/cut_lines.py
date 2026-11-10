"""Cut a recorded voiceover into script lines using Whisper word timings.

  python3 cut_lines.py WORKDIR [LINE=ANCHOR ...] [--end LINE=WORD@LO-HI ...]

Needs WORKDIR/vo.json (transcribe.py output for the voiceover). Line 1 is the intro narration when there is
a title card. Each line is found by its first three words, searched in order; writes WORKDIR/boundaries.txt
and prints each line's time range and words so you can check them.

  LINE=ANCHOR        find that line by a different opening phrase. Use it to skip a flubbed take (anchor on
                     words only the good take has) or when Whisper splits a token ("three-dot", "2,500").
  --end LINE=WORD@LO-HI  end that line at WORD spoken between LO and HI seconds, which drops a flubbed take
                     that would otherwise run on into the end of the previous line.
"""
import json, os, re, sys

sys.path.insert(0, os.path.dirname(__file__))
from _ff import script_lines

wd, args = sys.argv[1], sys.argv[2:]
overrides, ends = {}, {}
while args:
    x = args.pop(0)
    if x == "--end":
        k, v = args.pop(0).split("=", 1)
        word, rng = v.split("@")
        lo, hi = map(float, rng.split("-"))
        ends[int(k)] = (word, lo, hi)
    else:
        k, v = x.split("=", 1)
        overrides[int(k)] = v

norm = lambda t: re.sub(r"[^a-z0-9']", "", t.lower())
words = [{"w": x["word"].strip(), "s": x["start"], "e": x["end"]} for s in json.load(open(f"{wd}/vo.json")) for x in s["words"]]
toks = [norm(w["w"]) for w in words]
lines = script_lines(wd)
anchors = [overrides.get(i, " ".join(t.split()[:3])) for i, t in enumerate(lines, 1)]

idx, pos = [], 0
for n_, phrase in enumerate(anchors, 1):
    ph = [norm(x) for x in phrase.split()]
    for i in range(pos, len(toks) - len(ph) + 1):
        if toks[i:i + len(ph)] == ph:
            idx.append(i)
            pos = i + len(ph)
            break
    else:
        sys.exit(f"Line {n_}: could not find '{phrase}' after {words[pos]['s'] if pos < len(words) else 'the end'}s. "
                 f"Pass {n_}=<opening words as transcribed>.")

b = []
for k, i in enumerate(idx):
    end_i = (idx[k + 1] - 1) if k + 1 < len(idx) else len(words) - 1
    b.append([max(0, words[i]["s"] - 0.12), words[end_i]["e"] + 0.25])
for k, (word, lo, hi) in ends.items():
    hit = [x for x in words if norm(x["w"]) == norm(word) and lo <= x["s"] <= hi]
    if not hit:
        sys.exit(f"--end {k}: no '{word}' between {lo}s and {hi}s")
    b[k - 1][1] = hit[0]["e"] + 0.25

open(f"{wd}/boundaries.txt", "w").write("".join(f"{s:.3f} {e:.3f}\n" for s, e in b))
for i, (s, e) in enumerate(b, 1):
    print(f"{i:2d} {s:6.2f}-{e:6.2f}", " ".join(x["w"] for x in words if s <= x["s"] < e))
