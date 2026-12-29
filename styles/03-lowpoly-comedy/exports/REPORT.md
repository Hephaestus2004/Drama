# Low-poly comedy final render report

## Status
PASS for measurable render/export checks. Final animation rendered as `final_v01.mp4` after approved v03 look-test.

## Render
- Output: `exports/final_v01.mp4`
- Render command: `python project/render_final.py`
- Frames rendered: 2087
- Frame rate: 30 fps
- Canvas: 1080x1920 (9:16)
- Render duration: 69.566667 seconds
- Video: H.264
- Audio: AAC, 48 kHz, mono
- Source audio/timeline: `shared/audio/final_audio.wav` and `shared/audio/timeline.json` (read-only)
- Encoder: absolute FFmpeg 9.1 binary under the local WinGet installation

## Checks
- PASS: ffprobe decoded the output and reported H.264 video.
- PASS: ffprobe reported 1080x1920, 30/1 fps, and 2087 video frames.
- PASS: ffprobe reported AAC audio at 48,000 Hz.
- PASS: ffprobe duration matches timeline duration (69.567 s nominal; encoded 69.566667 s).
- PASS: v01, v02 and v03 look-test stills remain preserved under `exports/look-test/`.
- NOT CHECKED: subjective shot-by-shot visual quality, nuanced acting, and subtitle readability across every frame.
- NOT CHECKED: integrated loudness/LUFS measurement.

## Problems / limitations
The procedural low-poly characters and settings are an approved stylized animation pass, not a production character rig. Acting is represented through deterministic procedural pose/expression changes. No files in `shared/` or `library/` were edited.
