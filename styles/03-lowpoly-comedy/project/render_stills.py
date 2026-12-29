from pathlib import Path
from PIL import Image,ImageDraw
from scene_geometry import draw_airport,draw_kitchen,draw_character
OUT=Path(__file__).parents[1]/'exports'/'look-test'; OUT.mkdir(parents=True,exist_ok=True)
W,H=1080,1920
def airport():
 im=Image.new('RGB',(W,H)); d=ImageDraw.Draw(im); draw_airport(d,(W,H)); draw_character(d,'ana',(90,650,500,1700),'worried','collar'); draw_character(d,'miguel',(580,650,980,1700),'listening','idle'); d.text((90,1780),'O, pag-uwi mo…',fill='white'); return im
def call():
 im=Image.new('RGB',(W,H)); d=ImageDraw.Draw(im); draw_kitchen(d,(W,H),'1:00'); draw_character(d,'ana',(230,500,850,1740),'sad','phone'); d.text((90,1780),'Tatawag daw ng alas-dose.',fill='white'); return im
def crying():
 im=Image.new('RGB',(W,H)); d=ImageDraw.Draw(im); draw_kitchen(d,(W,H),'1:00'); draw_character(d,'ana',(170,230,910,1840),'crying','phone'); d.rectangle((40,40,1040,1880),outline='#f6c8a7',width=12); d.text((90,1780),'Kung pagod ka na, sabihin mo lang.',fill='white'); return im
for name,fn in [('airport',airport),('call',call),('crying-close-up',crying)]:
    fn().save(OUT/f'{name}.png')
    fn().save(OUT/f'{name}-v02.png')
    fn().save(OUT/f'{name}-v03.png')
print('rendered',OUT)
