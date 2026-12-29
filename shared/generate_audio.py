"""Generate the approved Gemini dialogue and assemble shared story audio."""

import base64
import json
import os
from pathlib import Path
import shutil
import subprocess
import time
import urllib.error
import urllib.request
import wave


ROOT = Path(__file__).resolve().parent.parent
AUDIO = ROOT / "shared" / "audio"
VOICES = AUDIO / "voices"
TEST = AUDIO / "voice-test"
MODEL = "gemini-3.8-flash-tts"
FPS = 30

# Exact text from story.md. The third field directs performance, not speech.
LINES = [
    (1, "Ana", "O, pag-uwi mo, ikaw magluluto ng sinigang, ha.", "Warm, playful Manila Filipino airport farewell, concealing sadness."),
    (2, "Miguel", "Ako? Eh tubig nga, nasusunog ko.", "Conversational Filipino, joking at himself, chuckling naturally."),
    (3, "Ana", "Kaya nga mag-aral ka. May dalawang taon ka.", "Conversational Filipino, intimate airport goodbye; holding back tears, voice catches gently, not narrated."),
    (4, "Miguel", "Sige na nga. Basta hintayin mo 'ko.", "Tender, reassuring Filipino airport goodbye, swallowing emotion."),
    (5, "Miguel", "Love, tingnan mo! Sinigang!", "Excited and proud, showing a pot on a video call, casual Filipino."),
    (6, "Ana", "Bakit kulay abo?", "Playfully skeptical, then amused, talking on a video call in Filipino."),
    (7, "Ana", "Tatawag daw ng alas-dose.", "Quietly disappointed Filipino mutter alone at one in the morning."),
    (9, "Ana", "Kung pagod ka na, sabihin mo lang.", "Intimate conversational Filipino voice message. Quietly crying, trying to hold back sobs, emotionally vulnerable, not narrated."),
    (10, "Miguel", "Hindi ako pagod sa'yo. Pagod lang ako.", "Exhausted but loving Filipino reply; low energy, sincere, on the verge of tears."),
    (11, "Ana", "Eh bakit parang ako na lang 'yung naghihintay?", "Hurt, restrained Filipino question after a long silence, tears held back."),
    (12, "Miguel", "Konti na lang. Promise.", "Tired but hopeful Filipino promise, quietly reassuring."),
    (13, "Ana", "Ba't amoy sinigang?", "Surprised and confused, just entered her home, casual Filipino."),
    (14, "Miguel", "Sabi mo pag-uwi ko, eh.", "Conversational Filipino man standing at the stove after a surprise reunion. Gentle teasing through a teary smile, warm and relieved, not narrated."),
    (15, "Ana", "Ang aga mo!", "Shocked joyful Filipino exclamation, laugh breaking into tears."),
    (16, "Ana", "...Ang asim.", "Laughing through happy tears after tasting the soup, playful Filipino."),
    (17, "Miguel", "Masanay ka na. Dito na 'ko.", "Warm, settled and deeply relieved Filipino voice, quietly emotional."),
]

VOICES_BY_SPEAKER = {"Ana": "Achernar", "Miguel": "Achird"}
GAPS = {4: 0.7, 5: 1.0, 7: 0.9, 9: 4.2, 10: 0.9, 11: 1.2, 12: 0.9, 13: 1.3, 14: 0.7, 16: 0.8}


def key_from_env():
    text = (ROOT / "gemini.env").read_text(encoding="utf-8-sig").strip()
    name, separator, value = text.partition("=")
    if not separator or name.strip() != "GEMINI_API_KEY":
        raise ValueError("gemini.env must contain GEMINI_API_KEY=... only")
    key = value.strip().strip('"\'')
    if not key or any(c.isspace() for c in key):
        raise ValueError("Missing or malformed Gemini API key")
    return key


def ffmpeg_binary():
    found = shutil.which("ffmpeg")
    if found:
        return found
    base = Path(os.environ["LOCALAPPDATA"]) / "Microsoft" / "WinGet" / "Packages"
    candidates = list(base.glob("Gyan.FFmpeg*/ffmpeg-*/bin/ffmpeg.exe"))
    if not candidates:
        raise FileNotFoundError("Install FFmpeg before assembling audio")
    return str(candidates[0])


def wav_info(path):
    with wave.open(str(path), "rb") as source:
        if source.getnchannels() != 1 or source.getframerate() != 24000 or source.getsampwidth() != 2:
            raise ValueError(f"Unexpected WAV format: {path}")
        frames = source.getnframes()
        pcm = source.readframes(frames)
        if frames == 0 or not any(pcm):
            raise ValueError(f"Empty audio: {path}")
        return frames / 24000


def generate(number, speaker, text, style, key, dest):
    body = {
        "model": MODEL,
        "input": [{"type": "user_input", "content": [{
            "type": "text", "text": text,
            "annotations": [{"type": "speech_metadata", "style": style}],
        }]}],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": [{"voice": VOICES_BY_SPEAKER[speaker]}]},
    }
    request = urllib.request.Request(
        "https://generativelanguage.googleapis.com/v1beta/interactions",
        data=json.dumps(body, ensure_ascii=False).encode("utf-8"),
        headers={"x-goog-api-key": key, "Content-Type": "application/json; charset=utf-8"},
        method="POST",
    )
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=90) as response:
                result = json.load(response)
            blocks = [part for step in result.get("steps", [])
                      for part in step.get("content", []) if part.get("type") == "audio"]
            if not blocks:
                raise ValueError(f"Gemini returned no audio for line {number:02d}")
            data = base64.b64decode(blocks[-1]["data"])
            if data[:4] != b"RIFF":
                raise ValueError(f"Gemini returned unexpected audio for line {number:02d}")
            dest.write_bytes(data)
            wav_info(dest)
            return
        except urllib.error.HTTPError as error:
            if error.code == 429:
                try:
                    details = json.loads(error.read().decode("utf-8"))
                    retry = next((item.get("retryDelay") for item in details.get("error", {}).get("details", [])
                                  if item.get("@type", "").endswith("RetryInfo")), None)
                except (ValueError, UnicodeDecodeError):
                    retry = None
                raise RuntimeError(f"Gemini line {number:02d} rate limited (HTTP 429); retryDelay={retry or 'unspecified'}") from None
            if error.code in (500, 503) and attempt < 2:
                time.sleep(6 * (attempt + 1))
                continue
            raise RuntimeError(f"Gemini line {number:02d} failed: HTTP {error.code}") from None


def seconds_to_frames(seconds):
    return round(seconds * FPS)


def build_timeline():
    line_data = []
    cursor = seconds_to_frames(0.65)
    for number, speaker, text, _ in LINES:
        if number == 9:
            # The overtime shot has no dialogue between lines 7 and 9.
            cursor += seconds_to_frames(GAPS[number])
        elif line_data:
            cursor += seconds_to_frames(GAPS.get(number, 0.5))
        duration = wav_info(VOICES / f"line_{number:02d}.wav")
        start = cursor
        end = start + seconds_to_frames(duration)
        line_data.append({"shot": number, "speaker": speaker, "text": text,
                          "file": f"voices/line_{number:02d}.wav",
                          "startFrame": start, "endFrame": end,
                          "start": round(start / FPS, 3), "end": round(end / FPS, 3)})
        cursor = end

    duration_frames = cursor + seconds_to_frames(2.0)
    shots = []
    for index, line in enumerate(line_data):
        number = line["shot"]
        if number == 9:
            previous = line_data[index - 1]
            shots.append({"shot": 8, "startFrame": previous["endFrame"] + seconds_to_frames(0.6),
                          "endFrame": line["startFrame"] - seconds_to_frames(0.5),
                          "setting": "His work site, night; silent overtime, buzzing phone in bag"})
        shots.append({"shot": number, "startFrame": line["startFrame"],
                      "endFrame": (line_data[index + 1]["startFrame"] if index + 1 < len(line_data)
                                   else duration_frames)})
    return {"fps": FPS, "sampleRate": 48000, "durationFrames": duration_frames,
            "duration": round(duration_frames / FPS, 3),
            "audio": "final_audio.wav", "model": MODEL,
            "voices": VOICES_BY_SPEAKER, "lines": line_data, "shots": shots,
            "effects": [
                {"name": "airport_room_tone", "start": 0, "end": line_data[3]["end"]},
                {"name": "phone_ring", "start": line_data[6]["end"] + 1.3,
                 "end": line_data[6]["end"] + 2.5},
                {"name": "boiling_pot", "start": line_data[11]["start"],
                 "end": line_data[-1]["end"]},
                {"name": "door", "start": max(0, line_data[11]["start"] - 0.45),
                 "end": line_data[11]["start"] + 0.25},
            ]}


def mix(timeline, ffmpeg):
    lines = timeline["lines"]
    inputs = []
    for line in lines:
        inputs += ["-i", str(AUDIO / line["file"])]
    # Quiet synthesized textures; spoken lines remain untouched until normalization.
    inputs += ["-f", "lavfi", "-i", "anoisesrc=color=pink:sample_rate=48000"]
    inputs += ["-f", "lavfi", "-i", "anoisesrc=color=brown:sample_rate=48000"]
    inputs += ["-f", "lavfi", "-i", "sine=frequency=740:sample_rate=48000"]
    inputs += ["-f", "lavfi", "-i", "anoisesrc=color=white:sample_rate=48000"]
    filters = []
    labels = []
    for i, line in enumerate(lines):
        delay = round(line["start"] * 1000)
        filters.append(f"[{i}:a]aresample=48000,adelay={delay},volume=1[v{i}]")
        labels.append(f"[v{i}]")
    airport_end = round(timeline["effects"][0]["end"] * 48000)
    ring_start = round(timeline["effects"][1]["start"] * 1000)
    pot_start = round(timeline["effects"][2]["start"] * 1000)
    door_start = round(timeline["effects"][3]["start"] * 1000)
    filters += [
        f"[{len(lines)}:a]atrim=end_sample={airport_end},lowpass=f=350,volume=0.009[a]",
        f"[{len(lines)+1}:a]atrim=duration=14,lowpass=f=800,volume=0.012,adelay={pot_start}[p]",
        f"[{len(lines)+2}:a]atrim=duration=1.2,volume=0.012,adelay={ring_start}[r]",
        f"[{len(lines)+3}:a]atrim=duration=0.7,lowpass=f=320,afade=t=out:st=0.1:d=0.6,volume=0.022,adelay={door_start}[d]",
    ]
    labels += ["[a]", "[p]", "[r]", "[d]"]
    filters.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=longest:normalize=0,"
                   f"atrim=duration={timeline['duration']},apad=whole_dur={timeline['duration']},"
                   "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[out]")
    subprocess.run([ffmpeg, "-hide_banner", "-loglevel", "error", "-y", *inputs,
                    "-filter_complex", ";".join(filters), "-map", "[out]",
                    "-c:a", "pcm_s16le", str(AUDIO / "final_audio.wav")], check=True)


def main():
    key = key_from_env()
    ffmpeg = ffmpeg_binary()
    VOICES.mkdir(exist_ok=True)
    for number, speaker, text, style in LINES:
        dest = VOICES / f"line_{number:02d}.wav"
        if dest.exists():
            duration = wav_info(dest)
            print(f"line {number:02d}: existing {duration:.2f}s", flush=True)
            continue
        approved = TEST / f"line_{number:02d}_gemini.wav"
        if approved.exists():
            shutil.copyfile(approved, dest)
            duration = wav_info(dest)
            print(f"line {number:02d}: approved take {duration:.2f}s", flush=True)
            continue
        generate(number, speaker, text, style, key, dest)
        print(f"line {number:02d}: generated {wav_info(dest):.2f}s", flush=True)
    timeline = build_timeline()
    mix(timeline, ffmpeg)
    (AUDIO / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"mix: {timeline['duration']:.2f}s; {len(LINES)} spoken lines; {len(timeline['shots'])} shots", flush=True)


if __name__ == "__main__":
    main()
