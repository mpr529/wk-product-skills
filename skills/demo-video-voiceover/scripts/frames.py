"""Grab full-size frames: python3 frames.py WORKDIR T1 [T2 ...]  -> WORKDIR/kT.png (T in source seconds)"""
import os, sys

sys.path.insert(0, os.path.dirname(__file__))
from _ff import run_ff

wd = sys.argv[1]
for t in sys.argv[2:]:
    run_ff(["-ss", t, "-i", f"{wd}/clean.mp4", "-frames:v", "1", f"{wd}/k{t}.png"])
    print(f"{wd}/k{t}.png")
