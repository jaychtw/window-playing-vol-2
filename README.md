# Window Playing · Vol. II

Let's play some toys!
**MRX-009 Psycho Gundam** · **櫥窗玩趣 第二集**

[Download the standalone viewer](https://github.com/jaychtw/window-playing-vol-2/raw/refs/heads/main/index.html) and open the saved HTML in a WebGL browser. Everything is bundled for offline use. GitHub's file preview displays source.

Use Transform or Reverse for continuous playback. Pause, drag the timeline, or use the chevrons to move one stage at a time. The speed button cycles through 1×, ½× and ¼×. Drag the model to orbit. Scroll or pinch to zoom. Switch between English and Traditional Chinese without losing the pose. Keyboard shortcuts include Space, R, left and right arrows and Escape when the viewer has focus.

![Mobile Suit](studio/pose-00.jpg)

## Revision 3 · Orthographic study

[Front](studio/Front.jpg) · [Side](studio/Profile.jpg) · [Rear](studio/Rear.jpg) · [Revision 2](https://github.com/jaychtw/window-playing-vol-2/tree/2c9b3e34664c6ad54c369875825ccb6b7f528915)

The supplied three-view sheets guide the silhouette and surface details. The metric Blender scene uses a 1:10 model scale with the V-fin tips at approximately 4.18 m in the initial pose. The browser uses 0.4 m per scene unit. Shoulder joint centers take priority over the conflicting outer-width measurements. Mirrored groups share geometry and material definitions. The three orthographic cameras and the inspection camera are included in the Blender file.

The revised helmet, shoulder plates, chest, rear skirt, backpack, hands, shin shells, wedge feet and shield retain the original 11 stops. The red and gold accents, slate blue armor, black panels and emissive pink sensors use the supplied color values. Browser lighting differs from the Cycles previews.

## Revised transformation

Choose **Side** and **Hide detached wings** between steps 1 and 11 to inspect the knee carriage. Step 7 folds the inner frame independently of the shin cover. Step 8 returns the soles to level and closes the armor. Watch the rear of the forearm in step 9 to see the wrist rotate into the recess. The final wing positions follow the folded forearm mounts.

![Raised shin covers](studio/pose-07.jpg)
![Mobile Fortress](studio/pose-11.jpg)

## What to inspect

The choreography follows the 11 panels on printed pages 14–15 of [Bandai's kit manual](https://manual.bandai-hobby.net/pdf/822.pdf). Append #0 through #11 to the local page URL to open a particular stop.

| Stages | View | Motion |
| --- | --- | --- |
| 1 | Front | The shield separates and both wing panels unfold. |
| 2–4 | Three-quarter | The crest closes, the head retracts and the rear housing swings over. |
| 5–8 | Side | The legs extend, panels lift, shin covers swing forward and the feet return underneath. |
| 9–10 | Rear or side | The hands curl inward and forearms fold. |
| 11 | Front | Both wing assemblies return to the body. |

This is an unofficial, stylized procedural model. Dimensions, intermediate paths and timings are estimates. The detached assemblies are staged in open space for inspection. Small connectors and internal mechanisms are simplified. The thigh and lower link keep fixed lengths. A sliding carriage separates the two knee axes. Some panels may still overlap during motion. This viewer does not simulate physical clearances.

## Blender scene

Open [MRX-009.blend](studio/MRX-009.blend) in Blender 5.3. The 24 fps timeline starts at frame 1 and has a marker for each of the eleven stops. Use the Outliner to select the named rigid assemblies. The standalone viewer and Blender share a procedural model. Blender contains baked local keyframes, so editing the viewer requires rebuilding the scene. There are no live Child Of switches or physics constraints.

To regenerate the scene from the repository root, run `node studio/sample.cjs`, then `blender -b --python studio/assemble.py`. This replaces the generated scene and three previews. Keep hand edits in a separate copy.

## Development

Run `node build.cjs` to bundle the model, timeline and Three.js r128 into index.html. The HTML template is viewer.html. Run `node --test sequence.test.mjs viewer.test.cjs` with Node 22 or later. Viewer tests use the real scene graph with a stub renderer and DOM. They check poses and controls without GPU rendering.

Three.js is distributed under the MIT license included in three.min.js. No manual pages or video frames are bundled.
