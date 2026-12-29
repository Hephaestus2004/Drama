# Flat Vector Final Render Report

- **Output:** `exports/final_v01.mp4`
- **Render date:** 2026-12-29
- **Render time:** approximately 2 minutes 20 seconds (Remotion CLI wall-clock run; 2,087 frames encoded)
- **Dimensions:** 1080 × 1920 (9:16)
- **Frame rate:** 30 fps
- **Duration:** 69.568 seconds (ffprobe)
- **Video codec:** H.264 / AVC (`h264`)
- **Audio codec:** AAC (`aac`), 48,000 Hz, stereo
- **File size:** 20,145,321 bytes

## Checks

- **Render completed:** PASS — Remotion encoded all 2,087 frames and produced the requested MP4.
- **Container readable:** PASS — bundled Remotion `ffprobe.exe` opened the MP4 and reported both streams.
- **Dimensions:** PASS — ffprobe reports 1080 × 1920.
- **Frame rate:** PASS — ffprobe reports 30/1.
- **Duration:** PASS — 69.568 s, matching the 2,087-frame / 30-fps timeline within container rounding.
- **Video codec:** PASS — ffprobe reports H.264.
- **Audio codec/sample rate:** PASS — ffprobe reports AAC at 48 kHz, stereo.
- **Final-frame extraction:** PASS — bundled Remotion `ffmpeg.exe` extracted a PNG from the end of the MP4 without decode failure.
- **Subjective visual review:** NOT CHECKED — no claim is made about subjective visual quality or story accuracy beyond the measurable checks above.
- **Loudness target (~-14 LUFS):** NOT CHECKED — no loudness measurement was available in the bundled verification tools.

## Limitations

- The final composition uses the approved flat-vector look-test visual language and includes all 17 timeline shot ranges, but this report does not certify subjective visual review.
- The bundled renderer was used because system `ffmpeg`/`ffprobe` were not on PATH; verification used the bundled Remotion binaries.
- `shared/audio/final_audio.wav` and `shared/audio/timeline.json` were treated as read-only inputs. A local copy of the WAV was placed under `project/public/` solely for Remotion's static asset resolver.
