# First-time setup questions

Before the questions, tell the user in one or two sentences:
- These questions set their defaults for every demo video.
- The answers are saved on this computer only.
- They can change any answer later by asking to "change my demo video defaults", or override one for a single video by saying so in the request.

Ask all eight questions at once with your structured question tool (AskQuestion in Cursor, AskUserQuestion in Claude Code), or as a numbered list in chat if you don't have one. Use the prompts and options below. The first option is the recommended default. Users can pick "Other" to type their own answer.

| id | Prompt | Options, in order (label, then setting value) |
|---|---|---|
| `home` | **Where should your demo videos live?** This folder holds everything: a `Videos` subfolder where you drop new screen recordings and voiceovers, the finished videos, and my working files. | "~/Movies/demo-videos (Recommended)" = `~/Movies/demo-videos`; "~/Desktop/demo-videos" = `~/Desktop/demo-videos`. For "Other", use the path they type. |
| `title_card` | **Add a title card at the start?** A title card is a short opening screen with the video's title and subtitle, read out as the first line of narration. | "Yes, unless my recording already starts with a title slide (Recommended)" = `auto`; "No title card" = `off` |
| `final_speeds` | **How fast should the final video play?** Speeding up the finished video slightly (picture and voice together, without changing the pitch of your voice) makes demos feel brisker. You can also get several versions and choose afterward. | "1.1x, slightly faster (Recommended)" = `[1.1]`; "1.0x, normal speed" = `[1.0]`; "1.2x, noticeably faster" = `[1.2]`; "Both 1.0x and 1.1x" = `[1.0, 1.1]` |
| `fit_max` | **How should screens keep up with your narration?** A recording usually has more screen time than you need to talk over: waiting for pages, moving the mouse, typing. I can speed up those stretches so they finish around when your line does. When your line runs longer than its screen, the screen pauses on its last frame instead. | "Speed up as needed, up to 2.5x (Recommended)" = `2.5`; "Only gently, up to 1.5x (more relaxed, with some quiet stretches)" = `1.5`; "Never speed up; keep the recording's real pace" = `1.0` |
| `script_style` | **How should I write the script from your rough narration?** I turn what you said while recording into a script for you to read back as the final voiceover. | "Polished: clear, complete sentences that follow what you said (Recommended)" = `polished`; "Close to my words: only remove mistakes and filler" = `close`; "Concise: the shortest clear version" = `concise` |
| `blur` | **What should I do when private information is on screen?** Recordings sometimes show things that shouldn't be in a demo, like a file picker listing your personal folders and files. I can blur just those areas. | "Ask me each time it happens (Recommended)" = `ask`; "Blur it automatically" = `always`; "Never blur" = `never` |
| `captions` | **Do you want captions?** Captions show the narration as text, which helps people watching without sound and helps with accessibility. A subtitle file (.srt) can be turned on or off in most video players and when uploading to platforms; captions in the video are always visible. | "No captions (Recommended)" = `off`; "A separate subtitle file (.srt)" = `srt`; "Shown in the video" = `burned`; "Both" = `both` |
| `confirm_each_video` | **Should I show these settings before each new video?** If yes, I list your settings at the start of each video so you can change something for that video only. If no, I start right away, and you can still ask for changes in your request. | "Yes, show them each time (Recommended)" = `true`; "No, start right away" = `false` |

Save every answer in one command, keeping `inbox` as `Videos` and `preview_voice` as `Samantha` unless the user asks otherwise:

```
python3 S/config.py set home='"~/Movies/demo-videos"' title_card=auto final_speeds='[1.1]' fit_max=2.5 \
  script_style=polished blur=ask captions=off confirm_each_video=true
```

The command prints the saved settings in plain language. Show that to the user, then create `<home>/Videos` if it doesn't exist and tell them to put recordings there.
