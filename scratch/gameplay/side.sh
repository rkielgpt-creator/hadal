#!/bin/bash
# side.sh a b … : the sheets beside each other
cd /tmp/dark/out && python3 - "$@" <<'PY'
import sys
from PIL import Image
L=[Image.open('low_%s.jpg'%k) for k in sys.argv[1:]]
w=sum(i.width for i in L); s=Image.new('RGB',(w,L[0].height))
x=0
for i in L: s.paste(i,(x,0)); x+=i.width
s=s.resize((w*3//4,L[0].height*3//4)); s.save('low_all.jpg',quality=88)
PY
