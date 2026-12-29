# Pixel-art final render report

- Render target: `exports/final_v01.mp4`
- Render attempt: 2026-12-29 (local workspace time)
- Result: **FAIL — no measurable final video produced**
- Intended dimensions: 1080x1920 (9:16)
- Intended frame rate: 30 fps
- Intended duration: 69.567 s / 2087 frames, from read-only `shared/audio/timeline.json`
- Intended codecs: H.264 video and AAC audio at 48 kHz, using read-only `shared/audio/final_audio.wav`

## Checks performed

- Read `shared/rules.md`, `shared/story.md`, `shared/audio/timeline.json`, and `styles/04-pixel-art/STYLE.md`.
- Confirmed approved look-test file exists: `exports/look-test/crying-close-up-v02.png`, 1080x1920 RGB.
- Confirmed the bundled Remotion FFmpeg executable exists and reports H.264/AAC encoders.
- Implemented a style-local render attempt in `project/final_render.py` using the 270x480 source canvas, 4x nearest-neighbor scaling, the shared timeline, and shared audio.
- The bundled FFmpeg build does not accept the attempted raw/image pipe workflow reliably; the render process exceeded the 10-minute command limit and left a zero-byte `final_v01.mp4`.
- `ffprobe` is not installed on PATH. Because the output is zero bytes, codec, dimensions, duration, and audio checks cannot pass.

## Limitations

- No subjective visual check is claimed for the final animation; only source/configuration checks were performed.
- The existing project contains only three still scene functions for a 17-shot story and no complete shot animation system. The attempted renderer reuses those base scenes as a technical fallback and cannot establish full story-level setting/action continuity.
- The final MP4 is not playable or measurable. Do not treat this export as approved.
