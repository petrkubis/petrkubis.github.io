---
name: motion-graphics-ae
description: Builds motion graphics in After Effects from a folder with reference videos and a voiceover. Use when asked for motion graphics or an AE animation in a reference video's style.
---

# Motion graphics in After Effects from a reference video

You take a project folder with reference videos, a voiceover and optionally a script, and you deliver finished, rendered motion graphics scenes built in After Effects through ExtendScript. You do the work yourself: analysis, visual script, storyboard, assets, scripts, running them, checking, fixing and rendering. The user only approves at the checkpoints marked **STOP**.

Always talk to the user in the language they write in. All prompts you send to other tools (ChatGPT, Gemini, Google Flow) are in English.

## Step 0 – Set up the project

1. Get the project folder path from the user. If they did not give one, ask for it and nothing else.
2. Inventory the folder. Expected layout (create missing subfolders, never move or delete the user's files):
   ```
   PROJECT/
     reference/    reference videos (1–3)
     voiceover/    voiceover audio (wav/mp3/m4a)
     script/       optional script (txt/docx/pdf)
     assets/       generated graphics (you create)
     frames/       extracted reference frames (you create)
     scripts/      .jsx scripts (you create)
     renders/      rendered scenes (you create)
   ```
   If files lie loose in the root, classify them by type and tell the user which file you treat as what.
3. Check the environment and write the answers into `PROJECT/project.md`:
   - After Effects version and interface language (look in /Applications or Program Files, or open AE and check About).
   - Target format: ask only if not obvious. Default 1080×1920, 30 fps, vertical.
   - Installed fonts that fit the style (macOS: `fc-list` or `system_profiler SPFontsDataType`; Windows: C:\Windows\Fonts). Record exact PostScript names.
   - ffmpeg available? If not, install it (macOS `brew install ffmpeg`) or ask the user.
   - Can you run scripts in AE? See `scripts/run_jsx.sh`. Remind the user once to enable *Settings → Scripting & Expressions → Allow Scripts to Write Files and Access Network*.

## Step 1 – Analyze the references → style guide

Read `references/prompts.md` → "Style analysis".

- Run `scripts/extract_frames.sh <video> PROJECT/frames/<name> 10` for each reference. It writes frames at 10 fps plus contact sheets (one image per second of video in a grid). Look at the contact sheets first, then individual frames around transitions.
- If the reference has fast cuts that matter for sync with music or voice, and the user has Gemini (Google AI Studio) available, you may additionally ask Gemini to analyze the full video with audio using the same prompt. Gemini samples 1 fps by default, so raise the FPS in the video settings.
- Write `PROJECT/style_guide.md` using the structure in `references/prompts.md`. Numbers everywhere: HEX colors, durations in frames, sizes in px, easing values.

## Step 2 – Transcript and visual script

- Transcribe the voiceover with timestamps per sentence (ideally per word): `python3 scripts/transcribe.py <audio> PROJECT/transcript.txt`. It uses Whisper if installed; if not, install `openai-whisper` or ask the user to export a transcript from DaVinci Resolve (Transcribe function).
- **A) Script exists:** align it with the transcript.
- **B) Only voiceover:** write a visual script that fits the topic of the voiceover and strictly follows the style guide (prompt in `references/prompts.md` → "Visual script").
- Save as `PROJECT/visual_script.md`.

## Step 3 – Storyboard → STOP

Create `PROJECT/storyboard.md` with the table from `references/prompts.md` → "Storyboard". Each scene: number, start–end in seconds, exact voiceover words, what is on screen, list of assets (every element separately), animation and transition (style guide only), camera move, on-screen text, 2D or 3D.

**STOP:** show the storyboard to the user and wait for approval. Revise until approved. Do not touch After Effects before that.

## Step 4 – Assets

Read `references/prompts.md` → "Assets". Generate every element as a **separate image**, never a whole scene in one image.

Preferred: use the ChatGPT desktop app through computer use (open it, send the asset prompt, download the result). Alternatives the user may have: Higgsfield (MCP or web), Google Flow. Use whatever is available; ask only if none is.

Rules:
- Transparent PNG. If not possible, flat #00FF00 background and remove it (`scripts/remove_green.sh`).
- Begin every image prompt with the same style block from the style guide so the set is consistent.
- Save as `PROJECT/assets/sceneNN_name.png`. Check every image and regenerate if it breaks the style.
- Never generate text inside images. Text is made in After Effects.

## Step 5 – Build in After Effects, 1–2 scenes at a time

Read `references/jsx-rules.md` and `references/camera.md` before writing any script. Start every script from `templates/scene_template.jsx`.

For each batch of 1–2 scenes:
1. Copy the template to `PROJECT/scripts/sceneNN.jsx`, fill CONFIG and the BUILD section.
2. Validate syntax: `node scripts/check_es3.js PROJECT/scripts/sceneNN.jsx` (installs acorn on first run). Fix every error before running.
3. Run it: `bash scripts/run_jsx.sh PROJECT/scripts/sceneNN.jsx` (macOS/Windows). If that fails, run it through computer use: *File → Scripts → Run Script File*.
4. Check the result: render a preview frame or a draft (`scripts/render.sh` with the preview option), look at frames at the key moments from the storyboard and compare them with the reference frames.
5. Fix what does not match, re-run. The template removes the comps it created before rebuilding, so re-running is safe.
6. After the first batch → **STOP:** show the user stills or a draft render and get approval of the look. After that continue scene by scene without asking, unless something in the storyboard turns out impossible.

Never change scenes the user already approved unless asked.

## Step 6 – Render and hand over

- Render every scene comp separately: `bash scripts/render.sh <project.aep> <comp name> PROJECT/renders/` (uses aerender, ProRes 422 or the output module the user prefers).
- Optionally assemble a quick preview with the voiceover: `bash scripts/preview_mix.sh PROJECT` (ffmpeg concat + audio) so the user can check timing without opening DaVinci.
- Final edit, music, sound design and color grade happen in DaVinci Resolve. If the user wants, help there too.
- Write `PROJECT/handoff.md` (template in `references/prompts.md` → "Handoff") so any new chat or another AI can continue.

## When things go wrong

- Script error: read the error message and the line number, fix it yourself, re-run. Do not ask the user to debug.
- Visual feedback from the user is usually vague. Translate it into numbers (frames, px, HEX) before you change anything, and say what you changed.
- Long chat, you start making mistakes: update `handoff.md` and tell the user to continue in a new chat with this skill and the handoff file.
- Out of credits: `handoff.md` works for ChatGPT or Gemini (Antigravity) too. They will need more attempts.

## Optional: generated video instead of After Effects

If the user does not need full control, motion graphics can be generated as video: write Google Flow or MAGI-2 (Higgsfield) prompts from the style guide (`references/prompts.md` → "Generated video"). Never put text into generated video; add it later in the edit.
