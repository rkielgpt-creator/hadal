# snr.py OUT [regex]: how far each sound of the hero stands above everything else, third-octave bands, 60 ms windows
import sys,json,re,numpy as np
out=sys.argv[1]; rx=re.compile(sys.argv[2] if len(sys.argv)>2 else '^breath')
j=json.load(open(out+'.json')); sr=j['sr']; N=len(j['names'])
x=np.fromfile(out+'.f32',dtype=np.float32).reshape(-1,N)
hero=x[:,5]; tot=(x[:,0]+x[:,1])*.5
n=2048; hop=512; w=np.hanning(n)
def spec(s,a,b):
    a=max(0,int(a)); b=min(len(s),int(b)); L=[]
    for i in range(a,b-n,hop): L.append(np.abs(np.fft.rfft(s[i:i+n]*w))**2)
    return np.array(L)
f=np.fft.rfftfreq(n,1/sr); c=[250*2**(k/3) for k in range(16)]
B=[(f>=q/2**(1/6))&(f<q*2**(1/6)) for q in c]
for e in j['log']:
    if not rx.search(e[1]): continue
    t=e[0]; H=spec(hero,t*sr,(t+1.3)*sr); T=spec(tot,t*sr,(t+1.3)*sr)
    h=np.array([H[:,b].sum(1) for b in B]); r=np.array([np.maximum(T[:,b].sum(1)-H[:,b].sum(1),1e-12) for b in B])
    # the rest, smoothed over the time (the hero's own part passes the ceiling, so the difference is only about right)
    r=np.median(r,axis=1,keepdims=True)
    s=10*np.log10(h/r+1e-9); best=s.max(1); i=best.argmax()
    over=(s>3).any(0).mean()
    print(f"{t:6.2f} {e[1]:12s} lv {e[5]:6.1f}  best band {c[i]:5.0f} Hz {best[i]:5.1f} dB   above the rest by 3 dB {100*over:3.0f}% of the time  bands over 0 dB: {(np.percentile(s,90,axis=1)>0).sum()}")
