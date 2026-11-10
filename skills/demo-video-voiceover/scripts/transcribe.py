"""Transcribe with word timings. Run with the tools venv python:

  <tools>/venv/bin/python transcribe.py IN.(wav|mp4|m4a) OUT.json [--model small.en]

Prints [m:ss.s-m:ss.s] text per segment. OUT.json is [{start, end, text, words: [{start, end, word}]}].
Pass - as OUT.json to only print (use --model base.en for a quick check of a finished video).
"""
import argparse, json, os, sys, tempfile

sys.path.insert(0, os.path.dirname(__file__))
from _ff import run_ff
from faster_whisper import WhisperModel

p = argparse.ArgumentParser()
p.add_argument("src")
p.add_argument("out")
p.add_argument("--model", default="small.en")
a = p.parse_args()

wav = a.src
if not a.src.endswith(".wav"):
    wav = os.path.join(tempfile.mkdtemp(), "audio.wav")
    run_ff(["-i", a.src, "-vn", "-ac", "1", "-ar", "16000", wav])

segs, _ = WhisperModel(a.model, compute_type="int8").transcribe(wav, word_timestamps=True, vad_filter=True)
res = []
for s in segs:
    print(f"[{int(s.start // 60)}:{s.start % 60:04.1f}-{int(s.end // 60)}:{s.end % 60:04.1f}] {s.text.strip()}", flush=True)
    res.append({"start": s.start, "end": s.end, "text": s.text.strip(),
                "words": [{"start": w.start, "end": w.end, "word": w.word} for w in s.words]})
if a.out != "-":
    json.dump(res, open(a.out, "w"))
