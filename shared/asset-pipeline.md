# Shared 3D asset library (build once, reuse)
Used by styles 01, 03, 06 and for blocking in 05. Styles 02 and 04 are 2D and do not use it.

## Stack
React, TypeScript, Three.js, React Three Fiber, Drei, `@remotion/three`. Blender is optional.
Components take time as a prop and give the same frame for the same time, so they work in Remotion and in a web preview.
In renders: no `useFrame()` and no free-running clocks. Seek animation mixers by frame. If GSAP is used, keep timelines paused and seek them by frame.
Load assets with `delayRender()`/`continueRender()` so no frame renders before models arrive.

## Sources and licenses (check the page of every asset)
1. Kenney, Quaternius: first choice; confirm the pack says CC0.
2. Poly Pizza: mixed. Accept CC0, or CC-BY with credit.
3. Sketchfab: per model. Accept CC0 or CC-BY only. No NC, ND, editorial or store licenses.
4. Mixamo: free with an Adobe ID. Never publish or share the raw files.
If a download needs a login or a click you cannot do, list it in library/DOWNLOADS.md for me (link, file, target folder). Never fake a download or use a placeholder URL.

## Layout
`library/public/assets/{characters,environments,props,animations,textures,audio}/`, code in `library/src/`.
`library/ASSETS.json`: file, source URL, author, license, credit text, date. Keep original license files.
Add `library/.gitignore` entries for Mixamo files.

## Components
CharacterLoader, AnimationPlayer (idle, walk, talk, gesture, crossfade), Face (eyes, brows, mouth; mouth follows audio loudness), MoveObject, CameraRig, SceneTransition, Timeline (several actors in sequence).
Most free models have no face controls: build the Face layer and test it early.

## Order and proof
1. Inspect what exists. Present architecture and dependencies.
2. Load one real model and play one real animation in a browser preview.
3. Render a 5 s clip with that model talking and walking. STOP for approval.
4. Add the rest. Use GLB, optimize with `gltf-transform`, reuse materials, keep textures small.
5. Web preview shows a fallback message without WebGL.
6. Write library/README.md: how to add a character, prop or animation clip.
Never report something as working unless you ran it and saw the output.
