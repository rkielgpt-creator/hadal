import numpy as np,cv2,wave,sys,json
def load(p):
    w=wave.open(p);a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768;c=w.getnchannels();return a.reshape(-1,c),w.getframerate()
def spec(x,sr,W=700,H=300,f0=30,f1=14000,n=8192):
    hop=max(1,(len(x)-n)//W) if len(x)>n else 1
    if len(x)<n+W: x=np.pad(x,(0,n+W-len(x)));hop=max(1,(len(x)-n)//W)
    idx=np.arange(W)*hop;win=np.hanning(n).astype(np.float32)
    S=np.stack([np.abs(np.fft.rfft(x[i:i+n]*win)) for i in idx],1)
    fr=np.geomspace(f1,f0,H);b=fr*n/sr;i0=np.clip(b.astype(int),0,S.shape[0]-2);t=(b-i0)[:,None]
    # take max over the bin span for high rows
    wd=np.maximum(1,(b*0.012).astype(int));out=np.zeros((H,W),np.float32)
    for r in range(H):
        a=i0[r];out[r]=S[a:a+wd[r]+1].max(0) if wd[r]>1 else S[a]*(1-t[r])+S[a+1]*t[r]
    d=20*np.log10(out+1e-5);d-=d.max();return np.clip((d+70)/70,0,1)
def bands(x,sr):
    F=np.abs(np.fft.rfft(x))**2;f=np.fft.rfftfreq(len(x),1/sr);T=F.sum();ed=[20,60,120,250,500,1000,2000,4000,8000,20000]
    return [round(10*np.log10(F[(f>=a)&(f<b)].sum()/T+1e-9),1) for a,b in zip(ed,ed[1:])]
names=sys.argv[2:];cols=2 if len(names)<=8 else 3;ims=[]
for n in names:
    a,sr=load(f'build/snd/{n}.wav');m=a.mean(1)
    im=(spec(m,sr)*255).astype(np.uint8);im=cv2.applyColorMap(im,cv2.COLORMAP_INFERNO)
    for f in (55,110,220,440,880,1760,3520,7040):
        y=int(300*np.log(14000/f)/np.log(14000/30));cv2.line(im,(0,y),(8,y),(255,255,255),1)
    cv2.putText(im,f'{n} {len(m)/sr:.1f}s',(12,20),cv2.FONT_HERSHEY_SIMPLEX,.6,(255,255,255),1,cv2.LINE_AA);ims.append(im)
    print(n.ljust(11),'bands',bands(m,sr),'corr LR',round(float(np.corrcoef(a[:,0],a[:,-1])[0,1]),2))
while len(ims)%cols:ims.append(np.zeros_like(ims[0]))
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(ims[i:i+cols]) for i in range(0,len(ims),cols)]))
