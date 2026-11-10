# Reference

## Requirements

- macOS (`say` for previews, Helvetica Neue for the title card), with Cursor or Claude Code.
- ffmpeg: uses one already on PATH (for example from `brew install ffmpeg`). Otherwise `setup.sh` installs `ffmpeg-static` with npm. If npm blocks its download step, fall back to Homebrew.
- Python 3.10+: `setup.sh` creates a venv with `faster-whisper`.
- Network access on first use: npm and pip packages, plus the Whisper models (`small.en`, `base.en`), which download from Hugging Face the first time they run.
- `setup.sh` installs into `<home>/tools` (or `$DEMO_TOOLS`). Keep tools and work folders out of `/tmp`; macOS clears it.
- Saved preferences: `~/.demo-video/preferences.json`. Each video's settings: `<home>/work/<slug>/video.json`.

## Files

```
<home>/
  <inbox>/                         new recordings and voiceovers from the user
  <slug>-edit.mp4                  trimmed or cut recording (video only)
  <slug>-timing-preview.mp4        synthetic-voice preview
  <slug>-voiceover-script.txt      numbered lines for the user to read
  <slug>-voiceover-recorded.mp4    mix at 1.0x (+ .timeline.json for captions)
  <slug>-voiceover-recorded-1.1x.mp4   final (+ .srt or -captions.mp4 when captions are on)
  work/<slug>/                     clean.mp4, audio.wav, transcript.json, sheets/, kNN.png,
                                   video.json, intro.txt, voiceover.md, vo.json, boundaries.txt
```

## voiceover.md

```
| Time  | On screen        | Narration |
| ----- | ---------------- | --------- |
| 00:00 | WData, new query | "Here I'm in the WData experience, and I'm going to create a new query." |
| 00:13 | New source, Admin | "Choose New source, then Admin. Under Admin, there's a new option called Business Data." |
```

- `Time` is edit-time mm:ss where that screen starts. The first row always starts at 00:00, and the last runs to the end of the edit.
- Narration must be in double quotes on one line, with no `|` inside.
- `intro.txt`:
  ```
  title=Querying entities
  subtitle=WData
  narration=In this video, I'll show you how to query entity data using WData queries.
  ```

## How the mix fits voice to screens

For each window: `need = 0.3 + speech + 0.5` seconds.
- If the window is longer than `need`, it plays faster, up to `fit_max`.
- If it's still longer at `fit_max`, the narration ends early and the rest is silent. `build.py` flags gaps over 2 s.
- If the window is shorter than `need`, its last frame is held until the line finishes.
- The last window always holds at least 1.5 s.

Fix flagged silent gaps by lengthening the line. Fix long holds by shortening the line, or by moving the next row's time later.

## Speed and captions

- Final speeds apply to video and voice together (`setpts` and `atempo`), so the voice pitch is unchanged.
- Speeds from 0.5 to 2.0 work.
- Captions use the script text, not Whisper's, split at sentence and comma breaks into cues of at most two lines of about 42 characters.

## Picking blur regions

1. Grab a frame during the picker: `frames.py WORKDIR <t>`.
2. Read the frame and estimate rectangles in 1920x1080 coordinates. The frame image may be shown scaled; multiply by `1920 / shown width`.
3. Cover only what's personal (sidebar folders, unrelated file names), not the files being demonstrated.
4. `--during` times are in the edit file. Find them on the edit, or convert from source times with the same `--keep` ranges.
5. Check a blurred frame before mixing.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `No such file` for a screen recording | The name has a narrow no-break space (U+202F). Use a glob. |
| `cut_lines.py`: "could not find" | Whisper heard the opening differently (hyphenated words, numbers, product names). Pass `N=<words as transcribed>` using `vo.json` or the printed transcript. |
| A line's words include the previous line's retake | Add `--end` to the previous line, ending it at its last good word. |
| Anchor matches too early | The opening words also occur in the previous line. Use a longer, more distinctive anchor. |
| `boundaries.txt has N lines but the script has M` | The script changed after cutting. Re-run `cut_lines.py`. |
| Title text shrinks | The title is over 26 characters. Shorten it and move detail to the subtitle. |
