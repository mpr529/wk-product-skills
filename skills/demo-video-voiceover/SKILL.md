---
name: demo-video-voiceover
description: Turns a rough screen recording with a scratch voiceover into a polished narrated demo video. It cuts pauses and mistakes, writes a clean script, makes a synthetic-voice timing preview, then mixes in the user's recorded voiceover (dropping retakes), syncs each line to its screen, and exports final speed versions with optional title card, captions and privacy blur. Use when the user has a new demo or screen recording to process, says their voiceover is ready, or wants to change their demo video defaults.
---

# Demo video voiceover

## When This Skill Activates

Use this skill when someone:
- has a rough screen recording of a product demo, with or without a scratch voiceover, and wants it turned into a narrated video;
- says the voiceover for a video in progress is ready;
- wants to see or change their demo video defaults (title card, speed, captions, and so on).

It works in Cursor and Claude Code on a Mac, because it runs local tools: ffmpeg, Whisper transcription, and the macOS `say` voice. It doesn't work in chat-only tools such as Gemini or ChatGPT.

## How it works

Two sessions per video, with the user recording their voice in between:

1. **New recording**: trim it, write the script, make a timing preview.
2. **Voiceover ready**: cut the take into lines, mix, export the finals, verify.

`S` below is this skill's `scripts/` folder. `PY` is `<tools>/venv/bin/python` (printed by `setup.sh`).

When this skill says to ask the user something with options, use your structured question tool if you have one (AskQuestion in Cursor, AskUserQuestion in Claude Code). Otherwise, ask in chat as a short numbered list.

## Settings

Saved defaults live in `~/.demo-video/preferences.json`, on the user's computer only.
- `python3 S/config.py show` prints them as JSON and says whether setup has been done.
- `python3 S/config.py summary` prints them in plain language. When talking to the user, use the plain-language version, never key names.

| Key | Default | Choices |
|---|---|---|
| `home` | none | Folder with the user's videos |
| `inbox` | `Videos` | Subfolder of `home` where new recordings and voiceovers are dropped |
| `title_card` | `auto` | `auto` (add one unless the recording opens on a title slide), `off` |
| `final_speeds` | `[1.1]` | Any list, for example `[1.0, 1.1]` or `[0.9]` |
| `fit_max` | `2.5` | How much a screen may speed up to keep up with the narration. `1.0` never speeds up, only holds frames |
| `script_style` | `polished` | `polished`, `close`, `concise` |
| `blur` | `ask` | `ask`, `always`, `never` |
| `captions` | `off` | `off`, `srt`, `burned`, `both` |
| `preview_voice` | `Samantha` | Any macOS `say` voice |
| `confirm_each_video` | `true` | Show the settings and allow one-video changes before starting each new video |

**First-time setup**: when `config.py show` says "not saved yet", stop before any video work and follow [first-run.md](first-run.md). It asks the user each question with context on what the setting does. Then continue with the request.

**Changing defaults** ("change my demo video defaults"):
1. Show `config.py summary`.
2. Ask which settings to change, using the questions and context in [first-run.md](first-run.md), but only for those settings.
3. Save with `config.py set`.

**Before each new video**: if `confirm_each_video` is true, show `config.py summary` and ask: "Use these settings for this video?" with the options "Yes, go ahead" and "Change something for this video". For changes, ask only about the settings they pick, then apply them as per-video overrides. Skip this in session 2 (voiceover ready), because that video's settings are already set.

**Per-video overrides**: when the user asks in the request or in the check above ("make this one 1.2x", "no title card"):
- Record the override in that video's settings: `python3 S/config.py video WORKDIR final_speeds=[1.2]`.
- Don't change the saved defaults unless they ask.

Otherwise, ask mid-workflow only about something new:
- A file picker or personal info on screen, when `blur` is `ask`.
- A recording that already has a title slide, when `title_card` is `auto`.

## Session 1: new recording

```
- [ ] 1. Setup, settings check, find the recording
- [ ] 2. Prep: normalize, contact sheets, transcript
- [ ] 3. Read the screens
- [ ] 4. Cut and write the script
- [ ] 5. Preview and script file
```

**1. Setup.**
- Run `python3 S/config.py show`. If setup hasn't been done, do first-time setup now.
- Run `bash S/setup.sh` (safe to re-run).
- Find the newest video in `<home>/<inbox>`. macOS screen recording names contain a narrow no-break space before "PM", so use a glob (`ls -t "<inbox>"/*.mov | head -1`), not a typed name.
- Choose a short slug (`metrics`, `wdata-entity-query`). WORKDIR is `<home>/work/<slug>`.
- Run `python3 S/config.py video WORKDIR`, adding any overrides from the request, to save this video's settings.
- If `confirm_each_video` is true, show the printed summary and run the settings check described in Settings.

**2. Prep.** `bash S/prep.sh SOURCE WORKDIR`. This prints the rough narration with timestamps.

**3. Read the screens.** Read every `WORKDIR/sheets/sNN.png` (labels are source seconds). Then grab full-size frames where you need exact UI labels: `python3 S/frames.py WORKDIR 24 36 82`. Note the last frame before the macOS toolbar or stop button appears, and any file picker or personal info on screen.

**4. Cut and write the script.**
- Pauses or mistakes on screen: `python3 S/cut_video.py WORKDIR <home>/<slug>-edit.mp4 --keep 0-187.5 200.5-877 ...` (add `@4` to a range to speed up a slow stretch). If nothing needs cutting, keep one range to trim the end.
- With cuts, write the draft script in source seconds (`| 123.4 | screen | "text" |`) and pass `--map draft.md` to produce `voiceover.md` in edit time. Without cuts, write `WORKDIR/voiceover.md` directly. Format is in [reference.md](reference.md).
- Title card: write `WORKDIR/intro.txt` (`title=`, `subtitle=`, `narration=`) unless `title_card` is off or the recording opens on its own title slide.
- Blur: if needed (per `blur`), `python3 S/blur.py EDIT.mp4 EDIT-blurred.mp4 --region X,Y,W,H --during A-B`, then replace the edit with the blurred file.

Script rules:
- Follow the user's narration order and meaning, and apply `script_style`.
- Each row starts when its screen appears. Use the exact on-screen labels you verified in frames.
- Don't narrate anything the recording doesn't show (for example, a step the user skipped). Mention it to the user instead.
- Keep the title under 27 characters (longer titles shrink).

**5. Preview.**
```
python3 S/build.py WORKDIR <home>/<slug>-edit.mp4 <home>/<slug>-timing-preview.mp4 --say <preview_voice> --fit-max <fit_max>
python3 S/script_txt.py WORKDIR <home>/<slug>-voiceover-script.txt
```
If any line prints "silent gap", lengthen that line with something true about the screen, then re-run. Tell the user:
- where the files are;
- what you changed from their narration;
- to record the numbered script into `<inbox>`;
- that if they flub a line, they should say so ("I'll reread that") and read it again.

## Session 2: voiceover ready

**1. Sync the script.** Find the newest audio file in `<inbox>`. The user may have edited `<slug>-voiceover-script.txt`: compare it with `script_lines` (intro narration plus `voiceover.md`) and copy any edits back into `intro.txt` and `voiceover.md`.

**2. Transcribe and cut.** `PY S/transcribe.py VOICE.m4a WORKDIR/vo.json`, then `python3 S/cut_lines.py WORKDIR`. Look for retakes ("sorry", "let me reread", a repeated sentence) and confirm each line printed contains only its own words. Fix retakes by anchoring the line on the good take and ending the previous line before the flub:
```
python3 S/cut_lines.py WORKDIR "7=All the fields are listed and" --end "6=query@31-34"
```
Line numbers count the intro narration as line 1.

**3. Mix and finalize.**
```
python3 S/build.py WORKDIR <home>/<slug>-edit.mp4 <home>/<slug>-voiceover-recorded.mp4 --recording VOICE.m4a --fit-max <fit_max>
python3 S/finalize.py <home>/<slug>-voiceover-recorded.mp4 --speeds <final_speeds> --captions <captions>
```
Read the verification transcript: every script line should appear in order, nothing should be cut off, and no retake should remain.

**4. Report.** Lead with the final file and its length. Then say which retakes were dropped, which of the user's edits were applied, and whether any screens hold frozen.

## Common Pitfalls

- **Narrating from the rough transcript alone.** The user's scratch narration often names things loosely. Check frames for the exact labels before writing a line.
- **Describing steps the recording doesn't show.** If the user mentions a step that isn't on screen (a recalculation, a save), either leave it out or phrase it as what the user would do. Tell them, so they can re-record if it matters.
- **Silent screens.** A long screen with a short line plays at the speed-up limit and then sits silent. Lengthen the line instead of leaving the gap.
- **Keeping a flubbed take.** Read every line `cut_lines.py` prints. A retake usually shows up as one line containing its own words twice, or the previous line running on into "sorry".
- **Numbering lines without the intro.** When there's a title card, its narration is line 1, so the script's rows start at line 2.
- **Leaving personal information on screen.** File pickers show folder and file names. Check for them in session 1, before the preview, rather than after the final.
- **Working in `/tmp`.** macOS clears it. Keep tools and work folders under the user's videos folder.

## Related Skills

- `tpm-highlights-video` (in the `tpm-skills` plugin) assembles several finished recordings into one branded highlights reel. Use it after this skill to combine demos.
- `product-adoption` and `product-brief` cover launch planning. Demo videos usually support the enablement milestones described there.

## Additional resources

- Script format, file layout, ffmpeg details and troubleshooting: [reference.md](reference.md)
- First-time setup questions and their context: [first-run.md](first-run.md)
