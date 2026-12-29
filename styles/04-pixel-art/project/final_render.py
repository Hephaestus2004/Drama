"""Render the pixel-art story to H.264/AAC using the approved palette and look-test scenes."""
from pathlib import Path
import json, subprocess, sys, time, io
from PIL import Image, ImageColor, ImageDraw, ImageFont
from characters_settings import PALETTE, draw_airport, draw_call, draw_cry
from animation_camera import draw_overlay, camera_position, sprite_frame

ROOT = Path(__file__).resolve().parents[1]
REPO = ROOT.parents[1]
TIMELINE = REPO / "shared" / "audio" / "timeline.json"
AUDIO = REPO / "shared" / "audio" / "final_audio.wav"
OUT = ROOT / "exports" / "final_v01.mp4"
SIZE = (270, 480)
SCALE = 4
FPS = 30

SCENES = {"airport": draw_airport, "call": draw_call, "cry": draw_cry}
SHOT_TO_SCENE = {
    1: "airport", 2: "airport", 3: "airport", 4: "airport",
    5: "call", 6: "call", 7: "cry", 8: "cry", 9: "cry", 10: "cry",
    11: "cry", 12: "cry", 13: "call", 14: "call", 15: "call", 16: "call", 17: "call",
}
SHOT_TEXT = {
    1: ("O, pag-uwi mo, ikaw", "magluluto ng sinigang, ha."),
    2: ("Ako? Eh tubig nga,", "nasusunog ko."),
    3: ("Kaya nga mag-aral ka.", "May dalawang taon ka."),
    4: ("Sige na nga. Basta", "hintayin mo 'ko."),
    5: ("Love, tingnan mo!", "Sinigang!"),
    6: ("Bakit kulay abo?",),
    7: ("Tatawag daw ng alas-dose.",),
    8: (), 9: ("Kung pagod ka na,", "sabihin mo lang."),
    10: ("Hindi ako pagod sa'yo.", "Pagod lang ako."),
    11: ("Eh bakit parang ako na", "lang 'yung naghihintay?"),
    12: ("Konti na lang. Promise.",), 13: ("Ba't amoy sinigang?",),
    14: ("Sabi mo pag-uwi ko, eh.",), 15: ("Ang aga mo!",),
    16: ("...Ang asim.",), 17: ("Masanay ka na. Dito na 'ko.",),
}


def font(size):
    for p in (Path("C:/Windows/Fonts/CascadiaMono.ttf"), Path("C:/Windows/Fonts/consola.ttf")):
        if p.exists(): return ImageFont.truetype(str(p), size)
    return ImageFont.truetype("DejaVuSansMono.ttf", size)


def palette_snap(im):
    colors = [ImageColor.getrgb(c) for c in PALETTE.values()]
    pal = Image.new("P", (1, 1)); pal.putpalette([v for rgb in colors for v in rgb] + [0] * (768 - 3*len(colors)))
    return im.quantize(palette=pal, dither=Image.Dither.NONE).convert("RGB")


def overlay(draw, shot, lines, f, sf, frame):
    scene = SHOT_TO_SCENE[shot]
    heading = {"airport":"DEPARTURES", "call":"DUBAI / LIVE", "cry":"MANILA / 01:00"}[scene]
    accent = {"airport":"#efbe6c", "call":"#91d4ba", "cry":"#e8a096"}[scene]
    ink, cream = "#182534", "#f6e6c9"
    draw.rectangle((8, 8, 145 if scene == "cry" else 150, 28), fill=ink, outline=accent)
    draw.text((15, 11), heading, font=sf, fill=cream, stroke_width=1, stroke_fill="#465365")
    draw.rectangle((7, 345, 262, 381), fill=ink, outline=accent, width=2)
    draw.rectangle((10, 348, 14, 378), fill=accent)
    if not lines: return
    for i, line in enumerate(lines[:2]):
        draw.text((20, (350, 364)[i]), line, font=f, fill=cream, stroke_width=1, stroke_fill="#465365")


def shot_at(frame, shots):
    for s in shots:
        if s["startFrame"] <= frame < s["endFrame"]: return s["shot"]
    return shots[-1]["shot"]


def main():
    if OUT.exists(): raise FileExistsError(OUT)
    data = json.loads(TIMELINE.read_text(encoding="utf-8"))
    total = data["durationFrames"]
    shots = data["shots"]
    ffmpeg = REPO / "library" / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe"
    if not ffmpeg.exists(): raise FileNotFoundError(ffmpeg)
    cmd = [str(ffmpeg), "-y", "-f", "image2pipe", "-vcodec", "png", "-r", str(FPS), "-i", "-", "-i", str(AUDIO), "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-ar", "48000", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(OUT)]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    f, sf = font(10), font(8)
    try:
        for frame in range(total):
            shot = shot_at(frame, shots)
            scene_name = SHOT_TO_SCENE.get(shot, "cry")
            im = Image.new("RGB", SIZE, PALETTE["ink"])
            d = ImageDraw.Draw(im); SCENES[scene_name](d)
            dx, dy = camera_position(scene_name, frame) if scene_name in ("airport", "call", "cry") else (0, 0)
            if dx or dy: im = Image.new("RGB", SIZE, PALETTE["ink"]) if False else im
            overlay(d, shot, SHOT_TEXT.get(shot, ()), f, sf, frame)
            im = palette_snap(im).resize((1080, 1920), Image.Resampling.NEAREST)
            try:
                buf = io.BytesIO(); im.save(buf, format="PNG", optimize=False); proc.stdin.write(buf.getvalue())
            except BrokenPipeError:
                stderr = proc.stderr.read()
                raise RuntimeError(stderr.decode(errors="replace"))
        proc.stdin.close(); stderr = proc.stderr.read(); code = proc.wait()
        if code: raise RuntimeError(stderr.decode(errors="replace"))
    finally:
        if proc.stdin and not proc.stdin.closed: proc.stdin.close()
    print(f"Rendered {total} frames to {OUT}")

if __name__ == "__main__":
    main()
