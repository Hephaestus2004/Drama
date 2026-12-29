from pathlib import Path
import json, math, os, shutil, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT=Path(__file__).parent; SHARED=ROOT.parents[1]/'shared'; AUDIO=SHARED/'audio'/'final_audio.wav'; TL=SHARED/'audio'/'timeline.json'; OUT=ROOT/'exports'/'final_v01.mp4'; W,H,FPS=1080,1920,30
PALETTE={'bg':'#f6eee6','floor':'#d7c4bc','coral':'#e8897a','navy':'#496780','skin':'#e5ad91','hair':'#5a4051','ink':'#473b4a','glass':'#b6d9d7'}
def ff(n):
 p=shutil.which(n)
 if p:return p
 q=Path(r'C:\Users\KEL\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin')/f'{n}.exe'
 return str(q) if q.exists() else n
def ft(n):
 p=Path(os.environ.get('WINDIR','C:/Windows'))/'Fonts'/'segoeui.ttf'; return ImageFont.truetype(str(p),n) if p.exists() else ImageFont.load_default()
def wrap(s):
 a=[]; c=''
 for w in s.split():
  if c and len(c+' '+w)>33:a.append(c);c=w
  else:c=(c+' '+w).strip()
 return a+[c] if c else a
def backdrop(d,k,night=False):
 d.rectangle((0,0,W,H),fill=PALETTE['bg'])
 if k=='airport':
  d.rectangle((0,1080,W,H),fill='#83959d'); d.rectangle((90,240,990,540),fill=PALETTE['glass']); d.rounded_rectangle((600,260,960,440),35,fill=PALETTE['navy']); d.text((675,325),'GATE 14',font=ft(54),fill='white')
 elif k=='kitchen':
  d.rectangle((0,1160,W,H),fill=PALETTE['floor']); d.rounded_rectangle((70,560,470,1190),45,fill='#94b8b5'); d.ellipse((770,230,940,400),fill='#f0d29a'); d.line((855,315,855,265),fill=PALETTE['ink'],width=8)
 elif k=='room':
  d.rectangle((0,0,W,H),fill='#c4d8df'); d.rectangle((0,1120,W,H),fill='#9c7d83'); d.rounded_rectangle((110,650,430,1050),35,fill='#7397ad')
 elif k=='worksite':
  d.rectangle((0,0,W,H),fill='#344958'); d.rectangle((0,1170,W,H),fill='#52666c');
  for x in range(100,1000,240):d.rounded_rectangle((x,360,x+35,1300),15,fill='#788e8e');d.ellipse((x-30,350,x+65,420),fill='#efd18c')
 else:
  d.rectangle((0,0,W,H),fill='#f0d9c5');d.rounded_rectangle((190,120,890,H),55,fill='#9d7263');d.ellipse((760,940,810,990),fill='#f2d28a')
def person(d,x,y,s,color,face='neutral',phone=False):
 r=int(145*s); d.ellipse((x-r,y-r,x+r,y+r),fill=PALETTE['skin']); d.ellipse((x-r-8,y-r-25,x+r+8,y+10),fill=PALETTE['hair'])
 d.ellipse((x-r*.38,y-8,x-r*.18,y+18),fill=PALETTE['ink']);d.ellipse((x+r*.18,y-8,x+r*.38,y+18),fill=PALETTE['ink'])
 if face in ('cry','sad'):d.arc((x-r*.3,y+40,x+r*.3,y+100),20,160,fill=PALETTE['ink'],width=8);d.line((x-r*.28,y+25,x-r*.2,y+125),fill='#77b2c1',width=9);d.line((x+r*.28,y+25,x+r*.2,y+125),fill='#77b2c1',width=9)
 else:d.arc((x-r*.3,y+30,x+r*.3,y+95),200 if face in ('smile','laugh','proud') else 20,340 if face in ('smile','laugh','proud') else 160,fill=PALETTE['ink'],width=8)
 top=y+r+10;d.rounded_rectangle((x-int(r*1.3),top,x+int(r*1.3),1770),40,fill=color)
 if phone:d.rounded_rectangle((x+int(r*.8),top+120,x+int(r*1.45),top+400),22,fill='#263545');d.rectangle((x+int(r*.92),top+155,x+int(r*1.33),top+300),fill=PALETTE['glass'])
def frame(i,tl):
 sh=next((s for s in tl['shots'] if s['startFrame']<=i<s['endFrame']),tl['shots'][0] if i<tl['shots'][0]['startFrame'] else tl['shots'][-1]);n=sh['shot'];p=(i-sh['startFrame'])/max(1,sh['endFrame']-sh['startFrame']);im=Image.new('RGB',(W,H),PALETTE['bg']);d=ImageDraw.Draw(im);k='airport' if n<=4 else 'worksite' if n==8 else 'room' if n in (5,10,12) else 'door' if n==13 else 'kitchen';backdrop(d,k,n in (7,8,9,10,11,12))
 if n<=4:person(d,300,760,1,PALETTE['coral'],'sad' if n==3 else 'smile');person(d,790,800,.95,PALETTE['navy'],'laugh' if n==2 else 'smile')
 elif n in (5,10,12):person(d,540,700,1.2,PALETTE['navy'],'proud' if n==5 else 'sad',True)
 elif n in (6,7,9,11):person(d,540,700,1.2,PALETTE['coral'],'cry' if n in (9,11) else 'smile',True)
 elif n==8:person(d,530,760,1,PALETTE['navy'])
 elif n==13:person(d,420,760,1,PALETTE['coral'],'sad')
 else:person(d,350,760,.9,PALETTE['coral'],'cry' if n==16 else 'smile');person(d,760,780,.9,PALETTE['navy'],'smile')
 line=next((x for x in tl['lines'] if x['shot']==n and x['startFrame']<=i<=x['endFrame']),None)
 if line:
  ls=wrap(line['text']);y=1575;d.rounded_rectangle((45,y-25,W-45,y+75*len(ls)),35,fill='#473b4a');
  for j,t in enumerate(ls):d.text((78,y+j*62),t,font=ft(45),fill='white')
 return im.filter(ImageFilter.GaussianBlur(.18))
def main():
 tl=json.loads(TL.read_text());fd=ROOT/'project'/'_frames_final';fd.mkdir(parents=True,exist_ok=True)
 for p in fd.glob('*.png'):p.unlink()
 total=min(tl['durationFrames'],int(os.environ.get('RENDER_FRAMES',tl['durationFrames'])))
 for i in range(total):
  frame(i,tl).save(fd/f'{i:06d}.png',optimize=True)
  if i and i%120==0:print(f'rendered {i}/{total}',flush=True)
 OUT.parent.mkdir(exist_ok=True);subprocess.run([ff('ffmpeg'),'-y','-framerate','30','-i',str(fd/'%06d.png'),'-i',str(AUDIO),'-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','veryfast','-crf','22','-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-b:a','192k','-shortest',str(OUT)],check=True);print(OUT)
if __name__=='__main__':main()
