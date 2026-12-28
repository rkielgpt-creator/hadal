# join.py out.jpg a b c …: pictures under one another
import sys
from PIL import Image
A=[Image.open('/tmp/r_tissue/o/%s.jpg'%k) for k in sys.argv[2:]]
w=max(a.width for a in A); im=Image.new('RGB',(w,sum(a.height for a in A)));y=0
for a in A: im.paste(a,(0,y)); y+=a.height
im.save('/tmp/r_tissue/o/%s.jpg'%sys.argv[1],quality=92); print(im.size)
