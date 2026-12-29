# Voice
Target: everyday Manila conversation, not announcing or reading.

1. Preferred: human recordings. If `shared/voice-recordings/line_01.m4a` (etc.) exist, use them.
2. Otherwise use `edge-tts`: Ana `fil-PH-BlessicaNeural`, Miguel `fil-PH-AngeloNeural`, rate +0%.

Voice test: produce lines 3, 9 and 14 in `shared/audio/voice-test/` and stop. I decide if the voice is acceptable.
Keep punctuation as written; it controls pauses. Vary the gap between lines (0.2-1.2 s), longer before emotional replies.
Add light room tone and effects (airport, call ring, boiling pot, door), quieter than speech. Final loudness about -14 LUFS.

The main orchestrator makes the audio once, plus `shared/audio/timeline.json`. All styles reuse it. Style leads never regenerate voices.
