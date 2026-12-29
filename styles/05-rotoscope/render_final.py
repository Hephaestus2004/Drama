from pathlib import Path
import json, math, os, shutil, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT=Path(__file__).parent; SHARED=ROOT.parents[1]/'shared'; OUT=ROOT/'exports'/'final_v01.mp4'; AUDIO=SHARED/'audio'/'final_audio.wav'; TL=SHARED/'audio'/'timeline.json'; W,H,FPS=1080,1920,30
INK='#201c2a'; PAPER='#eadcc9'; CORAL='#d86f62'; NAVY='#294d68'; SKIN='#c99377'; HAIR='#302733'; TEAL='#557f82'; NIGHT='#172331'
def ff(name):
    p=shutil.which(name)
    if p:return p
    p=Path(r'C:\Users\KEL\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin')/f'{name}.exe'
    if p.exists():return str(p)
    raise FileNotFoundError(name)
def font(n):
    p=Path(os.environ.get('WINDIR','C:/Windows'))/'Fonts'/'arial.ttf'
    return ImageFont.truetype(str(p),n) if p.exists() else ImageFont.load_default()
def textwrap(s,n=33):
    a=[]; cur=''
    for w in s.split():
        if cur and len(cur+' '+w)>n:a.append(cur);cur=w
        else:cur=(cur+' '+w).strip()
    if cur:a.append(cur)
    return a[-2:]
def bg(d,k,p,night=False):
    if k=='airport':
        d.rectangle((0,0,W,H),fill='#b9d5d6'); d.polygon([(0,1040),(W,900),(W,H),(0,H)],fill='#627580')
        for x in range(-100,1200,180): d.line((x,250,x+260,1060),fill='#dce7df',width=8)
        d.rectangle((590,250,1000,520),fill=NAVY,outline=INK,width=12); d.text((650,330),'GATE 14',fill='#e7b96b',font=font(42))
    elif k=='kitchen':
        d.rectangle((0,0,W,H),fill='#dfc9b5' if not night else '#273544'); d.rectangle((0,1210,W,H),fill='#876656' if not night else '#4e4650'); d.rectangle((70,620,430,1170),fill=TEAL,outline=INK,width=12); d.rectangle((100,550,470,650),fill='#bb967c',outline=INK,width=10)
    elif k=='room':
        d.rectangle((0,0,W,H),fill='#293a52'); d.polygon([(0,0),(W,0),(840,1150),(0,1150)],fill='#526c83'); d.rectangle((100,1080,980,H),fill='#6c5360'); d.rectangle((130,650,410,1050),fill='#17283c'); d.rectangle((170,700,370,980),fill='#91bdc5')
    elif k=='worksite':
        d.rectangle((0,0,W,H),fill=NIGHT); d.polygon([(0,1200),(W,960),(W,H),(0,H)],fill='#293d49')
        for x in range(80,W,220): d.rectangle((x,350,x+24,1500),fill='#415a60'); d.polygon((x-44,380,x+66,380,x+34,430,x-20,430),fill='#efc56e')
    else:
        d.rectangle((0,0,W,H),fill='#d6c0a7'); d.rectangle((190,150,890,H),fill='#74554a'); d.rectangle((770,940,830,1010),fill='#e5c16b')
def person(d,x,y,scale,color,expr='neutral',phone=False):
    r=int(150*scale); d.ellipse((x-r,y-r,x+r,y+r),fill=SKIN,outline=INK,width=max(3,int(10*scale)))
    if color==CORAL: d.pieslice((x-r-10,y-r-20,x+r+10,y+r),180,355,fill=HAIR,outline=INK,width=max(3,int(8*scale))); d.polygon([(x-r,y),(x-r-45,y+220*scale),(x-r+25,y+250*scale),(x-r+35,y+35)],fill=HAIR)
    d.ellipse((x-r*.38,y-8,x-r*.18,y+18),fill=INK); d.ellipse((x+r*.18,y-8,x+r*.38,y+18),fill=INK)
    mouth='cry' if expr in ('cry','sad') else 'smile' if expr in ('smile','laugh','proud') else 'flat'
    if mouth=='cry': d.arc((x-r*.25,y+r*.2,x+r*.25,y+r*.7),20,160,fill=INK,width=7); d.line((x-r*.3,y+20,x-r*.22,y+r*.6),fill='#4c9ab3',width=10); d.line((x+r*.3,y+20,x+r*.22,y+r*.6),fill='#4c9ab3',width=10)
    else:d.arc((x-r*.3,y+r*.15,x+r*.3,y+r*.65),200 if mouth=='smile' else 20,340 if mouth=='smile' else 160,fill=INK,width=7)
    top=y+r+20; d.polygon([(x-r*1.25,top),(x+r*1.25,top),(x+r*1.65,1750),(x-r*1.65,1750)],fill=color,outline=INK)
    d.line((x,top+20,x-40,1700),fill=INK,width=5)
    if phone:d.polygon([(x+r*.9,top+100),(x+r*1.55,top+180),(x+r*1.35,top+370),(x+r*.7,top+280)],fill='#202733',outline=INK)
def frame(i,tl):
    sh=next((s for s in tl['shots'] if s['startFrame']<=i<s['endFrame']),tl['shots'][-1]); n=sh['shot']; p=(i-sh['startFrame'])/max(1,sh['endFrame']-sh['startFrame']); im=Image.new('RGB',(W,H),PAPER); d=ImageDraw.Draw(im)
    kind='airport' if n<=4 else 'worksite' if n==8 else 'room' if n in (5,10,12) else 'door' if n==13 else 'kitchen'; bg(d,kind,p,n in (7,8,9,10,11,12))
    if n<=4: person(d,300,760,1,CORAL,'sad' if n==3 else 'smile'); person(d,790,800,.95,NAVY,'laugh' if n==2 else 'smile')
    elif n in (5,10,12): person(d,540,700,1.2,NAVY,'proud' if n==5 else 'sad',True); 
    elif n in (6,7,9,11): person(d,540,700,1.2,CORAL,'cry' if n in (9,11) else 'smile',True)
    elif n==8: person(d,530,760,1,NAVY,'neutral')
    elif n==13: person(d,420,760,1,CORAL,'sad')
    else: person(d,350,760,.9,CORAL,'cry' if n==16 else 'smile'); person(d,760,780,.9,NAVY,'smile')
    line=next((x for x in tl['lines'] if x['shot']==n and x['startFrame']<=i<=x['endFrame']),None)
    if line:
        ls=textwrap(line['text']); y=1570; d.rounded_rectangle((40,y-25,W-40,y+75*len(ls)),radius=18,fill='#201c2a',outline='#f3d7ad',width=4)
        for j,s in enumerate(ls):d.text((75,y+j*62),s,fill='white',font=font(45),stroke_width=2,stroke_fill='#201c2a')
    if i%4<2: im=im.filter(ImageFilter.GaussianBlur(.35))
    return im
def main():
    tl=json.loads(TL.read_text()); total=tl['durationFrames']; fd=ROOT/'project'/'_frames_final'; fd.mkdir(parents=True,exist_ok=True)
    for p in fd.glob('*.png'):p.unlink()
    lim=min(total,int(os.environ.get('RENDER_FRAMES',total)))
    for i in range(lim):
        frame(i,tl).save(fd/f'{i:06d}.png',optimize=True)
        if i and i%120==0:print(f'rendered {i}/{lim}',flush=True)
    OUT.parent.mkdir(exist_ok=True); cmd=[ff('ffmpeg'),'-y','-framerate','30','-i',str(fd/'%06d.png'),'-i',str(AUDIO),'-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','veryfast','-crf','22','-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-b:a','192k','-shortest',str(OUT)]; subprocess.run(cmd,check=True)
    print(OUT)
if __name__=='__main__':main()
