# MRX-009 · Armor and proportion study

[Download the offline comparison](https://github.com/jaychtw/window-playing-vol-2/raw/refs/heads/review/armor-polish/index.html) and open it in a recent WebGL browser. Toggle **Revision 3** and **Polished** at any point. The camera and timeline stay in place. For a close look, select Front and zoom toward the collar.

| Revision 3 | Polished |
| --- | --- |
| ![Original front](studio/origFront1.webp) | ![Lower head and wider armor](studio/suppliedFront1.webp) |
| ![Original three-quarter](studio/origInspection1.webp) | ![Modified three-quarter](studio/suppliedInspection1.webp) |
| ![Original fortress](studio/origInspection596.webp) | ![Modified fortress](studio/suppliedInspection596.webp) |

Both columns use matched Blender cameras and lighting. The viewer uses Three.js materials and its own lighting, so reflections and emissive highlights differ.

The Blender script was applied once to a clean Revision 3 scene. The evaluated mesh, material and local placement changes matched those extracted from the supplied polished scene at export precision. Never run the script on the already polished scene.

The comparison uses the original rigid hierarchy and motion. The finish data includes 354 replacement mesh instances with their bevels baked in. The lower helmet changes the overall height. The original 4.18 m reference applies to Revision 3.

Run `node build.cjs` to rebuild and `node --test *.test.cjs *.test.mjs` to check it. The baseline Blender file stays unchanged. To regenerate the finish data, run `node studio/sample.cjs`, then `blender -b -Y --python studio/extract.py -- /absolute/path/to/MRX-009_polished.blend`. The input scene must have the same object names and hierarchy.
