# grid.py out cols w h img...
import sys
from PIL import Image,ImageDraw
out,c,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);F=sys.argv[5:]
o=Image.new('RGB',(w*c,h*((len(F)+c-1)//c)))
for i,f in enumerate(F):
    im=Image.open(f).convert('RGB').resize((w,h),Image.LANCZOS);ImageDraw.Draw(im).text((8,8),f.split('/')[-1],fill='white');o.paste(im,(w*(i%c),h*(i//c)))
o.save(out,quality=90)
