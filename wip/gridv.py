# gridv.py out.jpg cellw cols files… : a sheet with each picture's name on it
import sys,os
from PIL import Image,ImageDraw
out,cw,cols=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);F=sys.argv[4:]
I=[Image.open(f).convert('RGB') for f in F];ch=round(cw*I[0].height/I[0].width);o=Image.new('RGB',(cw*cols,ch*((len(F)+cols-1)//cols)));d=ImageDraw.Draw(o)
for i,(f,m) in enumerate(zip(F,I)):
    x,y=(i%cols)*cw,(i//cols)*ch;o.paste(m.resize((cw,ch),Image.LANCZOS),(x,y));d.text((x+6,y+4),os.path.basename(f)[:-4],fill=(255,255,255))
o.save(out,quality=90)
