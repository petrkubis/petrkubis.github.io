# Prompts and file templates

Placeholders are in [brackets].

## Style analysis

Use for your own analysis of the extracted frames, or send to Gemini together with the video.

```
You are a senior motion designer. Analyze the reference video [file name] scene by scene with timestamps.
For every scene describe: what is on screen, the type of animation and transition, camera movement
(2D pan/zoom or 3D with depth), timing and easing (how motion accelerates and decelerates, with durations
in frames), colors as HEX codes, font style, sizes and positions of elements, textures, overlays and
effects (blur, grain, shadows, glow).
Finish with a STYLE GUIDE: a list of precise rules someone could follow to create a new video in exactly
this style. Use numbers wherever possible.
```

### style_guide.md structure

```
# Style guide – [project]
## Format
resolution, fps, safe margins (px)
## Palette
HEX list with roles (background, primary, accent, text)
## Typography
font family / PostScript name to use locally, sizes (px), tracking, case, alignment
## Shapes and textures
line weights, corner radius, grain/noise, paper, shadows
## Motion vocabulary  (the ONLY moves allowed)
- [name]: what moves, duration in frames, easing (influence %), overshoot yes/no
## Transitions  (the ONLY transitions allowed)
- [name]: duration in frames, how it works
## Camera
2D null move or 3D camera, typical speed, lens
## Pacing
average shot length, how cuts relate to the voice
## Asset style block  (copy to the start of every image prompt)
one paragraph
```

## Visual script

```
Here is the voiceover transcript with timestamps and the style guide of the reference video.
Write a visual script: for each part of the voiceover propose what should be on screen so it fits
the topic and strictly follows the style guide. Do not use any style, animation or transition that is
not in the style guide.
```

## Storyboard

`storyboard.md` table:

| # | Start–end (s) | Voiceover words | On screen | Assets (each separate) | Animation / transition | Camera | On-screen text | 2D/3D |
|---|---|---|---|---|---|---|---|---|

Below the table: a list of all assets with file names (`sceneNN_name.png`).

## Assets

Prompt per asset (ChatGPT image, Higgsfield, Flow image):

```
[asset style block from the style guide]
Subject: [one single element, e.g. "a red paper-cut factory building, front view"].
Isolated single object, centered, nothing else in the image, no text, no letters, no logos.
Transparent background (PNG). If transparency is not possible: flat solid #00FF00 background, no shadow on the background.
[aspect ratio], high resolution.
```

## Handoff

`handoff.md`:

```
We are continuing an After Effects motion graphics project.
Project folder: [path]
Files: style_guide.md, storyboard.md, project.md (technical setup), scripts/, assets/
Current state: scenes [1–4] done and approved, scene [5] needs [what is wrong].
Rules: follow style_guide.md and references/jsx-rules.md exactly, do not change approved scenes.
```

## Generated video

Google Flow / MAGI-2 (Higgsfield; accepts up to 5 reference clips of 2–30 s, 30 s in total):

```
Analyze these reference videos and write prompts that recreate this motion graphics style for my topic:
[topic]. One prompt per shot, [8] seconds each. Describe the style, colors as HEX, shapes, camera
movement, transitions and pacing. No text or letters in the video, text will be added later.
```
