# Shared 3D scene library

React 19, TypeScript, Three.js, React Three Fiber, Drei and `@remotion/three`. Reusable code is in `src/scene.tsx`; a Vite preview uses `src/preview.tsx` and the Remotion composition uses `src/remotion.tsx`. The same `time` value selects the same scene on an arbitrary seek. The library is usable for **blocking studies**, not a finished 17-shot film or production-character asset pack.

## What exists

- `CharacterLoader({time, role, action, ...})` loads the real rigged `CesiumMan.glb` and clones its skeleton for concurrent actors. A deliberately simple procedural outfit gives Ana longer dark hair and a coral top and Miguel shorter hair and a navy jacket. These are two presentations of the **same underlying Cesium model**, not independently licensed Ana/Miguel human meshes; the fixed face layer may not align through close-up bone turns.
- `AnimationPlayer` seeks the model's **one actual embedded unnamed 2-second animation** using `AnimationMixer.setTime(time)`; walk uses the source cycle. Idle blends toward the first animation frame; talk and gesture add deterministic torso/arm/neck movement. Action crossfade is a blend of these poses, not crossfade between four source animation clips. More distinctive sitting, hugging, collar-fixing, cooking and crying acting need appropriate licensed clips or rig work.
- `Face` renders eyes, brows, mouth and a procedural tear. Its talk mouth follows a 30 Hz numeric RMS envelope derived from the already existing `shared/audio/voices/line_01.wav` using `scripts/analyze-voice.mjs`; absent envelope means closed mouth. The preview/video are **silent** and kitchen scene repeats this line-01 envelope as a demonstrator, not the correct kitchen dialogue.
- `MoveObject`, `animatedPosition`, `CameraRig`, `SceneTransition` and `Timeline` accept explicit time. `Timeline` chooses active `SceneCue`s, allows several actors and selects `SettingStage` for airport, kitchen, room, worksite or door. Props (airport gate sign, seats, luggage; kitchen table, two bowls, pot, cabinets; room bed and ticket; worksite scaffolding/workbench; home door/luggage) are original simple geometry **for blocking only**, not sourced real-world environment assets.
- Vite preview provides a no-WebGL fallback message. Remotion uses `delayRender()`/`continueRender()` and an asset availability fetch before rendering. No `useFrame()`, browser clock or GSAP is used.

## Commands

From `library/`:

```sh
npm install
npm run analyze-voice
npm run build
npm run dev
npm run render
```

Preview: `http://127.0.0.1:5173/`. `npm run render` writes **a new** `exports/library-scene-study-v02.mp4`, 9 seconds/270 frames/640x640/30 fps/H.264, silent. Previously approved `exports/proof-5s-v03.mp4` is not overwritten. When rerendering, change the output path to a fresh version rather than overwrite an export. Remotion bundles its own encoder; system `ffmpeg` was not on PATH during development.

## Assets and licensing

`public/assets/characters/CesiumMan.glb` is a genuine rigged and animated GLB, downloaded directly from Khronos glTF Sample Models. Cesium's source README confirms **CC BY 4.0**, and the full original Creative Commons license text is `CC-BY-4.0.txt`. The exact original file URL, author, date and attribution wording are recorded in `ASSETS.json`; readable attributions are in `CREDITS.md`. The source model's trademark notice also applies: do not imply Cesium's endorsement. This library contains no Mixamo assets and no fabricated asset URLs. `gltf-transform inspect` found 3,273 vertices, one 1024x1024 JPEG texture and one 2 s animation; the GLB is 491 kB. It has **not** been recompressed since no further asset was added and source material remains compact.

## Add a character, prop or animation

1. Inspect the individual source page and retain proof that the exact file is CC0 or CC BY. Avoid NC, ND, editorial and store licenses. Record source URL, direct download URL, author, license, credit text and download date in `ASSETS.json`; copy its actual license text into `library/`. Keep new GLB files in `public/assets/characters/`, `public/assets/props/` or `public/assets/animations/` as appropriate. If a download requires login or interaction, record the actual link and destination in `DOWNLOADS.md` instead of fabricating a file.
2. Use Drei `useGLTF(staticFile('assets/...'))`, clone skinned rigs with `SkeletonUtils.clone` when multiple instances are visible, and gate Remotion renders on asset readiness. Use a consistent unit/orientation and verify the GLB's rig and animation clip names with `npx @gltf-transform/cli inspect path/to/model.glb`.
3. Add clip selection and retargeting intentionally in `AnimationPlayer`; never map an unrelated clip under an action label and claim that action is complete. Do not tick mixers with `useFrame()` in renders. Pass `time`, `audioTime` and numeric envelope data to characters; use `MoveObject` or `animatedPosition` for props/character traversal. Create scene cues in `Timeline` for the actual shot duration and feed the **correct** dialogue envelope for each speaker.
4. Credit every third-party asset used by each style in its own `project/CREDITS.md`. Keep Mixamo raw files in the `.gitignore`-excluded Mixamo folders and do not publish them.

## Verification and gaps

- **PASS:** `npm run build` TypeScript typecheck and Vite build; preview loads the GLB HTTP 200 and WebGL2 canvas renders colored Ana/Miguel scene pixels. The preview slider sought to frame 135/269. No browser-console errors observed.
- **PASS:** Remotion scene study v01 encoded 270/270 frames; browser video decoded as 9 s at 640x640. Six decoded frames at 0.8, 2.5, 3.5, 5.5, 6.5 and 8.5 s showed airport and kitchen backgrounds and nonzero coral/navy actor pixels. v02 rerender after correcting deterministic rest-pose blending and walking traversal also encoded 270/270 frames; browser decoded 9 s and demonstrated the character's horizontal displacement between 3.5 and 5.5 s. The 5 s approved technical proof remains intact.
- **NOT CHECKED:** Visual face-to-rig alignment or nuanced acting. Screenshot capture is possible, but this agent cannot view image input, so pixel/statistical checks cannot establish expressive quality or mouth placement.
- **NOT CHECKED:** `MoveObject`, `SceneTransition` edge opacity (currently scales/visibility toggles rather than optical fade), alternate setting props, actual audio loudness accuracy for all 17 dialogue lines, physically WebGL-less browsers and final H.264 + AAC 48 kHz/-14 LUFS film delivery.
- **BLOCKER to production-quality films:** Only one approved human model with a single unnamed locomotion animation is available. Wardrobe and face overlays are crude; story-specific poses and genuinely distinct Ana/Miguel meshes, more expressive controls, verified setting props and full voice envelopes are not yet present. This is a functioning blocking library, not a production-ready final asset library.
