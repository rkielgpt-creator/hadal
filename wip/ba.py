# ba.py out label1 label2 a b [a b ...] : before and after, side by side
import sys
from PIL import Image,ImageDraw,ImageFont
o,l1,l2,*im=sys.argv[1:];W,H=1280,720;n=len(im)//2
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',26)
c=Image.new('RGB',(W*2+8,(H+8)*n-8),(8,10,12))
for i,p in enumerate(im):
    q=Image.open(p).convert('RGB').resize((W,H));d=ImageDraw.Draw(q);t=[l1,l2][i%2];w=d.textlength(t,font=f);d.rectangle([0,0,w+28,46],fill=(8,10,12));d.text((14,8),t,font=f,fill=(235,235,230));c.paste(q,((W+8)*(i%2),(H+8)*(i//2)))
c.save(o,quality=88)
