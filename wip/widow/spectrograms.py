# python3 spec.py out.png name name...   spectrograms (log f 60..12000), all on the same scale of loudness
import sys,wave,numpy as np
from PIL import Image,ImageDraw
out,names=sys.argv[1],sys.argv[2:]
W,H=380,190; cols=5
def load(n):
    w=wave.open(f'/home/user/hadal/build/listen/{n}.wav'); x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float)/32768; return x
fs=44100; N=2048
F=np.geomspace(60,12000,H)
sheet=Image.new('RGB',(cols*W,((len(names)+cols-1)//cols)*(H+14)),(12,12,14)); D=ImageDraw.Draw(sheet)
hann=np.hanning(N)
for i,n in enumerate(names):
    x=load(n); L=len(x)/fs; hop=max(64,int(len(x)/W)); 
    xx=np.concatenate([np.zeros(N//2),x,np.zeros(N)])
    c=[]
    for k in range(W):
        s=k*hop
        seg=xx[s:s+N]
        if len(seg)<N: seg=np.pad(seg,(0,N-len(seg)))
        m=np.abs(np.fft.rfft(seg*hann))
        b=F*N/fs; lo=np.floor(b).astype(int); fr=b-lo
        c.append(m[lo]*(1-fr)+m[np.minimum(lo+1,N//2)]*fr)
    S=20*np.log10(np.array(c).T[::-1]+1e-6)
    top=S.max(); v=np.clip((S-top+66)/66,0,1)
    img=np.stack([np.clip(v*1.8-.2,0,1),np.clip(v*1.5-.55,0,1),np.clip(np.sin(v*3.1)*.8,0,1)],-1)
    X,Y=(i%cols)*W,(i//cols)*(H+14)
    sheet.paste(Image.fromarray((img*255).astype('uint8')),(X,Y+14))
    # centroid of energy
    P=np.abs(np.fft.rfft(x))**2; f=np.fft.rfftfreq(len(x),1/fs); 
    D.text((X+3,Y+1),f'{n} {L:.2f}s  mid {int((P*f).sum()/P.sum())} Hz',fill=(230,220,190))
    for fq in (100,300,1000,3000): 
        y=Y+14+int(H*(1-np.log(fq/60)/np.log(200))); D.line((X,y,X+5,y),fill=(255,255,255))
sheet.save(out)
