# Window Playing · Vol. II

Let's play some toys!
**MRX-009 Psycho Gundam** · **櫥窗玩趣 第二集**

[Download the standalone viewer](https://github.com/jaychtw/window-playing-vol-2/raw/refs/heads/main/index.html) and open the saved HTML in a WebGL browser. Everything is bundled for offline use. GitHub's file preview displays source.

Use Transform or Reverse for continuous playback. Pause, drag the timeline, or use the chevrons to move one stage at a time. The speed button cycles through 1×, ½× and ¼×. Drag the model to orbit. Scroll or pinch to zoom. Switch between English and Traditional Chinese without losing the pose. Keyboard shortcuts include Space, R, left and right arrows and Escape when the viewer has focus.

## What to inspect

The choreography follows the 11 panels on printed pages 14–15 of [Bandai's kit manual](https://manual.bandai-hobby.net/pdf/822.pdf). Append #0 through #11 to the local page URL to open a particular stop.

| Stages | View | Motion |
| --- | --- | --- |
| 1 | Front | The shield separates and both wing panels unfold. |
| 2–4 | Three-quarter | The crest closes, the head retracts and the rear housing swings over. |
| 5–8 | Side | The legs extend, panels lift, shin covers swing forward and the feet return underneath. |
| 9–10 | Rear or side | The hands curl inward and forearms fold. |
| 11 | Front | Both wing assemblies return to the body. |

This is an unofficial, stylized procedural model. Dimensions, intermediate paths and timings are estimates. The detached assemblies are staged in open space for inspection. Small connectors and internal mechanisms are simplified. The leg linkage telescopes and parts may overlap in motion. This viewer does not simulate physical clearances.

## Development

Run `node build.cjs` to bundle the model, timeline and Three.js r128 into index.html. The HTML template is viewer.html. Run `node --test sequence.test.mjs viewer.test.cjs` with Node 22 or later. Viewer tests use the real scene graph with a stub renderer and DOM. They check poses and controls without GPU rendering.

Three.js is distributed under the MIT license included in three.min.js. No manual pages or video frames are bundled.
