from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import random, math

W,H=1080,1920
OUT=Path(__file__).parent/'exports'/'look-test'
OUT.mkdir(parents=True, exist_ok=True)
random.seed(5)

INK='#201c2a'; PAPER='#eadcc9'; CORAL='#d86f62'; NAVY='#294d68'; SKIN='#c99377'; HAIR='#302733'; GOLD='#e7b96b'; TEAL='#557f82'; SHADOW='#9b7568'

def base(bg):
    im=Image.new('RGB',(W,H),bg); d=ImageDraw.Draw(im)
    # charcoal registration marks and paper grain
    for _ in range(8500):
        x=random.randrange(W); y=random.randrange(H); c=random.choice(['#d7c6b5','#f3e9dc','#cbb9aa'])
        d.point((x,y),fill=c)
    return im,d

def line(d, pts, fill=INK, width=10):
    d.line(pts, fill=fill, width=width, joint='curve')
    d.line([(x+random.choice([-2,-1,1,2]),y+random.choice([-2,-1,1,2])) for x,y in pts], fill='#5b4350', width=max(2,width//4), joint='curve')

def face(d,cx,cy,rx,ry,hair=True,cry=False):
    d.ellipse((cx-rx,cy-ry,cx+rx,cy+ry),fill=SKIN,outline=INK,width=10)
    if hair:
        d.pieslice((cx-rx-12,cy-ry-18,cx+rx+12,cy+ry),180,355,fill=HAIR,outline=INK,width=9)
        d.polygon([(cx-rx-10,cy-ry+35),(cx-rx-35,cy+ry+120),(cx-rx+10,cy+ry+145),(cx-rx+35,cy-ry+40)],fill=HAIR)
    d.ellipse((cx-rx*.42,cy-10,cx-rx*.2,cy+18),fill=INK)
    d.ellipse((cx+rx*.2,cy-10,cx+rx*.42,cy+18),fill=INK)
    line(d,[(cx-rx*.5,cy-ry*.28),(cx-rx*.2,cy-ry*.2)],width=7)
    line(d,[(cx+rx*.2,cy-ry*.2),(cx+rx*.5,cy-ry*.28)],width=7)
    line(d,[(cx-rx*.2,cy+ry*.42),(cx,cy+ry*.5),(cx+rx*.2,cy+ry*.42)],width=8)
    if cry:
        d.line((cx-rx*.32,cy+12,cx-rx*.25,cy+ry*.62),fill='#4c9ab3',width=12)
        d.line((cx+rx*.3,cy+12,cx+rx*.24,cy+ry*.62),fill='#4c9ab3',width=12)

def body(d,cx,top,bottom,color):
    d.polygon([(cx-150,top),(cx+150,top),(cx+235,bottom),(cx-235,bottom)],fill=color,outline=INK)
    line(d,[(cx,top+20),(cx-40,bottom-40)],width=7)

def airport():
    im,d=base('#b9d5d6')
    d.polygon([(0,1060),(1080,900),(1080,1920),(0,1920)],fill='#627580')
    for x in range(-100,1200,180): line(d,[(x,250),(x+50,250),(x+260,1060),(x+210,1060)],fill='#dce7df',width=7)
    d.rectangle((590,250,1000,520),fill=NAVY,outline=INK,width=12); d.text((650,330),'GATE 14',fill=GOLD,stroke_width=2,stroke_fill=INK)
    d.rectangle((70,1060,430,1360),fill=TEAL,outline=INK,width=12)
    # Ana left fixing collar, Miguel right
    body(d,290,980,1780,CORAL); face(d,290,770,150,190,True,False)
    body(d,790,1020,1780,NAVY); face(d,790,820,140,175,False,False)
    line(d,[(350,1090),(510,1120),(650,1070)],fill=SKIN,width=18); line(d,[(350,1090),(450,1200)],fill=SKIN,width=14)
    d.rectangle((70,1770,1010,1860),fill='#f3e9dc',outline=INK,width=6); d.text((105,1795),'ROTOSCOPE / AIRPORT  •  12 FPS REDRAW',fill=INK)
    return im

def call():
    im,d=base('#dfc9b5')
    d.polygon([(0,1220),(1080,1050),(1080,1920),(0,1920)],fill='#876656')
    d.rectangle((70,630,430,1170),fill=TEAL,outline=INK,width=12); d.rectangle((100,560,470,650),fill='#bb967c',outline=INK,width=10)
    d.ellipse((750,170,950,370),fill='#f1dca8',outline=INK,width=12); d.line((850,270,850,205),fill=INK,width=8); d.line((850,270,900,300),fill=INK,width=8); d.text((785,390),'1:00 AM',fill=INK)
    body(d,540,970,1770,CORAL); face(d,540,760,190,235,True,False)
    d.polygon([(690,950),(850,1020),(820,1270),(650,1180)],fill='#202733',outline=INK); d.rectangle((700,1000,790,1110),fill='#83b7c2',outline=INK,width=6)
    d.text((95,1790),'CALL / PHONE-LIT KITCHEN',fill=INK,stroke_width=1)
    return im

def crying():
    im,d=base('#c2a69e')
    d.rectangle((0,1200,1080,1920),fill='#70565b')
    d.rectangle((90,180,990,480),fill='#e8d9c7',outline=INK,width=14)
    d.rectangle((760,570,980,900),fill='#624b45',outline=INK,width=12); d.rectangle((790,620,950,690),fill='#f1dca8',outline=INK,width=8)
    body(d,540,1120,1900,CORAL); face(d,540,700,315,365,True,True)
    d.polygon([(700,1110),(890,1230),(820,1450),(650,1320)],fill='#202733',outline=INK); d.rectangle((725,1180,805,1290),fill='#83b7c2',outline=INK,width=6)
    # traced emotional contour echoes
    line(d,[(185,420),(150,900),(190,1400)],fill='#8e5e67',width=5); line(d,[(900,430),(950,900),(900,1450)],fill='#8e5e67',width=5)
    d.text((110,1810),'CRYING CLOSE-UP / HAND-REDRAWN CONTOURS',fill=INK)
    return im

for name,fn in [('airport',airport),('call',call),('crying-close-up',crying)]:
    path=OUT/f'{name}.png'
    fn().save(path,format='PNG',optimize=True)
    print(path)
