# crop.py out x0 y0 size file [x0 y0 size file ...]: square crops side by side, 750 px each
import sys
from PIL import Image
o=sys.argv[1];a=sys.argv[2:];n=len(a)//4
w=Image.new('RGB',(750*n,750))
for i in range(n):
    x,y,s,f=int(a[i*4]),int(a[i*4+1]),int(a[i*4+2]),a[i*4+3]
    w.paste(Image.open('/tmp/r_limbs/o/'+f).crop((x,y,x+s,y+s)).resize((750,750),Image.LANCZOS),(750*i,0))
w.save('/tmp/r_limbs/o/'+o,quality=92)
