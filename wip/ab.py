# ab.py out.jpg scale a.jpg b.jpg … : pictures under one another
import sys
from PIL import Image
out,sc=sys.argv[1],float(sys.argv[2]);I=[Image.open(f).convert('RGB') for f in sys.argv[3:]];I=[i.resize((round(i.width*sc),round(i.height*sc)),Image.LANCZOS) if sc!=1 else i for i in I]
o=Image.new('RGB',(max(i.width for i in I),sum(i.height for i in I)));y=0
for i in I:o.paste(i,(0,y));y+=i.height
o.save(out,quality=92)
