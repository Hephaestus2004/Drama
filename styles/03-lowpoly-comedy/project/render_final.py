from pathlib import Path
import json
import math
import os
import shutil
import subprocess
import sys
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).parents[1]
PROJECT = Path(__file__).parent
SHARED = ROOT.parents[1] / 'shared'
AUDIO = SHARED / 'audio' / 'final_audio.wav'
TIMELINE_PATH = SHARED / 'audio' / 'timeline.json'
OUT = ROOT / 'exports' / 'final_v01.mp4'
W, H, FPS = 1080, 1920, 30

sys.path.insert(0, str(PROJECT))
from scene_geometry import draw_airport, draw_kitchen, draw_character


def find_ffmpeg():
    env = os.environ.get('FFMPEG')
    if env and Path(env).exists():
        return env
    absolute = Path(r'C:\Users\KEL\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe')
    if absolute.exists():
        return str(absolute)
    found = shutil.which('ffmpeg')
    if found:
        return found
    for path in ROOT.parents[1].glob('styles/*/project/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe'):
        if path.exists():
            return str(path)
    raise FileNotFoundError('ffmpeg executable not found')


def find_ffprobe():
    absolute = Path(r'C:\Users\KEL\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffprobe.exe')
    if absolute.exists():
        return str(absolute)
    found = shutil.which('ffprobe')
    if found:
        return found
    raise FileNotFoundError('ffprobe executable not found')


def font(size):
    candidates = [
        Path(os.environ.get('WINDIR', 'C:/Windows')) / 'Fonts' / 'arialbd.ttf',
        Path(os.environ.get('WINDIR', 'C:/Windows')) / 'Fonts' / 'segoeuib.ttf',
    ]
    for candidate in candidates:
        if candidate.exists():
            return ImageFont.truetype(str(candidate), size)
    return ImageFont.load_default()


def wrap_text(text, max_chars=34):
    words = text.split()
    lines = []
    current = ''
    for word in words:
        candidate = (current + ' ' + word).strip()
        if len(candidate) > max_chars and current:
            lines.append(current)
            current = word
        else:
            current = candidate
    if current:
        lines.append(current)
    return lines[-2:]


def backdrop(d, kind, p, night=False):
    if kind == 'airport':
        draw_airport(d, (W, H), p)
    elif kind == 'kitchen':
        draw_kitchen(d, (W, H), '1:00' if night else '7:00', p)
    elif kind == 'room':
        d.rectangle((0, 0, W, H), fill='#293a52')
        d.polygon([(0, 0), (W, 0), (int(W * .78), int(H * .62)), (0, int(H * .62))], fill='#526c83')
        d.rectangle((0, int(H * .62), W, H), fill='#6c5360')
        d.polygon([(int(W * .08), int(H * .52)), (int(W * .82), int(H * .52)), (W, int(H * .78)), (int(W * .08), int(H * .78))], fill='#b07267')
        d.rectangle((int(W * .12), int(H * .35), int(W * .38), int(H * .57)), fill='#17283c')
        d.rectangle((int(W * .16), int(H * .39), int(W * .34), int(H * .53)), fill='#91bdc5')
        d.rectangle((int(W * .63), int(H * .35), int(W * .9), int(H * .68)), fill='#4b3544')
        d.polygon([(int(W * .63), int(H * .35)), (int(W * .9), int(H * .35)), (int(W * .83), int(H * .41)), (int(W * .63), int(H * .44))], fill='#765365')
    elif kind == 'worksite':
        d.rectangle((0, 0, W, H), fill='#101d2a')
        d.polygon([(0, int(H * .62)), (W, int(H * .5)), (W, H), (0, H)], fill='#293d49')
        for x in range(80, W, 220):
            d.rectangle((x, int(H * .18), x + 24, int(H * .78)), fill='#415a60')
            d.polygon([(x - 44, int(H * .2)), (x + 66, int(H * .2)), (x + 34, int(H * .25)), (x - 20, int(H * .25))], fill='#efc56e')
        d.rectangle((int(W * .66), int(H * .62), int(W * .86), int(H * .8)), fill='#3d5963')
        d.rectangle((int(W * .7), int(H * .66), int(W * .82), int(H * .7)), fill='#e6b957')
    elif kind == 'door':
        d.rectangle((0, 0, W, H), fill='#d6c0a7')
        d.rectangle((int(W * .18), int(H * .08), int(W * .82), H), fill='#74554a')
        d.polygon([(int(W * .18), int(H * .08)), (int(W * .82), int(H * .08)), (int(W * .72), int(H * .16)), (int(W * .18), int(H * .2))], fill='#a17a61')
        d.rectangle((int(W * .72), int(H * .49), int(W * .77), int(H * .53)), fill='#e5c16b')
    d.rectangle((0, 0, W, 16), fill='#f7d38b')


def add_props(d, shot, p):
    if shot in (5, 14, 16, 17):
        d.ellipse((int(W * .28), int(H * .67), int(W * .72), int(H * .83)), fill='#e9e4d6', outline='#765b51', width=8)
        d.ellipse((int(W * .34), int(H * .7), int(W * .66), int(H * .8)), fill='#929a94')
        for i in range(5):
            x = int(W * (.42 + i * .035))
            y = int(H * (.72 + .025 * math.sin(p * 10 + i)))
            d.ellipse((x, y, x + 18, y + 26), fill='#d4c3a1')
    if shot == 7:
        d.rectangle((int(W * .73), int(H * .12), int(W * .91), int(H * .25)), fill='#26313a', outline='#e0b86c', width=6)
        d.text((int(W * .76), int(H * .155)), '1:00', fill='#f4db8b', font=font(42))
    if shot == 8:
        d.ellipse((int(W * .72), int(H * .72), int(W * .88), int(H * .84)), fill='#1d2730', outline='#d8b85f', width=5)
        d.arc((int(W * .73), int(H * .73), int(W * .87), int(H * .83)), 25, 330, fill='#e4c362', width=5)


def shot_kind(shot):
    if shot <= 4:
        return 'airport'
    if shot == 8:
        return 'worksite'
    if shot in (5, 10, 12):
        return 'room'
    if shot == 13:
        return 'door'
    return 'kitchen'


def frame_for(frame, lines_by_shot, shots):
    active = next((s for s in shots if s['startFrame'] <= frame < s['endFrame']), shots[-1])
    shot = active['shot']
    start = active['startFrame']
    end = active['endFrame']
    p = (frame - start) / max(1, end - start)
    wobble = math.sin(frame * 0.16) * 0.012
    im = Image.new('RGB', (W, H), '#1e2936')
    d = ImageDraw.Draw(im)
    kind = shot_kind(shot)
    backdrop(d, kind, p, shot in (7, 8, 9, 10, 11, 12))
    add_props(d, shot, p)
    if shot <= 4:
        ana_x = 70 + int(55 * math.sin(p * math.pi))
        mig_x = 570 + int(70 * math.sin(p * math.pi + .4))
        draw_character(d, 'ana', (ana_x, 650 + int(20 * wobble * H), ana_x + 410, 1700), 'worried' if shot in (1, 3) else 'bittersweet', 'collar' if shot == 1 else 'idle', progress=p)
        draw_character(d, 'miguel', (mig_x, 650 - int(25 * wobble * H), mig_x + 400, 1700), 'laughing' if shot == 2 else 'smile', 'idle', progress=p)
    elif shot == 5:
        draw_character(d, 'miguel', (260 + int(25 * math.sin(p * 8)), 400, 850, 1710), 'proud', 'phone', progress=p)
    elif shot == 6:
        draw_character(d, 'ana', (170 + int(20 * math.sin(p * 7)), 520, 900, 1770), 'laughing', 'phone', progress=p)
    elif shot == 7:
        draw_character(d, 'ana', (160, 530 + int(22 * math.sin(p * 9)), 900, 1770), 'worried', 'phone', progress=p)
    elif shot == 8:
        draw_character(d, 'miguel', (270 + int(90 * p), 650 + int(14 * math.sin(p * 12)), 760 + int(90 * p), 1780), 'neutral', 'idle', progress=p)
    elif shot == 9:
        draw_character(d, 'ana', (150 + int(18 * math.sin(p * 9)), 430, 920, 1800), 'crying', 'message', progress=p)
    elif shot == 10:
        draw_character(d, 'miguel', (250, 550 + int(32 * math.sin(p * 8)), 850, 1780), 'worried', 'phone', progress=p)
    elif shot == 11:
        draw_character(d, 'ana', (180, 520 + int(20 * math.sin(p * 7)), 900, 1780), 'sad', 'phone', progress=p)
    elif shot == 12:
        draw_character(d, 'miguel', (270, 500 + int(25 * math.sin(p * 7)), 840, 1770), 'bittersweet', 'idle', progress=p)
        d.rectangle((int(W * .68), int(H * .52), int(W * .85), int(H * .69)), fill='#e8d29a', outline='#4c3540', width=8)
        d.text((int(W * .7), int(H * .57)), 'FLIGHT', fill='#5b4961', font=font(28))
    elif shot == 13:
        draw_character(d, 'ana', (170 + int(60 * p), 550, 830 + int(60 * p), 1770), 'worried', 'idle', progress=p)
        d.rectangle((int(W * .72), int(H * .37), int(W * .86), int(H * .55)), fill='#27394a')
    elif shot == 14:
        draw_character(d, 'miguel', (250, 450 + int(18 * math.sin(p * 8)), 850, 1770), 'bittersweet', 'idle', progress=p)
    elif shot == 15:
        draw_character(d, 'ana', (150 + int(35 * math.sin(p * 7)), 470, 900, 1780), 'laughing', 'idle', progress=p)
        draw_character(d, 'miguel', (600, 500, 980, 1780), 'smile', 'idle', progress=p)
    elif shot == 16:
        draw_character(d, 'ana', (120, 450 + int(18 * math.sin(p * 9)), 540, 1770), 'crying', 'idle', progress=p)
        draw_character(d, 'miguel', (560, 470, 970, 1770), 'laughing', 'idle', progress=p)
    else:
        draw_character(d, 'ana', (120, 500 + int(14 * math.sin(p * 7)), 530, 1760), 'bittersweet', 'idle', progress=p)
        draw_character(d, 'miguel', (560, 500 + int(16 * math.sin(p * 7 + 1)), 970, 1760), 'smile', 'idle', progress=p)
    line = lines_by_shot.get(shot)
    if line and line['startFrame'] <= frame <= line['endFrame']:
        lines = wrap_text(line['text'])
        box_top = int(H * .82)
        d.rounded_rectangle((50, box_top - 18, W - 50, box_top + 35 + 70 * len(lines)), radius=18, fill=(20, 27, 37), outline='#f4ca7a', width=3)
        for i, text in enumerate(lines):
            d.text((78, box_top + i * 62), text, fill='white', font=font(46), stroke_width=2, stroke_fill='#202934')
    return im


def main():
    if not AUDIO.exists() or not TIMELINE_PATH.exists():
        raise FileNotFoundError('shared audio inputs are required')
    timeline = json.loads(TIMELINE_PATH.read_text(encoding='utf-8'))
    shots = timeline['shots']
    lines_by_shot = {line['shot']: line for line in timeline['lines']}
    total = int(timeline['durationFrames'])
    limit = int(os.environ.get('RENDER_FRAMES', total))
    limit = min(total, limit)
    ffmpeg = find_ffmpeg()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    frames_dir = PROJECT / '_frames_final'
    frames_dir.mkdir(exist_ok=True)
    for old in frames_dir.glob('*.png'):
        old.unlink()
    for frame in range(limit):
        frame_for(frame, lines_by_shot, shots).save(frames_dir / f'{frame:06d}.png')
        if frame and frame % 120 == 0:
            print(f'rendered {frame}/{limit}', flush=True)
    cmd = [ffmpeg, '-y', '-framerate', str(FPS), '-i', str(frames_dir / '%06d.png'), '-i', str(AUDIO), '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ar', '48000', '-b:a', '192k', '-shortest', str(OUT)]
    process = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    stderr = process.stderr.read().decode('utf-8', errors='replace')
    result = process.wait()
    if result != 0:
        raise RuntimeError(stderr[-4000:])
    print(f'output={OUT}')
    print(f'frames={limit} fps={FPS} size={W}x{H}')
    ffprobe = find_ffprobe()
    probe = subprocess.run([ffprobe, '-v', 'error', '-show_entries', 'format=duration:stream=codec_name,codec_type,width,height,r_frame_rate,sample_rate', '-of', 'json', str(OUT)], capture_output=True, text=True, check=True)
    print(f'ffmpeg={ffmpeg}')
    print(f'ffprobe={ffprobe}')
    print(probe.stdout.strip())


if __name__ == '__main__':
    main()
