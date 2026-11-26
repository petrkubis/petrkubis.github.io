# Rules for After Effects ExtendScript

Most failures come from these. Follow all of them.

## Language
- ExtendScript = ES3. Forbidden: `let`, `const`, arrow functions, template literals, `class`, default
  parameters, spread, destructuring, `for…of`, `Array.prototype.forEach/map/filter/indexOf`
  (write plain `for` loops), `JSON` (exists only in newer AE – don't rely on it), trailing commas in
  object/array literals.
- Always run `node scripts/check_es3.js file.jsx` before running a script.
- Item and layer collections are **1-based**: `app.project.item(1)`, `comp.layer(1)`.

## Robustness
- Wrap everything in `app.beginUndoGroup("…")` / `app.endUndoGroup()` and `try { … } catch (e) { alert(e.toString() + " line " + e.line); }`.
- All values in a CONFIG block at the top (colors, fonts, sizes, durations).
- Rebuild idempotently: before creating a comp, remove an existing comp with the same name (the template does this).
- Name every comp and layer meaningfully (`Scene_03`, `S03_title`, `CAMERA_CTRL`).

## Property access
- Use matchNames, never display names, because the AE interface may be Czech, German, …
  - Transform: `layer.property("ADBE Transform Group").property("ADBE Position")`,
    `"ADBE Scale"`, `"ADBE Rotate Z"`, `"ADBE Opacity"`, `"ADBE Anchor Point"`.
    Separated dimensions: `"ADBE Position_0"`, `"ADBE Position_1"`, `"ADBE Position_2"`.
  - Effects: `layer.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2")`.
    Common: `"ADBE Fill"`, `"ADBE Drop Shadow"`, `"ADBE Glo2"` (Glow), `"ADBE Noise"`,
    `"ADBE Linear Wipe"`, `"ADBE Radial Wipe"`, `"ADBE Venetian Blinds"`, `"ADBE Tint"`,
    `"ADBE Motion Blur"` is NOT an effect – use `layer.motionBlur = true` and `comp.motionBlur = true`.
  - Shape layers: `"ADBE Root Vectors Group"`, `"ADBE Vector Group"`, `"ADBE Vectors Group"`,
    `"ADBE Vector Shape - Rect"`, `"ADBE Vector Shape - Ellipse"`, `"ADBE Vector Graphic - Fill"`,
    `"ADBE Vector Graphic - Stroke"`, `"ADBE Vector Filter - Trim"` (Trim Paths).
  - Masks: `"ADBE Mask Parade"`, `"ADBE Mask Atom"`, `"ADBE Mask Shape"`, `"ADBE Mask Feather"`.
- If unsure about a matchName, log it from a test layer: iterate `prop.numProperties` and print `matchName` with `$.writeln`.
- Native effects only. No third-party plugins (Element 3D, Saber, Deep Glow, …) unless the user says they have them.

## Text
- Font = exact PostScript name from project.md: `td.font = "Montserrat-Bold"`. A wrong name silently falls back to a default font – check it.
- Set text via `TextDocument` and re-assign: `var p = layer.property("ADBE Text Properties").property("ADBE Text Document"); var td = p.value; td.text = "…"; td.font = …; td.fontSize = …; td.fillColor = [r,g,b]; td.justification = ParagraphJustification.CENTER_JUSTIFY; p.setValue(td);`
- Colors are 0–1 floats: use the template's `hex()` helper.

## Keyframes and easing
- Times in seconds in the code; convert from frames with `f / CONFIG.fps`.
- Set easing numerically with `KeyframeEase(speed, influence)`; the template helper `animate()` applies
  ease-in/out influence (default 80 %) to every key. Never leave linear keys unless the style guide says so.
- For bezier spatial paths set `prop.setSpatialTangentsAtKey` only if needed; default is fine for most moves.
- Opacity ease speed is 0; position/scale speeds are 0 for a clean ease in and out.

## Assets
- Import with `app.project.importFile(new ImportOptions(new File(path)))`. Use absolute paths built from CONFIG.projectDir.
- PNGs with alpha: AE interprets them correctly; scale to fit using `sourceRectAtTime` or the footage width.
- Put imported footage into a folder item named `assets` to keep the project tidy.

## Composition structure
- One precomp per scene (`Scene_01` …) at the full resolution and its own duration.
- One `MAIN` comp that places the scenes in sequence by storyboard times. Rebuild MAIN after every batch.
- Save the project after each successful run: `app.project.save(new File(CONFIG.projectDir + "/project.aep"))`.
