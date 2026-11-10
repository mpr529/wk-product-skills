"""Write the numbered script the user reads from: python3 script_txt.py WORKDIR OUT.txt"""
import os, sys

sys.path.insert(0, os.path.dirname(__file__))
from _ff import script_lines

lines = script_lines(sys.argv[1])
open(sys.argv[2], "w").write("".join(f"{i}. {t}\n\n" for i, t in enumerate(lines, 1)))
print(f"{len(lines)} lines -> {sys.argv[2]}")
