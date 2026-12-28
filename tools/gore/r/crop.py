# crop.py out.jpg tag:frames[,...] ... : rows of cut-outs from the strips
import sys,os
from PIL import Image
out=sys.argv[1];rows=[a.split(':') for a in sys.argv[2:]];x0,y0,x1,y1=map(int,os.environ.get('BOX','40,50,420,370').split(','));k=float(os.environ.get('K','1.27'))
W=int((x1-x0)*k);H=int((y1-y0)*k);n=max(len(r[1].split(',')) for r in rows);w=Image.new('RGB',(n*(W+4),len(rows)*(H+4)))
for j,(t,ns) in enumerate(rows):
  for i,m in enumerate(ns.split(',')):
    f=f'/tmp/r/o/{t}_{m}.jpg'
    if os.path.exists(f): w.paste(Image.open(f).crop((x0,y0,x1,y1)).resize((W,H),Image.LANCZOS),(i*(W+4),j*(H+4)))
w.save(out,quality=88);print(w.size)
