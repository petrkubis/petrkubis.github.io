# 2D or 3D camera

Decide per scene in the storyboard. When in doubt, choose 2D. Add 3D depth only after the 2D version works.

## 2D (default)
- No 3D layers, no camera layer.
- Create a Null named `CAMERA_CTRL`. Parent all layers of the scene to it.
- Camera movement = animate only the Null's position and scale (and rotation for a dutch tilt).
- To "fly" through a large canvas (one-shot), build the canvas bigger than the comp, lay out all scenes on it and move the Null so that each area comes into frame in turn.
- Advantages: predictable, fast render, few errors.

## 3D
- Renderer: Classic 3D (fast, default) or Advanced 3D (better lighting, newer AE). Set `comp.renderer` only if the style needs it; list the available ones with `comp.renderers` (Classic 3D is usually `"ADBE Advanced 3d"`, Advanced 3D `"ADBE Calder"`, Cinema 4D `"ADBE Ernst"` – verify on the user's machine).
- One-Node camera: `comp.layers.addCamera(name, [w/2, h/2])` then `cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT`. Parent it to a Null `CAMERA_CTRL` (3D layer) and animate only the Null. Two-Node (point of interest, `AutoOrientType.CAMERA_OR_POINT_OF_INTEREST`) only if the reference clearly orbits around a subject.
- Lens: default 50 mm on a 36 mm film width. Zoom = comp width × lens / 36. The template's `addCamera()` helper takes the lens in mm.
- Z depth plan: foreground −500, midground 0, background +1500 (adjust per style guide). Scale far layers up by (zoom + z) / zoom so they still fill the frame.
- Text and UI stay 2D layers (or 3D with Auto-Orient towards camera) so they never deform.
- Never let a layer's Z be lower than the camera's Z (the layer disappears behind the camera). Check the camera path at every keyframe.
- Depth of field: enable only if the reference uses it; set focus distance to the subject's distance from the camera.
- Motion blur on for moving layers, shutter angle 180°.
