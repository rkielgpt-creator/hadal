# crop.py name shot W HT x0 y0 x1 y1 cols [scale]: cuts the hero out of each tile of a sheet
import sys
from PIL import Image
n,s,W,H=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); b=[float(v) for v in sys.argv[5:9]]; cols=int(sys.argv[9]); sc=float(sys.argv[10]) if len(sys.argv)>10 else 1
I=Image.open(f'/tmp/film/x/{n}/{s}.jpg').convert('RGB'); T=[]
for y in range(0,I.height//H):
    for x in range(0,I.width//W):
        T.append(I.crop((int(x*W+b[0]*W),int(y*H+b[1]*H),int(x*W+b[2]*W),int(y*H+b[3]*H))))
w,h=T[0].size; w2,h2=int(w*sc),int(h*sc); rows=(len(T)+cols-1)//cols
O=Image.new('RGB',(cols*w2,rows*h2))
for i,t in enumerate(T): O.paste(t.resize((w2,h2),Image.LANCZOS) if sc!=1 else t,((i%cols)*w2,(i//cols)*h2))
O.save(f'/tmp/film/x/{n}_c.jpg',quality=90); print(O.size)
